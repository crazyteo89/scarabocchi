// Disegni da colorare: contorni in un quadrato 100x100, con zone chiuse per il secchiello

const cerchio = (x, y, r) => `M${x + r} ${y}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0Z`;

const petali = [0, 60, 120, 180, 240, 300]
  .map((g) => {
    const a = (g * Math.PI) / 180;
    return cerchio(+(50 + Math.cos(a) * 17).toFixed(1), +(38 + Math.sin(a) * 17).toFixed(1), 10);
  })
  .join('');

export const CONTORNI = [
  {
    id: 'sole',
    nome: 'Sole',
    d: `${cerchio(50, 50, 22)}M50 6v14M50 80v14M6 50h14M80 50h14M19 19l10 10M71 71l10 10M81 19l-10 10M19 81l10-10
      ${cerchio(42, 45, 3)}${cerchio(58, 45, 3)}M40 57q10 9 20 0`,
  },
  {
    id: 'casa',
    nome: 'Casa',
    d: 'M14 50L50 18L86 50ZM22 50V88H78V50M44 88V66H56V88M29 58h11v11h-11ZM60 58h11v11h-11ZM64 32V18h9v22',
  },
  {
    id: 'gatto',
    nome: 'Gatto',
    d: `${cerchio(50, 58, 28)}M29 39L26 14L46 31M71 39L74 14L54 31${cerchio(40, 52, 4)}${cerchio(60, 52, 4)}
      M46 62h8l-4 5ZM50 67q-5 6 -10 3M50 67q5 6 10 3M8 60l22 2M8 70l22-3M92 60l-22 2M92 70l-22-3`,
  },
  {
    id: 'pesce',
    nome: 'Pesce',
    d: `M14 50Q42 18 72 50Q42 82 14 50ZM72 50L92 32V68Z${cerchio(30, 46, 4)}M40 34Q50 22 60 36M46 50q4 6 0 12M54 46q5 8 0 16`,
  },
  {
    id: 'fiore',
    nome: 'Fiore',
    d: `${petali}${cerchio(50, 38, 9)}M50 57V94M50 80Q32 66 26 80Q40 88 50 80ZM50 74Q66 62 74 74Q62 82 50 74Z`,
  },
  {
    id: 'albero',
    nome: 'Albero',
    d: `M43 94V64H57V94Z${cerchio(32, 50, 17)}${cerchio(68, 50, 17)}${cerchio(50, 32, 22)}${cerchio(38, 36, 4)}${cerchio(62, 44, 4)}${cerchio(52, 22, 4)}`,
  },
  {
    id: 'macchina',
    nome: 'Macchina',
    d: `M6 72V56L22 53L33 36H66L80 53L94 57V72ZM37 41H48V53H28ZM52 41H64L73 53H52Z${cerchio(27, 73, 10)}${cerchio(73, 73, 10)}${cerchio(27, 73, 4)}${cerchio(73, 73, 4)}`,
  },
  {
    id: 'farfalla',
    nome: 'Farfalla',
    d: `M47 50Q22 6 10 30Q6 52 47 50ZM53 50Q78 6 90 30Q94 52 53 50ZM47 54Q16 60 22 80Q34 88 47 54ZM53 54Q84 60 78 80Q66 88 53 54Z
      M50 34Q55 52 50 76Q45 52 50 34ZM49 34Q44 22 38 18M51 34Q56 22 62 18${cerchio(26, 32, 6)}${cerchio(74, 32, 6)}`,
  },
];

// Pagine da colorare scelte da noi, in disegni/
export const IMMAGINI = [
  ['bluey', 'Bluey'], ['ariel', 'Ariel'], ['cip-ciop', 'Cip e Ciop'], ['paperina', 'Paperina'],
  ['pinocchio', 'Pinocchio'], ['pluto', 'Pluto'], ['winnie', 'Winnie the Pooh'], ['marie', 'Minù'],
  ['stitch', 'Stitch'], ['tamburino', 'Tamburino'], ['simba', 'Simba'],
].map(([id, nome]) => ({ id, nome, src: `disegni/${id}.png` }));

// Disegna il contorno centrato nell'area (w, h) in coordinate CSS
export function disegnaContorno(ctx, contorno, w, h) {
  const lato = Math.min(w, h) * 0.9;
  ctx.save();
  ctx.translate((w - lato) / 2, (h - lato) / 2);
  ctx.scale(lato / 100, lato / 100);
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#212121';
  ctx.stroke(new Path2D(contorno.d));
  ctx.restore();
}
