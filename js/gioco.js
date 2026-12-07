// Gioco delle lettere: "trova la lettera" e "scrivi la parola", con tastiera o toccando le tessere
import { LETTERE, ALFABETO, PAROLE, normalizza, parla } from './lettere.js';
import { Suoni } from './suoni.js';

const COLORI = ['#E53935', '#FB8C00', '#43A047', '#1E88E5', '#8E24AA', '#EC407A'];
const caso = (lista) => lista[Math.floor(Math.random() * lista.length)];
const mescola = (lista) => lista.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

export function creaGioco(imp) {
  // Finale al maschile o al femminile, scelto nel menu genitori
  const fine = () => (imp.genere === 'm' ? 'o' : 'a');
  const box = document.getElementById('gioco');
  const scena = document.getElementById('gioco-scena');
  const aiuto = document.getElementById('gioco-aiuto');
  const coriandoli = document.getElementById('coriandoli');
  const bottoniModo = box.querySelectorAll('.modo');

  let modo = 'lettera';
  let bersaglio = null;
  let parolaBersaglio = null;
  let parola = null;
  let indice = 0;
  let inPausa = false;
  let timerAiuto = 0;

  function scegliModo(m) {
    modo = m;
    bottoniModo.forEach((b) => b.classList.toggle('attivo', b.dataset.modo === m));
    nuovo();
  }

  function nuovo() {
    inPausa = false;
    aiuto.innerHTML = '';
    if (modo === 'lettera') nuovaLettera();
    else nuovaParola();
  }

  // Tessere grandi da toccare: le lettere giuste più qualche distrattore
  function tessere(giuste, quanteAltre) {
    const altre = mescola(ALFABETO.filter((l) => !giuste.includes(l))).slice(0, quanteAltre);
    return `<div class="g-tessere">${mescola([...giuste, ...altre])
      .map((l) => `<button class="tessera" tabindex="-1" data-l="${l}">${l}</button>`)
      .join('')}</div>`;
  }

  function collegaTessere() {
    scena.querySelectorAll('.tessera').forEach((b) => b.addEventListener('click', () => tasto(b.dataset.l)));
  }

  function nuovaLettera() {
    let l;
    do { l = caso(ALFABETO); } while (l === bersaglio);
    bersaglio = l;
    const [testo, emoji] = caso(LETTERE[l].parole);
    parolaBersaglio = testo;
    scena.style.setProperty('--c', caso(COLORI));
    scena.innerHTML = `
      <div class="g-emoji">${emoji}</div>
      <button class="g-lettera" tabindex="-1">${l}</button>
      <div class="g-parola"><b>${testo[0]}</b>${testo.slice(1).toLowerCase()}</div>
      ${tessere([l], 3)}`;
    scena.querySelector('.g-lettera').addEventListener('click', ripeti);
    collegaTessere();
    ripeti();
  }

  function nuovaParola() {
    let p;
    do { p = caso(PAROLE); } while (p === parola);
    parola = p;
    indice = 0;
    const lettere = [...p.parola];
    const lato = Math.min(window.innerHeight * 0.17, (window.innerWidth * 0.92) / lettere.length - 10, 150);
    scena.style.setProperty('--c', caso(COLORI));
    scena.style.setProperty('--lato', `${Math.floor(lato)}px`);
    const uniche = [...new Set(lettere.map(normalizza))];
    scena.innerHTML = `
      <div class="g-emoji">${p.emoji}</div>
      <div class="g-caselle">${lettere.map((c) => `<span class="casella">${c}</span>`).join('')}</div>
      ${tessere(uniche, Math.max(1, 6 - uniche.length))}`;
    scena.querySelector('.g-emoji').addEventListener('click', ripeti);
    collegaTessere();
    aggiornaCaselle();
    ripeti();
  }

  function aggiornaCaselle() {
    scena.querySelectorAll('.casella').forEach((c, i) => {
      c.classList.toggle('fatta', i < indice);
      c.classList.toggle('attuale', i === indice);
    });
  }

  function attesa() { return normalizza(parola.parola[indice]); }

  function ripeti() {
    if (modo === 'lettera') {
      const nome = LETTERE[bersaglio].nome;
      parla(`Trova la ${nome}! ${nome}, come ${parolaBersaglio}`);
    } else {
      const nome = LETTERE[attesa()].nome;
      parla(indice === 0 ? `Scriviamo ${parola.parola.toLowerCase()}! Trova la ${nome}` : `Ora la ${nome}`);
    }
  }

  function mostraAiuto(car) {
    clearTimeout(timerAiuto);
    const numero = /[0-9]/.test(car);
    aiuto.innerHTML = `<div class="bolla" style="--c:${caso(COLORI)}">${numero ? 'Questo è il' : 'Questa è la'} <b>${car}</b></div>`;
    parla(numero ? `Questo è il ${car}` : `Questa è la ${LETTERE[car].nome}`);
    timerAiuto = setTimeout(() => { aiuto.innerHTML = ''; }, 1800);
  }

  function festeggia(el, testo) {
    el?.classList.add('festa');
    Suoni.vittoria();
    parla(testo);
    lanciaCoriandoli(coriandoli);
  }

  function tasto(car) {
    if (inPausa || !car) return;
    if (modo === 'lettera') {
      if (car === bersaglio) {
        inPausa = true;
        festeggia(scena.querySelector('.g-lettera'), `Brav${fine()}! ${LETTERE[car].nome}!`);
        setTimeout(nuovo, 2200);
      } else {
        Suoni.boing();
        mostraAiuto(car);
      }
      return;
    }
    if (car === attesa()) {
      indice++;
      aggiornaCaselle();
      Suoni.lettera();
      if (indice === parola.parola.length) {
        inPausa = true;
        festeggia(scena.querySelector('.g-caselle'), `Bravissim${fine()}! Hai scritto ${parola.parola.toLowerCase()}!`);
        setTimeout(nuovo, 2800);
      } else {
        parla(LETTERE[car].nome);
        setTimeout(() => { if (!inPausa) ripeti(); }, 900);
      }
    } else {
      Suoni.boing();
      mostraAiuto(car);
    }
  }

  bottoniModo.forEach((b) => b.addEventListener('click', () => { Suoni.clic(); scegliModo(b.dataset.modo); }));

  return {
    apri() {
      box.hidden = false;
      scegliModo(modo);
    },
    chiudi() {
      box.hidden = true;
      clearTimeout(timerAiuto);
      if ('speechSynthesis' in window) speechSynthesis.cancel();
    },
    aperto: () => !box.hidden,
    tasto,
  };
}

function lanciaCoriandoli(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const pezzi = Array.from({ length: 140 }, () => ({
    x: w / 2 + (Math.random() - 0.5) * 120,
    y: h * 0.55,
    vx: (Math.random() - 0.5) * 18,
    vy: -Math.random() * 18 - 8,
    giro: Math.random() * 6,
    vg: (Math.random() - 0.5) * 0.4,
    c: caso(COLORI.concat('#FDD835')),
    s: 8 + Math.random() * 10,
  }));
  const inizio = performance.now();
  (function passo(t) {
    ctx.clearRect(0, 0, w, h);
    for (const p of pezzi) {
      p.vy += 0.5;
      p.x += p.vx;
      p.y += p.vy;
      p.giro += p.vg;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.giro);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      ctx.restore();
    }
    if (t - inizio < 2500) requestAnimationFrame(passo);
    else ctx.clearRect(0, 0, w, h);
  })(inizio);
}
