// Çizim motoru: sahne, kamera, saat, parçacıklar ve efekt araçları (Oyun sınıfı S).
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import * as K from './kit.js';
import { ses, ayar as sesAyar } from './ses.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const _w = V();
export const v3 = a => a.isObject3D ? a.getWorldPosition(V()) : a.isVector3 ? a.clone() : V(...a);
const rnd = K.rnd, sec = K.sec;
export const sahne = new THREE.Scene();
export const kamera = new THREE.PerspectiveCamera(46, 1, 0.1, 400);
export let cizer, besteci = null, parlama = null;
const kam = { p: V(0, 4, 12), l: V(0, 3, 0), sarsinti: 0, yanX: 0, yanY: 0 };
export const gunes = new THREE.DirectionalLight('#fff', 2), gok = new THREE.HemisphereLight('#fff', '#444', 1), dolgu = new THREE.DirectionalLight('#fff', 0.7);
const lambalar = [0, 1, 2].map(() => new THREE.PointLight('#fff', 0, 40, 1.6));

// ---- yumuşatmalar ----
export const E = {
  duz: t => t, io: t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t, in2: t => t * t,
  geri: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2),
  yay: t => t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * 2.094) + 1,
  zipla: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; },
};

// ---- saat ----
export class Saat {
  constructor() { this.t = 0; this.isler = new Set(); }
  her(fn) { const j = { fn }; this.isler.add(j); return () => this.isler.delete(j); }
  bekle(s) { return new Promise(r => { let k = s; this.her(dt => { k -= dt; if (k <= 0) { r(); return true; } }); }); }
  gec(d, fn, e = E.io) { return new Promise(r => { let t = 0; fn(e(0), 0); this.her(dt => { t = Math.min(d, t + dt); const a = d ? t / d : 1; fn(e(a), dt); if (a >= 1) { r(); return true; } }); }); }
  adim(dt) { this.t += dt; for (const j of [...this.isler]) if (this.isler.has(j) && j.fn(dt, this.t) === true) this.isler.delete(j); }
}
export const saat = new Saat();
export const zaman = { yavas: 1, hizli: false };

