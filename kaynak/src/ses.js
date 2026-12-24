// Bütün sesler burada, kodla üretiliyor (ses dosyası yok, telif derdi yok).
let ac = null, ana = null, efekt = null, muzikG = null, yanki = null, gurultu = null;
export const ayar = { ses: 0.8, muzik: 0.8, sustur: false, sessiz: false };

export function baslat() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ac = new AC();
  const son = ac.createDynamicsCompressor(); son.threshold.value = -2; son.ratio.value = 20; son.attack.value = 0.002; son.release.value = 0.12; son.knee.value = 2;
  ana = ac.createGain(); ana.gain.value = ayar.sustur ? 0 : 1; ana.connect(son); son.connect(ac.destination);
  const komp = ac.createDynamicsCompressor(); komp.threshold.value = -14; komp.ratio.value = 5; komp.connect(ana);
  efekt = ac.createGain(); efekt.gain.value = ayar.ses; efekt.connect(komp);
  muzikG = ac.createGain(); muzikG.gain.value = ayar.muzik; muzikG.connect(ana);
  // büyük mekan yankısı
  const n = ac.sampleRate * 1.8, ir = ac.createBuffer(2, n, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
  const cv = ac.createConvolver(); cv.buffer = ir;
  yanki = ac.createGain(); yanki.gain.value = 0.35; yanki.connect(cv); cv.connect(efekt);
  const m = ac.sampleRate * 2; gurultu = ac.createBuffer(1, m, ac.sampleRate);
  const g = gurultu.getChannelData(0); for (let i = 0; i < m; i++) g[i] = Math.random() * 2 - 1;
}
const kaydir = (g, v) => { if (g) g.gain.setTargetAtTime(v, ac.currentTime, 0.04); };
export function sesAyarla(v) { ayar.ses = v; kaydir(efekt, v); }
export function muzikAyarla(v) { ayar.muzik = v; kaydir(muzikG, v); }
export function susturAyarla(v) { ayar.sustur = v; kaydir(ana, v ? 0 : 1); }
export const baglam = () => ac && { ac, muzikG, muzikSes: () => (ayar.sustur ? 0 : ayar.muzik) };
const hazir = () => ac && !ayar.sessiz && ayar.ses > 0;

// temel ton: f1'den f2'ye kayar
function ton({ f = 440, f2 = f, d = 0.2, g = 0.2, tip = 'sine', t = 0, a = 0.005, y = 0, hedef }) {
  if (!hazir()) return;
  const o = ac.createOscillator(), v = ac.createGain(), s = ac.currentTime + t;
  o.type = tip; o.frequency.setValueAtTime(Math.max(1, f), s);
  if (f2 !== f) o.frequency.exponentialRampToValueAtTime(Math.max(1, f2), s + d);
  v.gain.setValueAtTime(0.0001, s); v.gain.linearRampToValueAtTime(g, s + a); v.gain.exponentialRampToValueAtTime(0.0001, s + d);
  o.connect(v); v.connect(hedef || efekt); if (y) v.connect(yanki);
  o.start(s); o.stop(s + d + 0.02);
}
// temel gürültü: filtreli
function hisirti({ f = 1000, f2 = f, q = 0.8, d = 0.3, g = 0.3, tip = 'lowpass', t = 0, a = 0.003, y = 0 }) {
  if (!hazir()) return;
  const b = ac.createBufferSource(), fl = ac.createBiquadFilter(), v = ac.createGain(), s = ac.currentTime + t;
  b.buffer = gurultu; b.loop = true;
  fl.type = tip; fl.Q.value = q; fl.frequency.setValueAtTime(f, s); if (f2 !== f) fl.frequency.exponentialRampToValueAtTime(Math.max(20, f2), s + d);
  v.gain.setValueAtTime(0.0001, s); v.gain.linearRampToValueAtTime(g, s + a); v.gain.exponentialRampToValueAtTime(0.0001, s + d);
  b.connect(fl); fl.connect(v); v.connect(efekt); if (y) v.connect(yanki);
  b.start(s, Math.random()); b.stop(s + d + 0.02);
}
const N = n => 440 * Math.pow(2, (n - 69) / 12); // midi -> Hz
const r = (a, b) => a + Math.random() * (b - a);

