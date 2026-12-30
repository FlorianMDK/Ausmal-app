// Motive zeichnen auf eine Fläche von 1000 x 1000 Einheiten.
// Jede Form wird weiß gefüllt und schwarz umrandet, von hinten nach vorn.
// So verdecken vordere Formen die hinteren und jede Fläche ist geschlossen.
// farben: nur für Malen nach Zahlen, dann füllt z.f(nummer) mit der richtigen Farbe.
function zeichner(g, farben) {
  const TAU = Math.PI * 2;
  const z = {
    f(nr) { if (farben) g.fillStyle = nr ? farben[nr - 1][1] : '#fff'; },
    form() { g.fill(); g.stroke(); },
    kreis(x, y, r) { z.oval(x, y, r, r); },
    oval(x, y, rx, ry, grad = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, grad * TAU / 360, 0, TAU); z.form(); },
    pfad(d) { const p = new Path2D(d); g.fill(p); g.stroke(p); },
    linie(d) { g.stroke(new Path2D(d)); },
    punkt(x, y, rx, ry = rx) { g.save(); g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); g.restore(); },
    // Zeichnet nur innerhalb der Form d und zieht deren Rand danach nach.
    innen(d, zeichne) {
      const p = new Path2D(d);
      g.fill(p); g.save(); g.clip(p); zeichne(); g.restore(); g.stroke(p);
    },
    // Linke und rechte Hälfte gleich
    beidseitig(zeichne) {
      zeichne();
      g.save(); g.translate(1000, 0); g.scale(-1, 1); zeichne(); g.restore();
    },
    bei(x, y, groesse, zeichne) { g.save(); g.translate(x, y); g.scale(groesse, groesse); g.lineWidth /= groesse; zeichne(); g.restore(); },
    // n-mal um die Mitte gedreht, "oben" ist negatives y
    rundum(n, versatz, zeichne) {
      for (let i = 0; i < n; i++) {
        g.save(); g.translate(500, 500); g.rotate((i + versatz) * TAU / n); zeichne(); g.restore();
      }
    },
    // Wie rundum, aber um den Punkt x, y
    kranz(x, y, n, versatz, zeichne) {
      for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate((i + versatz) * TAU / n); zeichne(i); g.restore(); }
    },
    // Spitzes Blütenblatt von Radius a bis b
    blatt(a, b, w) {
      const l = b - a;
      z.pfad(`M0 ${-a}C${-w} ${-a - l * .3} ${-w} ${-a - l * .7} 0 ${-b}C${w} ${-a - l * .7} ${w} ${-a - l * .3} 0 ${-a}Z`);
    },
    // Tropfen: spitz innen bei a, rund außen bei b
    tropfen(a, b, w) { const l = b - a; z.pfad(`M0 ${-a}C${-w * .5} ${-a - l * .35} ${-w} ${-a - l * .5} ${-w} ${-b + w}A${w} ${w} 0 0 1 ${w} ${-b + w}C${w} ${-a - l * .5} ${w * .5} ${-a - l * .35} 0 ${-a}Z`); },
    herz(y, s) { z.pfad(`M0 ${y + s}C${-s * 1.5} ${y + s * .1} ${-s * 1.1} ${y - s} ${-s * .5} ${y - s}C${-s * .2} ${y - s} 0 ${y - s * .75} 0 ${y - s * .5}C0 ${y - s * .75} ${s * .2} ${y - s} ${s * .5} ${y - s}C${s * 1.1} ${y - s} ${s * 1.5} ${y + s * .1} 0 ${y + s}Z`); },
    stern(x, y, r, n = 5, innen = .5) {
      g.beginPath();
      for (let i = 0; i < n * 2; i++) {
        const a = i * Math.PI / n, q = i % 2 ? r * innen : r;
        g.lineTo(x + q * Math.sin(a), y - q * Math.cos(a));
      }
      g.closePath(); z.form();
    },
    blume(x, y, r) {
      for (let i = 0; i < 6; i++) z.kreis(x + r * Math.sin(i * TAU / 6), y - r * Math.cos(i * TAU / 6), r * .5);
      z.kreis(x, y, r * .62);
    },
    wolke(x, y, s) { z.bei(x, y, s, () => z.pfad('M-100 40A45 45 0 0 1 -95 -48A62 62 0 0 1 20 -78A50 50 0 0 1 100 -40A42 42 0 0 1 100 40Z')); },
    sonne(x, y, r) { z.stern(x, y, r * 1.75, 12, .66); z.kreis(x, y, r); },
  };
  return z;
}

