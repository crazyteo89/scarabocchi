// Ultimo disegno salvato in IndexedDB, così riaprendo l'app lo ritrova
const DB = 'scarabocchi';
const STORE = 'disegni';
const CHIAVE = 'ultimo';

function apri() {
  return new Promise((ok, ko) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ko(r.error);
  });
}

export async function salvaUltimo(blob, chiave = CHIAVE) {
  try {
    const db = await apri();
    await new Promise((ok, ko) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(blob, chiave);
      tx.oncomplete = ok;
      tx.onerror = () => ko(tx.error);
    });
  } catch { /* pazienza: si perde solo il ripristino */ }
}

export async function leggiUltimo(chiave = CHIAVE) {
  try {
    const db = await apri();
    return await new Promise((ok) => {
      const r = db.transaction(STORE).objectStore(STORE).get(chiave);
      r.onsuccess = () => ok(r.result || null);
      r.onerror = () => ok(null);
    });
  } catch {
    return null;
  }
}

// Impostazioni del genitore
const PREDEFINITE = { suoni: true, voce: true, blocco: true, genere: 'f', contaFino: 3, giriRicalca: 0, giriVerso: 0, giriMisura: 0 };

export function leggiImpostazioni() {
  try {
    return { ...PREDEFINITE, ...JSON.parse(localStorage.getItem('scarabocchi-impostazioni') || '{}') };
  } catch {
    return { ...PREDEFINITE };
  }
}

export function salvaImpostazioni(imp) {
  try { localStorage.setItem('scarabocchi-impostazioni', JSON.stringify(imp)); } catch { /* niente */ }
}
