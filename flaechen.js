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

  // Umgebendes Rechteck je Fläche, damit das Füllen nur dort arbeitet.
  const rahmen = Array.from({ length: anzahl + 1 }, () => [seite, seite, 0, 0]);
  for (let i = 0; i < n; i++) {
    const r = rahmen[karte[i]], x = i % seite, y = (i / seite) | 0;
    if (x < r[0]) r[0] = x;
    if (y < r[1]) r[1] = y;
    if (x > r[2]) r[2] = x;
    if (y > r[3]) r[3] = y;
  }
  return { karte, anzahl, rahmen };
}
if (typeof module !== 'undefined') module.exports = { findeFlaechen };
