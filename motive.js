// Motive zeichnen auf eine Fläche von 1000 x 1000 Einheiten.
// Jede Form wird weiß gefüllt und schwarz umrandet, von außen nach innen.
// So verdecken innere Formen die äußeren und jede Fläche ist geschlossen.
const MOTIVE = {
  mandala1(g) {
    const M = 500;
    const form = () => { g.fill(); g.stroke(); };
    const kreis = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); form(); };
    const rundum = (n, versatz, zeichne) => {
      for (let i = 0; i < n; i++) {
        g.save();
        g.translate(M, M);
        g.rotate((i + versatz) * Math.PI * 2 / n);
        zeichne();
        g.restore();
      }
    };
    // Blütenblatt nach oben, von Radius a bis b, größte Breite etwa 1,5 * w
    const blatt = (a, b, w) => {
      const l = b - a;
      g.beginPath();
      g.moveTo(0, -a);
      g.bezierCurveTo(-w, -a - l * .3, -w, -a - l * .7, 0, -b);
      g.bezierCurveTo(w, -a - l * .7, w, -a - l * .3, 0, -a);
      form();
    };
    rundum(16, .5, () => kreis(0, -390, 76));
    kreis(M, M, 390);
    rundum(8, .5, () => kreis(0, -330, 36));
    rundum(8, 0, () => { blatt(110, 390, 104); blatt(192, 346, 50); });
    kreis(M, M, 172);
    rundum(8, .5, () => blatt(40, 172, 46));
    kreis(M, M, 66);
    kreis(M, M, 30);
  },
};