// ---- parçacıklar ----
class Havuz {
  constructor(n, isik) {
    this.n = n; this.k = 0; this.d = [];
    this.pos = new Float32Array(n * 3); this.renk = new Float32Array(n * 4); this.boy = new Float32Array(n);
    const g = this.g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(35048)); g.setAttribute('renk', new THREE.BufferAttribute(this.renk, 4).setUsage(35048)); g.setAttribute('boy', new THREE.BufferAttribute(this.boy, 1).setUsage(35048));
    this.m = new THREE.ShaderMaterial({
      uniforms: { olcek: { value: 600 } }, transparent: true, depthWrite: false, blending: isik ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: 'attribute vec4 renk;attribute float boy;uniform float olcek;varying vec4 c;void main(){c=renk;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(boy*olcek/max(.1,-m.z),420.);gl_Position=projectionMatrix*m;}',
      fragmentShader: isik ? 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);a=a*a*1.6+smoothstep(.35,.0,d);gl_FragColor=vec4(c.rgb*a*c.a,a*c.a);\n#include <colorspace_fragment>\n}'
        : 'varying vec4 c;void main(){vec2 u=gl_PointCoord-.5;float d=length(u)*2.;float a=smoothstep(1.,.35,d);gl_FragColor=vec4(c.rgb*(1.1-.4*gl_PointCoord.y),a*c.a);\n#include <colorspace_fragment>\n}',
    });
    this.o = new THREE.Points(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = isik ? 6 : 5;
  }
  at(q) { if (this.d.length >= this.n) this.d.shift(); this.d.push(q); }
  adim(dt) {
    const d = this.d; let y = 0;
    for (let i = 0; i < d.length; i++) { const q = d[i]; q.y0 += dt; if (q.y0 >= q.om) continue; const s = Math.exp(-q.sur * dt); q.v.multiplyScalar(s); q.v.y -= q.g * dt; q.p.addScaledVector(q.v, dt); if (q.zem && q.p.y < 0.03) { q.p.y = 0.03; q.v.y *= -0.35; q.v.x *= 0.7; q.v.z *= 0.7; } d[y++] = q; }
    d.length = y;
    for (let i = 0; i < y; i++) { const q = d[i], a = q.y0 / q.om, f = a < 0.12 ? a / 0.12 : 1 - (a - 0.12) / 0.88; this.pos[i * 3] = q.p.x; this.pos[i * 3 + 1] = q.p.y; this.pos[i * 3 + 2] = q.p.z; this.renk[i * 4] = q.c.r * q.par; this.renk[i * 4 + 1] = q.c.g * q.par; this.renk[i * 4 + 2] = q.c.b * q.par; this.renk[i * 4 + 3] = f * q.a; this.boy[i] = q.b * (1 + q.bu * a); }
    this.g.setDrawRange(0, y); for (const k in this.g.attributes) this.g.attributes[k].needsUpdate = true;
  }
}
class Parca { // yerde seken küçük kutular
  constructor(n) { this.n = n; this.d = []; this.o = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.7 }), n); this.o.frustumCulled = false; this.o.castShadow = true; this.o.count = 0; this.x = new THREE.Object3D(); this.o.setColorAt(0, new THREE.Color('#fff')); }
  at(q) { if (this.d.length >= this.n) this.d.shift(); this.d.push(q); }
  adim(dt) { const x = this.x; let y = 0; for (const q of this.d) { q.y0 += dt; if (q.y0 >= q.om) continue; q.v.y -= q.g * dt; q.p.addScaledVector(q.v, dt); if (q.p.y < q.b * 0.5 && q.g > 0) { q.p.y = q.b * 0.5; q.v.y *= -0.4; q.v.x *= 0.7; q.v.z *= 0.7; q.w.multiplyScalar(0.6); } q.r.addScaledVector(q.w, dt); this.d[y] = q; x.position.copy(q.p); x.rotation.set(q.r.x, q.r.y, q.r.z); x.scale.setScalar(q.b * Math.min(1, (q.om - q.y0) * 2.5)); x.updateMatrix(); this.o.setMatrixAt(y, x.matrix); this.o.setColorAt(y, q.c); y++; } this.d.length = y; this.o.count = y; this.o.instanceMatrix.needsUpdate = true; if (this.o.instanceColor) this.o.instanceColor.needsUpdate = true; }
}
const isikH = new Havuz(3600, true), dumanH = new Havuz(1400, false), parcaH = new Parca(520);
const renkC = new Map(); const C = c => { if (c.isColor) return c; if (!renkC.has(c)) renkC.set(c, new THREE.Color(c)); return renkC.get(c); };
function pus(h, pos, n, c, o = {}) {
  const P = v3(pos), cs = Array.isArray(c) ? c : [c], { h: hz = 4, b = 0.3, o: om = 0.9, g = 0, sur = 1.2, yon, yay = 1, alan, a = 1, bu = 0, zem, yuk = 0, par = 1 } = o;
  for (let i = 0; i < n; i++) {
    const v = V().randomDirection(); if (yon) v.multiplyScalar(yay).add(v3(yon).normalize()).normalize(); v.multiplyScalar(hz * rnd(0.35, 1.15)); v.y += yuk;
    const q = P.clone(); if (alan) q.add(V(rnd(-1, 1) * alan[0], rnd(-1, 1) * alan[1], rnd(-1, 1) * alan[2]));
    h.at({ p: q, v, c: C(sec(cs)), b: b * rnd(0.55, 1.3), om: om * rnd(0.6, 1.25), y0: 0, g, sur, a, bu, zem, par, r: V(rnd(6), rnd(6), rnd(6)), w: V(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)) });
  }
}

// ---- yazı dokuları ----
export function metinDoku(yazi, { renk = '#fff3d6', zemin, kenar = '#1b1420', font = 'Shrikhand', boy = 96, w = 1024, h = 256, satir = 1 } = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
  if (zemin) { x.fillStyle = zemin; x.fillRect(0, 0, w, h); }
  x.textAlign = 'center'; x.textBaseline = 'middle'; let s = [yazi]; x.font = `${boy}px ${font}`;
  if (satir > 1 && x.measureText(yazi).width > w * 0.88) { const k = yazi.split(' '); let en = 1e9; for (let i = 1; i < k.length; i++) { const a = k.slice(0, i).join(' '), b = k.slice(i).join(' '), m = Math.max(x.measureText(a).width, x.measureText(b).width); if (m < en) { en = m; s = [a, b]; } } }
  const gn = Math.max(...s.map(a => x.measureText(a).width)); const f = Math.min(boy, boy * w * 0.88 / gn, h * (s.length > 1 ? 0.4 : 0.7)); x.font = `${f}px ${font}`;
  s.forEach((a, i) => { const y = h / 2 + (i - (s.length - 1) / 2) * f * 1.12; if (kenar) { x.lineWidth = f * 0.16; x.lineJoin = 'round'; x.strokeStyle = kenar; x.strokeText(a, w / 2, y); } x.fillStyle = renk; x.fillText(a, w / 2, y); });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export const PW = 4.8, PH = 1.6;
export function plaka(ad, renk) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 340; const x = cv.getContext('2d');
  x.fillStyle = renk; x.fillRect(0, 0, 1024, 340); x.strokeStyle = '#fff3d6'; x.lineWidth = 16; x.strokeRect(20, 20, 984, 300);
  const yz = metinDoku(ad, { w: 1024, h: 340, boy: 150, satir: 2 }); x.drawImage(yz.image, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const on = new THREE.MeshStandardMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: 0.24, roughness: 0.55 }), yan = new THREE.MeshStandardMaterial({ color: renk, roughness: 0.6 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(PW, PH, 0.3), [yan, yan, yan, yan, on, yan]); m.castShadow = true;
  const g = new THREE.Group(); g.add(m); g.userData = { m, on, yan, renk, ad }; return g;
}

