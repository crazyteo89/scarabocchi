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
  {
    id: 'palloncino',
    nome: 'Palloncino',
    d: 'M50 10C72 10 80 30 76 46C72 62 58 72 50 72C42 72 28 62 24 46C20 30 28 10 50 10ZM50 72L45 79H55ZM50 79Q60 85 48 90Q40 94 52 97M36 30Q38 21 46 19',
  },
  {
    id: 'mela',
    nome: 'Mela',
    d: 'M50 32C40 22 16 26 16 52C16 76 34 92 50 84C66 92 84 76 84 52C84 26 60 22 50 32ZM50 32Q49 20 54 10M54 22Q68 8 78 18Q66 30 54 22Z',
  },
  {
    id: 'barca',
    nome: 'Barca',
    d: 'M10 64H90L76 82H24ZM50 64V12M50 14L82 56H50ZM46 20L20 56H46ZM6 90q11-6 22 0t22 0t22 0t22 0',
  },
  {
    id: 'stella',
    nome: 'Stella',
    d: `M50 8L61 38H93L67 57L77 88L50 69L23 88L33 57L7 38H39Z${cerchio(42, 48, 3)}${cerchio(58, 48, 3)}M43 58q7 6 14 0`,
  },
  {
    id: 'nuvola',
    nome: 'Nuvola',
    d: 'M22 64C10 64 10 46 22 46C20 30 40 26 46 36C52 20 76 24 74 42C88 40 92 64 76 64ZM30 74l-4 10M50 74l-4 10M70 74l-4 10',
  },
  {
    id: 'coccinella',
    nome: 'Coccinella',
    d: `${cerchio(50, 24, 12)}M50 34C24 34 18 58 22 72C28 92 72 92 78 72C82 58 76 34 50 34ZM50 34V87
      ${cerchio(36, 52, 6)}${cerchio(64, 52, 6)}${cerchio(34, 72, 5)}${cerchio(66, 72, 5)}M44 14L36 4M56 14L64 4`,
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
