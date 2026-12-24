// Çark, işaretçi ve çarkı çeviren karakter.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone as iskeletKopya } from 'three/examples/jsm/utils/SkeletonUtils.js';
import * as K from './kit.js';
import { sahne, saat, E, V, metinDoku, temizle } from './motor.js';
import { ses } from './ses.js';
import { kisiYap } from './kisiler.js';
const { kutu, kure, silindir, koni, simit, grup, p, mat } = K, PI = Math.PI, IKI = PI * 2;
export const RENKLER = ['#d8322a', '#1f7f8c', '#e89b1c', '#5a4bb8', '#2f8f57', '#cf4f86', '#2f68c8', '#b8591f'];
export const R = 3.05, CY = 4.05;

const govde = new THREE.Group(), disk = new THREE.Group(); sahne.add(govde); govde.position.set(0, 0, -0.8);
const cv = document.createElement('canvas'); cv.width = cv.height = 2048; const x = cv.getContext('2d'); const doku = new THREE.CanvasTexture(cv); doku.colorSpace = THREE.SRGBColorSpace; doku.anisotropy = 8;
const yuzM = new THREE.MeshStandardMaterial({ map: doku, roughness: 0.5, emissive: '#fff', emissiveMap: doku, emissiveIntensity: 0.3 });
const yuz = new THREE.Mesh(new THREE.CircleGeometry(R, 96), yuzM); yuz.position.z = 0.16; yuz.receiveShadow = true;
disk.position.y = CY; disk.add(p(silindir(R + 0.02, R + 0.02, 0.3, '#5a2a1c', { n: 64 }), 0, 0, 0, PI / 2), yuz, simit(R + 0.1, 0.17, '#f5b82e', { n: 96, m: 0.35, r: 0.35 }), p(silindir(0.46, 0.52, 0.34, '#fff3d6', { n: 24 }), 0, 0, 0.28, PI / 2), p(kure(0.3, '#e0352b', { s: 3, r: 0.3 }), 0, 0, 0.44));
const civiler = new THREE.Group(); disk.add(civiler);
const ampul = []; for (let i = 0; i < 28; i++) { const a = i / 28 * IKI; const b = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd98a' })); b.material.toneMapped = true; b.position.set(Math.cos(a) * (R + 0.42), CY + Math.sin(a) * (R + 0.42), 0.12); ampul.push(b); govde.add(b); }
govde.add(disk, p(simit(R + 0.42, 0.13, '#b8262a', { n: 96 }), 0, CY, 0), p(kutu(0.34, 7.4, 0.34, '#b8262a'), 1.5, 3, -0.55, 0, 0, 0.3), p(kutu(0.34, 7.4, 0.34, '#b8262a'), -1.5, 3, -0.55, 0, 0, -0.3), p(kutu(4.6, 0.3, 1.2, '#f5b82e'), 0, 0.15, -0.3), p(silindir(0.26, 0.26, 0.9, '#3a2a30'), 0, CY, -0.35, PI / 2));
const ok = p(grup(p(koni(0.27, 0.72, '#fff3d6', { n: 4 }), 0, -0.36, 0, PI), p(kure(0.2, '#f5b82e', { s: 2 }), 0, 0.02, 0.05)), 0, CY + R + 0.62, 0.42); govde.add(ok);
let okAci = 0, okHiz = 0;

export const cark = { biletler: [], g: govde, disk, aci: 0, acik: true, donuyor: false };
const agirlik = b => b.w ?? 1;
export function araliklar() { const t = cark.biletler.reduce((a, b) => a + agirlik(b), 0) || 1; let s = 0; return cark.biletler.map(b => { const w = agirlik(b) / t * IKI; const r = { b, a: s, w }; s += w; return r; }); }
export function ciz() {
  const c = 1024; x.clearRect(0, 0, 2048, 2048); x.fillStyle = '#5a2a1c'; x.fillRect(0, 0, 2048, 2048); const ar = araliklar();
  for (const { b, a, w } of ar) { x.beginPath(); x.moveTo(c, c); x.arc(c, c, c, -a, -(a + w), true); x.closePath(); x.fillStyle = b.renk; x.fill(); const gr = x.createRadialGradient(c, c, 200, c, c, c); gr.addColorStop(0, 'rgba(0,0,0,.28)'); gr.addColorStop(0.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(255,255,255,.12)'); x.fillStyle = gr; x.fill(); if (ar.length > 1) { x.strokeStyle = '#fff3d6'; x.lineWidth = ar.length > 24 ? 6 : 11; x.stroke(); } }
  for (const { b, a, w } of ar) { if (agirlik(b) < 0.5) continue; x.save(); x.translate(c, c); x.rotate(-(a + w / 2)); const gen = c * 0.66, en = 2 * c * 0.6 * Math.tan(Math.min(w, 1.2) / 2); let s = [b.ad], f = 0; const kl = b.ad.split(' '); x.font = '100px Shrikhand'; const ol = l => Math.max(...l.map(q => x.measureText(q).width)); for (let i = 0; i < kl.length; i++) { const l = i ? [kl.slice(0, i).join(' '), kl.slice(i).join(' ')] : [b.ad], g = Math.min(150, en * (i ? 0.36 : 0.72), 100 * gen / ol(l)); if (g > f * 1.08) { f = g; s = l; } } x.font = `${f}px Shrikhand`; x.textAlign = 'right'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = Math.max(5, f * 0.17); x.strokeStyle = '#1b1420'; x.fillStyle = '#fff3d6'; s.forEach((q, i) => { const y = (i - (s.length - 1) / 2) * f * 1.05; x.strokeText(q, c * 0.94, y); x.fillText(q, c * 0.94, y); }); x.restore(); }
  doku.needsUpdate = true;
  civiler.children.slice().forEach(m => civiler.remove(m)); if (ar.length > 1) for (const { a } of ar) civiler.add(p(silindir(0.05, 0.05, 0.3, '#fff3d6', { n: 8 }), Math.cos(a) * (R + 0.08), Math.sin(a) * (R + 0.08), 0.26, PI / 2));
}
// komşu dilimler aynı renk olmasın
export function boya() { const b = cark.biletler, n = b.length; b.forEach((t, i) => { const o = b[(i - 1 + n) % n]?.renk, s = b[(i + 1) % n]?.renk; if (!t.renk || (n > 1 && t.renk === o)) t.renk = RENKLER.filter(r => r !== o && r !== s)[(i * 3 + n) % 6]; }); }
export function biletKoy(l) { cark.biletler = l; l.forEach((t, i) => { if (!t.renk) t.renk = RENKLER[i % 8]; t.w = 1; }); boya(); ciz(); }

const iste = () => { let r; do { r = crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296; } while (r === 0); return r; };
export async function cevir(sure = 7, gerilim, kalan) {
  const ar = araliklar(), sec = Math.floor(iste() * ar.length), s = ar[sec]; const hedef = s.a + s.w * (0.1 + 0.8 * iste());
  const bas = cark.aci, tam = 5 + Math.floor(iste() * 3); let son = PI / 2 - hedef - tam * IKI; while (son > bas - tam * IKI + 0.01) son -= IKI; while (son <= bas - (tam + 1) * IKI) son += IKI;
  cark.donuyor = true; await saat.gec(0.45, a => { cark.aci = bas + Math.sin(a * PI / 2) * 0.2; }, E.io);
  const b2 = cark.aci; let onceki = dilim(); ses.vus(0.6);
  const kl = kalan?.() || 0; if (kl > sure * 0.5) sure = Math.min(kl, sure * 1.2); let gr = false; await saat.gec(sure, () => { }, t => { if (!gr && sure * (1 - t) < 2.7) { gr = true; gerilim?.(); } const q = 1 - Math.pow(1 - t, 2.7); cark.aci = b2 + (son - b2) * q; const d = dilim(); if (d !== onceki) { onceki = d; okHiz = -9; ses.tik(0.5 + t * 0.5); } return t; });
  cark.aci = son; cark.donuyor = false; return s.b;
}
const dilim = () => { const ar = araliklar(); let t = ((PI / 2 - cark.aci) % IKI + IKI) % IKI; const i = ar.findIndex(r => t >= r.a && t < r.a + r.w); return ar.length > 1 ? i : Math.floor(t * 3); };
export const tepedeki = () => araliklar()[dilim()]?.b;
export const isik = { bas: 0 };
export function adim(dt) {
  if (!cark.donuyor && cark.bosta) cark.aci -= dt * 0.16; disk.rotation.z = cark.aci; okHiz += (-okAci * 260 - okHiz * 17) * dt; okAci += okHiz * dt; okAci = Math.max(-0.7, Math.min(0.3, okAci)); ok.rotation.z = okAci;
  const t = saat.t * (cark.donuyor ? 14 : 3); ampul.forEach((b, i) => b.material.color.set((i + Math.floor(t)) % 3 === 0 ? '#ffe9b0' : '#c8752b').multiplyScalar(((i + Math.floor(t)) % 3 === 0 ? 2 : 1) * (1 + isik.bas * 2.6))); karakter?.adim(dt);
}
// seçilen dilimi çarktan sök
const sokM = new THREE.MeshStandardMaterial({ map: doku, emissive: '#fff', emissiveMap: doku, emissiveIntensity: 0.5, side: 2 }); sokM.userData.ortak = true;
export function sok(b) { const r = araliklar().find(q => q.b === b); const m = new THREE.Mesh(new THREE.CircleGeometry(R, 40, r.a, r.w), sokM); m.position.z = 0.2; disk.add(m); return { m, orta: r.a + r.w / 2, sil() { temizle(m); } }; }
export async function daralt(b, d = 0.7) { if (cark.biletler.length > 1) { let n = 0; await saat.gec(d, a => { b.w = Math.max(0.0001, 1 - a); if (n++ % 2 === 0) ciz(); }); } cark.biletler = cark.biletler.filter(q => q !== b); boya(); ciz(); }
export async function goster(ac, d = 0.7) { if (cark.acik === ac) return; cark.acik = ac; govde.visible = true; await saat.gec(d, a => { const k = ac ? 1 - a : a; govde.position.y = -9.5 * k; }, ac ? E.geri : E.in2); govde.visible = ac; }

// ---- karakter ----
export const modeller = { kisi: new Map(), oyun: new Map() };
const yukleyici = new GLTFLoader(); yukleyici.setMeshoptDecoder(MeshoptDecoder);
export const glbOku = veri => new Promise((ok_, red) => (typeof veri === 'string' ? yukleyici.load(veri, ok_, undefined, red) : yukleyici.parse(veri, '', ok_, red)));
export function normalle(gltf, boy) { const o = iskeletKopya(gltf.scene); o.updateMatrixWorld(true); const k = new THREE.Box3().setFromObject(o), s = k.getSize(V()), m = k.getCenter(V()); const f = boy / Math.max(0.0001, s.y, Math.max(s.x, s.z) * 0.55); const g = new THREE.Group(); o.position.sub(V(m.x, k.min.y, m.z)); const i = new THREE.Group(); i.scale.setScalar(f); i.add(o); g.add(i); o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.frustumCulled = false; for (const q of [c.material].flat()) q.userData.ortak = true; c.geometry.userData.ortak = true; } }); return g; }
const ozet = s => { let h = 7; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
export const kisiRenkleri = new Map(); export const kisiRenk = ad => kisiRenkleri.get(ad) || RENKLER[ozet(ad) % 8];
const yonelt = (kemik, cocuk, yon) => { const a = kemik.getWorldPosition(V()), b = cocuk.getWorldPosition(V()), d = b.sub(a).normalize(), q = new THREE.Quaternion().setFromUnitVectors(d, yon), w = kemik.getWorldQuaternion(new THREE.Quaternion()), pq = kemik.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); kemik.quaternion.copy(pq.multiply(q).multiply(w)); kemik.updateMatrixWorld(true); };
export let karakter = null;
const YER = V(4.45, 0, 0.6);
class Karakter {
  constructor(ad) {
    this.ad = ad; const g = this.g = new THREE.Group(); const gltf = modeller.kisi.get(ad.toLocaleLowerCase('tr')) || modeller.kisi.get('varsayilan'); this.durum = 'bos'; this.k = 0; this.yon = null; this.giris = true; const hz = !modeller.kisi.has(ad.toLocaleLowerCase('tr')) && kisiYap(ad); this.t = Math.random() * 9;
    if (hz) { this.o = hz; hz.scale.setScalar(1.2); g.add(hz); }
    else if (gltf) {
      const o = this.o = normalle(gltf, 2.75); g.add(o); const kl = gltf.animations || [];
      if (kl.length) { this.mix = new THREE.AnimationMixer(o); const bul = r => kl.find(c => r.test(c.name)); this.klip = { bos: bul(/idle|bekle|dur|stand|breath/i) || kl[0], cevir: bul(/spin|throw|swing|attack|cevir|pull|push|punch|hit|slash/i), uzgun: bul(/sad|defeat|die|lose|uzgun/i) }; this.oyna('bos'); }
      if (!this.klip?.cevir) { const b = {}; o.traverse(c => { if (!c.isBone) return; const n = c.name.replace(/mixamorig\d*:?|[_\s.:-]/gi, '').toLowerCase(); if (/^(left(upper)?arm|(upper)?arml(eft)?|lupperarm|larm)$/.test(n)) b.L = c; if (/^(right(upper)?arm|(upper)?armr(ight)?|rupperarm|rarm)$/.test(n)) b.R = c; }); for (const k of ['L', 'R']) if (b[k]) b[k + 'c'] = b[k].children.find(c => c.isBone); this.kemik = b; }
    } else { const h = ozet(ad), r = kisiRenk(ad); this.o = K.insan({ govde: r, bacak: K.sec(['#2c3445', '#3a2a4a', '#24423f']), ten: ['#f0c29a', '#e0a87c', '#c98a5e', '#f4cfae'][h % 4], sac: 1 + h % 5, sacRenk: ['#1f1512', '#4a2d1a', '#7a4a22', '#2a2a30'][(h >> 3) % 4] }); this.o.scale.setScalar(1.42); g.add(this.o); }
    const e = new THREE.Sprite(new THREE.SpriteMaterial({ map: metinDoku(ad, { w: 512, h: 160, boy: 104 }), depthTest: false, transparent: true })); e.renderOrder = 19; e.scale.set(1.9, 0.6, 1); e.position.y = hz ? 3.75 : 3.25; g.add(e); this.etiket = e; g.position.copy(YER); g.rotation.y = -0.95; sahne.add(g);
  }
  oyna(ad, bir) { const c = this.klip?.[ad]; if (!c) return; const a = this.mix.clipAction(c); this.akt?.fadeOut(0.2); a.reset().fadeIn(0.2); if (bir) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } a.play(); this.akt = a; }
  async cek() { this.durum = 'cek'; this.oyna('cevir', true); await saat.gec(0.5, a => { this.k = a; }, E.io); this.durum = 'savur'; await saat.gec(0.28, a => { this.k = a; }, E.in2); this.durum = 'bak'; saat.bekle(0.9).then(() => { if (this.klip?.cevir) this.oyna('bos'); }); }
  adim(dt) {
    this.t += dt; this.mix?.update(dt); const u = this.o.userData, t = this.t, d = this.durum, sav = d === 'cek' ? this.k : d === 'savur' ? 1 - this.k * 1.9 : 0; const nefes = Math.sin(t * 2.2) * 0.03;
    const yon = d === 'sevin' ? -0.12 : d === 'bos' ? -0.42 : d === 'uzgun' ? -0.42 : -1.0; if (!this.giris) this.g.rotation.y += (yon - this.g.rotation.y) * Math.min(1, dt * (d === 'cek' ? 14 : 5));
    if (u.dir0) for (const k of ['L', 'R']) { const e = u['dir' + k], h = d === 'cek' || d === 'savur' || d === 'sevin' ? -0.1 : u.dir0[k]; e.rotation.x += (h - e.rotation.x) * Math.min(1, dt * 12); }
    if (u.kolR) { const yk = -PI * 0.93 * Math.max(0, sav) + (sav < 0 ? -sav * 0.6 : 0); u.kolR.rotation.x = u.kolL.rotation.x = d === 'cek' || d === 'savur' ? yk : Math.sin(t * 2.2) * 0.07; if (d === 'sevin') u.kolR.rotation.x = u.kolL.rotation.x = -2.8 + Math.sin(t * 13) * 0.25; if (d === 'uzgun') { u.kafa.rotation.x = 0.5; u.kolL.rotation.x = u.kolR.rotation.x = 0.1; } else u.kafa.rotation.x = d === 'bak' ? -0.28 : 0; u.govde.scale.y = 1 + nefes; }
    else if (this.kemik) { const b = this.kemik; this.g.updateMatrixWorld(true); const q = this.g.getWorldQuaternion(new THREE.Quaternion()); for (const [k, s] of [['L', 1], ['R', -1]]) if (b[k] && b[k + 'c'] && !(this.mix && !['cek', 'savur', 'sevin'].includes(d))) { const y = d === 'cek' || d === 'savur' ? V(s * 0.12, -1 + 2 * Math.max(0, sav), 0.55 + Math.max(0, -sav) * 0.3) : d === 'sevin' ? V(s * 0.4, 1, Math.sin(t * 13) * 0.2) : V(s * 0.26, -1, 0.05 + Math.sin(t * 2.2) * 0.05); yonelt(b[k], b[k + 'c'], y.normalize().applyQuaternion(q)); } }
    this.o.rotation.x = d === 'cek' ? -0.2 * this.k : d === 'savur' ? -0.2 + this.k * 0.6 : d === 'uzgun' ? 0.12 : this.o.rotation.x * Math.exp(-5 * dt); if (u.oturan) { if (d === 'sevin') this.o.rotation.x = -Math.abs(Math.sin(t * 3.5)) * 0.22; if (u.teker) u.teker.forEach(w => { w.rotation.x += dt * (d === 'sevin' ? 5 : 0); }); }
    this.o.position.y = d === 'sevin' ? (u.oturan ? 0 : Math.abs(Math.sin(t * 7)) * 0.5) : d === 'savur' ? -0.12 * this.k : nefes * 0.4;
  }
}
let istekNo = 0;
export async function karakterGetir(ad, d = 0.45) { const no = ++istekNo; if (karakter?.ad === ad) { karakter.durum = 'bos'; karakter.g.visible = true; return karakter; } const e = karakter; karakter = null; if (e) { await saat.gec(d * 0.6, a => { e.g.position.y = -a * 4.5; }, E.in2); temizle(e.g); } if (!ad || no !== istekNo) return null; const k = karakter = new Karakter(ad); ses.vus(0.4, 0.25); await saat.gec(d, a => { k.g.position.y = (1 - a) * -4.5; k.g.rotation.y = -0.42 + (1 - a) * 6; }, E.geri); k.giris = false; return k; }