// ---- kurulum ----
export function kur(canvas) {
  cizer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  cizer.toneMapping = THREE.ACESFilmicToneMapping; cizer.toneMappingExposure = 1.08; cizer.shadowMap.enabled = true; cizer.shadowMap.type = THREE.PCFShadowMap;
  gunes.castShadow = true; gunes.shadow.mapSize.set(1024, 1024); const sc = gunes.shadow.camera; sc.left = -13; sc.right = 13; sc.top = 13; sc.bottom = -8; sc.far = 70; gunes.shadow.bias = -0.002; gunes.shadow.normalBias = 0.04;
  dolgu.position.set(2, 6, 14);
  sahne.add(gunes, gunes.target, gok, dolgu, ...lambalar, isikH.o, dumanH.o, parcaH.o);
  sahne.fog = new THREE.Fog('#000', 20, 90);
}
export const kalite = { s: 2 };
export function boyutla(w, h) {
  const pr = Math.min(window.devicePixelRatio || 1, [0.7, 1, 1.75][kalite.s]); cizer.setPixelRatio(pr); cizer.setSize(w, h, false); cizer.shadowMap.enabled = kalite.s > 0; gunes.castShadow = kalite.s > 0;
  const asp = w / h; kamera.aspect = asp; kamera.fov = asp > 1.25 ? 46 : Math.min(82, 2 * Math.atan(Math.tan(23 * Math.PI / 180) * 1.25 / asp) * 180 / Math.PI);
  kamera.updateProjectionMatrix(); isikH.m.uniforms.olcek.value = dumanH.m.uniforms.olcek.value = h * pr / (2 * Math.tan(kamera.fov * Math.PI / 360));
  besteci?.dispose?.(); besteci = null;
  if (kalite.s === 2) { const rt = new THREE.WebGLRenderTarget(w * pr, h * pr, { type: THREE.HalfFloatType, samples: 4 }); besteci = new EffectComposer(cizer, rt); besteci.setPixelRatio(pr); besteci.setSize(w, h); besteci.addPass(new RenderPass(sahne, kamera)); parlama = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), 0.5, 0.55, 1.2); besteci.addPass(parlama); besteci.addPass(new OutputPass()); }
}
export const sarsEkran = a => { kam.sarsinti = Math.min(1.3, kam.sarsinti + a); };
export const sakinles = () => { kam.sarsinti *= 0.6; };
export const kaydir = { x: 0, y: 0 }; // menü paneli için görüntü merkezi kaydırma
let kx = 0, ky = 0;
export function ciz() { if (besteci) besteci.render(); else cizer.render(sahne, kamera); }
export function adimla(dt) {
  saat.adim(dt); isikH.adim(dt); dumanH.adim(dt); parcaH.adim(dt);
  for (const l of lambalar) if (l.userData.o) { l.userData.y += dt; const a = l.userData.y / l.userData.o; l.intensity = a >= 1 ? 0 : l.userData.g * (1 - a) * (1 - a); if (a >= 1) l.userData.o = 0; }
  kam.sarsinti = Math.max(0, kam.sarsinti - dt * 1.7); const s = kam.sarsinti * kam.sarsinti * 0.55, t = saat.t;
  kamera.position.copy(kam.p).add(_w.set(Math.sin(t * 0.5) * 0.12 + Math.sin(t * 71) * s, Math.cos(t * 0.4) * 0.08 + Math.sin(t * 83 + 1) * s, 0)); kamera.lookAt(kam.l.x + Math.sin(t * 67) * s * 0.5, kam.l.y + Math.cos(t * 59) * s * 0.5, kam.l.z); kamera.rotation.z += Math.sin(t * 77) * s * 0.06;
}
export function kaydirAdim(w, h, dt) { kx += (kaydir.x - kx) * Math.min(1, dt * 5); ky += (kaydir.y - ky) * Math.min(1, dt * 5); if (Math.abs(kx) + Math.abs(ky) > 0.5) kamera.setViewOffset(w, h, kx, ky, w, h); else if (kamera.view?.enabled) kamera.clearViewOffset(); }
let kamNo = 0;
export function kameraGit(pos, bak, d = 0.8, e = E.io) { const no = ++kamNo, p0 = kam.p.clone(), l0 = kam.l.clone(), p1 = v3(pos), l1 = v3(bak); return saat.gec(d, a => { if (no !== kamNo) return; kam.p.lerpVectors(p0, p1, a); kam.l.lerpVectors(l0, l1, a); }, e); }
export function temizle(o) { o.traverse(x => { if (x.geometry && !x.geometry.userData.ortak) x.geometry.dispose(); for (const m of [x.material].flat()) if (m && !m.userData.ortak) { m.map?.dispose?.(); m.dispose(); } }); o.parent?.remove(o); }
export const arayuz = { yaz() { }, parla() { }, suz() { } }; // main.js doldurur

