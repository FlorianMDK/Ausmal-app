// Angefangene Bilder: im Arbeitsspeicher und dauerhaft in IndexedDB auf dem Gerät.
// Motiv: { id, art: 'motiv', punkte: [[x, y, farbe]], blob: Freihand-Striche oder nichts, bild, zeit }
// Blatt: { id, art: 'frei', b, h, blob, bild, zeit }
const speicher = {
  bilder: new Map(),
  db: null,
  async lade() {
    try {
      this.db = await new Promise((gut, schlecht) => {
        const a = indexedDB.open('ausmalen', 1);
        a.onupgradeneeded = () => a.result.createObjectStore('bilder', { keyPath: 'id' });
        a.onsuccess = () => gut(a.result);
        a.onerror = () => schlecht(a.error);
      });
      const alle = await new Promise((gut, schlecht) => {
        const a = this.db.transaction('bilder').objectStore('bilder').getAll();
        a.onsuccess = () => gut(a.result);
        a.onerror = () => schlecht(a.error);
      });
      for (const b of alle) this.bilder.set(b.id, b);
      navigator.storage?.persist?.().catch(() => {});
    } catch (e) { console.warn('Speichern nicht möglich', e); }
  },
  schreibe(tu) {
    try { tu(this.db.transaction('bilder', 'readwrite').objectStore('bilder')); } catch (e) { console.warn('Speichern fehlgeschlagen', e); }
  },
  // blob darf ein Versprechen sein; nur der jeweils neueste Stand wird geschrieben.
  async sichere(b) {
    this.bilder.set(b.id, b);
    const blob = await b.blob;
    if (this.bilder.get(b.id) !== b) return;
    this.schreibe(s => s.put(blob ? { ...b, blob } : b));
  },
  loesche(id) {
    if (this.bilder.delete(id)) this.schreibe(s => s.delete(id));
  },
};
