// Şarkılar: çark dönerken kısık ve boğuk başlar, gerilimle yükselir, çark durunca drop patlar,
// bir sonraki çevirişe kadar çalar. Çarkın durma anı şarkının drop anına denk getirilir.
import { baglam } from './ses.js';
const LISTE = () => window.SARKILAR || [];
let torba = [], sirada = null, calan = null, sonDosya = '';
const simdi = () => performance.now() / 1000;
export const durum = { get ad() { return calan?.s.ad || ''; } };

function sec() { // hepsi çalınmadan tekrar yok
  if (!LISTE().length) return null; if (!torba.length) { torba = [...LISTE()].sort(() => Math.random() - 0.5); if (torba.length > 1 && torba.at(-1).dosya === sonDosya) torba.unshift(torba.pop()); }
  const s = torba.pop(); sonDosya = s.dosya; return { s, d: s.droplar[Math.floor(Math.random() * s.droplar.length)] };
}
// sıradaki şarkıyı önceden indir
export function hazirla() {
  const b = baglam(); if (sirada || !b) return; const q = sirada = sec(); if (!q) { sirada = null; return; } const yol = 'muzik/' + q.s.dosya;
  const yedek = () => { const e = new Audio(yol); e.preload = 'auto'; e.onerror = () => { q.bozuk = true; if (sirada === q) sirada = null; }; e.oncanplaythrough = () => { q.hazir = true; }; q.el = e; e.load(); };
  if (location.protocol === 'file:') { yedek(); return; } // çift tıklayıp açınca tarayıcı fetch'e izin vermez
  fetch(yol).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(v => b.ac.decodeAudioData(v)).then(t => { q.tampon = t; q.hazir = true; }).catch(h => { console.warn('Şarkı açılamadı:', yol, h); if (sirada === q) sirada = null; });
}
class Calan {
  constructor(q) { Object.assign(this, q); this.sev = 0; this.evre = 'gerilim'; if (q.tampon) { const { ac, muzikG } = baglam(); this.g = ac.createGain(); this.g.gain.value = 0; this.f = ac.createBiquadFilter(); this.f.type = 'lowpass'; this.f.Q.value = 0.9; this.f.frequency.value = 350; this.f.connect(this.g); this.g.connect(muzikG); } else this.el.onended = () => { this.el.currentTime = this.s.droplar[0]; this.el.play().catch(() => { }); }; }
  oynat(kon, gecikme = 0) { // kon: şarkının saniyesi
    if (this.tampon) { const { ac } = baglam(), t = ac.currentTime + 0.02 + gecikme; if (this.k) { try { this.k.stop(t); } catch { /* bitti */ } } const k = this.k = ac.createBufferSource(); k.buffer = this.tampon; k.loop = true; k.loopStart = this.s.droplar[0]; k.loopEnd = Math.min(this.s.bitis || 1e9, this.tampon.duration); k.connect(this.f); k.start(t, kon); this.t0 = t - kon; }
    else { this.el.volume = 0; const f = () => { this.el.currentTime = kon; this.el.play().catch(() => { }); }; gecikme > 0.02 ? setTimeout(f, gecikme * 1000) : f(); }
  }
  konum() { return this.tampon ? baglam().ac.currentTime - this.t0 : this.el.currentTime; }
  sustur(s = 0.5) { this.evre = 'bitis'; this.bas = simdi(); this.sure = s; this.sev0 = this.sev; }
  adim() {
    if (this.evre === 'gerilim' && simdi() >= this.bas + this.sure - 0.012) { this.evre = 'drop'; this.bas = simdi(); }
    const t = simdi() - this.bas; let v = 1, f = 20000;
    if (this.evre === 'gerilim') { const p = Math.min(1, Math.max(0, t / this.sure)); v = (0.22 + 0.45 * Math.pow(p, 2.2)) * Math.min(1, t / 0.5); f = 480 * Math.pow(11, Math.pow(p, 1.5)); }
    else if (this.evre === 'drop') v = t < 3.5 ? 1 : 0.76 + 0.24 * Math.exp(-(t - 3.5) / 1.2);
    else { v = this.sev0 * Math.max(0, 1 - t / this.sure); if (t > this.sure + 0.1) { this.k?.stop(); this.g?.disconnect(); this.el?.pause(); return true; } }
    this.sev = v; const b = baglam(); if (this.tampon) { this.g.gain.setTargetAtTime(v, b.ac.currentTime, this.evre === 'drop' ? 0.004 : 0.04); if (this.evre !== 'bitis') this.f.frequency.setTargetAtTime(f, b.ac.currentTime, this.evre === 'drop' ? 0.004 : 0.05); } else this.el.volume = Math.max(0, Math.min(1, v * b.muzikSes()));
  }
}
let giden = [];
export function bitir(s = 0.6) { if (calan) { calan.sustur(s); giden.push(calan); calan = null; } }
// çark dönmeye başladı; sure saniye sonra duracak
export function basla(sure) {
  bitir(0.35); if (!sirada?.hazir) { hazirla(); return false; } const c = calan = new Calan(sirada); sirada = null; c.bas = simdi(); c.sure = sure; c.bekliyor = true; const k = c.d - sure; c.oynat(Math.max(0, k), Math.max(0, -k)); setTimeout(hazirla, 1500); return true;
}
// drop'a kaç saniye kaldı (çark buna göre durur)
export const kalan = () => (calan?.bekliyor ? calan.bas + (calan.evre === 'gerilim' ? calan.sure : 0) - simdi() : 0);
// çark durdu: drop
export function patla() {
  if (!calan?.bekliyor) { if (!sirada?.hazir) { hazirla(); return false; } bitir(0.2); calan = new Calan(sirada); sirada = null; calan.oynat(calan.d); setTimeout(hazirla, 1500); }
  else if (Math.abs(calan.konum() - calan.d) > 0.3) calan.oynat(calan.d); // sekme takıldıysa drop'a sar
  calan.bekliyor = false; calan.evre = 'drop'; calan.bas = simdi(); calan.adim(); return true;
}
let olcer = null, veri = null, tepe = 0;
// bas vuruşu (0-1): ampuller buna göre parlar
export function vurus() { const b = baglam(); if (!calan || calan.evre !== 'drop' || !calan.tampon) return 0; if (!olcer) { olcer = b.ac.createAnalyser(); olcer.fftSize = 512; olcer.smoothingTimeConstant = 0.35; b.muzikG.connect(olcer); veri = new Uint8Array(olcer.frequencyBinCount); } olcer.getByteFrequencyData(veri); const v = (veri[0] + veri[1]) / 510; tepe = Math.max(v, tepe * 0.995); return tepe > 0.05 ? Math.pow(v / tepe, 3) : 0; }
export function adim() { calan?.adim(); if (giden.length) giden = giden.filter(c => !c.adim()); }
export const _test = () => ({ calan, sirada, giden });