export const ses = {
  tik(h = 1) { ton({ f: r(1500, 1700), f2: 500, d: 0.04, g: 0.16 * h, tip: 'square' }); hisirti({ f: 4000, d: 0.02, g: 0.12 * h, tip: 'highpass' }); },
  patla(s = 1) {
    hisirti({ f: 1800, f2: 60, d: 0.9 + s * 0.7, g: Math.min(1.1, 0.7 * s + 0.2), y: 1 });
    ton({ f: 130, f2: 24, d: 0.7 + s * 0.4, g: Math.min(1, 0.7 * s), y: 1 });
    hisirti({ f: 500, f2: 90, d: 1.4 * s + 0.4, g: 0.25, t: 0.12 });
  },
  silah(tip = 'tufek') {
    const c = { tufek: [2600, 0.13, 0.5], tabanca: [3200, 0.1, 0.4], pompa: [1500, 0.35, 0.8], nisanci: [2200, 0.6, 0.95], susturucu: [5200, 0.06, 0.2], mini: [2900, 0.06, 0.35], top: [700, 0.7, 1] }[tip] || [2600, 0.13, 0.5];
    hisirti({ f: c[0], f2: 200, d: c[1], g: c[2], y: tip !== 'susturucu' }); ton({ f: 180, f2: 45, d: c[1] * 1.1, g: c[2] * 0.7, tip: 'triangle' });
  },
  lazer(f = 1400) { ton({ f, f2: f / 7, d: 0.22, g: 0.18, tip: 'sawtooth', y: 1 }); ton({ f: f * 1.5, f2: f / 5, d: 0.16, g: 0.1, tip: 'square' }); },
  isin(d = 1.2) { ton({ f: 90, f2: 130, d, g: 0.35, tip: 'sawtooth', a: 0.05, y: 1 }); ton({ f: 720, f2: 1100, d, g: 0.1, tip: 'square', a: 0.05 }); hisirti({ f: 900, f2: 3000, d, g: 0.25, a: 0.05, y: 1 }); },
  sarj(d = 1.2) { ton({ f: 70, f2: 900, d, g: 0.2, tip: 'sawtooth', a: d * 0.8, y: 1 }); ton({ f: 140, f2: 1830, d, g: 0.12, a: d * 0.8 }); },
  buyu(k = 0) { [0, 4, 7, 11, 14, 19].forEach((n, i) => ton({ f: N(72 + n + k), d: 0.7, g: 0.09, t: i * 0.045, tip: 'triangle', y: 1 })); hisirti({ f: 5000, f2: 9000, d: 0.5, g: 0.06, tip: 'highpass' }); },
  karanlik(d = 1.6) { [38, 39, 45, 51].forEach(n => ton({ f: N(n), f2: N(n - 1), d, g: 0.13, tip: 'sawtooth', a: 0.25, y: 1 })); },
  simsek() { hisirti({ f: 7000, f2: 200, d: 0.35, g: 0.7, tip: 'highpass' }); hisirti({ f: 900, f2: 50, d: 1.8, g: 0.8, t: 0.05, y: 1 }); },
  elektrik(d = 0.5) { for (let i = 0; i < d * 24; i++) hisirti({ f: r(2500, 7000), d: 0.03, g: 0.18, tip: 'bandpass', q: 4, t: r(0, d) }); ton({ f: 100, d, g: 0.12, tip: 'sawtooth' }); },
  bip(f = 1900, d = 0.07, g = 0.2) { ton({ f, d, g, tip: 'square' }); },
  vus(d = 0.45, g = 0.4) { hisirti({ f: 350, f2: 2600, d: d * 0.5, g, tip: 'bandpass', q: 1.2, a: d * 0.4 }); hisirti({ f: 2600, f2: 300, d: d * 0.6, g, tip: 'bandpass', q: 1.2, t: d * 0.4 }); },
  darbe(s = 1) { ton({ f: 170, f2: 45, d: 0.22, g: 0.75 * s, y: 1 }); hisirti({ f: 1100, f2: 200, d: 0.1, g: 0.5 * s }); },
  metal() { [523, 1187, 1741, 2633].forEach(f => ton({ f: f * r(0.96, 1.04), d: r(0.3, 0.8), g: 0.11, tip: 'triangle', y: 1 })); hisirti({ f: 5000, d: 0.05, g: 0.3, tip: 'highpass' }); },
  kilic() { hisirti({ f: 2000, f2: 8500, d: 0.18, g: 0.3, tip: 'bandpass', q: 2.5 }); ton({ f: 2900, f2: 3300, d: 0.35, g: 0.06, t: 0.05, y: 1 }); },
  cam() { for (let i = 0; i < 9; i++) ton({ f: r(2200, 6400), d: r(0.08, 0.4), g: 0.07, t: r(0, 0.22), tip: 'triangle', y: 1 }); hisirti({ f: 6000, d: 0.25, g: 0.35, tip: 'highpass' }); },
  tahta() { ton({ f: 260, f2: 130, d: 0.09, g: 0.5, tip: 'triangle' }); hisirti({ f: 900, d: 0.06, g: 0.45, tip: 'bandpass' }); },
  catirti() { for (let i = 0; i < 7; i++) hisirti({ f: r(500, 2200), d: 0.05, g: 0.4, tip: 'bandpass', q: 3, t: i * r(0.04, 0.09) }); },
  su(s = 1) { hisirti({ f: 900, f2: 2600, d: 0.6 * s, g: 0.45, tip: 'bandpass', y: 1 }); hisirti({ f: 400, f2: 150, d: 0.9 * s, g: 0.4 }); for (let i = 0; i < 6; i++) ton({ f: r(400, 900), f2: r(900, 1600), d: 0.07, g: 0.07, t: r(0.15, 0.7) }); },
  baloncuk(n = 6) { for (let i = 0; i < n; i++) ton({ f: r(300, 700), f2: r(900, 1700), d: 0.09, g: 0.13, t: r(0, 0.5) }); },
  pop() { ton({ f: 500, f2: 1400, d: 0.05, g: 0.3 }); hisirti({ f: 2800, d: 0.04, g: 0.4, tip: 'bandpass' }); },
  motor(d = 1.5, f = 55, f2 = 120) { ton({ f, f2, d, g: 0.28, tip: 'sawtooth', a: 0.1 }); ton({ f: f * 1.51, f2: f2 * 1.49, d, g: 0.18, tip: 'square', a: 0.1 }); hisirti({ f: 260, f2: 600, d, g: 0.2, a: 0.1 }); },
  lastik(d = 0.8) { ton({ f: 950, f2: 760, d, g: 0.08, tip: 'sawtooth', a: 0.04, y: 1 }); hisirti({ f: 1900, d, g: 0.25, tip: 'bandpass', q: 5, a: 0.04 }); },
  siren(d = 2) { for (let i = 0; i < d / 0.7; i++) { ton({ f: 650, f2: 1250, d: 0.35, g: 0.12, tip: 'triangle', t: i * 0.7, a: 0.03, y: 1 }); ton({ f: 1250, f2: 650, d: 0.35, g: 0.12, tip: 'triangle', t: i * 0.7 + 0.35, a: 0.03, y: 1 }); } },
  alarm(n = 3) { for (let i = 0; i < n; i++) { ton({ f: 740, d: 0.26, g: 0.16, tip: 'sawtooth', t: i * 0.6, y: 1 }); ton({ f: 554, d: 0.26, g: 0.16, tip: 'sawtooth', t: i * 0.6 + 0.3, y: 1 }); } },
  korna(d = 0.9) { [185, 233, 311].forEach(f => ton({ f, d, g: 0.22, tip: 'sawtooth', a: 0.03, y: 1 })); },
  boru(d = 1.4) { [58, 87, 117].forEach(f => ton({ f, f2: f * 0.97, d, g: 0.35, tip: 'sawtooth', a: 0.15, y: 1 })); },
  kukre(s = 1) { ton({ f: 140 / s, f2: 55 / s, d: 1.2, g: 0.45, tip: 'sawtooth', a: 0.12, y: 1 }); ton({ f: 187 / s, f2: 62 / s, d: 1.1, g: 0.3, tip: 'square', a: 0.12 }); hisirti({ f: 900 / s, f2: 250, d: 1.2, g: 0.6, a: 0.1, y: 1 }); },
  ciyak() { ton({ f: 1500, f2: 600, d: 0.25, g: 0.14, tip: 'sawtooth', y: 1 }); ton({ f: 1900, f2: 900, d: 0.2, g: 0.1, tip: 'square', t: 0.06 }); },
  hav() { ton({ f: r(300, 420), f2: 160, d: 0.18, g: 0.2, tip: 'sawtooth' }); hisirti({ f: 800, d: 0.15, g: 0.2, tip: 'bandpass' }); },
  vizilti(d = 1) { ton({ f: 210, f2: 260, d, g: 0.12, tip: 'sawtooth', a: 0.1 }); ton({ f: 217, f2: 251, d, g: 0.12, tip: 'sawtooth', a: 0.1 }); },
  kalp() { ton({ f: 70, f2: 40, d: 0.16, g: 0.9 }); ton({ f: 60, f2: 36, d: 0.2, g: 0.7, t: 0.22 }); },
  ruzgar(d = 2.5) { hisirti({ f: 300, f2: 900, d, g: 0.35, tip: 'bandpass', q: 1.6, a: d * 0.5, y: 1 }); },
  ates(d = 1.4) { hisirti({ f: 700, f2: 1500, d, g: 0.5, a: 0.15, y: 1 }); for (let i = 0; i < 10; i++) hisirti({ f: 3000, d: 0.02, g: 0.3, tip: 'highpass', t: r(0, d) }); },
  helikopter(d = 2) { for (let i = 0; i < d * 13; i++) hisirti({ f: 320, f2: 120, d: 0.07, g: 0.5, t: i / 13 }); },
  ucak(d = 2) { ton({ f: 420, f2: 110, d, g: 0.13, tip: 'sawtooth', a: d * 0.4, y: 1 }); hisirti({ f: 1600, f2: 300, d, g: 0.4, a: d * 0.4, y: 1 }); },
  islik(d = 1.1) { ton({ f: 2100, f2: 420, d, g: 0.14, a: 0.08, y: 1 }); },
  geiger(d = 1.2, n = 30) { for (let i = 0; i < n; i++) hisirti({ f: 5000, d: 0.008, g: 0.5, tip: 'highpass', t: Math.pow(Math.random(), 0.6) * d }); },
  statik(d = 0.4) { hisirti({ f: 3500, d, g: 0.3, tip: 'bandpass', q: 0.4 }); },
  matkap(d = 1.2) { ton({ f: 160, f2: 230, d, g: 0.2, tip: 'sawtooth' }); ton({ f: 700, f2: 940, d, g: 0.07, tip: 'square' }); hisirti({ f: 2500, d, g: 0.2, tip: 'bandpass' }); },
  testere(d = 1.2) { ton({ f: 95, f2: 165, d, g: 0.35, tip: 'sawtooth' }); ton({ f: 101, f2: 158, d, g: 0.3, tip: 'square' }); hisirti({ f: 3200, d, g: 0.15, tip: 'bandpass' }); },
  para(n = 4) { for (let i = 0; i < n; i++) { ton({ f: 1320, d: 0.06, g: 0.12, tip: 'square', t: i * 0.09 }); ton({ f: 1760, d: 0.18, g: 0.12, tip: 'square', t: i * 0.09 + 0.05 }); } },
  zil() { [880, 1320, 1760, 2637].forEach((f, i) => ton({ f, d: 1.4 - i * 0.25, g: 0.14 / (i + 1) * 1.6, y: 1 })); },
  davul(n = 1, ara = 0.4) { for (let i = 0; i < n; i++) { ton({ f: 110, f2: 42, d: 0.35, g: 0.8, t: i * ara, y: 1 }); hisirti({ f: 300, d: 0.08, g: 0.3, t: i * ara }); } },
  adim() { ton({ f: 95, f2: 30, d: 0.35, g: 0.9, y: 1 }); hisirti({ f: 240, d: 0.25, g: 0.6 }); },
  melodi(notalar, tip = 'square', bpm = 150, g = 0.12, oct = 0) { let t = 0; const b = 60 / bpm; for (const [n, d] of notalar) { if (n) ton({ f: N(n + oct), d: d * b * 0.95, g, tip, t, y: 1 }); t += d * b; } },
  vurus(tur = 'kick') { if (tur === 'kick') ton({ f: 150, f2: 38, d: 0.22, g: 0.9 }); else hisirti({ f: 6000, d: 0.05, g: 0.2, tip: 'highpass' }); },
  yuh() { [220, 233, 196, 174].forEach((f, i) => ton({ f, f2: f * 0.6, d: 1.1, g: 0.08, tip: 'sawtooth', t: i * 0.03, a: 0.2, y: 1 })); hisirti({ f: 700, f2: 350, d: 1.2, g: 0.2, tip: 'bandpass', a: 0.2 }); },
  alkis(d = 2.5) { for (let i = 0; i < d * 60; i++) hisirti({ f: r(1200, 3200), d: 0.03, g: 0.12 * (1 - i / (d * 80)), tip: 'bandpass', q: 1.5, t: r(0, d) }); hisirti({ f: 1100, d, g: 0.12, tip: 'bandpass', a: 0.4 }); },
  uzgun() { this.melodi([[58, 1], [57, 1], [56, 1], [55, 3]], 'sawtooth', 170, 0.13); },
  zafer() { this.melodi([[67, 0.5], [67, 0.5], [67, 0.5], [72, 1.5], [70, 0.5], [72, 0.5], [76, 1], [79, 3]], 'sawtooth', 170, 0.12); this.melodi([[48, 1.5], [55, 1.5], [52, 1.5], [60, 3]], 'triangle', 170, 0.2); },
  dugme() { ton({ f: 520, f2: 760, d: 0.06, g: 0.12, tip: 'triangle' }); },
  gerilim(d = 2.6) { ton({ f: 90, f2: 620, d, g: 0.1, tip: 'sawtooth', a: d * 0.85, y: 1 }); hisirti({ f: 500, f2: 5200, d, g: 0.16, tip: 'bandpass', q: 1.4, a: d * 0.9 }); },
  dusus() { ton({ f: 95, f2: 30, d: 1.1, g: 0.9 }); hisirti({ f: 5200, f2: 300, d: 0.9, g: 0.3, y: 1 }); },
  trampet(d) { for (let t = 0; t < d; t += 0.055) hisirti({ f: 2200, d: 0.05, g: 0.05 + 0.13 * t / d, tip: 'bandpass', t }); },
};

// Sunucu: tarayıcının Türkçe sesi varsa oyunun adını okur
export function sunucu(metin) {
  try {
    if (ayar.sessiz || ayar.sustur || !ayar.ses || !window.speechSynthesis) return;
    const v = speechSynthesis.getVoices().find(x => /^tr/i.test(x.lang)); if (!v) return;
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(metin); u.voice = v; u.lang = 'tr-TR'; u.volume = ayar.ses; u.rate = 1.05; speechSynthesis.speak(u);
  } catch { /* sessiz geç */ }
}
