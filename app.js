{
  const SEITE = 1800;               // Motive: Auflösung des Blatts in Pixeln
  const PIXEL = 3.2e6;              // freies Blatt: so viele Bildpunkte bei einem neuen Blatt
  const PIXEL_MAX = 4.2e6;          // so weit darf ein altes Blatt wachsen
  const MAX_SCHRITTE = 30;          // so oft geht Rückgängig
  const FARBEN = [
    ['Rot', '#e3262e'], ['Orange', '#f57c1f'], ['Gelb', '#ffd21f'], ['Hellgrün', '#9bd13c'],
    ['Grün', '#2f9e44'], ['Türkis', '#1fc2b4'], ['Hellblau', '#6cc5f5'], ['Blau', '#2463d1'],
    ['Lila', '#7b3fc4'], ['Flieder', '#c79be8'], ['Pink', '#ee3f9b'], ['Rosa', '#ffb0cb'],
    ['Hautfarbe', '#f7c9a3'], ['Braun', '#8a5230'], ['Grau', '#9aa0a6'], ['Weiß', '#ffffff'],
  ];
  const $ = id => document.getElementById(id);
  const blatt = $('blatt'), stifte = $('stifte');
  const farbe = $('farbe').getContext('2d', { willReadFrequently: true });
  const schicht = $('schicht').getContext('2d', { willReadFrequently: true }); // Freihand im Motiv
  const linien = $('linien').getContext('2d', { willReadFrequently: true });

  let gewaehlt = FARBEN[0][1], freieWahl = gewaehlt, staerke = 24, radiert = false, eimer = false, spiegel = 1;
  let offen = null; // das geöffnete Bild: motivBlatt(...) oder freiesBlatt(...)

  const groesse = (g, b, h) => { g.canvas.width = b; g.canvas.height = h; };
  const neuesCanvas = (b, h) => { const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); groesse(g, b, h); return g; };

  // ---------- Ausmalen ----------

  // Ein Motiv hat drei Lagen: unten die gefüllten Flächen, darüber die Freihand-Striche,
  // oben die schwarzen Linien. So bleibt beides erhalten, egal in welcher Reihenfolge gemalt wird.
  function motivBlatt(motiv, stand, alteStriche) {
    groesse(farbe, SEITE, SEITE); groesse(schicht, SEITE, SEITE); groesse(linien, SEITE, SEITE);
    zeichneMotiv(motiv, linien, SEITE);
    const bild = linien.getImageData(0, 0, SEITE, SEITE), p = bild.data;
    const flaechen = findeFlaechen(p, SEITE), { karte, rahmen } = flaechen;
    const zahlen = motiv.farben && zahlenfelder(motiv, flaechen, p);
    // Weiß wird durchsichtig, übrig bleibt nur die geglättete schwarze Linie.
    for (let i = 0; i < p.length; i += 4) { p[i + 3] = 255 - p[i]; p[i] = p[i + 1] = p[i + 2] = 0; }
    linien.putImageData(bild, 0, 0);

    const gefuellt = new Map(); // Fläche -> [x, y, farbe], x und y von 0 bis 1
    // Schritte fürs Rückgängig: Striche aus pinsel() oder { vorher: [[fläche, eintrag]], leeren }
    const schritte = [];
    const grund = neuesCanvas(SEITE, SEITE); // Striche, die nicht mehr rückgängig gemacht werden können
    let grundLeer = !alteStriche;
    if (alteStriche) { grund.drawImage(alteStriche, 0, 0); schicht.drawImage(alteStriche, 0, 0); }
    const wische = g => g.clearRect(0, 0, SEITE, SEITE);
    function neuZeichnen() {
      if (zahlen) return zeigeZahlen();
      wische(schicht);
      schicht.drawImage(grund.canvas, 0, 0);
      for (const s of schritte) if (s.leeren) wische(schicht); else if (s.punkte) ganz(schicht, s);
    }
    function ohneStriche() {
      const ab = schritte.findLastIndex(s => s.leeren);
      return (ab >= 0 || grundLeer) && !schritte.slice(ab + 1).some(s => s.punkte && !s.radiert);
    }

    function male(nr, eintrag) {
      const wert = eintrag ? eintrag[2] : '#ffffff';
      if (eintrag && wert !== '#ffffff') gefuellt.set(nr, eintrag); else gefuellt.delete(nr);
      const [x0, y0, x1, y1] = rahmen[nr], b = x1 - x0 + 1, h = y1 - y0 + 1;
      const teil = farbe.getImageData(x0, y0, b, h), ziel = new Uint32Array(teil.data.buffer);
      const c = parseInt(wert.slice(1), 16);
      const rgba = (255 << 24 | (c & 255) << 16 | (c & 0xff00) | c >> 16) >>> 0;
      for (let j = 0; j < h; j++) {
        const zeile = (y0 + j) * SEITE + x0;
        for (let i = 0; i < b; i++) if (karte[zeile + i] === nr) ziel[j * b + i] = rgba;
      }
      farbe.putImageData(teil, x0, y0);
    }
    function merke(schritt) {
      schritte.push(schritt);
      if (schritte.length > MAX_SCHRITTE) {
        const alt = schritte.shift();
        if (alt.leeren) { wische(grund); grundLeer = true; }
        if (alt.punkte) { ganz(grund, alt); if (!alt.radiert) grundLeer = false; }
      }
      geaendert();
    }
    const flaeche = (x, y) => karte[Math.min(SEITE - 1, Math.floor(y * SEITE)) * SEITE + Math.min(SEITE - 1, Math.floor(x * SEITE))];

    // Ein Punkt sicher innerhalb der Fläche: Mitte des längsten Stücks auf ihrer mittleren Zeile
    function punktIn(nr) {
      const [x0, y0, x1, y1] = rahmen[nr], y = (y0 + y1) >> 1;
      let bestX = x0, best = 0, lauf = 0;
      for (let x = x0; x <= x1 + 1; x++) {
        if (x <= x1 && karte[y * SEITE + x] === nr) { lauf++; continue; }
        if (lauf > best) { best = lauf; bestX = x - 1 - (lauf >> 1); }
        lauf = 0;
      }
      return [(bestX + .5) / SEITE, (y + .5) / SEITE];
    }

    // Gespeichert sind Tipp-Punkte statt Flächennummern: das übersteht kleine Änderungen am Motiv.
    for (const e of stand?.punkte ?? []) male(flaeche(e[0], e[1]), e);

    // Malen nach Zahlen: offene Felder zeigen ihre Zahl, die der gewählten Farbe hervorgehoben.
    function zeigeZahlen() {
      wische(schicht);
      schicht.textAlign = 'center'; schicht.textBaseline = 'middle';
      const offeneFelder = motiv.farben.map(() => 0);
      for (const { nr, zahl, x, y, platz } of zahlen) {
        if (gefuellt.has(nr)) continue;
        offeneFelder[zahl - 1]++;
        const an = motiv.farben[zahl - 1][1] === gewaehlt, r = Math.min(platz * .92, 34);
        if (an) { schicht.fillStyle = '#1f5f6b'; schicht.beginPath(); schicht.arc(x, y, r, 0, Math.PI * 2); schicht.fill(); }
        schicht.fillStyle = an ? '#fff' : '#5b6266';
        schicht.font = `700 ${Math.round(r * (zahl > 9 ? 1.15 : 1.4))}px system-ui, sans-serif`;
        schicht.fillText(zahl, x, y + r * .06);
      }
      for (const k of stifte.children) k.toggleAttribute('data-fertig', !offeneFelder[k.dataset.zahl - 1]);
      return offeneFelder;
    }
    // Winzige Felder ohne Platz für eine Zahl sind von Anfang an fertig.
    if (zahlen) for (const f of zahlen.winzig) { male(f.nr, [0, 0, motiv.farben[f.zahl - 1][1]]); gefuellt.delete(f.nr); }

    return {
      id: motiv.id, name: motiv.name, seiten: 1, farben: motiv.farben,
      farbeGewaehlt() { if (zahlen) zeigeZahlen(); },
      naechsteFarbe() { const n = zeigeZahlen().findIndex(n => n > 0); return motiv.farben[Math.max(0, n)][1]; },
      tippe(x, y) {
        const getippt = flaeche(x, y);
        if (zahlen) {
          const feld = zahlen.find(f => f.nr === getippt);
          if (!feld || gefuellt.has(getippt)) return;
          if (motiv.farben[feld.zahl - 1][1] !== gewaehlt) return wackle(feld.zahl);
          male(getippt, [x, y, gewaehlt]);
          merke({ vorher: [[getippt, undefined]] });
          if (zeigeZahlen().every(n => n === 0)) feiere();
          return;
        }
        const neu = zwillinge(flaechen, getippt, spiegel, SEITE, motiv.id.startsWith('mandala')).filter(nr => (gefuellt.get(nr)?.[2] ?? '#ffffff') !== gewaehlt);
        if (!neu.length) return;
        const vorher = neu.map(nr => [nr, gefuellt.get(nr)]);
        for (const nr of neu) male(nr, [...(nr === getippt ? [x, y] : punktIn(nr)), gewaehlt]);
        merke({ vorher });
      },
      kannZurueck: () => schritte.length > 0,
      zurueck() {
        const s = schritte.pop();
        for (const [nr, e] of s.vorher ?? []) male(nr, e);
        if (s.punkte || s.leeren || zahlen) neuZeichnen();
        geaendert();
      },
      ...pinsel(schicht, true, neuZeichnen, merke),
      leere() {
        if (!gefuellt.size && ohneStriche()) return;
        const vorher = [...gefuellt];
        for (const [nr] of vorher) male(nr);
        wische(schicht);
        merke({ vorher, leeren: true });
        if (zahlen) zeigeZahlen();
      },
      istLeer: () => gefuellt.size === 0 && ohneStriche(),
      stand: () => ({ art: 'motiv', punkte: [...gefuellt.values()], blob: ohneStriche() ? undefined : alsBlob(schicht.canvas) }),
    };
  }

  // ---------- Malen nach Zahlen ----------

  // Zu jedem Feld die Zahl und der Punkt, an dem sie steht. Die richtige Farbe
  // kommt aus derselben Zeichnung, einmal bunt gezeichnet.
  function zahlenfelder(motiv, flaechen, pixel) {
    const klein = SEITE / 2, g = neuesCanvas(klein, klein);
    zeichneMotiv(motiv, g, klein, true);
    const bunt = g.getImageData(0, 0, klein, klein).data, felder = [];
    felder.winzig = [];
    const rgb = motiv.farben.map(([, wert]) => parseInt(wert.slice(1), 16));
    findeMitten(flaechen, pixel, SEITE).forEach(([x, y, platz], nr) => {
      if (!nr) return;
      const i = ((y >> 1) * klein + (x >> 1)) * 4;
      const zahl = rgb.indexOf(bunt[i] << 16 | bunt[i + 1] << 8 | bunt[i + 2]) + 1;
      if (zahl) (platz < 11 ? felder.winzig : felder).push({ nr, zahl, x, y, platz });
    });
    return felder;
  }
  function wackle(zahl) {
    const k = stifte.children[zahl - 1];
    k.classList.remove('wackelt'); void k.offsetWidth; k.classList.add('wackelt');
  }
  function feiere() {
    const f = document.createElement('div');
    f.className = 'feier';
    for (let i = 0; i < 40; i++) {
      const p = document.createElement('i');
      p.style.cssText = `left:${Math.random() * 100}%;background:${FARBEN[i % 13][1]};animation-delay:${Math.random() * .8}s`;
      f.append(p);
    }
    blatt.append(f);
    setTimeout(() => f.remove(), 3500);
  }

  // ---------- Freies Malen ----------

  // Spiegelungen um die Blattmitte als [a, b, c, d]: halb nimmt die ersten 2, viertel 4, achtel alle 8.
  const SPIEGELUNGEN = [[1, 0, 0, 1], [-1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, -1], [0, 1, 1, 0], [0, -1, 1, 0], [0, 1, -1, 0], [0, -1, -1, 0]];
  function gespiegelt(g, { teile, durch }, zeichne) {
    g.globalCompositeOperation = durch ? 'destination-out' : 'source-over';
    const x = g.canvas.width / 2, y = g.canvas.height / 2;
    for (let i = 0; i < teile; i++) {
      const [a, b, c, d] = SPIEGELUNGEN[i];
      g.setTransform(a, b, c, d, x - a * x - c * y, y - b * x - d * y);
      zeichne();
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
  }

  // Zeichnet den Abschnitt eines Strichs, der am Punkt i endet. Der Strich läuft
  // als Kurve durch die Mitten zwischen den Punkten, das glättet Ecken.
  function abschnitt(g, s, i) { gespiegelt(g, s, () => stueck(g, s, i)); }
  function stueck(g, s, i) {
    const p = s.punkte, a = p[i], breite = q => s.breite * (.35 + 1.3 * q[2]);
    g.strokeStyle = g.fillStyle = s.farbe;
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    if (i === 0) { g.arc(a[0], a[1], breite(a) / 2, 0, Math.PI * 2); g.fill(); return; }
    const b = p[i - 1], c = p[Math.max(0, i - 2)];
    g.lineWidth = (breite(a) + breite(b)) / 2;
    g.moveTo((c[0] + b[0]) / 2, (c[1] + b[1]) / 2);
    g.quadraticCurveTo(b[0], b[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    g.stroke();
  }
  function strichende(g, s) {
    const n = s.punkte.length;
    if (n < 2) return;
    const a = s.punkte[n - 1], b = s.punkte[n - 2];
    gespiegelt(g, s, () => { g.beginPath(); g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.lineTo(a[0], a[1]); g.stroke(); });
  }
  // Freihand auf der Zeichenfläche g. "durch" heißt: der Radierer macht durchsichtig statt weiß.
  function pinsel(g, durch, neuZeichnen, merke) {
    let aktuell = null;
    return {
      beginne(x, y, druck) {
        aktuell = {
          farbe: radiert ? '#ffffff' : gewaehlt, breite: radiert ? staerke * 2 : staerke, teile: spiegel,
          radiert, durch: durch && radiert, punkte: [[x * g.canvas.width, y * g.canvas.height, druck]],
        };
        abschnitt(g, aktuell, 0);
      },
      weiter(x, y, druck) {
        const p = aktuell.punkte, l = p.at(-1);
        x *= g.canvas.width; y *= g.canvas.height;
        if (Math.hypot(x - l[0], y - l[1]) < 1.5) return;
        p.push([x, y, l[2] * .7 + druck * .3]);
        abschnitt(g, aktuell, p.length - 1);
      },
      beende() { if (!aktuell) return; strichende(g, aktuell); const s = aktuell; aktuell = null; merke(s); },
      verwirf() { if (!aktuell) return; aktuell = null; neuZeichnen(); },
      malt: () => !!aktuell,
    };
  }
  async function ladeBild(blob) {
    const url = URL.createObjectURL(await blob), bild = new Image();
    try { bild.src = url; await bild.decode(); return bild; } finally { URL.revokeObjectURL(url); }
  }
  const alsBlob = canvas => new Promise((gut, schlecht) => canvas.toBlob(x => x ? gut(x) : schlecht(new Error('Bild zu groß')), 'image/png'));
  function weiss(g) { g.fillStyle = '#fff'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); }
  function ganz(g, s) {
    if (s.leeren) return weiss(g);
    if (s.flecken) { for (const f of s.flecken) trageFleckAuf(g, f); return; }
    for (let i = 0; i < s.punkte.length; i++) abschnitt(g, s, i);
    strichende(g, s);
  }

  // Größe des Blatts, damit es den Platz (Breite durch Höhe) ausfüllt. Ein altes Blatt
  // behält seinen Inhalt und bekommt höchstens rundum Rand dazu, solange das Gerät
  // so gehalten wird wie beim Malen.
  function blattGroesse(stand, platz) {
    const gerade = n => 2 * Math.round(n / 2);
    if (!stand) return [gerade(Math.sqrt(PIXEL * platz)), gerade(Math.sqrt(PIXEL / platz))];
    const { b, h } = stand, alt = b / h;
    let neu = [b, h];
    if (b > h === platz > 1) {
      if (platz > alt * 1.03) neu = [gerade(h * platz), h];
      else if (platz < alt / 1.03) neu = [b, gerade(b / platz)];
    }
    return neu[0] * neu[1] > PIXEL_MAX ? [b, h] : neu;
  }
  // Farbe des Bildrands, falls er ringsum einfarbig ist, sonst Weiß
  function randfarbe(bild, b, h) {
    const g = neuesCanvas(b, h);
    weiss(g);
    g.drawImage(bild, 0, 0);
    let erste = null;
    for (const r of [[0, 0, b, 1], [0, h - 1, b, 1], [0, 0, 1, h], [b - 1, 0, 1, h]]) {
      const d = g.getImageData(...r).data;
      erste ??= [d[0], d[1], d[2]];
      for (let i = 0; i < d.length; i++) if (i % 4 < 3 && Math.abs(d[i] - erste[i % 4]) > 6) return '#fff';
    }
    return `rgb(${erste})`;
  }

  async function freiesBlatt(id, stand, platz) {
    const [b, h] = blattGroesse(stand, platz);
    // "grund" ist alles, was nicht mehr rückgängig gemacht werden kann.
    const grund = neuesCanvas(b, h);
    weiss(grund);
    if (stand) {
      const bild = await ladeBild(stand.blob);
      if (b !== stand.b || h !== stand.h) { grund.fillStyle = randfarbe(bild, stand.b, stand.h); grund.fillRect(0, 0, b, h); }
      grund.drawImage(bild, Math.round((b - stand.b) / 2), Math.round((h - stand.h) / 2));
    }
    const striche = [];
    let leerAmGrund = !stand;

    function neuZeichnen() { farbe.drawImage(grund.canvas, 0, 0); for (const s of striche) ganz(farbe, s); }
    function merke(s) {
      striche.push(s);
      if (striche.length > MAX_SCHRITTE) { const alt = striche.shift(); ganz(grund, alt); leerAmGrund = !!alt.leeren; }
      geaendert();
    }
    const istLeer = () => striche.length ? !!striche.at(-1).leeren : leerAmGrund;

    return {
      id, name: 'Freies Blatt', seiten: b / h, frei: true,
      zeige() { groesse(farbe, b, h); groesse(linien, 1, 1); groesse(schicht, 1, 1); neuZeichnen(); },
      // Fülleimer: gespiegelt so, als würde in jedem Teil an der passenden Stelle getippt
      tippe(x, y) {
        const flecken = [];
        for (const [a, bb, c, d] of SPIEGELUNGEN.slice(0, spiegel)) {
          const dx = x * b - b / 2, dy = y * h - h / 2;
          const px = Math.floor(b / 2 + a * dx + c * dy), py = Math.floor(h / 2 + bb * dx + d * dy);
          if (px < 0 || py < 0 || px >= b || py >= h) continue;
          const f = sucheFleck(farbe.getImageData(0, 0, b, h), px, py, gewaehlt);
          if (f) { trageFleckAuf(farbe, f); flecken.push(f); }
        }
        if (flecken.length) merke({ flecken });
      },
      ...pinsel(farbe, false, neuZeichnen, merke),
      kannZurueck: () => striche.length > 0,
      zurueck() { striche.pop(); neuZeichnen(); geaendert(); },
      leere() { if (istLeer()) return; weiss(farbe); merke({ leeren: true }); },
      istLeer,
      stand: () => ({ art: 'frei', b, h, blob: alsBlob(farbe.canvas) }),
    };
  }

  // ---------- Speichern und Sichern ----------

  let wartet = 0, gesichert = Promise.resolve(); // gesichert: das letzte Speichern ist fertig
  function geaendert() {
    $('rueckgaengig').disabled = !offen?.kannZurueck();
    clearTimeout(wartet);
    wartet = setTimeout(speichere, 1000);
  }
  function speichere() {
    if (!wartet || !offen) return;
    clearTimeout(wartet);
    if (offen.malt?.()) { wartet = setTimeout(speichere, 1000); return; } // nicht mitten im Strich
    wartet = 0;
    if (offen.istLeer()) { gesichert = Promise.resolve(speicher.loesche(offen.id)).catch(() => {}); return; }
    gesichert = speicher.sichere({ id: offen.id, zeit: Date.now(), bild: zusammen(480).toDataURL('image/jpeg', .85), ...offen.stand() })
      .catch(e => console.warn('Speichern fehlgeschlagen', e));
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { offen?.beende?.(); speichere(); } });
  addEventListener('pagehide', speichere);

  // Farbe und Linien als ein Bild, längste Seite in Pixeln
  function zusammen(laenge) {
    const { width: b, height: h } = farbe.canvas, f = laenge / Math.max(b, h);
    const g = neuesCanvas(Math.round(b * f), Math.round(h * f));
    weiss(g);
    g.imageSmoothingQuality = 'high';
    g.drawImage(farbe.canvas, 0, 0, g.canvas.width, g.canvas.height);
    if (!offen.frei) for (const lage of [schicht, linien]) g.drawImage(lage.canvas, 0, 0, g.canvas.width, g.canvas.height);
    return g.canvas;
  }
  // Ohne Warten bis share(): Safari erlaubt das Teilen nur direkt nach dem Antippen.
  async function sichereBild() {
    const url = zusammen(Math.max(farbe.canvas.width, farbe.canvas.height)).toDataURL('image/png');
    const bytes = Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0));
    const datei = new File([bytes], offen.name.toLowerCase().replaceAll(' ', '-') + '.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [datei] })) {
      try { await navigator.share({ files: [datei] }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(datei);
    a.download = datei.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  // ---------- Eingabe auf dem Blatt ----------

  const ort = e => { const r = blatt.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  const druck = e => e.pointerType === 'pen' && e.pressure > 0 ? Math.min(1, e.pressure) : .5;
  const finger = new Map();
  let stiftZeit = -Infinity, stiftBenutzt = false, maltMit = null;

  blatt.addEventListener('pointerdown', e => {
    if (!offen || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const [x, y] = ort(e), touch = e.pointerType === 'touch';
    if (e.pointerType === 'pen') { stiftZeit = e.timeStamp; stiftBenutzt = true; }
    if (offen.frei && eimer && touch && stiftBenutzt) return;
    if (!eimer) {
      // Der Stift hat Vorrang: ein Strich, den der Handballen begonnen hat, verschwindet.
      if (touch && (stiftBenutzt || maltMit !== null)) return;
      if (maltMit !== null) offen.verwirf();
      maltMit = e.pointerId;
      try { blatt.setPointerCapture(e.pointerId); } catch { }
      offen.beginne(x, y, druck(e));
      return;
    }
    // Ausmalen und Fülleimer: Stift und Maus füllen sofort. Ein Finger füllt erst beim Loslassen und nur
    // bei einem kurzen, einzelnen Tipp, damit der aufliegende Handballen nichts ausmalt.
    const allein = finger.size === 0;
    for (const f of finger.values()) f.gueltig = false;
    if (!touch) return offen.tippe(x, y);
    finger.set(e.pointerId, { x: e.clientX, y: e.clientY, zeit: e.timeStamp, gueltig: allein && e.timeStamp - stiftZeit > 700 });
  });
  addEventListener('pointermove', e => {
    if (e.pointerId !== maltMit || !offen?.malt?.()) return;
    const alle = e.getCoalescedEvents?.() ?? [];
    for (const t of alle.length ? alle : [e]) offen.weiter(...ort(t), druck(t));
  });
  addEventListener('pointerup', e => {
    if (e.pointerType === 'pen') stiftZeit = e.timeStamp;
    if (e.pointerId === maltMit) { maltMit = null; offen?.beende?.(); }
    const f = finger.get(e.pointerId);
    finger.delete(e.pointerId);
    if (f?.gueltig && offen && eimer && e.timeStamp - f.zeit < 600 && Math.hypot(e.clientX - f.x, e.clientY - f.y) < 20) offen.tippe(...ort(e));
  });
  addEventListener('pointercancel', e => {
    finger.delete(e.pointerId);
    if (e.pointerId === maltMit) { maltMit = null; if (e.pointerType === 'touch') offen?.verwirf?.(); else offen?.beende?.(); }
  });
  // Kein Scrollen und Zoomen beim Malen; hält auch die Handschrifterkennung von iPadOS fern.
  $('malen').addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  for (const art of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(art, e => e.preventDefault(), { passive: false });

  // ---------- Palette und Werkzeuge ----------

  // Knöpfe reagieren auf das Abheben von Finger oder Stift, nicht auf "click": Der Pencil
  // wackelt beim Tippen immer ein wenig, und Safari meldet dann oft keinen Klick.
  // "click" bleibt für Maus und Tastatur.
  function antippen(knopf, tu) {
    knopf.addEventListener('touchend', e => {
      e.preventDefault(); // sonst folgt zusätzlich ein Klick
      const t = e.changedTouches[0], r = knopf.getBoundingClientRect(), rand = 12;
      const drauf = t.clientX > r.left - rand && t.clientX < r.right + rand && t.clientY > r.top - rand && t.clientY < r.bottom + rand;
      if (drauf && !knopf.disabled) tu();
    }, { passive: false });
    knopf.addEventListener('click', tu);
  }

  function zeigeWahl() {
    for (const k of stifte.children) k.setAttribute('aria-checked', !radiert && k.dataset.farbe === gewaehlt);
    for (const k of $('staerken').children) k.setAttribute('aria-checked', !eimer && +k.dataset.staerke === staerke);
    $('radierer').setAttribute('aria-pressed', radiert);
    $('eimer').setAttribute('aria-pressed', eimer);
    $('hilfslinien').toggleAttribute('hidden', !offen?.frei && eimer);
    $('spiegel').setAttribute('aria-pressed', spiegel > 1);
    $('spiegel').setAttribute('aria-label', 'Spiegeln: ' + { 1: 'aus', 2: 'halb', 4: 'viertel', 8: 'achtel' }[spiegel]);
    $('spiegel').dataset.teile = $('hilfslinien').dataset.teile = spiegel;
  }
  // Ohne nummeriert: die 16 Standardfarben. Mit: nur die Farben des Bildes samt Zahl.
  let palette = null;
  function baueStifte(farben, nummeriert) {
    if (palette === farben) return;
    palette = farben;
    stifte.replaceChildren(...farben.map(([name, wert], i) => stift(name, wert, nummeriert && i + 1)));
    stifte.style.setProperty('--n', farben.length);
  }
  function stift(name, wert, zahl) {
    const k = document.createElement('button');
    k.className = 'stift';
    k.dataset.farbe = wert;
    k.setAttribute('role', 'radio');
    k.setAttribute('aria-label', name);
    k.style.setProperty('--c', wert);
    const holz = document.createElement('i');
    if (zahl) {
      k.dataset.zahl = zahl;
      k.setAttribute('aria-label', `${zahl}: ${name}`);
      const schild = document.createElement('b');
      schild.textContent = zahl;
      holz.append(schild);
    }
    k.append(holz);
    for (const art of ['pointerdown', 'click']) k.addEventListener(art, () => { gewaehlt = wert; if (!zahl) freieWahl = wert; radiert = false; zeigeWahl(); offen?.farbeGewaehlt?.(); });
    return k;
  }
  for (const k of $('staerken').children) antippen(k, () => { staerke = +k.dataset.staerke; eimer = false; zeigeWahl(); });
  antippen($('spiegel'), () => { spiegel = spiegel === 8 ? 1 : spiegel * 2; zeigeWahl(); });
  antippen($('radierer'), () => { radiert = !radiert; eimer = false; zeigeWahl(); });
  antippen($('eimer'), () => { eimer = !eimer; radiert = false; zeigeWahl(); });
  antippen($('rueckgaengig'), () => { if (offen?.kannZurueck() && !offen.malt?.()) offen.zurueck(); });
  antippen($('teilen'), sichereBild);
  antippen($('zurueck'), () => { location.hash = ''; });

  let halten = 0;
  const loslassen = () => { clearTimeout(halten); $('neu').classList.remove('haelt'); };
  $('neu').addEventListener('pointerdown', () => {
    loslassen();
    $('neu').classList.add('haelt');
    halten = setTimeout(() => { loslassen(); if (!offen?.malt?.()) offen?.leere(); }, 900);
  });
  for (const art of ['pointerup', 'pointercancel', 'pointerleave']) $('neu').addEventListener(art, loslassen);

  // ---------- Startseite ----------

  function karte(id, name, inhalt) {
    const k = document.createElement('button');
    k.className = 'karte';
    k.setAttribute('aria-label', name);
    k.dataset.id = id;
    k.append(inhalt);
    k.addEventListener('click', () => { location.hash = id === 'neu' ? 'blatt-' + Date.now() : id; });
    return k;
  }
  const vorlagen = new Map(); // gezeichnete Vorschaubilder der unberührten Motive
  function vorschau(id, motiv) {
    const stand = speicher.bilder.get(id);
    if (stand) { const i = new Image(); i.alt = ''; i.src = stand.bild; return i; }
    if (!vorlagen.has(id)) { const g = neuesCanvas(480, 480); zeichneMotiv(motiv, g, 480); vorlagen.set(id, g.canvas); }
    return vorlagen.get(id);
  }
  function zeigeStart() {
    const leer = document.createElement('div');
    leer.innerHTML = '<svg viewBox="0 0 100 100" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M12 78C22 52 32 52 34 66S46 84 54 68" stroke="#ee3f9b" stroke-width="7"/><path d="m56 66 4-17 24-24 13 13-24 24Z" fill="#ffd21f"/><path d="m56 66 4-17 13 13Z" fill="#f0cfa0"/><path d="m84 25 13 13" stroke="#e3262e" stroke-width="7"/></svg>';
    const neu = karte('neu', 'Neues weißes Blatt', leer.firstChild);
    neu.classList.add('leer');
    const freie = [...speicher.bilder.values()].filter(b => b.art === 'frei').sort((a, b) => b.zeit - a.zeit);
    const mandala = m => m.id.startsWith('mandala');
    const reihe = [...MOTIVE.filter(m => !mandala(m)), ...MOTIVE.filter(mandala)]; // Mandalas zuletzt
    $('start').replaceChildren(neu,
      ...freie.map(b => karte(b.id, 'Freies Blatt', vorschau(b.id))),
      ...reihe.map(m => {
        const k = karte(m.id, m.name, vorschau(m.id, m));
        if (m.farben) k.insertAdjacentHTML('beforeend', '<span class="marke">' + [0, 1, 2].map(i => `<i style="background:${m.farben[i + 2][1]}">${i + 1}</i>`).join('') + '</span>');
        return k;
      }));
  }

  let neueFassung = false;
  async function erneuere() {
    await gesichert;
    if (!neueFassung || $('start').hidden) return;
    try {
      if (Date.now() - (sessionStorage.neuGeladen || 0) < 60000) return;
      sessionStorage.neuGeladen = Date.now();
    } catch { return; }
    location.reload();
  }

  // Die Adresse bestimmt die Ansicht, so funktioniert auch "Zurück" im Browser.
  let wechsel = 0;
  async function zeige() {
    const nr = ++wechsel, id = decodeURIComponent(location.hash.slice(1));
    offen?.beende?.();
    speichere();
    clearTimeout(wartet); wartet = 0;
    offen = null; maltMit = null; finger.clear();
    const motiv = MOTIVE.find(m => m.id === id), stand = speicher.bilder.get(id);
    if (!motiv && !/^blatt-\d+$/.test(id)) {
      $('malen').hidden = true; $('start').hidden = false;
      groesse(farbe, 1, 1); groesse(linien, 1, 1); groesse(schicht, 1, 1);
      zeigeStart();
      erneuere();
      return;
    }
    // Zuerst die Ansicht zeigen, dann steht fest, wie viel Platz für das Blatt bleibt.
    blatt.querySelector('.feier')?.remove();
    blatt.style.visibility = 'hidden'; // bis das Bild geladen ist
    $('start').hidden = true; $('malen').hidden = false;
    let neu;
    try {
      if (motiv) {
        const striche = stand?.blob ? await ladeBild(stand.blob) : null;
        if (nr !== wechsel) return;
        neu = motivBlatt(motiv, stand, striche);
      } else neu = await freiesBlatt(id, stand, $('tisch').clientWidth / $('tisch').clientHeight);
    }
    catch (e) { console.warn('Bild nicht lesbar', e); if (nr === wechsel) location.hash = ''; return; }
    if (nr !== wechsel) return;
    neu.zeige?.();
    offen = neu;
    radiert = false;
    baueStifte(neu.farben ?? FARBEN, !!neu.farben);
    gewaehlt = neu.farben ? neu.naechsteFarbe() : freieWahl;
    neu.farbeGewaehlt?.();
    $('malen').classList.toggle('zahlen', !!neu.farben);
    eimer = !!motiv; // Motive beginnen mit Füllen, ein weißes Blatt mit Freihand
    blatt.style.setProperty('--ar', neu.seiten);
    blatt.style.visibility = '';
    {
      const b = neu.seiten * 100, h = 100, m = 100; // Diagonalen im 45-Grad-Winkel durch die Mitte
      $('hilfslinien').setAttribute('viewBox', `0 0 ${b} ${h}`);
      $('hilfslinien').innerHTML = `<path class="s2" d="M${b / 2} 0V${h}"/><path class="s4" d="M0 ${h / 2}H${b}"/><path class="s8" d="M${b / 2 - m} ${h / 2 - m}l${2 * m} ${2 * m}M${b / 2 + m} ${h / 2 - m}l${-2 * m} ${2 * m}"/>`;
    }
    $('rueckgaengig').disabled = true;
    zeigeWahl();
  }

  speicher.lade().then(() => {
    addEventListener('hashchange', zeige);
    zeige();
  });

  // ---------- Neue Fassung ----------

  // Beim Öffnen und bei jeder Rückkehr zur App nachsehen. Neu geladen wird nur auf der Startseite,
  // nie mitten im Malen, und höchstens einmal pro Minute.
  if ('serviceWorker' in navigator && isSecureContext) {
    const sw = navigator.serviceWorker, hatte = !!sw.controller;
    let zuletzt = 0;
    const melde = () => { neueFassung = true; erneuere(); };
    const nachsehen = () => {
      if (document.hidden || Date.now() - zuletzt < 10000) return;
      zuletzt = Date.now();
      sw.ready.then(r => { r.update().catch(() => {}); r.active?.postMessage('pruefe'); });
    };
    sw.addEventListener('message', e => { if (e.data === 'neu') melde(); });
    sw.addEventListener('controllerchange', () => { if (hatte) melde(); });
    sw.register('sw.js', { updateViaCache: 'none' }).then(nachsehen).catch(() => {});
    document.addEventListener('visibilitychange', nachsehen);
    addEventListener('pageshow', nachsehen);
  }
}