const MOTIVE = [
  { id: 'katze', name: 'Katze', zeichne(z) {
    z.pfad('M-20 850H1020V1020H-20Z');
    z.sonne(130, 140, 62);
    z.pfad('M640 830C870 850 920 610 810 520C770 485 705 520 740 570C790 640 750 710 630 700Z');
    z.pfad('M340 900C290 700 370 500 500 500C630 500 710 700 660 900Z');
    z.oval(500, 780, 95, 110);
    z.beidseitig(() => {
      z.oval(415, 895, 80, 44);
      z.pfad('M292 340L282 105L470 215Z');
      z.pfad('M322 245L306 142L425 200Z');
    });
    z.pfad('M375 520L385 590Q500 655 615 590L625 520Z');
    z.innen('M500 172C660 172 740 260 740 365C740 480 640 545 500 545C360 545 260 480 260 365C260 260 340 172 500 172Z', () => {
      z.pfad('M462 150Q500 390 538 150Z');
      z.beidseitig(() => z.pfad('M385 150Q425 300 448 150Z'));
    });
    z.beidseitig(() => {
      z.oval(388, 355, 42, 50); z.punkt(392, 358, 17, 32);
      z.kreis(452, 455, 52);
      z.linie('M392 450L225 425M394 470L230 490');
    });
    z.pfad('M448 390H552L500 450Z');
    z.kreis(500, 640, 34);
    z.innen('M50 830A105 105 0 1 1 260 830A105 105 0 1 1 50 830Z', () => z.linie('M30 800Q160 720 270 790M30 870Q160 780 290 850M110 960Q170 850 270 900'));
    z.linie('M235 900Q300 960 360 955');
  } },
  { id: 'fisch', name: 'Fisch', zeichne(z) {
    z.pfad('M90 1000C20 850 150 790 80 620C200 740 140 850 210 1000Z');
    z.pfad('M190 1000C160 900 240 860 210 760C300 850 260 920 300 1000Z');
    z.pfad('M850 1000C900 900 800 860 860 750C940 850 900 910 950 1000Z');
    z.pfad('M-20 910Q250 850 500 910T1020 900V1020H-20Z');
    z.stern(640, 905, 75);
    z.pfad('M690 500C790 370 880 300 940 285C895 420 895 580 940 715C880 700 790 630 690 500Z');
    z.linie('M770 480L890 400M770 520L890 600');
    z.pfad('M350 330C390 170 590 160 700 250L640 380Z');
    z.pfad('M430 660C450 800 570 830 650 770L600 640Z');
    z.innen('M90 500C190 250 570 220 770 500C570 780 190 750 90 500Z', () => {
      z.linie('M300 200Q400 500 300 800M430 200Q530 500 430 800M550 200Q650 500 550 800');
    });
    z.pfad('M425 500C475 435 540 440 570 480C552 500 552 510 570 540C530 575 470 565 425 500Z');
    z.kreis(235, 435, 48); z.punkt(225, 435, 22);
    z.linie('M112 540Q175 575 215 535');
    z.kreis(120, 300, 38); z.kreis(190, 190, 52); z.kreis(100, 90, 30);
    z.kreis(860, 150, 45); z.kreis(780, 80, 26);
  } },
  { id: 'schmetterling', name: 'Schmetterling', zeichne(z) {
    z.pfad('M-20 900Q250 840 500 900T1020 890V1020H-20Z');
    z.beidseitig(() => {
      z.pfad('M500 420C540 190 780 70 890 150C990 250 910 480 500 530Z');
      z.pfad('M565 400C610 260 760 170 835 215C890 290 820 420 565 470Z');
      z.kreis(745, 300, 48);
      z.pfad('M500 530C780 500 890 640 820 780C750 890 560 790 500 610Z');
      z.pfad('M575 580C720 570 790 650 755 735C710 800 600 720 575 580Z');
      z.linie('M515 270C540 170 580 130 640 115');
      z.kreis(650, 105, 20);
      z.blume(120, 860, 60);
    });
    z.innen('M500 330C550 330 552 480 540 560C530 660 515 730 500 730C485 730 470 660 460 560C448 480 450 330 500 330Z', () => {
      z.linie('M430 430Q500 460 570 430M430 510Q500 540 570 510M430 590Q500 620 570 590');
    });
    z.kreis(500, 300, 56);
    z.punkt(480, 292, 7, 10); z.punkt(520, 292, 7, 10); z.linie('M478 318Q500 338 522 318');
  } },
  { id: 'rakete', name: 'Rakete', zeichne(z) {
    z.stern(140, 170, 80); z.stern(330, 90, 45); z.stern(130, 480, 50); z.stern(880, 560, 60); z.stern(690, 110, 42); z.stern(150, 870, 70);
    z.oval(850, 270, 145, 38, -20);
    z.kreis(850, 270, 88);
    z.linie('M768 238Q850 260 922 218M764 290Q860 315 936 255');
    z.kreis(850, 860, 95); z.kreis(820, 835, 24); z.kreis(880, 880, 32);
    z.pfad('M400 700C360 860 460 860 500 980C540 860 640 860 600 700Z');
    z.pfad('M448 700C430 800 480 820 500 895C520 820 570 800 552 700Z');
    z.beidseitig(() => z.pfad('M368 500C240 590 220 740 245 840L395 720Z'));
    z.innen('M500 60C650 200 670 480 625 730H375C330 480 350 200 500 60Z', () => {
      z.linie('M300 250Q500 300 700 250M300 570Q500 620 700 570M300 650Q500 700 700 650');
    });
    z.kreis(500, 410, 88); z.kreis(500, 410, 58);
    z.pfad('M500 560C540 640 540 760 500 830C460 760 460 640 500 560Z');
  } },
  { id: 'dino', name: 'Dino', zeichne(z) {
    z.sonne(150, 160, 70);
    z.wolke(450, 150, .9);
    z.pfad('M-20 760Q200 620 450 740T1020 700V1020H-20Z');
    z.pfad('M-20 880H1020V1020H-20Z');
    z.pfad('M455 700H545V895H455Z'); z.pfad('M215 690H300V895H225Z');
    for (const [x, y] of [[150, 672], [215, 635], [270, 580], [325, 520], [390, 475], [465, 455], [540, 460], [610, 490], [664, 425], [688, 365], [694, 290], [722, 210], [785, 160]]) z.kreis(x, y, 38);
    z.pfad('M50 620C140 710 220 640 290 560C370 460 540 440 620 520C690 500 690 380 690 290C690 190 760 140 840 150C930 160 965 225 940 270C910 315 850 305 805 320C810 450 790 640 700 730L710 905H600L590 780C520 800 450 800 400 780L390 905H290L285 740C190 770 90 740 50 620Z');
    z.kreis(400, 590, 48); z.kreis(520, 560, 40); z.kreis(480, 680, 38); z.kreis(620, 640, 44); z.kreis(300, 660, 34); z.kreis(740, 430, 28);
    z.kreis(830, 215, 30); z.punkt(836, 217, 14);
    z.linie('M860 275Q905 275 925 240');
    z.linie('M320 905V880M350 905V880M635 905V880M670 905V880');
    z.innen('M780 860C780 760 830 700 865 700C900 700 950 760 950 860C950 960 780 960 780 860Z', () => z.linie('M760 800L810 770L850 810L890 770L930 810L970 780M760 870L810 840L850 880L890 840L930 880L970 850'));
  } },
  { id: 'haus', name: 'Haus', zeichne(z) {
    z.sonne(140, 150, 68);
    z.wolke(420, 130, .8); z.wolke(850, 190, .9);
    z.pfad('M-20 760Q250 690 500 760T1020 740V1020H-20Z');
    z.bei(70, 45, .93, () => {
      z.pfad('M800 600H870V850H800Z');
      z.pfad('M760 660A85 85 0 0 1 700 520A85 85 0 0 1 760 390A90 90 0 0 1 915 390A85 85 0 0 1 965 520A85 85 0 0 1 905 660Z');
      z.kreis(780, 480, 27); z.kreis(870, 440, 27); z.kreis(850, 570, 27);
    });
    z.pfad('M560 250H640V450H560Z'); z.pfad('M545 225H655V270H545Z');
    z.pfad('M220 480H680V850H220Z');
    z.pfad('M150 500L450 230L750 500Z');
    z.kreis(450, 400, 50); z.linie('M400 400H500M450 350V450');
    z.pfad('M385 850V680Q450 600 515 680V850Z'); z.kreis(486, 765, 19);
    for (const x of [255, 555]) {
      z.pfad(`M${x} 570H${x + 90}V680H${x}Z`); z.linie(`M${x + 45} 570V680M${x} 625H${x + 90}`);
      z.pfad(`M${x - 12} 680H${x + 102}V712H${x - 12}Z`);
    }
    z.pfad('M385 850H515Q540 930 640 1020H260Q360 930 385 850Z');
    for (const [x, y] of [[90, 850], [200, 930], [730, 925], [890, 900]]) z.blume(x, y, 42);
  } },
  { id: 'mandala1', name: 'Mandala Blüte', zeichne(z) {
    z.rundum(16, .5, () => z.kreis(0, -390, 76));
    z.kreis(500, 500, 390);
    z.rundum(8, .5, () => z.kreis(0, -330, 36));
    z.rundum(8, 0, () => { z.blatt(110, 390, 104); z.blatt(192, 346, 50); });
    z.kreis(500, 500, 172);
    z.rundum(8, .5, () => z.blatt(40, 172, 46));
    z.kreis(500, 500, 66); z.kreis(500, 500, 30);
  } },
  { id: 'mandala2', name: 'Mandala Sonne', zeichne(z) {
    z.rundum(12, .5, () => z.pfad('M-105 -370L0 -475L105 -370Z'));
    z.rundum(12, 0, () => z.tropfen(150, 455, 84));
    z.rundum(12, 0, () => z.kreis(0, -371, 42));
    z.kreis(500, 500, 270); z.kreis(500, 500, 225);
    z.rundum(6, 0, () => z.tropfen(20, 215, 72));
    z.rundum(6, 0, () => z.kreis(0, -143, 32));
    z.kreis(500, 500, 56);
  } },
  { id: 'mandala3', name: 'Mandala Herzen', zeichne(z) {
    z.kreis(500, 500, 470); z.kreis(500, 500, 420);
    z.rundum(6, .5, () => { z.kreis(0, -345, 55); z.kreis(0, -345, 26); });
    z.rundum(6, 0, () => { z.herz(-305, 98); z.herz(-309, 54); });
    z.kreis(500, 500, 190);
    z.rundum(6, .5, () => z.herz(-118, 46));
    z.kreis(500, 500, 60); z.stern(500, 500, 52);
  } },
  { id: 'mandala4', name: 'Mandala Stern', zeichne(z) {
    z.rundum(8, .5, () => { z.kreis(0, -395, 72); z.kreis(0, -395, 36); });
    z.stern(500, 500, 480, 8, .72);
    z.stern(500, 500, 400, 8, .7);
    z.kreis(500, 500, 262);
    z.rundum(8, 0, () => z.kreis(0, -212, 40));
    z.rundum(8, .5, () => z.blatt(60, 262, 40));
    z.stern(500, 500, 150, 8, .62);
    z.kreis(500, 500, 62);
  } },
  { id: 'mandala5', name: 'Mandala Blumenkranz', zeichne(z) {
    z.kreis(500, 500, 475);
    z.rundum(8, .5, () => z.blatt(230, 475, 56));
    z.rundum(8, 0, () => z.blume(0, -355, 74));
    z.kreis(500, 500, 225); z.kreis(500, 500, 185);
    z.rundum(10, 0, () => z.tropfen(40, 178, 36));
    z.kreis(500, 500, 72); z.kreis(500, 500, 34);
  } },
  { id: 'mandala6', name: 'Mandala Pfau', zeichne(z) {
    z.rundum(10, .5, () => { z.tropfen(150, 480, 108); });
    z.rundum(10, 0, () => { z.tropfen(120, 420, 92); z.tropfen(200, 398, 58); z.kreis(0, -340, 28); });
    z.kreis(500, 500, 205);
    z.rundum(10, .5, () => z.kreis(0, -165, 32));
    z.kreis(500, 500, 125);
    z.rundum(5, 0, () => z.blatt(20, 125, 52));
    z.kreis(500, 500, 36);
  } },
];

const STRICH = 5;
function zeichneMotiv(motiv, g, seite, bunt = false) {
  g.fillStyle = '#fff';
  g.fillRect(0, 0, seite, seite);
  g.save();
  g.scale(seite / 1000, seite / 1000);
  g.lineWidth = STRICH;
  g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = '#000';
  motiv.zeichne(zeichner(g, bunt && motiv.farben));
  g.restore();
}
