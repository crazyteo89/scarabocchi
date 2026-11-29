// Lettere con nome italiano e una o più parole con figura
export const LETTERE = {
  A: { nome: 'a', parole: [['Ape', '🐝'], ['Amore', '❤️']] },
  B: { nome: 'bi', parole: [['Balena', '🐳']] },
  C: { nome: 'ci', parole: [['Cane', '🐶']] },
  D: { nome: 'di', parole: [['Delfino', '🐬']] },
  E: { nome: 'e', parole: [['Elefante', '🐘']] },
  F: { nome: 'effe', parole: [['Fragola', '🍓']] },
  G: { nome: 'gi', parole: [['Gatto', '🐱']] },
  H: { nome: 'acca', parole: [['Hamburger', '🍔']] },
  I: { nome: 'i', parole: [['Isola', '🏝️']] },
  J: { nome: 'i lunga', parole: [['Jeans', '👖']] },
  K: { nome: 'cappa', parole: [['Koala', '🐨']] },
  L: { nome: 'elle', parole: [['Leone', '🦁']] },
  M: { nome: 'emme', parole: [['Mamma', '👩'], ['Mela', '🍎']] },
  N: { nome: 'enne', parole: [['Nonni', '👵👴'], ['Nave', '🚢']] },
  O: { nome: 'o', parole: [['Orso', '🐻']] },
  P: { nome: 'pi', parole: [['Papà', '👨'], ['Pesce', '🐟']] },
  Q: { nome: 'cu', parole: [['Quadro', '🖼️'], ['Quadrifoglio', '🍀']] },
  R: { nome: 'erre', parole: [['Rana', '🐸']] },
  S: { nome: 'esse', parole: [['Sole', '☀️']] },
  T: { nome: 'ti', parole: [['Tartaruga', '🐢']] },
  U: { nome: 'u', parole: [['Uva', '🍇']] },
  V: { nome: 'vu', parole: [['Volpe', '🦊']] },
  W: { nome: 'doppia vu', parole: [['Waffle', '🧇']] },
  X: { nome: 'ics', parole: [['Xilofono', '🎶']] },
  Y: { nome: 'ipsilon', parole: [['Yogurt', '🥛']] },
  Z: { nome: 'zeta', parole: [['Zebra', '🦓']] },
};

export const NUMERI = ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove'];

export const ALFABETO = Object.keys(LETTERE);

// Parole extra solo per il gioco, oltre a quelle delle lettere
const EXTRA = [['Luna', '🌙'], ['Pera', '🍐'], ['Topo', '🐭'], ['Casa', '🏠'], ['Mare', '🌊'], ['Pane', '🍞']];

export const PAROLE = [...Object.values(LETTERE).flatMap((l) => l.parole), ...EXTRA]
  .map(([parola, emoji]) => ({ parola: parola.toUpperCase(), emoji }));

// Tasto premuto -> carattere utile (le accentate diventano vocali)
export function normalizza(tasto) {
  if (!tasto || tasto.length !== 1) return null;
  const c = tasto.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
  return /^[A-Z0-9]$/.test(c) ? c : null;
}

// A ogni pressione della stessa lettera si passa alla parola successiva
const giro = {};
export function prossimaParola(car) {
  const lista = LETTERE[car].parole;
  giro[car] = ((giro[car] ?? -1) + 1) % lista.length;
  const [parola, emoji] = lista[giro[car]];
  return { parola, emoji };
}

export function frase(car, parola) {
  if (/[0-9]/.test(car)) return NUMERI[+car];
  return `${LETTERE[car].nome}, come ${parola}`;
}

// Voce: la più naturale disponibile sul dispositivo
let voce = null;
let attiva = true;

function punteggio(v) {
  if (!/^it/i.test(v.lang)) return -1;
  if (/premium/i.test(v.name)) return 5;
  if (/enhanced|migliorat/i.test(v.name)) return 4;
  if (/google/i.test(v.name)) return 3;
  if (/alice|federica|paola|emma|luca/i.test(v.name)) return 2;
  return 1;
}

function scegliVoce() {
  const tutte = speechSynthesis.getVoices().filter((v) => punteggio(v) > 0);
  tutte.sort((a, b) => punteggio(b) - punteggio(a));
  voce = tutte[0] || null;
}
if ('speechSynthesis' in window) {
  scegliVoce();
  speechSynthesis.addEventListener('voiceschanged', scegliVoce);
}

export function impostaVoce(on) {
  attiva = on;
  if (!on && 'speechSynthesis' in window) speechSynthesis.cancel();
}

export function parla(testo) {
  if (!attiva || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(testo);
  u.lang = 'it-IT';
  if (voce) u.voice = voce;
  u.rate = 0.9;
  u.pitch = 1.1;
  speechSynthesis.speak(u);
}