// ---- sahne bağlamı: her elenme animasyonu bunu kullanır ----
export class Oyun {
  constructor(ad, renk) {
    this.K = K; this.ses = ses; this.g = new THREE.Group(); sahne.add(this.g); this.dur = []; this.T = plaka(ad, renk); this.ad = ad; this.renk = renk; this.kirik = false; this.P = V(0, 2.1, 0); this.serbest = true;
    this.g.add(this.T); this.T.position.copy(this.P); let t = 0; this.itme = V();
    this.her(dt => { t += dt; if (!this.serbest || this.kirik) return; this.itme.multiplyScalar(Math.exp(-7 * dt)); this.T.position.set(this.P.x + this.itme.x, this.P.y + Math.sin(t * 2) * 0.07 + this.itme.y, this.P.z + this.itme.z); this.T.rotation.set(-this.itme.z * 0.35, this.itme.x * 0.25, Math.sin(t * 1.6) * 0.02 - this.itme.x * 0.2); });
  }
  // zaman
  w(s) { return saat.bekle(s); }
  her(fn) { const d = saat.her(fn); this.dur.push(d); return d; }
  tw(d, fn, e) { return saat.gec(d, fn, e); }
  async yavas(f, s) { zaman.yavas = f; await saat.bekle(s * f); zaman.yavas = 1; }
  // ekran
  cam(p, l = [0, 2, 0], d = 0.8, e) { return kameraGit([p[0], p[1] * 0.9, p[2] * 0.93], [l[0], l[1] + 0.25, l[2]], d, e); }
  sars(a = 0.6) { kam.sarsinti = Math.min(1.3, kam.sarsinti + a); }
  parla(c = '#fff', d = 0.35, a = 0.85) { if (!sesAyar.sessiz) arayuz.parla(c, d, a); }
  yaz(m, o) { arayuz.yaz(m, o); }
  suz(f, d) { arayuz.suz(f); if (d) saat.bekle(d).then(() => arayuz.suz('')); }
  // nesneler
  ek(o, x = 0, y = 0, z = 0, ry = 0, s) { o.position.set(x, y, z); if (ry) o.rotation.y = ry; if (s) o.scale.multiplyScalar(s); o.userData.y0 = y; this.g.add(o); return o; }
  belir(o, d = 0.4) { const s = o.scale.clone(); return saat.gec(d, a => o.scale.copy(s).multiplyScalar(Math.max(0.001, a)), E.geri); }
  yok(o, d = 0.3) { const s = o.scale.clone(); return saat.gec(d, a => o.scale.copy(s).multiplyScalar(Math.max(0.001, 1 - a)), E.in2).then(() => { o.visible = false; }); }
  don(o, hiz = 2, ek = 'y') { return this.her(dt => { o.rotation[ek] += dt * hiz; }); }
  bak(o, h) { const a = v3(o), b = v3(h); o.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); return o; }
  // yürüt/sür: nesne hedefe bakarak gider
  async git(o, son, d = 1.2, { e = E.duz, bakma, hiz = 1 } = {}) { const a = o.position.clone(), b = v3(son); if (!bakma && a.distanceTo(b) > 0.05) o.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); let t = 0; await saat.gec(d, (k, dt) => { t += dt; o.position.lerpVectors(a, b, k); o.userData.y0 = o.position.y; o.userData.yuru?.(t + a.x, hiz); o.userData.tekerler?.forEach(x => { x.rotation.x += dt * 14; }); }, e); o.userData.dur?.(); }
  // fırlat: yay çizerek uçar
  at(o, bas, son, d = 0.6, { yay = 0, don = 0, e = E.duz, bak = false, iz } = {}) { const a = v3(bas), b = v3(son); if (!o.parent) this.g.add(o); o.position.copy(a); let on = a.clone(); return saat.gec(d, (k, dt) => { o.position.lerpVectors(a, b, k); o.position.y += Math.sin(k * Math.PI) * yay; if (bak && on.distanceToSquared(o.position) > 1e-5) o.lookAt(o.position.clone().multiplyScalar(2).sub(on)); on.copy(o.position); if (don) { o.rotation.x += dt * don; o.rotation.z += dt * don * 0.7; } if (iz) this.isik(o, 1, iz, { h: 0.4, b: 0.55, o: 0.4 }); }, e); }
  fir(o, a, b, d, op) { return this.at(o, a, b, d, op).then(() => { this.g.remove(o); }); } // fırlat ve varınca yok et
  // parçacık
  isik(p, n, c, o) { pus(isikH, p, n, c, o); }
  duman(p, n, c = '#6b6460', o) { pus(dumanH, p, n, c, { b: 1.3, o: 1.3, h: 1.6, bu: 1.2, a: 0.6, sur: 1.6, ...o }); }
  parca(p, n, c, o) { pus(parcaH, p, n, c, { b: 0.22, o: 2, h: 7, g: 14, ...o }); }
  yay(fn, hiz, s) { let b = 0, t = 0; return this.her(dt => { b += dt * hiz; while (b >= 1) { b--; fn(); } t += dt; if (s && t > s) return true; }); }
  // ışık, patlama, halka
  lamba(p, c = '#ffb35c', g = 90, o = 0.5) { const l = lambalar.reduce((a, b) => (a.intensity <= b.intensity ? a : b)); l.position.copy(v3(p)); l.color.set(c); l.userData = { g, o, y: 0 }; l.intensity = g; }
  halka(p, c = '#fff', r = 4, d = 0.5, dik) { const m = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 48), new THREE.MeshBasicMaterial({ color: c, transparent: true, side: 2, depthWrite: false, blending: THREE.AdditiveBlending })); if (!dik) m.rotation.x = -Math.PI / 2; m.position.copy(v3(p)); this.g.add(m); return saat.gec(d, a => { m.scale.setScalar(0.01 + r * a); m.material.opacity = 1 - a; }, E.out).then(() => temizle(m)); }
  boom(p = this.T, s = 1, { c = ['#fff2b0', '#ffb035', '#ff5a1f'], dum = ['#8a7f78', '#6e645e', '#a3968c'], sessiz, parca: pc = ['#3a3532', '#7a4a22', '#ff8a2b'] } = {}) {
    const q = v3(p); if (!sessiz) ses.patla(s); this.lamba(q, c[1], 160 * s, 0.6); this.sars(0.55 * s); this.halka(q, c[0], 3.6 * s, 0.45, true); if (q.y < 2.5) this.halka([q.x, 0.08, q.z], c[1], 5 * s, 0.6);
    const f = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial({ color: c[0], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); f.position.copy(q); this.g.add(f); saat.gec(0.3, a => { f.scale.setScalar(0.2 + 1.9 * s * a); f.material.opacity = 1 - a; }, E.out).then(() => temizle(f));
    this.isik(q, 45 * s, c, { h: 9 * s, b: 0.7 * s, o: 0.7, g: 3 }); this.isik(q, 30 * s, c[1], { h: 13 * s, b: 0.22, o: 0.9, g: 9 }); this.duman(q, 16 * s, dum, { h: 3.4 * s, b: 1.7 * s, o: 1.6, yuk: 1.2 }); this.parca(q, 16 * s, pc, { h: 9 * s, b: 0.2 * Math.min(1.35, s) });
  }
  simsek(a, b, c = '#cfe8ff', { kal = 0.09, sessiz, n = 11, sapma = 0.55 } = {}) {
    const A = v3(a), B = v3(b); if (!sessiz) ses.simsek(); const g = new THREE.Group(); const cz = () => { g.clear(); for (let j = 0; j < 2; j++) { const pt = [A]; for (let i = 1; i < n; i++) { const q = A.clone().lerp(B, i / n); q.add(V(rnd(-1, 1), rnd(-0.4, 0.4), rnd(-1, 1)).multiplyScalar(sapma * (j ? 1.7 : 1))); pt.push(q); } pt.push(j ? B.clone().add(V(rnd(-1.5, 1.5), 0.5, rnd(-1, 1))) : B); g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt, false, 'catmullrom', 0), 26, kal * (j ? 0.45 : 1), 4), K.mat(c, { b: 1 }))); } };
    cz(); this.g.add(g); this.lamba(B, c, 140, 0.35); this.isik(B, 24, c, { h: 7, b: 0.35, o: 0.4 }); let t = 0, k = 0; const sil = () => g.children.forEach(m => m.geometry.dispose()); saat.her(dt => { t += dt; k += dt; if (k > 0.05) { k = 0; sil(); cz(); } if (t > 0.26) { sil(); this.g.remove(g); return true; } });
  }
  isin(a, b, c = '#ff3b2f', kal = 0.12, d = 0.25) { const A = v3(a), B = v3(b), L = A.distanceTo(B); const g = new THREE.Group(); const y = (r, m) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 10, 1, true), m); s.rotation.x = Math.PI / 2; return s; }; g.add(y(kal, new THREE.MeshBasicMaterial({ color: '#fff' })), y(kal * 2.2, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }))); g.position.copy(A).lerp(B, 0.5); g.lookAt(B); this.g.add(g); return saat.gec(d, k => { const w = Math.sin(Math.min(1, k * 6) * Math.PI / 2) * (k > 0.7 ? (1 - k) / 0.3 : 1) * (1 + Math.sin(k * 60) * 0.1); g.scale.set(Math.max(0.01, w), Math.max(0.01, w), 1); }, E.duz).then(() => temizle(g)); }
  mermi(a, b, c = '#ffe08a', t = 'tufek') { const A = v3(a), B = v3(b); ses.silah(t); this.isik(A, 5, ['#fff2b0', c], { h: 2.5, b: 0.5, o: 0.12, yon: B.clone().sub(A), yay: 0.4 }); this.isin(A, B, c, 0.02, 0.09); this.isik(B, 5, c, { h: 4, b: 0.16, o: 0.3, g: 6 }); }
  // n atış, namlulardan plakaya
  async tara(kaynak, n = 12, ara = 0.07, c, t) { for (let i = 0; i < n; i++) { const k = sec([kaynak].flat()); const q = k.isObject3D ? v3(k).add(V(0, k.userData.silahli ? 1.1 : 0.6, 0)).lerp(this.nokta(), 0.12) : k; this.mermi(q, this.nokta(), c, t); this.vur(0.05); await this.w(ara); } }
  nokta() { return v3(this.T).add(V(rnd(-PW / 2.3, PW / 2.3), rnd(-0.55, 0.55), 0.18)); }
  run(p = [0, 0.06, 0], c = '#8f6bff', r = 3, d = 2, dik) { // büyü çemberi
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; const x = cv.getContext('2d'); x.translate(256, 256); x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 5; for (const R of [246, 205, 120]) { x.beginPath(); x.arc(0, 0, R, 0, 7); x.stroke(); } x.lineWidth = 4; for (let k = 0; k < 2; k++) { x.beginPath(); for (let i = 0; i < 4; i++) { const a = i / 3 * Math.PI * 2 + k * Math.PI; x.lineTo(Math.cos(a) * 205, Math.sin(a) * 205); } x.stroke(); } for (let i = 0; i < 16; i++) { x.save(); x.rotate(i / 16 * Math.PI * 2); x.translate(0, -225); x.lineWidth = 4; x.beginPath(); for (let j = 0; j < 4; j++) x.lineTo(rnd(-13, 13), rnd(-13, 13)); x.stroke(); x.restore(); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), color: c, transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending })); const G = new THREE.Group(); G.add(m); if (!dik) G.rotation.x = -Math.PI / 2; G.position.copy(v3(p)); this.g.add(G); saat.gec(d, (a, dt) => { m.rotation.z += dt * 1.3; m.scale.setScalar(r * Math.min(1, a * 6) || 0.001); m.material.opacity = a > 0.8 ? (1 - a) * 5 : 1; }, E.duz).then(() => temizle(G)); return G;
  }
  delik(p, c1 = '#7a3bff', c2 = '#ff7be5', r = 1.6, d = 2, dik = true) { // geçit / kara delik
    const G = new THREE.Group(); const h = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(new THREE.TorusGeometry(1 - i * 0.17, 0.05 + i * 0.012, 6, 40, 5), K.mat(i % 2 ? c1 : c2, { b: 1 })); G.add(m); return m; }); G.add(new THREE.Mesh(new THREE.CircleGeometry(0.95, 32), new THREE.MeshBasicMaterial({ color: '#06030d', side: 2 }))); if (!dik) G.rotation.x = -Math.PI / 2; G.position.copy(v3(p)); this.g.add(G); saat.gec(d, (a, dt) => { h.forEach((m, i) => { m.rotation.z += dt * (3 + i * 2) * (i % 2 ? 1 : -1); }); G.scale.setScalar(Math.max(0.001, r * Math.min(1, a * 5, (1 - a) * 6))); }, E.duz).then(() => temizle(G)); return G;
  }
  pop(m, p = [0, 3.6, 0.5], c = '#ffe08a', s = 1, d = 1) { const t = new THREE.Sprite(new THREE.SpriteMaterial({ map: metinDoku(m, { renk: c, boy: 130 }), transparent: true, depthTest: false })); t.renderOrder = 20; const q = v3(p); this.g.add(t); return saat.gec(d, a => { const k = Math.min(1, a * 6); t.position.copy(q); t.position.y += a * 0.9; t.scale.set(5.6 * s * k, 1.4 * s * k, 1); t.material.opacity = a > 0.7 ? (1 - a) / 0.3 : 1; }, E.duz).then(() => temizle(t)); }
  levha(m, w = 3, h = 0.75, o = {}) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: metinDoku(m, { w: 1024, h: Math.round(1024 * h / w), boy: 260, ...o }), side: 2, transparent: !o.zemin })); }
  // plakayı sars
  vur(g = 0.6, y = [0, 0.15, -1], kiv) { this.itme.add(v3(y).multiplyScalar(g)); if (kiv) { this.isik(this.T, 14, kiv, { h: 6, b: 0.28, o: 0.4 }); this.sars(g * 0.3); } }
  boya(c, e = 0.6) { const u = this.T.userData; u.on.emissive.set(c); u.on.emissiveIntensity = e; u.on.color.set(c); u.yan.color.set(c); }
  // plakayı yok etmenin yolları
  parcala(nx, ny) { const u = this.T.userData, a = []; this.T.updateWorldMatrix(true, false); const q = new THREE.Quaternion(), s = V(); this.T.matrixWorld.decompose(V(), q, s); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const g = new THREE.BoxGeometry(PW / nx, PH / ny, 0.3), uv = g.attributes.uv; for (let k = 16; k < 20; k++) uv.setXY(k, (i + uv.getX(k)) / nx, (j + uv.getY(k)) / ny); const m = new THREE.Mesh(g, [u.yan, u.yan, u.yan, u.yan, u.on, u.yan]); m.position.copy(this.T.localToWorld(V((i + 0.5) / nx * PW - PW / 2, (j + 0.5) / ny * PH - PH / 2, 0))); m.quaternion.copy(q); m.scale.copy(s); m.castShadow = true; this.g.add(m); a.push(m); } this.T.visible = false; this.kirik = true; return a; }
  dagit(a, hiz, { g = 13, merkez = v3(this.T), yuk = 3, don = 7, ek = [0, 0, 0], hava = 0 } = {}) { const E2 = v3(ek); const st = a.map(m => ({ m, v: m.position.clone().sub(merkez).add(V(rnd(-0.4, 0.4), rnd(-0.2, 0.5), rnd(-0.6, 0.9))).normalize().multiplyScalar(hiz * rnd(0.5, 1.2)).add(V(0, yuk * rnd(0.6, 1.2), 0)).add(E2), w: V(rnd(-don, don), rnd(-don, don), rnd(-don, don)) })); this.her(dt => { for (const o of st) { o.v.y -= g * dt; if (hava) o.v.multiplyScalar(Math.exp(-hava * dt)); o.m.position.addScaledVector(o.v, dt); o.m.rotation.x += o.w.x * dt; o.m.rotation.y += o.w.y * dt; o.m.rotation.z += o.w.z * dt; const r = Math.hypot(o.m.position.x, o.m.position.z), z = r < 6.4 ? 0.12 : -0.2; if (g > 0 && o.m.position.y < z) { o.m.position.y = z; o.v.y *= -0.35; o.v.x *= 0.65; o.v.z *= 0.65; o.w.multiplyScalar(0.5); } } }); }
  kir(tur, o) { return this.kirSoz ||= this.kir2(tur, o); }
  async kir2(tur = 'patla', o = {}) {
    if (this.kirik) return; const T = this.T;
    if (tur === 'patla') { this.dagit(this.parcala(o.nx || 9, o.ny || 4), o.h || 7, o); await this.w(0.9); }
    else if (tur === 'piksel') { const a = this.parcala(16, 5); this.dagit(a, o.h || 4, { yuk: 4, ...o }); await this.w(1); }
    else if (tur === 'cam') { ses.cam(); this.isik(T, 40, ['#dff6ff', '#8fd8ff'], { h: 7, b: 0.25, g: 8 }); this.dagit(this.parcala(12, 5), 6, o); await this.w(0.9); }
    else if (tur === 'kes') { const a = this.parcala(2, 1); this.isik(T, 26, o.c || '#fff', { h: 5, b: 0.3, alan: [0.1, 0.8, 0.1] }); saat.gec(1, k => a.forEach((m, i) => { const y = i ? 1 : -1; m.position.x += 0; m.position.x = this.P.x + y * (PW / 4 + k * 1.3); m.position.y = this.P.y - k * k * 3.4 * (i ? 1 : 0.85); m.rotation.z = -y * k * 0.9; }), E.duz); await this.w(1); a.forEach(m => { m.visible = m.position.y > -1; }); }
    else if (tur === 'eri') { this.serbest = false; const n = o.d || 1.2, c = o.c || ['#ffd27a', '#ff7a2b']; await saat.gec(n, a => { const k = PW * (1 - a); T.scale.x = Math.max(0.001, 1 - a); this.isik([T.position.x + k / 2, T.position.y, 0], 5, c, { h: 2.4, b: 0.35, o: 0.8, g: o.g ?? -2, alan: [0.15, 0.7, 0.1] }); this.isik([T.position.x - k / 2, T.position.y, 0], 5, c, { h: 2.4, b: 0.35, o: 0.8, g: o.g ?? -2, alan: [0.15, 0.7, 0.1] }); }, E.duz); T.visible = false; }
    else if (tur === 'yut') { this.serbest = false; const a = T.position.clone(), b = v3(o.p || [0, 2, -2]), s = T.scale.x; await saat.gec(o.d || 0.9, k => { T.position.lerpVectors(a, b, k); T.rotation.z = k * k * (o.don ?? 9); T.scale.setScalar(Math.max(0.001, s * (1 - k))); }, E.in2); T.visible = false; }
    else if (tur === 'dus') { this.serbest = false; const y = T.position.y; await saat.gec(o.d || 0.9, k => { T.position.y = y - k * (o.m || 7); T.rotation.z = k * 0.8; T.rotation.x = k * 1.2; }, E.in2); T.visible = false; }
    else if (tur === 'uc') { this.serbest = false; const a = T.position.clone(), b = v3(o.p || [9, 16, -34]); ses.islik(0.9); await saat.gec(o.d || 1, k => { T.position.lerpVectors(a, b, k); T.rotation.z -= 0.35; T.rotation.x += 0.2; T.scale.setScalar(Math.max(0.03, 1 - k * 0.9)); }, E.out); T.visible = false; ses.zil(); this.isik(b, 24, '#fff', { h: 9, b: 2.6, o: 0.6 }); }
    else if (tur === 'ez') { this.serbest = false; const y = T.position.y; await saat.gec(o.d || 0.09, k => { T.scale.set(1 + k * 0.25, Math.max(0.05, 1 - k), 1 + k * 2.4); T.position.y = y * (1 - k) + 0.1; }, E.duz); this.duman([0, 0.2, 0], 18, '#b8a994', { h: 5, b: 1, o: 0.9 }); }
    this.kirik = true;
  }
  // hazır kalıplar
  async suru(n, yap, { r = 9, d = 1.5, ara = 0.1, var: varis = 1.6, son, onde = 0.4 } = {}) { const a = []; for (let i = 0; i < n; i++) { const k = -Math.PI * 0.12 - Math.PI * 0.76 * ((i * 0.618) % 1), yan = i % 2 ? 1 : -1; const o = yap(i); const x = (0.35 + Math.abs(Math.cos(k)) * 0.65) * r * yan, z = -Math.abs(Math.sin(k)) * r * 0.4 + rnd(0, 3) * onde; this.ek(o, x, 0, z); a.push(this.git(o, [Math.sign(x) * rnd(0.6, varis + 0.8), 0, rnd(-0.6, 1.2)], d * rnd(0.85, 1.2)).then(() => son?.(o, i))); await this.w(ara); } return Promise.all(a); }
  async yagmur(n, yap, { ara = 0.12, y = 15, d = 0.55, r = 3.6, son, iz, don = 0, bak } = {}) { const a = []; for (let i = 0; i < n; i++) { const b = i === n - 1 ? this.P : V(rnd(-r, r), 0.1, rnd(-2, 1.6)), o = yap(i); a.push(this.at(o, [b.x + rnd(-5, 5), y, b.z - 5], b, d, { iz, don, bak }).then(() => { this.g.remove(o); son ? son(b, i, n) : this.boom(b, 0.6); })); await this.w(ara); } await Promise.all(a); }
  async carp(o, x0 = -16, { d = 0.9, y = 0, z = 0, gec = 14, e = E.in2 } = {}) { this.ek(o, x0, y, z, x0 < 0 ? Math.PI / 2 : -Math.PI / 2); o.userData.gidiyor = true; const te = dt => { o.userData.tekerler?.forEach(t => { t.rotation.x += dt * 18; }); o.userData.yuru?.(saat.t); if (o.userData.per) o.userData.per.rotation.z += dt * 40; }; const du = this.her(te); await saat.gec(d, k => { o.position.x = x0 + (-Math.sign(x0) * -1.6 - x0) * k; }, e); saat.gec(0.9, k => { o.position.x = Math.sign(x0) * 1.6 - Math.sign(x0) * k * gec; }, E.duz).then(() => { du(); o.visible = false; }); }
  bitir() { this.dur.forEach(d => d()); this.dur = []; zaman.yavas = 1; arayuz.suz(''); temizle(this.g); }
}
