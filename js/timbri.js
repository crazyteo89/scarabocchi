// Timbri disegnati a mano: (ctx, x, y, dimensione, colore)

export function scurisci(hex, q = 0.35) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.round(v * (1 - q));
  return `rgb(${f(n >> 16)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
}

function bordo(ctx, s, colore) {
  ctx.lineWidth = Math.max(2, s * 0.06);
  ctx.strokeStyle = scurisci(colore);
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function occhio(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + r * 0.15, y + r * 0.1, r * 0.55, 0, Math.PI * 2);
  ctx.fillStyle = '#222';
  ctx.fill();
}

function stella(ctx, x, y, s, colore) {
  const R = s / 2, r = R * 0.48;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const raggio = i % 2 ? r : R;
    ctx.lineTo(x + Math.cos(a) * raggio, y + Math.sin(a) * raggio);
  }
  ctx.closePath();
  ctx.fillStyle = colore;
  ctx.fill();
  bordo(ctx, s, colore);
}

function cuore(ctx, x, y, s, colore) {
  const w = s / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + w * 0.85);
  ctx.bezierCurveTo(x - w * 1.3, y - w * 0.1, x - w * 0.6, y - w * 1.05, x, y - w * 0.4);
  ctx.bezierCurveTo(x + w * 0.6, y - w * 1.05, x + w * 1.3, y - w * 0.1, x, y + w * 0.85);
  ctx.closePath();
  ctx.fillStyle = colore;
  ctx.fill();
  bordo(ctx, s, colore);
}

function sole(ctx, x, y, s, colore) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = s * 0.08;
  ctx.strokeStyle = colore;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * s * 0.33, y + Math.sin(a) * s * 0.33);
    ctx.lineTo(x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.5);
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x, y, s * 0.26, 0, Math.PI * 2);
  ctx.fillStyle = colore;
  ctx.fill();
  bordo(ctx, s, colore);
}

function fiore(ctx, x, y, s, colore) {
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * s * 0.25, y + Math.sin(a) * s * 0.25, s * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = colore;
    ctx.fill();
    bordo(ctx, s, colore);
  }
  const centro = colore.toUpperCase() === '#FDD835' ? '#FB8C00' : '#FDD835';
  ctx.beginPath();
  ctx.arc(x, y, s * 0.15, 0, Math.PI * 2);
  ctx.fillStyle = centro;
  ctx.fill();
  bordo(ctx, s, centro);
}

function pesce(ctx, x, y, s, colore) {
  ctx.beginPath();
  ctx.moveTo(x + s * 0.12, y);
  ctx.lineTo(x + s * 0.5, y - s * 0.22);
  ctx.lineTo(x + s * 0.5, y + s * 0.22);
  ctx.closePath();
  ctx.fillStyle = colore;
  ctx.fill();
  bordo(ctx, s, colore);
  ctx.beginPath();
  ctx.ellipse(x - s * 0.08, y, s * 0.36, s * 0.24, 0, 0, Math.PI * 2);
  ctx.fillStyle = colore;
  ctx.fill();
  bordo(ctx, s, colore);
  occhio(ctx, x - s * 0.24, y - s * 0.05, s * 0.065);
}

function faccina(ctx, x, y, s, colore) {
  ctx.beginPath();
  ctx.arc(x, y, s * 0.45, 0, Math.PI * 2);
  ctx.fillStyle = colore;
  ctx.fill();
  bordo(ctx, s, colore);
  occhio(ctx, x - s * 0.15, y - s * 0.1, s * 0.08);
  occhio(ctx, x + s * 0.15, y - s * 0.1, s * 0.08);
  ctx.beginPath();
  ctx.arc(x, y + s * 0.04, s * 0.22, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.lineWidth = s * 0.06;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#222';
  ctx.stroke();
}

function palloncino(ctx, x, y, s, colore) {
  const cy = y - s * 0.1;
  // Filo arricciato
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, cy + s * 0.38);
  ctx.bezierCurveTo(x + s * 0.1, y + s * 0.38, x - s * 0.1, y + s * 0.42, x + s * 0.03, y + s * 0.5);
  ctx.lineWidth = Math.max(1.5, s * 0.03);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#555';
  ctx.stroke();
  ctx.restore();
  // Nodino
  ctx.beginPath();
  ctx.moveTo(x, cy + s * 0.33);
  ctx.lineTo(x + s * 0.06, cy + s * 0.41);
  ctx.lineTo(x - s * 0.06, cy + s * 0.41);
  ctx.closePath();
  ctx.fillStyle = colore;
  ctx.fill();
  bordo(ctx, s, colore);
  ctx.beginPath();
  ctx.ellipse(x, cy, s * 0.28, s * 0.34, 0, 0, Math.PI * 2);
  ctx.fillStyle = colore;
  ctx.fill();
  bordo(ctx, s, colore);
  // Riflesso
  ctx.beginPath();
  ctx.ellipse(x - s * 0.1, cy - s * 0.14, s * 0.05, s * 0.09, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.fill();
}

function farfalla(ctx, x, y, s, colore) {
  ctx.fillStyle = colore;
  for (const v of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(x + v * s * 0.24, y + s * 0.2, s * 0.17, s * 0.19, v * -0.5, 0, Math.PI * 2);
    ctx.fill();
    bordo(ctx, s, colore);
    ctx.beginPath();
    ctx.ellipse(x + v * s * 0.26, y - s * 0.13, s * 0.21, s * 0.26, v * 0.6, 0, Math.PI * 2);
    ctx.fill();
    bordo(ctx, s, colore);
  }
  // Corpo e antenne
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = Math.max(1.5, s * 0.035);
  ctx.beginPath();
  ctx.moveTo(x - s * 0.13, y - s * 0.45);
  ctx.lineTo(x, y - s * 0.22);
  ctx.lineTo(x + s * 0.13, y - s * 0.45);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y + s * 0.03, s * 0.055, s * 0.29, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#3a3a3a';
  ctx.fill();
  ctx.restore();
}

function gatto(ctx, x, y, s, colore) {
  ctx.fillStyle = colore;
  for (const v of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + v * s * 0.38, y - s * 0.02);
    ctx.lineTo(x + v * s * 0.36, y - s * 0.46);
    ctx.lineTo(x + v * s * 0.06, y - s * 0.26);
    ctx.closePath();
    ctx.fill();
    bordo(ctx, s, colore);
  }
  ctx.beginPath();
  ctx.ellipse(x, y + s * 0.08, s * 0.42, s * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
  bordo(ctx, s, colore);
  occhio(ctx, x - s * 0.16, y, s * 0.08);
  occhio(ctx, x + s * 0.16, y, s * 0.08);
  // Naso, bocca e baffi
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#222';
  ctx.lineWidth = Math.max(1.5, s * 0.03);
  ctx.beginPath();
  ctx.arc(x - s * 0.06, y + s * 0.18, s * 0.06, 0, Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + s * 0.06, y + s * 0.18, s * 0.06, 0, Math.PI);
  ctx.stroke();
  for (const v of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + v * s * 0.24, y + s * 0.14);
    ctx.lineTo(x + v * s * 0.48, y + s * 0.1);
    ctx.moveTo(x + v * s * 0.24, y + s * 0.2);
    ctx.lineTo(x + v * s * 0.48, y + s * 0.24);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y + s * 0.14, s * 0.04, 0, Math.PI * 2);
  ctx.fillStyle = '#222';
  ctx.fill();
  ctx.restore();
}

function macchina(ctx, x, y, s, colore) {
  ctx.beginPath();
  ctx.moveTo(x - s * 0.48, y + s * 0.2);
  ctx.lineTo(x - s * 0.48, y);
  ctx.lineTo(x - s * 0.3, y - s * 0.04);
  ctx.lineTo(x - s * 0.18, y - s * 0.28);
  ctx.lineTo(x + s * 0.18, y - s * 0.28);
  ctx.lineTo(x + s * 0.3, y - s * 0.04);
  ctx.lineTo(x + s * 0.48, y);
  ctx.lineTo(x + s * 0.48, y + s * 0.2);
  ctx.closePath();
  ctx.fillStyle = colore;
  ctx.fill();
  bordo(ctx, s, colore);
  // Finestrini
  ctx.fillStyle = '#e3f4ff';
  ctx.fillRect(x - s * 0.16, y - s * 0.2, s * 0.13, s * 0.15);
  ctx.fillRect(x + s * 0.03, y - s * 0.2, s * 0.13, s * 0.15);
  for (const v of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(x + v * s * 0.26, y + s * 0.2, s * 0.12, 0, Math.PI * 2);
    ctx.fillStyle = '#3a3a3a';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + v * s * 0.26, y + s * 0.2, s * 0.05, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
  }
}

function casa(ctx, x, y, s, colore) {
  ctx.beginPath();
  ctx.rect(x - s * 0.32, y - s * 0.06, s * 0.64, s * 0.5);
  ctx.fillStyle = '#fff';
  ctx.fill();
  bordo(ctx, s, colore);
  ctx.beginPath();
  ctx.moveTo(x - s * 0.46, y - s * 0.04);
  ctx.lineTo(x, y - s * 0.46);
  ctx.lineTo(x + s * 0.46, y - s * 0.04);
  ctx.closePath();
  ctx.fillStyle = colore;
  ctx.fill();
  bordo(ctx, s, colore);
  ctx.beginPath();
  ctx.rect(x - s * 0.09, y + s * 0.14, s * 0.18, s * 0.3);
  ctx.fillStyle = colore;
  ctx.fill();
  bordo(ctx, s, colore);
}

export const TIMBRI = [
  { id: 'stella', nome: 'Stella', disegna: stella },
  { id: 'cuore', nome: 'Cuore', disegna: cuore },
  { id: 'sole', nome: 'Sole', disegna: sole },
  { id: 'fiore', nome: 'Fiore', disegna: fiore },
  { id: 'pesce', nome: 'Pesce', disegna: pesce },
  { id: 'faccina', nome: 'Faccina', disegna: faccina },
  { id: 'palloncino', nome: 'Palloncino', disegna: palloncino },
  { id: 'farfalla', nome: 'Farfalla', disegna: farfalla },
  { id: 'gatto', nome: 'Gatto', disegna: gatto },
  { id: 'macchina', nome: 'Macchina', disegna: macchina },
  { id: 'casa', nome: 'Casa', disegna: casa },
];
