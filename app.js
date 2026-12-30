{
  const SEITE = 1800; // Auflösung des Blatts in Pixeln
  const FARBEN = [
    ['Rot', '#e3262e'], ['Orange', '#f57c1f'], ['Gelb', '#ffd21f'], ['Hellgrün', '#9bd13c'],
    ['Grün', '#2f9e44'], ['Türkis', '#1fc2b4'], ['Hellblau', '#6cc5f5'], ['Blau', '#2463d1'],
    ['Lila', '#7b3fc4'], ['Flieder', '#c79be8'], ['Pink', '#ee3f9b'], ['Rosa', '#ffb0cb'],
    ['Hautfarbe', '#f7c9a3'], ['Braun', '#8a5230'], ['Grau', '#9aa0a6'], ['Weiß', '#ffffff'],
  ];
  const blatt = document.getElementById('blatt');
  const farbe = document.getElementById('farbe').getContext('2d');
  const linien = document.getElementById('linien').getContext('2d', { willReadFrequently: true });
  const stifte = document.getElementById('stifte');
  let gewaehlt = FARBEN[0][1];
  let flaechen;

  function ladeMotiv(name) {
    for (const g of [farbe, linien]) { g.canvas.width = g.canvas.height = SEITE; }
    linien.fillStyle = '#fff';
    linien.fillRect(0, 0, SEITE, SEITE);
    linien.save();
    linien.scale(SEITE / 1000, SEITE / 1000);
    linien.lineWidth = 5;
    linien.lineJoin = linien.lineCap = 'round';
    linien.strokeStyle = '#000';
    MOTIVE[name](linien);
    linien.restore();
    const bild = linien.getImageData(0, 0, SEITE, SEITE), p = bild.data;
    flaechen = findeFlaechen(p, SEITE);
    // Weiß wird durchsichtig, übrig bleibt nur die geglättete schwarze Linie.
    for (let i = 0; i < p.length; i += 4) { p[i + 3] = 255 - p[i]; p[i] = p[i + 1] = p[i + 2] = 0; }
    linien.putImageData(bild, 0, 0);
  }

  function fuelle(e) {
    const r = blatt.getBoundingClientRect();
    const x = Math.floor((e.clientX - r.left) / r.width * SEITE);
    const y = Math.floor((e.clientY - r.top) / r.height * SEITE);
    if (x < 0 || y < 0 || x >= SEITE || y >= SEITE) return;
    const nr = flaechen.karte[y * SEITE + x];
    const [x0, y0, x1, y1] = flaechen.rahmen[nr];
    const b = x1 - x0 + 1, h = y1 - y0 + 1;
    const bild = farbe.getImageData(x0, y0, b, h), ziel = new Uint32Array(bild.data.buffer);
    const c = parseInt(gewaehlt.slice(1), 16);
    const wert = (255 << 24 | (c & 255) << 16 | (c & 0xff00) | c >> 16) >>> 0;
    for (let j = 0; j < h; j++) {
      const zeile = (y0 + j) * SEITE + x0;
      for (let i = 0; i < b; i++) if (flaechen.karte[zeile + i] === nr) ziel[j * b + i] = wert;
    }
    farbe.putImageData(bild, x0, y0);
  }

  // Stift und Maus füllen sofort. Ein Finger füllt erst beim Loslassen und nur bei
  // einem kurzen, einzelnen Tipp, damit der aufliegende Handballen nichts ausmalt.
  const finger = new Map();
  let stiftZeit = -Infinity;
  blatt.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch') {
      if (e.button !== 0) return;
      stiftZeit = e.timeStamp;
      for (const f of finger.values()) f.gueltig = false;
      fuelle(e);
      return;
    }
    const allein = finger.size === 0;
    for (const f of finger.values()) f.gueltig = false;
    finger.set(e.pointerId, { x: e.clientX, y: e.clientY, zeit: e.timeStamp, gueltig: allein && e.timeStamp - stiftZeit > 700 });
  });
  addEventListener('pointerup', e => {
    if (e.pointerType === 'pen') stiftZeit = e.timeStamp;
    const f = finger.get(e.pointerId);
    finger.delete(e.pointerId);
    if (f && f.gueltig && e.timeStamp - f.zeit < 600 && Math.hypot(e.clientX - f.x, e.clientY - f.y) < 20) fuelle(e);
  });
  addEventListener('pointercancel', e => finger.delete(e.pointerId));

  // Kein Scrollen, kein Zoomen; hält auch die Handschrifterkennung von iPadOS fern.
  for (const art of ['touchmove', 'gesturestart', 'dblclick', 'contextmenu'])
    document.addEventListener(art, e => e.preventDefault(), { passive: false });

  function waehle(knopf) {
    gewaehlt = knopf.dataset.farbe;
    for (const k of stifte.children) k.setAttribute('aria-checked', k === knopf);
  }
  for (const [name, wert] of FARBEN) {
    const k = document.createElement('button');
    k.className = 'stift';
    k.dataset.farbe = wert;
    k.setAttribute('role', 'radio');
    k.setAttribute('aria-label', name);
    k.style.setProperty('--c', wert);
    k.append(document.createElement('i'));
    k.addEventListener('pointerdown', () => waehle(k));
    k.addEventListener('click', () => waehle(k));
    stifte.append(k);
  }
  waehle(stifte.firstChild);
  ladeMotiv('mandala1');
}
