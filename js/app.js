import { Suoni } from './suoni.js';
import { TIMBRI, scurisci } from './timbri.js';
import { riempi, hexInRgb } from './riempi.js';
import { normalizza, prossimaParola, frase, parla, impostaVoce } from './lettere.js';
import { salvaUltimo, leggiUltimo, leggiImpostazioni, salvaImpostazioni } from './archivio.js';
import { creaGioco } from './gioco.js';
import { CONTORNI, IMMAGINI, disegnaContorno } from './contorni.js';

const COLORI = [
  { nome: 'Rosso', valore: '#E53935' },
  { nome: 'Arancione', valore: '#FB8C00' },
  { nome: 'Giallo', valore: '#FDD835' },
  { nome: 'Verde', valore: '#43A047' },
  { nome: 'Azzurro', valore: '#1E88E5' },
  { nome: 'Viola', valore: '#8E24AA' },
  { nome: 'Rosa', valore: '#EC407A' },
  { nome: 'Marrone', valore: '#6D4C41' },
  { nome: 'Nero', valore: '#212121' },
  { nome: 'Arcobaleno', valore: 'arcobaleno' },
];
const VIVACI = COLORI.slice(0, 7).map((c) => c.valore);
const SPESSORI = [10, 24, 46];
const SCALA_TIMBRI = [0.7, 1, 1.5];
const FONT = '"Arial Rounded MT Bold", "Nunito", "Varela Round", system-ui, sans-serif';
const MAX_PASSATO = 6;

const $ = (s) => document.querySelector(s);
const caso = (lista) => lista[Math.floor(Math.random() * lista.length)];

const stato = {
  colore: COLORI[0].valore,
  tool: 'pennello',
  pennello: 'pennarello',
  spessore: 1,
  timbro: null,
  specchio: false,
};
const imp = leggiImpostazioni();

// ---------- Foglio ----------
const box = $('#foglio-box');
const foglio = $('#foglio');
const ctx = foglio.getContext('2d');
const carta = $('#carta');
const contorno = $('#contorno');
const cctx = contorno.getContext('2d');
const dpr = Math.min(window.devicePixelRatio || 1, 2);

// Foglio ancora vuoto: può cambiare forma col box
let intatto = true;

// Il foglio ha una misura fissa: girando lo schermo cambia solo come si vede
function dimensiona(w, h) {
  foglio.width = contorno.width = w;
  foglio.height = contorno.height = h;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  adattaFoglio();
}

// Foglio nuovo: prende la forma dello spazio di adesso
function formaDelBox() {
  const r = box.getBoundingClientRect();
  const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
  if (w && h && (w !== foglio.width || h !== foglio.height)) dimensiona(w, h);
}

function adattaFoglio() {
  const r = box.getBoundingClientRect();
  const { width, height } = lato();
  if (!r.width || !r.height) return;
  const k = Math.min(r.width / width, r.height / height);
  carta.style.width = `${width * k}px`;
  carta.style.height = `${height * k}px`;
}

function copia(tela, c = document.createElement('canvas')) {
  c.width = tela.width;
  c.height = tela.height;
  c.getContext('2d').drawImage(tela, 0, 0);
  return c;
}

// Le linee scure del disegno da colorare finiscono sullo strato sopra il foglio
function fissaContorno() {
  const W = foglio.width, H = foglio.height;
  const d = ctx.getImageData(0, 0, W, H).data;
  const linee = cctx.createImageData(W, H);
  const l = linee.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11 < 128) {
      l[i] = l[i + 1] = l[i + 2] = 33;
      l[i + 3] = 255;
    }
  }
  cctx.putImageData(linee, 0, 0);
  salvaContorno();
}

function pulisciContorno() {
  cctx.clearRect(0, 0, contorno.width, contorno.height);
  salvaContorno();
}

function salvaContorno() {
  contorno.toBlob((b) => b && salvaUltimo(b, 'contorno'));
}

function inPixel(fn) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  fn();
  ctx.restore();
}

