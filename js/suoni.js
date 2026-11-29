// Suoni sintetizzati con WebAudio: niente file da scaricare
const SCALA = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880];

let ac = null;
let uscita = null;
let attivi = true;

function audio() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    uscita = ac.createGain();
    uscita.gain.value = 0.8;
    uscita.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}

function nota(freq, { durata = 0.18, tipo = 'sine', volume = 0.14, ritardo = 0, fino = null } = {}) {
  if (!attivi) return;
  const a = audio();
  const t = a.currentTime + ritardo;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(freq, t);
  if (fino) osc.frequency.exponentialRampToValueAtTime(fino, t + durata);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
  osc.connect(g).connect(uscita);
  osc.start(t);
  osc.stop(t + durata + 0.05);
}

function rumore({ durata = 0.4, da = 3000, a = 300, volume = 0.12, tipo = 'lowpass' } = {}) {
  if (!attivi) return;
  const c = audio();
  const t = c.currentTime;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * durata), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = tipo;
  f.frequency.setValueAtTime(da, t);
  f.frequency.exponentialRampToValueAtTime(a, t + durata);
  const g = c.createGain();
  g.gain.setValueAtTime(volume, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
  src.connect(f).connect(g).connect(uscita);
  src.start(t);
}

export const Suoni = {
  sblocca: () => audio(),
  imposta: (on) => { attivi = on; },

  // altezza: 0 in alto, 1 in basso
  tocco(altezza) {
    const i = Math.max(0, Math.min(SCALA.length - 1, Math.round((1 - altezza) * (SCALA.length - 1))));
    nota(SCALA[i], { durata: 0.22, volume: 0.06, tipo: 'triangle' });
  },
  colore(i) { nota(SCALA[i % SCALA.length], { durata: 0.25, volume: 0.12 }); },
  clic() { nota(660, { durata: 0.08, volume: 0.08, tipo: 'triangle' }); },
  pop() { nota(320, { durata: 0.12, volume: 0.18, fino: 950 }); },
  splash() { rumore({ durata: 0.5, da: 400, a: 2500, tipo: 'bandpass', volume: 0.25 }); nota(200, { durata: 0.3, fino: 500, volume: 0.08 }); },
  via() { rumore({ durata: 0.6, da: 5000, a: 200, volume: 0.18 }); },
  annulla() { nota(700, { durata: 0.14, fino: 350, volume: 0.1, tipo: 'triangle' }); },
  no() { nota(220, { durata: 0.12, volume: 0.06, tipo: 'triangle' }); },
  boing() { nota(330, { durata: 0.3, fino: 160, volume: 0.12 }); },
  lettera() { nota(523.3, { durata: 0.12, volume: 0.1 }); nota(784, { durata: 0.2, volume: 0.1, ritardo: 0.08 }); },
  vittoria() {
    [523.3, 659.3, 784, 1046.5].forEach((f, i) => nota(f, { durata: 0.3, volume: 0.13, ritardo: i * 0.11, tipo: 'triangle' }));
  },
};
