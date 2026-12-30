// Malen nach Zahlen. Jedes Bild hat eigene Farben; ihre Reihenfolge ergibt die Zahlen ab 1.
// z.f(3) heißt: die folgenden Formen gehören zu Farbe 3. z.f(0) bleibt weiß und ohne Zahl.
const HIMMEL = 'M-20 -20H1020V1020H-20Z';
MOTIVE.push(
  { id: 'zahl-ballon', name: 'Malen nach Zahlen: Heißluftballon',
    farben: [['Himmelblau', '#6cc5f5'], ['Hellblau', '#c4e9fb'], ['Gelb', '#ffd21f'], ['Orange', '#f57c1f'], ['Rot', '#e3262e'], ['Blau', '#2463d1'], ['Hellgrün', '#9bd13c'], ['Grün', '#2f9e44'], ['Lila', '#8f7bd0'], ['Braun', '#8a5230']],
    zeichne(z) {
      z.f(1); z.pfad(HIMMEL);
      z.f(2); z.pfad('M-20 400Q230 330 480 400T1020 370V1020H-20Z');
      z.f(4); z.stern(140, 140, 118, 12, .68); z.f(3); z.kreis(140, 140, 72);
      z.f(0); z.wolke(865, 120, .85); z.wolke(110, 480, .75); z.wolke(900, 470, .7);
      z.f(9); z.pfad('M-20 760L140 590L270 730L330 660L450 780L640 640L740 730L880 580L1020 720V1020H-20Z');
      z.f(0); z.pfad('M140 590L88 645L120 640L142 662L168 638L190 645Z'); z.pfad('M880 580L828 636L860 630L884 652L910 630L934 636Z');
      z.f(7); z.pfad('M-20 800Q200 710 480 790T1020 760V1020H-20Z');
      z.f(8); z.pfad('M-20 890Q180 820 430 900T1020 860V1020H-20Z');
      z.f(6); z.pfad('M610 797C560 840 760 870 690 920C650 950 600 970 590 1020H790C790 960 880 930 850 890C820 850 680 840 690 785Z');
      for (const [x, y, s] of [[90, 770, 1], [215, 800, .85], [930, 770, 1]]) z.bei(x, y, s, () => { z.f(10); z.pfad('M-14 20H14V95H-14Z'); z.f(8); z.kreis(0, -20, 58); });
      z.f(3); z.pfad('M300 850H410V950H300Z'); z.f(5); z.pfad('M280 855L355 780L430 855Z'); z.f(10); z.pfad('M335 890H375V950H335Z');
      z.linie('M478 630L500 735M602 630L580 735');
      z.f(5);
      z.innen('M540 60C720 60 810 190 810 320C810 460 680 540 610 645H470C400 540 270 460 270 320C270 190 360 60 540 60Z', () => {
        z.f(3); z.oval(540, 340, 190, 330); z.f(5); z.oval(540, 340, 118, 330); z.f(3); z.oval(540, 340, 48, 330);
        z.f(6); z.pfad('M240 270Q540 350 840 270V370Q540 450 240 370Z');
        z.f(4); for (const [x, y] of [[330, 342], [435, 360], [540, 366], [645, 360], [750, 342]]) z.kreis(x, y, 31);
        z.f(4); z.pfad('M440 590H640V660H440Z');
      });
      z.f(10); z.pfad('M485 735H595L582 830H498Z'); z.f(4); z.pfad('M476 722H604V756H476Z');
    } },
  { id: 'zahl-leuchtturm', name: 'Malen nach Zahlen: Leuchtturm',
    farben: [['Gelb', '#ffd84a'], ['Orange', '#ff9d45'], ['Rosa', '#f98fa8'], ['Flieder', '#b79ae0'], ['Türkis', '#35b8c4'], ['Blau', '#2a6fc9'], ['Dunkelblau', '#1d4486'], ['Rot', '#e3262e'], ['Grau', '#9aa0a6'], ['Dunkelgrau', '#62696f'], ['Grün', '#4aa84e'], ['Braun', '#8a5230']],
    zeichne(z) {
      z.f(4); z.pfad(HIMMEL);
      z.f(3); z.pfad('M-20 190Q250 130 500 200T1020 170V1020H-20Z');
      z.f(2); z.pfad('M-20 350Q250 290 500 360T1020 330V1020H-20Z');
      z.f(1); z.kreis(270, 560, 130);
      z.f(0); z.wolke(170, 120, .8); z.wolke(420, 270, .75); z.wolke(910, 250, .7);
      z.f(5); z.pfad('M-20 560H1020V1020H-20Z');
      z.f(1); z.pfad('M190 580H350L330 612H210Z');
      z.f(6); z.pfad('M-20 700Q60 660 140 700T300 700T460 700T620 700T780 700T1020 700V1020H-20Z');
      z.f(7); z.pfad('M-20 830Q60 790 140 830T300 830T460 830T620 830T780 830T1020 830V1020H-20Z');
      z.f(0); z.pfad('M205 625V455Q90 540 85 625Z'); z.f(8); z.pfad('M225 625V430Q330 530 340 625Z');
      z.f(12); z.pfad('M70 645H360Q330 730 290 735H140Q100 725 70 645Z');
      z.f(11); z.pfad('M500 780Q560 660 700 665Q880 640 1020 680V1020H520Z');
      z.f(9); z.pfad('M450 1020Q440 880 530 850Q620 800 690 870Q760 800 850 850Q930 810 1020 860V1020Z');
      z.f(10); z.pfad('M560 1020Q560 930 640 930Q720 930 730 1020Z'); z.pfad('M800 1020Q800 920 880 915Q960 920 970 1020Z');
      z.innen('M650 310H790L840 780H600Z', () => {
        z.f(8); z.pfad('M560 300H880V400H560Z'); z.f(0); z.pfad('M560 400H880V500H560Z'); z.f(8); z.pfad('M560 500H880V600H560Z'); z.f(0); z.pfad('M560 600H880V700H560Z'); z.f(8); z.pfad('M560 700H880V800H560Z');
      });
      z.f(12); z.pfad('M685 780V715Q720 675 755 715V780Z'); z.f(7); z.kreis(720, 550, 27); z.kreis(720, 350, 24);
      z.f(10); z.pfad('M625 280H815V318H625Z');
      z.f(1); z.pfad('M660 180H780V280H660Z'); z.linie('M700 180V280M740 180V280');
      z.f(8); z.pfad('M635 185Q720 60 805 185Z'); z.f(10); z.kreis(720, 100, 18);
      z.f(1); z.pfad('M660 200L440 130V70L660 180Z'); z.pfad('M780 200L1020 120V55L780 180Z');
    } },
  { id: 'zahl-eule', name: 'Malen nach Zahlen: Eule',
    farben: [['Nachtblau', '#27408b'], ['Blau', '#4f7fd6'], ['Gelb', '#ffd84a'], ['Braun', '#8a5230'], ['Hellbraun', '#c48a55'], ['Sand', '#f3d9ae'], ['Orange', '#f57c1f'], ['Dunkelbraun', '#5b3620'], ['Grün', '#2f9e44'], ['Hellgrün', '#9bd13c']],
    zeichne(z) {
      z.f(1); z.pfad(HIMMEL);
      z.f(2); z.pfad('M-20 680Q200 560 420 660T1020 600V1020H-20Z');
      z.f(3); z.kreis(810, 190, 130); z.f(6); z.kreis(770, 150, 28); z.kreis(850, 215, 36); z.kreis(775, 240, 20);
      z.f(3); for (const [x, y, r] of [[120, 120, 58], [300, 70, 38], [90, 340, 40], [930, 420, 48], [560, 60, 34], [200, 480, 34]]) z.stern(x, y, r);
      z.f(9); z.pfad('M-20 900Q250 840 520 920T1020 890V1020H-20Z');
      z.f(8); z.pfad('M-20 770C200 740 700 830 1020 745V820C700 900 200 815 -20 845Z');
      const blatt = (x, y, w, f) => z.bei(x, y, 1, () => { z.f(f); z.pfad(`M0 0C${w} -20 ${w * 1.3} -80 ${w} -120C${w * .2} -110 ${-w * .3} -50 0 0Z`); });
      blatt(120, 772, 62, 9); blatt(150, 775, 100, 10); blatt(870, 780, -62, 9); blatt(840, 785, -105, 10); blatt(940, 770, 50, 10);
      z.beidseitig(() => { z.f(4); z.pfad('M300 330L270 130L460 230Z'); z.f(5); z.pfad('M325 290L305 185L405 240Z'); });
      z.f(4); z.pfad('M500 200C690 200 760 340 750 500C745 700 640 810 500 810C360 810 255 700 250 500C240 340 310 200 500 200Z');
      z.innen('M500 440C620 440 660 540 645 640C630 740 570 790 500 790C430 790 370 740 355 640C340 540 380 440 500 440Z', () => {
        z.f(6); z.pfad('M300 400H700V820H300Z');
        for (const [y, n, f] of [[760, 4, 5], [700, 5, 6], [640, 4, 5], [580, 5, 6], [520, 4, 5]]) for (let i = 0; i < n; i++) { z.f(f); z.kreis(500 + (i - (n - 1) / 2) * 84, y, 47); }
      });
      z.beidseitig(() => {
        z.f(5); z.pfad('M262 420C180 520 190 680 300 760C370 690 370 540 262 420Z');
        z.f(8); z.pfad('M248 600C225 660 245 715 300 760C335 722 345 680 340 640Z');
        z.f(6); z.kreis(400, 370, 108); z.f(3); z.kreis(408, 372, 72); z.punkt(415, 374, 36);
        z.f(7); z.oval(420, 805, 22, 36); z.oval(462, 808, 22, 36);
      });
      z.f(7); z.pfad('M500 385C545 410 540 470 500 505C460 470 455 410 500 385Z');
      z.f(5); z.pfad('M500 215C560 240 560 310 500 350C440 310 440 240 500 215Z');
    } },
  { id: 'zahl-schildkroete', name: 'Malen nach Zahlen: Schildkröte',
    farben: [['Hellblau', '#a9e2f7'], ['Türkis', '#3cbfd0'], ['Blau', '#2374c6'], ['Grün', '#2f9e44'], ['Hellgrün', '#a4d65e'], ['Olivgrün', '#6c8f2e'], ['Sand', '#f3d9ae'], ['Orange', '#f57c1f'], ['Gelb', '#ffd21f'], ['Rot', '#e8434a'], ['Pink', '#f277b2']],
    zeichne(z) {
      z.f(3); z.pfad(HIMMEL);
      z.f(2); z.pfad('M-20 620Q230 690 480 620T1020 640V-20H-20Z');
      z.f(1); z.pfad('M-20 260Q230 330 480 250T1020 280V-20H-20Z');
      z.f(7); z.pfad('M-20 880Q200 800 460 880T1020 850V1020H-20Z');
      z.f(4); z.pfad('M60 900C0 780 120 720 50 580C170 690 120 790 160 890Z'); z.f(5); z.pfad('M150 890C120 800 200 760 170 660C260 750 210 820 230 880Z');
      z.f(4); z.pfad('M930 880C900 760 990 700 940 560C1040 680 1000 780 1010 880Z');
      z.f(10); z.pfad('M740 900V800Q690 800 690 740Q690 710 720 710Q745 710 745 750H765V670Q765 635 795 635Q825 635 825 670V770H845V730Q845 700 870 700Q900 700 900 735Q900 820 830 825V900Z');
      z.f(11); z.pfad('M300 930Q290 840 350 840Q380 800 420 840Q480 840 470 930Z'); z.f(8); z.stern(590, 925, 62); z.f(11); z.kreis(160, 960, 36);
      z.f(5); z.pfad('M330 600C260 690 200 700 190 760C270 790 390 730 430 630Z'); z.pfad('M640 610C690 690 740 690 760 740C690 780 590 720 560 640Z');
      z.pfad('M700 520C780 520 820 560 850 600C790 620 730 610 680 580Z');
      z.pfad('M330 380C250 330 170 340 110 300C130 250 300 230 420 330Z');
      z.f(5); z.pfad('M300 460C240 380 100 370 70 470C50 570 170 620 310 560Z');
      z.f(0); z.kreis(140, 460, 30); z.punkt(134, 462, 14); z.linie('M85 530Q120 560 160 540');
      z.f(6);
      z.innen('M250 520C260 340 400 270 520 275C660 280 760 390 770 540C700 640 330 650 250 520Z', () => {
        z.f(6); z.pfad('M200 200H800V700H200Z');
        z.f(4); z.pfad('M440 370L560 365L615 455L560 540L440 540L385 455Z');
        z.f(9); z.pfad('M467 410L535 407L567 455L535 500L467 500L435 455Z');
        z.f(4); z.pfad('M300 350L425 355L370 440L280 440Z'); z.pfad('M575 350L680 340L740 440L632 442Z'); z.pfad('M270 470H372L425 550L310 580Z'); z.pfad('M632 470H770L710 590L575 552Z'); z.pfad('M445 260H560L558 345H442Z');
      });
      z.f(7); z.pfad('M245 520C330 600 690 610 772 530C780 560 775 590 750 605C640 660 370 655 265 595C245 580 238 545 245 520Z');
      const fisch = (x, y, s, a, b) => z.bei(x, y, s, () => { z.f(b); z.pfad('M60 0L130 -55V55Z'); z.f(a); z.innen('M-90 0C-50 -70 40 -70 80 0C40 70 -50 70 -90 0Z', () => { z.f(b); z.pfad('M-15 -90H28V90H-15Z'); }); z.f(0); z.kreis(-48, -10, 15); z.punkt(-50, -10, 7); });
      fisch(830, 180, 1, 9, 8); fisch(560, 130, .85, 8, 9); fisch(560, 760, .8, 11, 9);
      z.f(0); for (const [x, y, r] of [[90, 180, 28], [150, 110, 38], [70, 60, 22], [330, 160, 24], [930, 400, 30], [880, 330, 20]]) z.kreis(x, y, r);
    } },
  { id: 'zahl-lok', name: 'Malen nach Zahlen: Eisenbahn',
    farben: [['Hellblau', '#8fd3f7'], ['Hellgrün', '#a4d65e'], ['Grün', '#3a9b46'], ['Rot', '#e3262e'], ['Gelb', '#ffd21f'], ['Blau', '#2463d1'], ['Grau', '#a3a9af'], ['Dunkelgrau', '#565d64'], ['Braun', '#8a5230'], ['Orange', '#f57c1f'], ['Sand', '#ecd3a4']],
    zeichne(z) {
      z.f(1); z.pfad(HIMMEL);
      z.f(5); z.stern(870, 140, 118, 12, .68); z.f(10); z.kreis(870, 140, 70);
      z.f(3); z.pfad('M-20 560Q150 380 370 520T760 480T1020 530V1020H-20Z');
      z.f(2); z.pfad('M-20 640Q250 540 520 640T1020 610V1020H-20Z');
      for (const [x, y, s] of [[560, 560, .9], [650, 580, 1.05], [960, 560, 1]]) z.bei(x, y, s, () => { z.f(9); z.pfad('M-14 40H14V90H-14Z'); z.f(3); z.pfad('M-66 50L0 -40L66 50Z'); z.pfad('M-52 -5L0 -90L52 -5Z'); });
      z.f(11); z.pfad('M-20 872H1020V1020H-20Z');
      z.f(9); for (let x = 20; x < 1000; x += 140) z.pfad(`M${x} 895H${x + 70}L${x + 60} 955H${x - 10}Z`);
      z.f(7); z.pfad('M-20 868H1020V898H-20Z');
      z.f(0); z.wolke(200, 290, .72); z.wolke(330, 175, .95); z.wolke(560, 105, 1.15);
      // Lok, fährt nach links
      z.f(8); z.pfad('M135 400H225L208 560H152Z'); z.f(4); z.pfad('M118 370H242V410H118Z');
      z.f(5); z.pfad('M300 535Q300 460 345 460T390 535Z');
      z.f(6); z.pfad('M110 530H440V730H110Z'); z.f(5); z.pfad('M215 530H245V730H215Z'); z.pfad('M335 530H365V730H335Z');
      z.f(8); z.pfad('M75 540H115V720H75Z'); z.f(5); z.kreis(80, 600, 32);
      z.f(4); z.pfad('M430 410H620V770H430Z'); z.f(8); z.pfad('M405 370H645V415H405Z'); z.f(1); z.pfad('M465 450H585V570H465Z'); z.f(5); z.pfad('M470 610H580V720H470Z');
      z.f(4); z.pfad('M95 730H630V790H95Z'); z.f(8); z.pfad('M100 780L30 865H130L160 790Z');
      z.f(8); z.pfad('M625 750H690V778H625Z');
      // Wagen
      z.f(9); z.kreis(735, 575, 42); z.f(10); z.kreis(815, 560, 48); z.f(9); z.kreis(895, 575, 42); z.f(10); z.kreis(960, 580, 38);
      z.f(3); z.pfad('M680 590H1020V770H680Z'); z.f(5); z.pfad('M680 650H1020V700H680Z');
      z.f(8); z.pfad('M680 765H1020V795H680Z');
      for (const [x, r] of [[210, 62], [370, 62], [540, 76], [760, 60], [930, 60]]) { z.f(8); z.kreis(x, 872 - r, r); z.f(4); z.kreis(x, 872 - r, r * .66); z.f(5); z.kreis(x, 872 - r, r * .32); }
      z.f(2); z.pfad('M-20 960Q120 930 260 965T560 965T860 965T1020 955V1020H-20Z');
    } },
  { id: 'zahl-schloss', name: 'Malen nach Zahlen: Schloss',
    farben: [['Hellblau', '#a9e2f7'], ['Rot', '#e8434a'], ['Orange', '#ff9d45'], ['Gelb', '#ffd84a'], ['Grün', '#3a9b46'], ['Blau', '#3f7fdc'], ['Lila', '#7b4fc4'], ['Rosa', '#f9b8d0'], ['Pink', '#ee5aa5'], ['Hellgrün', '#a4d65e'], ['Braun', '#8a5230'], ['Sand', '#f3d9ae']],
    zeichne(z) {
      z.f(1); z.pfad(HIMMEL);
      for (const [f, r] of [[2, 560], [3, 510], [4, 460], [5, 410], [6, 360], [1, 310]]) { z.f(f); z.kreis(500, 640, r); }
      z.f(0); z.wolke(110, 130, .85); z.wolke(900, 110, .85);
      z.f(10); z.pfad('M-20 760Q240 640 500 700T1020 720V1020H-20Z');
      z.f(5); z.pfad('M-20 880Q200 800 420 870T1020 850V1020H-20Z');
      z.beidseitig(() => {
        z.f(8); z.pfad('M170 440H290V850H170Z'); z.f(7); z.pfad('M145 445L230 260L315 445Z');
        z.f(4); z.pfad('M205 580V530Q230 500 255 530V580Z');
        z.f(9); z.pfad('M170 640H290V680H170Z');
        z.linie('M230 262V200'); z.f(2); z.pfad('M230 200L290 222L230 246Z');
      });
      z.f(8); z.pfad('M390 330H610V600H390Z'); z.f(9); z.pfad('M360 335L500 110L640 335Z'); z.linie('M500 112V45'); z.f(4); z.pfad('M500 42L570 66L500 92Z');
      z.f(6); z.kreis(500, 420, 46); z.f(4); z.kreis(500, 250, 28);
      z.f(12); z.pfad('M290 560H335V600H380V560H425V600H470V560H530V600H575V560H620V600H665V560H710V850H290Z');
      z.f(9); z.pfad('M290 640H710V680H290Z');
      z.f(4); for (const x of [335, 625]) z.pfad(`M${x} 780V725Q${x + 20} 700 ${x + 40} 725V780Z`);
      z.f(11); z.pfad('M420 850V750Q500 650 580 750V850Z'); z.linie('M500 702V850'); z.f(4); z.kreis(478, 790, 13); z.kreis(522, 790, 13);
      z.f(12); z.pfad('M420 850H580Q600 930 720 1020H280Q400 930 420 850Z');
      z.beidseitig(() => {
        z.f(11); z.pfad('M75 830H105V900H75Z'); z.f(10); z.kreis(90, 770, 74); z.f(2); z.kreis(65, 750, 17); z.kreis(112, 785, 17); z.kreis(105, 730, 17);
        z.f(9); z.kreis(200, 902, 25); z.kreis(240, 942, 25); z.kreis(160, 942, 25); z.kreis(200, 980, 25); z.f(4); z.kreis(200, 941, 25);
      });
    } },
);
