// Zerlegt eine Strichzeichnung in ihre geschlossenen Flächen.
// Ergebnis: karte[pixel] = Nummer der Fläche (ab 1). Auch Linienpixel gehören
// zur nächstgelegenen Fläche, damit die Farbe bis unter die Linie reicht.
function findeFlaechen(pixel, seite, minPixel = 400) {
  const n = seite * seite;
  const karte = new Uint16Array(n);
  const schlange = new Int32Array(n);
  const LINIE = 65535;
  for (let i = 0; i < n; i++) if (pixel[i * 4] < 128) karte[i] = LINIE;

  let anzahl = 0;
  for (let start = 0; start < n; start++) {
    if (karte[start]) continue;
    const nr = ++anzahl;
    let kopf = 0, ende = 0;
    karte[start] = nr;
    schlange[ende++] = start;
    while (kopf < ende) {
      const p = schlange[kopf++], x = p % seite;
      if (x > 0 && !karte[p - 1]) { karte[p - 1] = nr; schlange[ende++] = p - 1; }
      if (x < seite - 1 && !karte[p + 1]) { karte[p + 1] = nr; schlange[ende++] = p + 1; }
      if (p >= seite && !karte[p - seite]) { karte[p - seite] = nr; schlange[ende++] = p - seite; }
      if (p < n - seite && !karte[p + seite]) { karte[p + seite] = nr; schlange[ende++] = p + seite; }
    }
    // Winzige Zwickel sind nicht antippbar und zählen zur Nachbarfläche.
    if (ende < minPixel) {
      for (let i = 0; i < ende; i++) karte[schlange[i]] = LINIE;
      anzahl--;
    }
  }

  // Alle Flächen wachsen gleichzeitig in die Linien hinein.
  let kopf = 0, ende = 0;
  for (let i = 0; i < n; i++) if (karte[i] !== LINIE) schlange[ende++] = i;
  while (kopf < ende) {
    const p = schlange[kopf++], x = p % seite, nr = karte[p];
    if (x > 0 && karte[p - 1] === LINIE) { karte[p - 1] = nr; schlange[ende++] = p - 1; }
    if (x < seite - 1 && karte[p + 1] === LINIE) { karte[p + 1] = nr; schlange[ende++] = p + 1; }
    if (p >= seite && karte[p - seite] === LINIE) { karte[p - seite] = nr; schlange[ende++] = p - seite; }
    if (p < n - seite && karte[p + seite] === LINIE) { karte[p + seite] = nr; schlange[ende++] = p + seite; }
  }

  // Je Fläche: umgebendes Rechteck (damit das Füllen nur dort arbeitet),
  // Größe und Schwerpunkt (damit das Spiegeln gleiche Flächen findet).
  const groesse = new Float64Array(anzahl + 1), mx = new Float64Array(anzahl + 1), my = new Float64Array(anzahl + 1);
  const rahmen = Array.from({ length: anzahl + 1 }, () => [seite, seite, 0, 0]);
  for (let i = 0; i < n; i++) {
    const nr = karte[i], r = rahmen[nr], x = i % seite, y = (i / seite) | 0;
    groesse[nr]++; mx[nr] += x; my[nr] += y;
    if (x < r[0]) r[0] = x;
    if (y < r[1]) r[1] = y;
    if (x > r[2]) r[2] = x;
    if (y > r[3]) r[3] = y;
  }
  for (let nr = 1; nr <= anzahl; nr++) { mx[nr] /= groesse[nr]; my[nr] /= groesse[nr]; }
  return { karte, anzahl, rahmen, groesse, mx, my };
}

// Der Punkt jeder Fläche, der am weitesten vom Rand entfernt ist: dort passt die Zahl hin.
// Ergebnis: mitten[nr] = [x, y, abstand] in Pixeln
function findeMitten({ karte, anzahl, mx, my }, pixel, seite) {
  const n = seite * seite, weit = new Uint16Array(n);
  // Zwei Durchgänge; gerade Schritte zählen 5, schräge 7. Bildrand und schwarze Linien sind auch ein Rand.
  const pruefe = (p, q, kosten) => { const w = karte[q] === karte[p] ? weit[q] + kosten : kosten; if (w < weit[p]) weit[p] = w; };
  for (let p = 0; p < n; p++) {
    const x = p % seite;
    weit[p] = x === 0 || x === seite - 1 || p < seite || p >= n - seite || pixel[p * 4] < 128 ? 5 : 65535;
    if (weit[p] === 5) continue;
    pruefe(p, p - 1, 5); pruefe(p, p - seite, 5); pruefe(p, p - seite - 1, 7); pruefe(p, p - seite + 1, 7);
  }
  const mitten = Array.from({ length: anzahl + 1 }, () => [0, 0, 0]);
  for (let p = n - 1; p >= 0; p--) {
    if (weit[p] !== 5) { pruefe(p, p + 1, 5); pruefe(p, p + seite, 5); pruefe(p, p + seite + 1, 7); pruefe(p, p + seite - 1, 7); }
    const m = mitten[karte[p]];
    if (weit[p] / 5 > m[2]) { m[0] = p % seite; m[1] = (p / seite) | 0; m[2] = weit[p] / 5; }
  }
  // Bei langen Streifen passen viele Punkte gleich gut: dann den nächsten zum Schwerpunkt.
  const nah = new Float64Array(anzahl + 1).fill(Infinity);
  const bester = mitten.map(m => m[2]);
  for (let p = 0; p < n; p++) {
    const nr = karte[p];
    if (weit[p] / 5 < bester[nr] * .94) continue;
    const x = p % seite, y = (p / seite) | 0, w = (x - mx[nr]) ** 2 + (y - my[nr]) ** 2;
    if (w < nah[nr]) { nah[nr] = w; mitten[nr] = [x, y, weit[p] / 5]; }
  }
  return mitten;
}

// Alle Flächen, die beim Spiegeln mit der Fläche nr zusammengehören, nr eingeschlossen.
// teile 2: links und rechts, 4: dazu oben und unten, 8: dazu die Diagonalen.
// Bei Mandalas (rundum) füllt 8 alle gleichen Flächen im selben Abstand zur Mitte,
// so geht es auch mit 6, 10 oder 12 Blättern auf.
function zwillinge(f, nr, teile, seite, rundum) {
  if (teile === 1) return [nr];
  const m = (seite - 1) / 2, dx = f.mx[nr] - m, dy = f.my[nr] - m, nah = seite * .006;
  const ziele = teile === 2 ? [[-dx, dy]] : [[-dx, dy], [dx, -dy], [-dx, -dy]];
  if (teile === 8) ziele.push([dy, dx], [-dy, dx], [dy, -dx], [-dy, -dx]);
  const liste = [nr];
  for (let k = 1; k <= f.anzahl; k++) {
    if (k === nr || Math.abs(f.groesse[k] / f.groesse[nr] - 1) > .05) continue;
    const kx = f.mx[k] - m, ky = f.my[k] - m;
    const passt = teile === 8 && rundum
      ? Math.abs(Math.hypot(kx, ky) - Math.hypot(dx, dy)) < nah
      : ziele.some(([x, y]) => Math.hypot(kx - x, ky - y) < nah);
    if (passt) liste.push(k);
  }
  return liste;
}
