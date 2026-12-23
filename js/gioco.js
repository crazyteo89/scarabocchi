// Giochi: lettere e parole (tastiera o tessere), "conta", "ricalca", colori, versi, cucù, grande e piccolo
import { LETTERE, ALFABETO, PAROLE, NUMERI, DA_CONTARE, DA_TROVARE, ANIMALI, DA_MISURARE, normalizza, parla } from './lettere.js';
import { Suoni } from './suoni.js';
import { salvaImpostazioni } from './archivio.js';
import { creaRicalco } from './ricalco.js';

const COLORI = ['#E53935', '#FB8C00', '#43A047', '#1E88E5', '#8E24AA', '#EC407A'];
// Lettere con pochi tratti: si ricalcano per prime
const FACILI = [...'ILOTVCUE'];
const MISURE = ['piccolo', 'medio', 'grande'];
const CESPUGLIO = `<svg class="cespuglio" viewBox="0 0 100 100"><path d="M8 92C-4 74 6 58 20 58C20 40 40 32 50 44C62 30 82 40 80 58C96 58 104 76 92 92Z" fill="#66BB6A" stroke="#2E7D32" stroke-width="4" stroke-linejoin="round"/><path d="M26 74q6 -8 12 0M46 62q6 -8 12 0M62 78q6 -8 12 0" fill="none" stroke="#2E7D32" stroke-width="4" stroke-linecap="round"/></svg>`;
const maiuscola = (t) => t[0].toUpperCase() + t.slice(1);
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
  let timerNuovo = 0;
  let timerRipeti = 0;
  let quanti = 0;
  let contati = 0;
  let cosa = null;
  let cercato = '.oggetto'; // selettore delle figure giuste da toccare
  let ordine = [];

  // Giri fatti, ricordati alla prossima apertura: decidono la difficoltà
  function giroFatto(nome) {
    imp[nome]++;
    salvaImpostazioni(imp);
  }

  function fermaTimer() {
    [timerAiuto, timerNuovo, timerRipeti].forEach(clearTimeout);
  }

  function scegliModo(m) {
    fermaTimer();
    modo = m;
    box.classList.toggle('senza-aiuto', m !== 'lettera' && m !== 'parola');
    bottoniModo.forEach((b) => b.classList.toggle('attivo', b.dataset.modo === m));
    nuovo();
  }

  function nuovo() {
    inPausa = false;
    aiuto.innerHTML = '';
    if (modo === 'lettera') nuovaLettera();
    else if (modo === 'parola') nuovaParola();
    else if (modo === 'conta') nuovaConta();
    else if (modo === 'ricalca') nuovoRicalco();
    else if (modo === 'colore') nuovoColore();
    else if (modo === 'verso') nuovoVerso();
    else if (modo === 'cucu') nuovoCucu();
    else nuovaMisura();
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

  // Conta: si tocca in qualsiasi ordine e non si può sbagliare
  function nuovaConta() {
    let n, c;
    // Salendo spariscono i numeri più piccoli
    const da = Math.max(1, Math.floor(imp.contaFino / 3));
    do { n = da + Math.floor(Math.random() * (imp.contaFino - da + 1)); } while (n === quanti);
    do { c = caso(DA_CONTARE); } while (c === cosa);
    quanti = n;
    cercato = '.oggetto';
    cosa = c;
    contati = 0;
    scena.style.setProperty('--c', caso(COLORI));
    scena.innerHTML = `
      <div class="g-numero">&nbsp;</div>
      <div class="g-oggetti">${`<button class="oggetto" tabindex="-1">${c.emoji}</button>`.repeat(n)}</div>`;
    scena.querySelectorAll('.oggetto').forEach((b) => b.addEventListener('pointerdown', () => conta(b)));
    misuraOggetti();
    ripeti();
  }

  function misuraOggetti() {
    const quanti = scena.querySelectorAll('.oggetto').length;
    const inPiedi = window.innerHeight > window.innerWidth;
    const colonne = inPiedi ? Math.min(quanti, 3) : quanti > 5 ? Math.ceil(quanti / 2) : quanti;
    const righe = Math.ceil(quanti / colonne);
    const lato = Math.floor(Math.min((window.innerWidth * 0.9) / colonne, (window.innerHeight * 0.52) / righe, 190));
    scena.style.setProperty('--lato', `${lato}px`);
    scena.style.setProperty('--colonne', colonne);
  }

  function conta(b) {
    if (inPausa || !b || b.classList.contains('contato')) return;
    contati++;
    b.classList.add('contato');
    const numero = scena.querySelector('.g-numero');
    numero.textContent = contati;
    if (contati < quanti) {
      Suoni.colore(contati - 1);
      parla(NUMERI[contati]);
      return;
    }
    inPausa = true;
    // Due oggetti in più a ogni giro, ricordati alla prossima apertura
    if (imp.contaFino < 9) {
      imp.contaFino = Math.min(9, imp.contaFino + 2);
      salvaImpostazioni(imp);
    }
    const detto = NUMERI[quanti];
    const totale = quanti === 1 ? `È ${cosa.uno}` : `Sono ${detto} ${cosa.tanti.split(' ')[1]}`;
    festeggia(numero, `${detto}! ${totale}! Brav${fine()}!`);
    timerNuovo = setTimeout(nuovo, 3800);
  }

  // Figure da toccare sotto un titolo: base dei giochi qui sotto
  function mettiFigure(titolo, figure, alTocco) {
    scena.innerHTML = `
      <button class="g-titolo" tabindex="-1">${titolo}</button>
      <div class="g-oggetti">${figure.join('')}</div>`;
    scena.querySelector('.g-titolo').addEventListener('click', () => { if (!inPausa) ripeti(); });
    scena.querySelectorAll('.oggetto').forEach((b) => b.addEventListener('pointerdown', () => {
      if (inPausa || b.classList.contains('contato')) return;
      clearTimeout(timerRipeti);
      alTocco(b);
    }));
    misuraOggetti();
    ripeti();
  }

  const mancanti = () => scena.querySelectorAll(`${cercato}:not(.contato)`).length;

  function giroFinito(el, testo, attesaMs) {
    inPausa = true;
    festeggia(el, testo);
    timerNuovo = setTimeout(nuovo, attesaMs);
  }

  // Figura diversa da quella chiesta: si dice cos'è e poi si ripete la domanda
  function nonQuesta(b, testo) {
    b.classList.remove('dondola');
    void b.offsetWidth;
    b.classList.add('dondola');
    Suoni.pop();
    parla(testo);
    timerRipeti = setTimeout(ripeti, 3400);
  }

  function nuovoColore() {
    let col;
    do { col = caso(DA_TROVARE); } while (col === cosa);
    cosa = col;
    cercato = '[data-ok]';
    const altri = DA_TROVARE.filter((d) => d !== col && !col.simili.includes(d.nome));
    const altre = mescola(altri.flatMap((d) => d.cose.map(([emoji, nome]) => [emoji, nome, d.nome]))).slice(0, 3);
    const figure = [
      ...mescola(col.cose).slice(0, 3).map(([emoji, nome]) => `<button class="oggetto" tabindex="-1" data-ok data-nome="${nome}" data-colore="${col.nome}">${emoji}</button>`),
      ...altre.map(([emoji, nome, colore]) => `<button class="oggetto" tabindex="-1" data-nome="${nome}" data-colore="${colore}">${emoji}</button>`),
    ];
    scena.style.setProperty('--c', col.c);
    mettiFigure(`<i class="macchia"></i>${col.nome}`, mescola(figure), (b) => {
      const detto = `${maiuscola(b.dataset.nome)}! ${maiuscola(b.dataset.colore)}!`;
      if (!b.matches(cercato)) { nonQuesta(b, detto); return; }
      b.classList.add('contato');
      if (mancanti()) {
        Suoni.lettera();
        parla(detto);
      } else giroFinito(scena.querySelector('.g-titolo'), `Brav${fine()}! Hai trovato tutto quello che è ${col.nome}!`, 3400);
    });
  }

  function nuovoVerso() {
    const conVerso = ANIMALI.filter((a) => a.verso);
    let a;
    do { a = caso(conVerso); } while (a === cosa);
    cosa = a;
    cercato = `[data-i="${conVerso.indexOf(a)}"]`;
    // Due animali al primo giro, poi tre
    const altri = mescola(conVerso.filter((x) => x !== a)).slice(0, imp.giriVerso < 1 ? 1 : 2);
    scena.style.setProperty('--c', caso(COLORI));
    mettiFigure(`${maiuscola(a.verso)}!`, mescola([a, ...altri]).map((x) => `<button class="oggetto" tabindex="-1" data-i="${conVerso.indexOf(x)}">${x.emoji}</button>`), (b) => {
      const toccato = conVerso[b.dataset.i];
      const detto = `${maiuscola(toccato.nome)} fa ${toccato.verso}!`;
      if (toccato !== a) { nonQuesta(b, detto); return; }
      b.classList.add('contato');
      giroFatto('giriVerso');
      giroFinito(b, `Brav${fine()}! ${detto}`, 3200);
    });
  }

  function nuovoCucu() {
    cercato = '.oggetto';
    const nascosti = mescola(ANIMALI).slice(0, 3 + Math.floor(Math.random() * 3));
    scena.style.setProperty('--c', '#43A047');
    mettiFigure('Cucù!', nascosti.map((a, i) => `<button class="oggetto nascosto" tabindex="-1" data-i="${i}"><span>${a.emoji}</span>${CESPUGLIO}</button>`), (b) => {
      b.classList.add('contato');
      const chi = `Cucù! ${maiuscola(nascosti[b.dataset.i].nome)}!`;
      if (mancanti()) {
        Suoni.pop();
        parla(chi);
      } else giroFinito(b, `${chi} Brav${fine()}, sono tutti qui!`, 3800);
    });
  }

  const aggettivo = (m) => (m === 2 ? 'grande' : MISURE[m].slice(0, -1) + cosa.f);

  function nuovaMisura() {
    let c;
    do { c = caso(DA_MISURARE); } while (c === cosa);
    cosa = c;
    // Prima grande o piccolo, poi a giri alterni tre misure in ordine
    const inFila = imp.giriMisura % 2 === 1;
    ordine = inFila ? [0, 1, 2] : [caso([0, 2])];
    cercato = `[data-m="${ordine[0]}"]`;
    scena.style.setProperty('--c', caso(COLORI));
    mettiFigure(maiuscola(aggettivo(ordine[0])), mescola(inFila ? [0, 1, 2] : [0, 2]).map((m) => `<button class="oggetto" tabindex="-1" data-m="${m}">${c.emoji}</button>`), (b) => {
      const m = +b.dataset.m;
      if (m !== ordine[0]) { nonQuesta(b, `Quest${c.f} è ${c.nome} ${aggettivo(m)}!`); return; }
      b.classList.add('contato');
      ordine.shift();
      if (ordine.length) {
        cercato = `[data-m="${ordine[0]}"]`;
        scena.querySelector('.g-titolo').textContent = maiuscola(aggettivo(ordine[0]));
        Suoni.colore(m * 2);
        ripeti();
        return;
      }
      giroFatto('giriMisura');
      giroFinito(b, `Brav${fine()}! ${maiuscola(c.nome)} ${aggettivo(m)}!`, 3200);
    });
  }

  function nuovoRicalco() {
    let l;
    do { l = caso(imp.giriRicalca < 2 ? FACILI : ALFABETO); } while (l === bersaglio);
    bersaglio = l;
    const [testo, emoji] = caso(LETTERE[l].parole);
    parolaBersaglio = testo;
    const colore = caso(COLORI);
    scena.style.setProperty('--c', colore);
    scena.innerHTML = `
      <div class="g-ricalca">
        <div class="g-traccia"></div>
        <div>
          <div class="g-emoji">${emoji}</div>
          <div class="g-parola"><b>${testo[0]}</b>${testo.slice(1).toLowerCase()}</div>
        </div>
      </div>`;
    const traccia = scena.querySelector('.g-traccia');
    scena.querySelector('.g-emoji').addEventListener('click', ripeti);
    creaRicalco(traccia, l, colore, () => {
      inPausa = true;
      giroFatto('giriRicalca');
      festeggia(traccia, `Brav${fine()}! ${LETTERE[l].nome}, come ${testo}!`);
      timerNuovo = setTimeout(nuovo, 2800);
    });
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
    } else if (modo === 'conta') {
      parla(quanti === 1 ? `Tocca ${cosa.uno}!` : `Contiamo ${cosa.tanti}!`);
    } else if (modo === 'ricalca') {
      const nome = LETTERE[bersaglio].nome;
      parla(`Colora la ${nome} col dito! ${nome}, come ${parolaBersaglio}`);
    } else if (modo === 'colore') {
      parla(`Tocca tutto quello che è ${cosa.nome}!`);
    } else if (modo === 'verso') {
      parla(`Chi fa ${cosa.verso}?`);
    } else if (modo === 'cucu') {
      parla("Chi c'è dietro i cespugli?");
    } else if (modo === 'misura') {
      parla(`Tocca ${cosa.nome} ${aggettivo(ordine[0])}!`);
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
    if (inPausa) return;
    // Fuori dalle lettere va bene qualsiasi tasto: tocca la prossima figura giusta
    if (modo === 'ricalca') { ripeti(); return; }
    if (modo !== 'lettera' && modo !== 'parola') {
      scena.querySelector(`${cercato}:not(.contato)`)?.dispatchEvent(new PointerEvent('pointerdown'));
      return;
    }
    if (!car) return;
    if (modo === 'lettera') {
      if (car === bersaglio) {
        inPausa = true;
        festeggia(scena.querySelector('.g-lettera'), `Brav${fine()}! ${LETTERE[car].nome}!`);
        timerNuovo = setTimeout(nuovo, 2200);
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
        timerNuovo = setTimeout(nuovo, 2800);
      } else {
        parla(LETTERE[car].nome);
        clearTimeout(timerRipeti);
        timerRipeti = setTimeout(() => { if (!inPausa) ripeti(); }, 900);
      }
    } else {
      Suoni.boing();
      mostraAiuto(car);
    }
  }

  bottoniModo.forEach((b) => b.addEventListener('click', () => { Suoni.clic(); scegliModo(b.dataset.modo); }));
  window.addEventListener('resize', () => { if (!box.hidden && scena.querySelector('.oggetto')) misuraOggetti(); });

  return {
    apri() {
      box.hidden = false;
      scegliModo(modo);
    },
    chiudi() {
      box.hidden = true;
      fermaTimer();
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
