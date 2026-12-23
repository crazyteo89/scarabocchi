// Lettere da ricalcare: tratti in un quadrato 100x100, uguali su ogni dispositivo
import { Suoni } from './suoni.js';

const TRATTI = {
  A: 'M22 86L50 14L78 86M33 60H67',
  B: 'M28 14V86M28 14H50A17 17 0 0 1 50 48H28M28 48H54A19 19 0 0 1 54 86H28',
  C: 'M78 28A36 36 0 1 0 78 72',
  D: 'M28 14V86M28 14H42A36 36 0 0 1 42 86H28',
  E: 'M74 14H28V86H74M28 50H66',
  F: 'M74 14H28V86M28 50H66',
  G: 'M78 28A36 36 0 1 0 84 56H58',
  H: 'M26 14V86M74 14V86M26 50H74',
  I: 'M50 14V86',
  J: 'M64 14V64A20 20 0 0 1 24 64',
  K: 'M28 14V86M74 14L28 54M44 40L76 86',
  L: 'M30 14V86H74',
  M: 'M18 86V14L50 62L82 14V86',
  N: 'M24 86V14L76 86V14',
  O: 'M50 14A36 36 0 1 0 50 86A36 36 0 1 0 50 14',
  P: 'M28 86V14H52A20 20 0 0 1 52 54H28',
  Q: 'M50 14A36 36 0 1 0 50 86A36 36 0 1 0 50 14M60 62L84 88',
  R: 'M28 86V14H52A20 20 0 0 1 52 54H28M48 54L76 86',
  S: 'M74 26C66 10 30 10 30 32C30 52 74 46 74 68C74 90 32 90 24 74',
  T: 'M18 14H82M50 14V86',
  U: 'M24 14V60A26 26 0 0 0 76 60V14',
  V: 'M20 14L50 86L80 14',
  W: 'M12 14L32 86L50 34L68 86L88 14',
  X: 'M22 14L78 86M78 14L22 86',
  Y: 'M20 14L50 50L80 14M50 50V86',
  Z: 'M24 14H76L24 86H76',
};

const LATO = 600;
const SPESSORE = 18;
const RAGGIO = 15;
const SCARTO = 2; // filo di bianco che si può lasciare ai bordi

// Punti da colorare: prima la linea centrale, poi tutta la larghezza della lettera
function campiona(d) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  const lungo = p.getTotalLength();
  const n = Math.round(lungo / 4);
  const linea = Array.from({ length: n + 1 }, (_, i) => {
    const { x, y } = p.getPointAtLength((lungo * i) / n);
    return { x, y, fatto: false };
  });
  const area = [];
  for (let y = 0; y <= 100; y += 2.5) {
    for (let x = 0; x <= 100; x += 2.5) {
      const vicino = linea.findIndex((q) => Math.hypot(q.x - x, q.y - y) <= SPESSORE / 2);
      if (vicino >= 0) area.push({ x, y, vicino, fatto: false });
    }
  }
  return [...linea, ...area.sort((a, b) => a.vicino - b.vicino)];
}

// Distanza del punto p dal pezzetto di tratto a-b
function distanza(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const q = dx * dx + dy * dy;
  const k = q ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / q)) : 0;
  return Math.hypot(p.x - a.x - dx * k, p.y - a.y - dy * k);
}

// Lettera da colorare col dito: vale qualsiasi verso, fuori dalla lettera non succede niente
export function creaRicalco(box, lettera, colore, finito) {
  const d = TRATTI[lettera];
  box.innerHTML = `
    <svg viewBox="0 0 100 100"><path d="${d}" fill="none" stroke="#d8c8ad" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <canvas width="${LATO}" height="${LATO}"></canvas>
    <i class="g-guida"></i>`;
  const tela = box.querySelector('canvas');
  const guida = box.querySelector('.g-guida');
  const ctx = tela.getContext('2d');
  ctx.scale(LATO / 100, LATO / 100);
  ctx.lineCap = ctx.lineJoin = 'round';

  function lettera100(tinta) {
    ctx.strokeStyle = tinta;
    ctx.lineWidth = SPESSORE;
    ctx.stroke(new Path2D(d));
  }
  lettera100('#fff');
  ctx.globalCompositeOperation = 'source-atop';

  const punti = campiona(d);
  const dita = new Map();
  let completa = false;

  // Il pallino indica da dove continuare
  function spostaGuida() {
    const p = punti.find((q) => !q.fatto);
    guida.hidden = completa || !p;
    if (!p) return;
    guida.style.left = `${p.x}%`;
    guida.style.top = `${p.y}%`;
  }

  function dove(e) {
    const r = tela.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * 100) / r.width, y: ((e.clientY - r.top) * 100) / r.height };
  }

  function traccia(a, b) {
    ctx.strokeStyle = colore;
    ctx.lineWidth = RAGGIO * 2;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x + 0.01, b.y);
    ctx.stroke();
    let nuovi = 0;
    for (const p of punti) {
      if (!p.fatto && distanza(p, a, b) < RAGGIO + SCARTO) { p.fatto = true; nuovi++; }
    }
    if (!nuovi) return;
    if (punti.every((p) => p.fatto)) {
      completa = true;
      lettera100(colore);
      finito();
    }
    spostaGuida();
  }

  tela.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (completa) return;
    tela.setPointerCapture(e.pointerId);
    const p = dove(e);
    dita.set(e.pointerId, { ...p, suono: 0 });
    Suoni.tocco(p.y / 100);
    traccia(p, p);
  });
  tela.addEventListener('pointermove', (e) => {
    const t = dita.get(e.pointerId);
    if (!t || completa) return;
    const p = dove(e);
    t.suono += Math.hypot(p.x - t.x, p.y - t.y);
    if (t.suono > 14) { Suoni.tocco(p.y / 100); t.suono = 0; }
    traccia(t, p);
    t.x = p.x;
    t.y = p.y;
  });
  ['pointerup', 'pointercancel'].forEach((ev) => tela.addEventListener(ev, (e) => dita.delete(e.pointerId)));

  spostaGuida();
}
