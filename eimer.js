// Fülleimer: füllt die zusammenhängende gleichfarbige Fläche um einen Punkt.
// Liefert einen Fleck, der sich beim Rückgängigmachen ohne neue Suche wieder auftragen
// lässt: volle Zeilenstücke [y, von, bis] und einzeln gemischte Randpixel.
function sucheFleck(bild, x, y, farbe) {
  const { data: d, width: b, height: h } = bild, TOLERANZ = 32;
  const s = (y * b + x) * 4, r = d[s], g = d[s + 1], bl = d[s + 2];
  const c = parseInt(farbe.slice(1), 16), nr = c >> 16, ng = c >> 8 & 255, nb = c & 255;
  if (r === nr && g === ng && bl === nb) return null;
  const innen = new Uint8Array(b * h);
  const passt = p => { const i = p * 4; return !innen[p] && Math.abs(d[i] - r) <= TOLERANZ && Math.abs(d[i + 1] - g) <= TOLERANZ && Math.abs(d[i + 2] - bl) <= TOLERANZ; };

  const stapel = [y * b + x], stuecke = [];
  let oben = y, unten = y, links = x, rechts = x;
  while (stapel.length) {
    const p = stapel.pop();
    if (!passt(p)) continue;
    const zeile = Math.floor(p / b) * b;
    let von = p, bis = p;
    while (von > zeile && passt(von - 1)) von--;
    while (bis < zeile + b - 1 && passt(bis + 1)) bis++;
    innen.fill(1, von, bis + 1);
    const py = zeile / b;
    stuecke.push(py, von - zeile, bis - zeile);
    if (py < oben) oben = py;
    if (py > unten) unten = py;
    if (von - zeile < links) links = von - zeile;
    if (bis - zeile > rechts) rechts = bis - zeile;
    for (const n of [-b, b]) {
      if (zeile + n < 0 || zeile + n >= b * h) continue;
      let offen = false;
      for (let q = von + n; q <= bis + n; q++) {
        const t = passt(q);
        if (t && !offen) stapel.push(q);
        offen = t;
      }
    }
  }

  // Striche haben weiche Kanten. Zwei Pixel weit wird der Anteil der alten Farbe
  // durch die neue ersetzt, sonst bliebe ein heller Saum zwischen Fläche und Strich.
  links = Math.max(0, links - 2); oben = Math.max(0, oben - 2);
  rechts = Math.min(b - 1, rechts + 2); unten = Math.min(h - 1, unten + 2);
  const abstand = i => Math.abs(d[i] - r) + Math.abs(d[i + 1] - g) + Math.abs(d[i + 2] - bl);
  const rand = [];
  for (let runde = 1; runde <= 2; runde++) {
    for (let py = oben; py <= unten; py++) for (let px = links; px <= rechts; px++) {
      const p = py * b + px;
      if (innen[p]) continue;
      if (!((px > 0 && innen[p - 1] === runde) || (px < b - 1 && innen[p + 1] === runde) || (py > 0 && innen[p - b] === runde) || (py < h - 1 && innen[p + b] === runde))) continue;
      innen[p] = runde + 1;
      let weit = 1;
      for (let j = Math.max(0, py - 2); j <= Math.min(h - 1, py + 2); j++)
        for (let i = Math.max(0, px - 2); i <= Math.min(b - 1, px + 2); i++) weit = Math.max(weit, abstand((j * b + i) * 4));
      const i = p * 4, t = 1 - abstand(i) / weit;
      if (t < .02) continue;
      const misch = (alt, start, neu) => Math.max(0, Math.min(255, Math.round(alt + t * (neu - start))));
      rand.push(px, py, misch(d[i], r, nr) | misch(d[i + 1], g, ng) << 8 | misch(d[i + 2], bl, nb) << 16);
    }
  }
  return { links, oben, breite: rechts - links + 1, hoehe: unten - oben + 1, farbe: nr | ng << 8 | nb << 16, stuecke: Int32Array.from(stuecke), rand: Int32Array.from(rand) };
}

function trageFleckAuf(ctx, f) {
  const bild = ctx.getImageData(f.links, f.oben, f.breite, f.hoehe);
  const ziel = new Uint32Array(bild.data.buffer), DECKEND = 0xff000000;
  for (let i = 0; i < f.stuecke.length; i += 3) {
    const z = (f.stuecke[i] - f.oben) * f.breite - f.links;
    ziel.fill((f.farbe | DECKEND) >>> 0, z + f.stuecke[i + 1], z + f.stuecke[i + 2] + 1);
  }
  for (let i = 0; i < f.rand.length; i += 3) ziel[(f.rand[i + 1] - f.oben) * f.breite + f.rand[i] - f.links] = (f.rand[i + 2] | DECKEND) >>> 0;
  ctx.putImageData(bild, f.links, f.oben);
}