// Annulla: copie del foglio prima di ogni azione
const passato = [];
function salvaPassato() {
  const vecchio = passato.length >= MAX_PASSATO ? passato.shift() : {};
  passato.push({ foglio: copia(foglio, vecchio.foglio), linee: copia(contorno, vecchio.linee) });
}

function annulla() {
  const c = passato.pop();
  if (!c) { Suoni.no(); return; }
  if (c.foglio.width !== foglio.width || c.foglio.height !== foglio.height) dimensiona(c.foglio.width, c.foglio.height);
  inPixel(() => {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, foglio.width, foglio.height);
    ctx.drawImage(c.foglio, 0, 0);
  });
  cctx.clearRect(0, 0, contorno.width, contorno.height);
  cctx.drawImage(c.linee, 0, 0);
  salvaContorno();
  Suoni.annulla();
  modificato();
}

function foglioNuovo() {
  salvaPassato();
  formaDelBox();
  inPixel(() => {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, foglio.width, foglio.height);
  });
  pulisciContorno();
  Suoni.via();
  box.classList.remove('scossa');
  void box.offsetWidth;
  box.classList.add('scossa');
  modificato();
  intatto = true;
}

let timerSalva = 0;
function modificato() {
  intatto = false;
  clearTimeout(timerSalva);
  timerSalva = setTimeout(() => foglio.toBlob((b) => b && salvaUltimo(b)), 1500);
}

async function ripristina() {
  const blob = await leggiUltimo();
  if (!blob) return;
  try {
    const img = await createImageBitmap(blob);
    // Il disegno salvato tiene la sua forma, anche se lo schermo è girato
    dimensiona(img.width, img.height);
    inPixel(() => ctx.drawImage(img, 0, 0));
    intatto = false;
  } catch { /* disegno illeggibile: si parte dal bianco */ }
  const linee = await leggiUltimo('contorno');
  try { if (linee) cctx.drawImage(await createImageBitmap(linee), 0, 0); } catch { /* senza contorno */ }
}

// Foglio bianco con sopra un disegno da colorare
function nuovoDaColorare(disegna) {
  salvaPassato();
  formaDelBox();
  inPixel(() => {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, foglio.width, foglio.height);
  });
  disegna();
  fissaContorno();
  Suoni.via();
  stato.tool = 'secchiello';
  aggiornaBarre();
  modificato();
}

// ---------- Disegni da colorare ----------
const album = $('#album');

function costruisciAlbum() {
  const griglia = $('#album-griglia');
  CONTORNI.forEach((c) => {
    const b = document.createElement('button');
    b.className = 'contorno';
    b.tabIndex = -1;
    b.setAttribute('aria-label', c.nome);
    b.innerHTML = `<svg viewBox="0 0 100 100"><path d="${c.d}" fill="none" stroke="#3a3a3a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    b.addEventListener('click', () => {
      album.hidden = true;
      const r = lato();
      nuovoDaColorare(() => disegnaContorno(ctx, c, r.width, r.height));
    });
    griglia.appendChild(b);
  });
  IMMAGINI.forEach((im) => {
    const b = document.createElement('button');
    b.className = 'contorno';
    b.tabIndex = -1;
    b.setAttribute('aria-label', im.nome);
    b.innerHTML = `<img src="${im.src}" alt="" loading="lazy">`;
    // disegni/ resta solo in locale: online il riquadro sparisce
    b.querySelector('img').addEventListener('error', () => b.remove());
    b.addEventListener('click', async () => {
      album.hidden = true;
      try { caricaDaColorare(await (await fetch(im.src)).blob()); } catch { Suoni.no(); }
    });
    griglia.appendChild(b);
  });
  $('#apri-album').addEventListener('click', () => { Suoni.pop(); album.hidden = false; });
  $('#chiudi-album').addEventListener('click', () => { Suoni.clic(); album.hidden = true; });
}

// Immagine scelta dal genitore: adattata al foglio e ripulita in bianco e nero
async function caricaDaColorare(file) {
  let img;
  try { img = await createImageBitmap(file); } catch { Suoni.no(); return; }
  nuovoDaColorare(() => inPixel(() => {
    const W = foglio.width, H = foglio.height;
    const k = Math.min((W * 0.95) / img.width, (H * 0.95) / img.height);
    const w = img.width * k, h = img.height * k;
    ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    const dati = ctx.getImageData(0, 0, W, H);
    const d = dati.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11 < 170 ? 33 : 255;
      d[i] = d[i + 1] = d[i + 2] = v;
      d[i + 3] = 255;
    }
    ctx.putImageData(dati, 0, 0);
  }));
}

// ---------- Colori e strumenti ----------
function coloreAttuale() {
  return stato.colore === 'arcobaleno' ? caso(VIVACI) : stato.colore;
}

function costruisciColori() {
  const barra = $('#colori');
  COLORI.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'tinta' + (c.valore === 'arcobaleno' ? ' arcobaleno' : '');
    b.style.setProperty('--c', c.valore);
    b.tabIndex = -1;
    b.setAttribute('aria-label', c.nome);
    b.dataset.colore = c.valore;
    b.addEventListener('click', () => {
      stato.colore = c.valore;
      if (stato.tool === 'gomma') stato.tool = 'pennello';
      Suoni.colore(i);
      aggiornaBarre();
    });
    barra.appendChild(b);
  });
}

function costruisciTimbri() {
  const barra = $('#timbri');
  const abc = $('#apri-gioco');
  TIMBRI.forEach((t) => {
    const b = document.createElement('button');
    b.className = 'strumento timbro';
    b.tabIndex = -1;
    b.dataset.timbro = t.id;
    b.setAttribute('aria-label', t.nome);
    b.appendChild(document.createElement('canvas'));
    b.addEventListener('click', () => {
      stato.tool = 'timbro';
      stato.timbro = t;
      Suoni.pop();
      aggiornaBarre();
    });
    barra.insertBefore(b, abc);
  });
}

function anteprimeTimbri() {
  const colore = stato.colore === 'arcobaleno' ? null : stato.colore;
  document.querySelectorAll('.timbro').forEach((b, i) => {
    const c = b.querySelector('canvas');
    const lato = Math.round(c.clientWidth * dpr) || 60;
    c.width = c.height = lato;
    const cx = c.getContext('2d');
    cx.clearRect(0, 0, lato, lato);
    TIMBRI[i].disegna(cx, lato / 2, lato / 2, lato * 0.9, colore || VIVACI[i % VIVACI.length]);
  });
}

function aggiornaBarre() {
  const anteprima = stato.colore === 'arcobaleno' ? '#E53935' : stato.colore;
  document.documentElement.style.setProperty('--colore', anteprima);
  document.querySelectorAll('.tinta').forEach((b) => b.classList.toggle('attivo', b.dataset.colore === stato.colore));
  document.querySelectorAll('.spessore').forEach((b) => {
    b.classList.toggle('attivo', +b.dataset.spessore === stato.spessore);
  });
  document.querySelectorAll('.pennello').forEach((b) => {
    b.classList.toggle('attivo', stato.tool === 'pennello' && stato.pennello === b.dataset.pennello);
  });
  document.querySelectorAll('[data-tool]').forEach((b) => b.classList.toggle('attivo', stato.tool === b.dataset.tool));
  document.querySelectorAll('.timbro').forEach((b) => {
    b.classList.toggle('attivo', stato.tool === 'timbro' && stato.timbro?.id === b.dataset.timbro);
  });
  $('#specchio').classList.toggle('attivo', stato.specchio);
  carta.classList.toggle('specchio', stato.specchio);
  anteprimeTimbri();
}

function collegaStrumenti() {
  document.querySelectorAll('.spessore').forEach((b) => b.addEventListener('click', () => {
    // Solo la grandezza: vale per pennelli, gomma e timbri
    stato.spessore = +b.dataset.spessore;
    Suoni.clic();
    aggiornaBarre();
  }));
  document.querySelectorAll('.pennello').forEach((b) => b.addEventListener('click', () => {
    stato.pennello = b.dataset.pennello;
    stato.tool = 'pennello';
    Suoni.clic();
    aggiornaBarre();
  }));
  document.querySelectorAll('[data-tool]').forEach((b) => b.addEventListener('click', () => {
    stato.tool = b.dataset.tool;
    Suoni.clic();
    aggiornaBarre();
  }));
  // Si accende e si spegne: vale per pennelli, gomma e timbri
  $('#specchio').addEventListener('click', () => {
    stato.specchio = !stato.specchio;
    Suoni.clic();
    aggiornaBarre();
  });
  $('#annulla').addEventListener('click', annulla);
  $('#cestino').addEventListener('click', foglioNuovo);
  $('#apri-gioco').addEventListener('click', () => { Suoni.pop(); gioco.apri(); });
  $('#chiudi-gioco').addEventListener('click', () => { Suoni.clic(); gioco.chiudi(); });

  // I bottoni non prendono mai il focus: Spazio e Invio non devono premerli
  document.addEventListener('mousedown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
}

// ---------- Disegno ----------
const tratti = new Map();

function punto(e) {
  const r = foglio.getBoundingClientRect();
  const k = lato().width / r.width;
  return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k };
}

// Misura del foglio in punti di disegno, non quella sullo schermo
function lato() { return { width: foglio.width / dpr, height: foglio.height / dpr }; }

function timbra(x, y) {
  const t = stato.timbro || TIMBRI[0];
  const misura = 90 * SCALA_TIMBRI[stato.spessore];
  const colore = coloreAttuale();
  t.disegna(ctx, x, y, misura, colore);
  if (stato.specchio) {
    ctx.save();
    ctx.translate(lato().width, 0);
    ctx.scale(-1, 1);
    t.disegna(ctx, x, y, misura, colore);
    ctx.restore();
  }
  Suoni.pop();
}

function coloreTratto(t) {
  if (stato.colore === 'arcobaleno') return `hsl(${t.tinta % 360}, 90%, 55%)`;
  return stato.colore;
}

// Versione chiara del colore, per la base del pastello
function schiarisci(colore, t) {
  if (colore.startsWith('hsl')) return `hsl(${t.tinta % 360}, 90%, 78%)`;
  const n = parseInt(colore.slice(1), 16);
  const f = (v) => Math.round(v + (255 - v) * 0.5);
  return `rgb(${f(n >> 16)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
}

// Punti sparsi lungo il tratto, per pastello, spray e brillantini
function lungoTratto(t, x, y, passo, fn) {
  const d = Math.hypot(x - t.x, y - t.y);
  const n = Math.max(1, Math.ceil(d / passo));
  for (let i = 1; i <= n; i++) fn(t.x + ((x - t.x) * i) / n, t.y + ((y - t.y) * i) / n);
}

function scintilla(px, py, r) {
  ctx.beginPath();
  ctx.moveTo(px, py - r);
  ctx.quadraticCurveTo(px, py, px + r, py);
  ctx.quadraticCurveTo(px, py, px, py + r);
  ctx.quadraticCurveTo(px, py, px - r, py);
  ctx.quadraticCurveTo(px, py, px, py - r);
  ctx.fill();
}

function segmento(t, x, y) {
  const gomma = stato.tool === 'gomma';
  const w = SPESSORI[stato.spessore];
  if (gomma || stato.pennello === 'pennarello') {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = gomma ? Math.max(w * 1.8, 40) : w;
    ctx.strokeStyle = gomma ? '#fff' : coloreTratto(t);
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(x + 0.01, y);
    ctx.stroke();
    return;
  }
  ctx.save();
  ctx.fillStyle = coloreTratto(t);
  if (stato.pennello === 'pastello') {
    // Pastello a cera: righe affiancate, alcune piene e altre più chiare
    const d = Math.hypot(x - t.x, y - t.y) || 1;
    const nx = -(y - t.y) / d, ny = (x - t.x) / d;
    if (!t.righe || t.righe.w !== w) {
      const n = Math.max(3, Math.round(w / 4));
      t.righe = Array.from({ length: n }, (_, i) => ({
        base: (i / (n - 1) - 0.5) * w * 0.85,
        o: 0,
        chiara: Math.random() < 0.4,
      }));
      t.righe.w = w;
    }
    const pieno = coloreTratto(t), chiaro = schiarisci(pieno, t);
    ctx.lineCap = 'round';
    ctx.lineWidth = ((w * 0.85) / (t.righe.length - 1)) * 1.1;
    for (const r of t.righe) {
      // La riga ondeggia un poco, così non sembra fatta col righello
      const prima = r.base + r.o;
      r.o = Math.max(-1.5, Math.min(1.5, r.o + (Math.random() - 0.5)));
      ctx.strokeStyle = r.chiara ? chiaro : pieno;
      ctx.beginPath();
      ctx.moveTo(t.x + nx * prima, t.y + ny * prima);
      ctx.lineTo(x + nx * (r.base + r.o) + 0.01, y + ny * (r.base + r.o));
      ctx.stroke();
    }
    // Grana della carta
    ctx.fillStyle = '#fff';
    ctx.globalAlpha = 0.5;
    lungoTratto(t, x, y, 4, (px, py) => {
      for (let i = 0; i < w * 0.12; i++) {
        const o = (Math.random() - 0.5) * w * 0.85;
        ctx.fillRect(px + nx * o, py + ny * o, 1.5, 1.5);
      }
    });
  } else if (stato.pennello === 'spray') {
    lungoTratto(t, x, y, 4, (px, py) => {
      for (let i = 0; i < w * 0.6; i++) {
        const a = Math.random() * Math.PI * 2, r = Math.random() * w * 1.3;
        ctx.beginPath();
        ctx.arc(px + Math.cos(a) * r, py + Math.sin(a) * r, 1 + Math.random(), 0, Math.PI * 2);
        ctx.fill();
      }
    });
  } else {
    lungoTratto(t, x, y, Math.max(6, w * 0.5), (px, py) => {
      const a = Math.random() * Math.PI * 2, r = Math.random() * w;
      ctx.fillStyle = Math.random() < 0.3 ? '#FDD835' : coloreTratto(t);
      scintilla(px + Math.cos(a) * r, py + Math.sin(a) * r, 3 + Math.random() * w * 0.35);
    });
  }
  ctx.restore();
}

foglio.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  foglio.setPointerCapture(e.pointerId);
  const p = punto(e);
  if (!tratti.size || stato.tool === 'timbro' || stato.tool === 'secchiello') salvaPassato();

  if (stato.tool === 'secchiello') {
    const colore = hexInRgb(coloreAttuale());
    const fatto = riempi(ctx, Math.floor(p.x * dpr), Math.floor(p.y * dpr), colore);
    if (fatto) { Suoni.splash(); modificato(); } else { passato.pop(); Suoni.no(); }
    return;
  }

  const t = { x: p.x, y: p.y, strada: 0, suono: 0, tinta: Math.random() * 360 };
  tratti.set(e.pointerId, t);
  if (stato.tool === 'timbro') { timbra(p.x, p.y); return; }
  if (stato.specchio) t.gemello = { ...t, x: lato().width - p.x };
  segmento(t, p.x, p.y);
  if (t.gemello) segmento(t.gemello, t.gemello.x, p.y);
  Suoni.tocco(p.y / lato().height);
});

foglio.addEventListener('pointermove', (e) => {
  const t = tratti.get(e.pointerId);
  if (!t) return;
  const h = lato().height;
  const eventi = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  for (const ev of eventi.length ? eventi : [e]) {
    const p = punto(ev);
    const d = Math.hypot(p.x - t.x, p.y - t.y);
    if (d < 0.5) continue;
    if (stato.tool === 'timbro') {
      t.strada += d;
      if (t.strada > 100 * SCALA_TIMBRI[stato.spessore]) { timbra(p.x, p.y); t.strada = 0; }
    } else {
      t.tinta += d * 0.8;
      segmento(t, p.x, p.y);
      if (t.gemello) {
        const g = t.gemello, gx = lato().width - p.x;
        g.tinta = t.tinta;
        segmento(g, gx, p.y);
        g.x = gx;
        g.y = p.y;
      }
      t.suono += d;
      if (t.suono > 70) { Suoni.tocco(p.y / h); t.suono = 0; }
    }
    t.x = p.x;
    t.y = p.y;
  }
});

function fineTratto(e) {
  if (tratti.delete(e.pointerId)) modificato();
}
foglio.addEventListener('pointerup', fineTratto);
foglio.addEventListener('pointercancel', fineTratto);

// ---------- Tastiera: lettere sul foglio con la voce ----------
const volante = $('#lettera-volante');
let timerVolante = 0;

function mostraLettera(car, colore, info) {
  volante.style.setProperty('--c', colore);
  if (/[0-9]/.test(car)) {
    const stelle = +car ? '⭐'.repeat(+car) : '';
    volante.innerHTML = `<span class="l">${car}</span><span class="stelle">${stelle}</span>`;
  } else {
    volante.innerHTML = `<span class="l">${car}</span><span class="e">${info.emoji}</span>
      <span class="p"><b>${info.parola[0]}</b>${info.parola.slice(1).toLowerCase()}</span>`;
  }
  volante.classList.add('visibile');
  clearTimeout(timerVolante);
  timerVolante = setTimeout(() => volante.classList.remove('visibile'), 1600);
}

function posizioneCasuale(margine) {
  const r = lato();
  return {
    x: margine + Math.random() * Math.max(1, r.width - margine * 2),
    y: margine + Math.random() * Math.max(1, r.height - margine * 2),
  };
}

function scriviLettera(car) {
  const r = lato();
  const misura = Math.min(r.height * 0.3, 200);
  const { x, y } = posizioneCasuale(misura * 0.6);
  const colore = coloreAttuale();
  salvaPassato();
  ctx.font = `900 ${misura}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = colore;
  ctx.fillText(car, x, y);
  ctx.lineWidth = misura * 0.035;
  ctx.strokeStyle = scurisci(colore);
  ctx.strokeText(car, x, y);
  const info = /[0-9]/.test(car) ? null : prossimaParola(car);
  mostraLettera(car, colore, info);
  Suoni.lettera();
  parla(frase(car, info?.parola));
  modificato();
}

function timbroCasuale() {
  const misura = 90 * SCALA_TIMBRI[stato.spessore];
  const { x, y } = posizioneCasuale(misura * 0.6);
  salvaPassato();
  caso(TIMBRI).disegna(ctx, x, y, misura, coloreAttuale());
  Suoni.pop();
  modificato();
}

const TASTI_SISTEMA = new Set(['Meta', 'Control', 'Alt', 'Shift', 'CapsLock', 'Fn', 'Escape', 'OS']);

document.addEventListener('keydown', (e) => {
  if (!$('#genitore').hidden) return;
  e.preventDefault();
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || TASTI_SISTEMA.has(e.key)) return;
  if (!$('#inizio').hidden || !album.hidden) return;
  const car = normalizza(e.key);
  if (gioco.aperto()) { gioco.tasto(car); return; }
  if (car) scriviLettera(car);
  else timbroCasuale();
});
document.addEventListener('keyup', (e) => { if ($('#genitore').hidden) e.preventDefault(); });

// ---------- Blocchi anti-uscita ----------
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dragstart', (e) => e.preventDefault());

let uscitaVoluta = false;

window.addEventListener('beforeunload', (e) => {
  if (imp.blocco && !uscitaVoluta) {
    e.preventDefault();
    e.returnValue = '';
  }
});

async function entraSchermoIntero() {
  if (!imp.blocco) return;
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    await navigator.keyboard?.lock?.();
  } catch { /* il browser può rifiutare: si continua lo stesso */ }
}

function esciSchermoIntero() {
  uscitaVoluta = true;
  navigator.keyboard?.unlock?.();
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}

document.addEventListener('fullscreenchange', () => {
  if (document.fullscreenElement) { uscitaVoluta = false; return; }
  // Uscita non voluta (es. Esc tenuto premuto): si riparte dalla schermata iniziale
  if (imp.blocco && !uscitaVoluta) $('#inizio').hidden = false;
});

$('#via').addEventListener('click', async () => {
  Suoni.sblocca();
  Suoni.pop();
  parla(' ');
  $('#inizio').hidden = true;
  await entraSchermoIntero();
});

// ---------- Menu genitori (lucchetto tenuto premuto) ----------
const lucchetto = $('#lucchetto');
let timerLucchetto = 0;

function annullaLucchetto() {
  clearTimeout(timerLucchetto);
  lucchetto.classList.remove('carica');
}
lucchetto.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  lucchetto.classList.add('carica');
  timerLucchetto = setTimeout(() => { annullaLucchetto(); apriGenitore(); }, 2000);
});
['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => lucchetto.addEventListener(ev, annullaLucchetto));

function apriGenitore() {
  $('#g-suoni').checked = imp.suoni;
  $('#g-voce').checked = imp.voce;
  $('#g-blocco').checked = imp.blocco;
  document.querySelectorAll('[name="g-genere"]').forEach((r) => { r.checked = r.value === imp.genere; });
  $('#g-esci').hidden = !document.fullscreenElement;
  $('#genitore').hidden = false;
  navigator.keyboard?.unlock?.();
}

function chiudiGenitore() {
  $('#genitore').hidden = true;
  if (document.fullscreenElement) navigator.keyboard?.lock?.().catch(() => {});
  else entraSchermoIntero();
}

function applicaImpostazioni() {
  Suoni.imposta(imp.suoni);
  impostaVoce(imp.voce);
}

function scaricaDisegno() {
  const tutto = copia(foglio);
  tutto.getContext('2d').drawImage(contorno, 0, 0);
  tutto.toBlob((blob) => {
    if (!blob) return;
    const ora = new Date();
    const due = (n) => String(n).padStart(2, '0');
    const nome = `disegno-${ora.getFullYear()}-${due(ora.getMonth() + 1)}-${due(ora.getDate())}-${due(ora.getHours())}${due(ora.getMinutes())}.png`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nome;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }, 'image/png');
}

$('#g-salva').addEventListener('click', scaricaDisegno);
$('#g-carica').addEventListener('click', () => $('#g-file').click());
$('#g-file').addEventListener('change', (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  chiudiGenitore();
  caricaDaColorare(file);
});
['suoni', 'voce', 'blocco'].forEach((k) => $(`#g-${k}`).addEventListener('change', (e) => {
  imp[k] = e.target.checked;
  salvaImpostazioni(imp);
  applicaImpostazioni();
}));
document.querySelectorAll('[name="g-genere"]').forEach((r) => r.addEventListener('change', () => {
  imp.genere = r.value;
  salvaImpostazioni(imp);
}));
$('#g-esci').addEventListener('click', () => { esciSchermoIntero(); $('#g-esci').hidden = true; });
$('#g-chiudi').addEventListener('click', chiudiGenitore);

// ---------- Avvio ----------
const gioco = creaGioco(imp);

costruisciColori();
costruisciTimbri();
costruisciAlbum();
collegaStrumenti();
applicaImpostazioni();
formaDelBox();
aggiornaBarre();
ripristina();
new ResizeObserver(() => {
  if (intatto) formaDelBox(); else adattaFoglio();
  anteprimeTimbri();
}).observe(box);

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
