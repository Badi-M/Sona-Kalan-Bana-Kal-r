// Low-poly parça kutusu. Bütün modeller +z yönüne bakar, ayakları y=0'dadır.
import * as THREE from 'three';
export { THREE };

const mats = new Map(), geos = new Map();
export function mat(c, o = {}) {
  const k = [c, o.e || 0, o.a ?? 1, o.r ?? 0.75, o.m || 0, o.d ? 1 : 0, o.b ? 1 : 0].join('|');
  if (!mats.has(k)) {
    const m = o.b
      ? new THREE.MeshBasicMaterial({ color: c, transparent: (o.a ?? 1) < 1, opacity: o.a ?? 1, side: o.d ? 2 : 0, depthWrite: (o.a ?? 1) >= 1, blending: (o.a ?? 1) < 1 ? THREE.AdditiveBlending : THREE.NormalBlending })
      : new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.75, metalness: o.m || 0, flatShading: true, emissive: o.e ? c : 0, emissiveIntensity: o.e > 1 ? 1 + (o.e - 1) * 0.3 : o.e || 0, transparent: (o.a ?? 1) < 1, opacity: o.a ?? 1, side: o.d ? 2 : 0, depthWrite: (o.a ?? 1) >= 1 });
    m.userData.ortak = true; if (o.b && (o.a ?? 1) >= 1 && c !== '#02030a') m.color.multiplyScalar(1.8); mats.set(k, m);
  }
  return mats.get(k);
}
function geo(k, f) { if (!geos.has(k)) { const g = f(); g.userData.ortak = true; geos.set(k, g); } return geos.get(k); }
const M = (g, c, o) => { const m = new THREE.Mesh(g, c?.isMaterial ? c : mat(c, o)); m.castShadow = !(o && (o.b || (o.a ?? 1) < 1)); m.receiveShadow = m.castShadow; return m; };
export const kutu = (w, h, d, c, o) => { const m = M(geo('b', () => new THREE.BoxGeometry(1, 1, 1)), c, o); m.scale.set(w, h, d); return m; };
export const kure = (r, c, o = {}) => { const s = o.s ?? 1; const m = M(geo('s' + s, () => new THREE.IcosahedronGeometry(1, s)), c, o); m.scale.setScalar(r); return m; };
export const silindir = (r1, r2, h, c, o = {}) => M(geo(`c${r1},${r2},${h},${o.n || 10},${o.ac ? 1 : 0}`, () => new THREE.CylinderGeometry(r1, r2, h, o.n || 10, 1, !!o.ac)), c, o);
export const koni = (r, h, c, o = {}) => silindir(0.001, r, h, c, { n: 7, ...o });
export const simit = (r, t, c, o = {}) => M(geo(`t${r},${t},${o.yay || 0}`, () => new THREE.TorusGeometry(r, t, 8, o.n || 36, o.yay || Math.PI * 2)), c, o);
export const halkaDuz = (r1, r2, c, o = {}) => M(geo(`r${r1},${r2}`, () => new THREE.RingGeometry(r1, r2, 48)), c, { d: 1, ...o });
export const p = (m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
export const grup = (...a) => { const g = new THREE.Group(); a.flat().forEach(x => x && g.add(x)); return g; };
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const sec = a => a[Math.floor(Math.random() * a.length)];
const PI = Math.PI;

// ---- insanlar ----
export function insan(o = {}) {
  const g = new THREE.Group(), renk = o.govde ?? '#3a6ea5', ten = o.ten ?? '#e9b48c', bacak = o.bacak ?? '#2c3445';
  const kare = o.kare; // köşeli blok insan
  const govde = kare ? kutu(0.62, 0.72, 0.34, renk) : silindir(0.26, 0.34, 0.74, renk, { n: 9 }); p(govde, 0, 0.98, 0);
  const kafa = grup(kare ? kutu(0.44, 0.44, 0.44, ten) : kure(0.29, ten, { s: 2 })); p(kafa, 0, 1.62, 0);
  if (!o.yuzsuz) { const gz = o.goz ?? '#1b1420', go = o.gozE ? { e: o.gozE } : undefined; kafa.add(p(kutu(0.06, 0.09, 0.04, gz, go), -0.1, 0.03, 0.27), p(kutu(0.06, 0.09, 0.04, gz, go), 0.1, 0.03, 0.27)); }
  const uzuv = (w, h, c, uc) => { const u = new THREE.Group(); u.add(p(kutu(w, h, w, c), 0, -h / 2, 0)); if (uc) u.add(p(kutu(w * 1.15, w * 1.1, w * 1.15, uc), 0, -h, 0)); return u; };
  const kolL = p(uzuv(0.17, 0.52, renk, ten), 0.42, 1.28, 0, 0, 0, 0.12), kolR = p(uzuv(0.17, 0.52, renk, ten), -0.42, 1.28, 0, 0, 0, -0.12);
  const bacL = p(uzuv(0.2, 0.56, bacak, o.ayakkabi ?? '#1b1420'), 0.17, 0.66, 0), bacR = p(uzuv(0.2, 0.56, bacak, o.ayakkabi ?? '#1b1420'), -0.17, 0.66, 0);
  g.add(govde, kafa, kolL, kolR, bacL, bacR);
  const s = o.sapka;
  if (s === 'miğfer') kafa.add(p(kure(0.33, o.sapkaRenk ?? '#4d5b3a', { s: 1 }), 0, 0.08, -0.02));
  if (s === 'kovboy') kafa.add(p(silindir(0.5, 0.5, 0.05, o.sapkaRenk ?? '#7a4a22'), 0, 0.2, 0), p(silindir(0.2, 0.27, 0.28, o.sapkaRenk ?? '#7a4a22'), 0, 0.35, 0));
  if (s === 'külah') kafa.add(p(koni(0.3, 0.75, o.sapkaRenk ?? '#c8312b', { n: 9 }), 0, 0.48, -0.03), p(koni(0.26, 0.5, '#f4efe2'), 0, -0.3, 0.14, PI));
  if (s === 'kask') kafa.add(kure(0.4, '#bfe6ff', { a: 0.35, s: 2 }), p(simit(0.3, 0.05, '#e8e8ee'), 0, -0.24, 0, PI / 2));
  if (s === 'boynuz') kafa.add(p(kure(0.32, '#8b8f98', { s: 1 }), 0, 0.09, 0), p(koni(0.08, 0.34, '#f1e6c8'), 0.3, 0.3, 0, 0, 0, -0.6), p(koni(0.08, 0.34, '#f1e6c8'), -0.3, 0.3, 0, 0, 0, 0.6));
  if (s === 'baret') kafa.add(p(kure(0.32, o.sapkaRenk ?? '#f5b82e', { s: 1 }), 0, 0.1, 0), p(silindir(0.38, 0.38, 0.05, o.sapkaRenk ?? '#f5b82e'), 0, 0.06, 0.05));
  if (s === 'kar') kafa.add(p(kutu(0.5, 0.4, 0.08, '#f2f2f2'), 0, 0, 0.27));
  if (o.sac) kafa.add(...sac(o.sac, o.sacRenk ?? '#2a1a12'));
  if (o.sakal) kafa.add(p(koni(0.24, 0.42, o.sakal), 0, -0.26, 0.1, PI));
  if (o.silah) { const w = silah(o.silah, o.silahRenk); w.scale.setScalar(0.8); kolR.add(p(w, 0, -0.52, 0.1, PI / 2)); kolR.rotation.x = -PI / 2; kolL.rotation.x = -PI / 2.2; }
  if (o.elinde) kolR.add(p(o.elinde, 0, -0.55, 0.05, PI / 2));
  g.userData = {
    kafa, kolL, kolR, bacL, bacR, govde, silahli: !!o.silah,
    yuru(t, h = 1) { const a = Math.sin(t * 9 * h) * 0.75; bacL.rotation.x = a; bacR.rotation.x = -a; if (!o.silah && !o.zombi) { kolL.rotation.x = -a * 0.8; kolR.rotation.x = a * 0.8; } if (o.zombi) { kolL.rotation.x = kolR.rotation.x = -1.4 + Math.sin(t * 5) * 0.15; kafa.rotation.z = Math.sin(t * 4) * 0.2; } g.position.y = (g.userData.y0 || 0) + Math.abs(Math.cos(t * 9 * h)) * 0.07; },
    dur() { bacL.rotation.x = bacR.rotation.x = 0; },
  };
  if (o.olcek) g.scale.setScalar(o.olcek);
  return g;
}
function sac(tip, c) {
  if (tip === 1) return [p(kure(0.31, c), 0, 0.09, -0.05)];
  if (tip === 2) return [p(kutu(0.5, 0.16, 0.5, c), 0, 0.25, -0.03), p(kutu(0.5, 0.14, 0.12, c), 0, 0.2, 0.24)];
  if (tip === 3) return [0, 1, 2, 3, 4].map(i => p(koni(0.11, 0.3, c), (i - 2) * 0.1, 0.32, -0.02, -0.2, 0, -(i - 2) * 0.25)).concat(p(kure(0.3, c), 0, 0.06, -0.06));
  if (tip === 4) return [p(kure(0.31, c), 0, 0.08, -0.06), p(kure(0.15, c), 0, 0.36, -0.12)];
  return [p(kure(0.3, c), 0, 0.1, -0.05), p(kutu(0.34, 0.3, 0.12, c), 0, -0.12, -0.25)];
}
export const asker = (c = '#5b6b45', o = {}) => insan({ govde: c, bacak: '#3c4430', sapka: 'miğfer', sapkaRenk: c, silah: 'tufek', ...o });
export const zombi = (o = {}) => insan({ govde: '#5b5348', ten: '#7fa65a', bacak: '#3a3d46', zombi: 1, goz: '#f5e05a', gozE: 1.5, ...o });
export function robot(c = '#c9ced6', isik = '#46e0ff', o = {}) { const r = insan({ govde: c, ten: c, bacak: '#5a606b', kare: 1, goz: isik, gozE: 3, ...o }); r.userData.kafa.add(p(silindir(0.02, 0.02, 0.3, '#5a606b'), 0, 0.35, 0), p(kure(0.06, isik, { e: 3 }), 0, 0.52, 0)); return r; }

// ---- silah ve alet ----
export function silah(tip = 'tufek', c = '#2b2f36') {
  const g = new THREE.Group(), a = '#6b4a2b';
  if (tip === 'tabanca') g.add(p(kutu(0.09, 0.14, 0.5, c), 0, 0, 0.2), p(kutu(0.08, 0.26, 0.12, c), 0, -0.15, 0.02));
  else if (tip === 'pompa') g.add(p(silindir(0.05, 0.05, 1.1, c), 0, 0.03, 0.5, PI / 2), p(silindir(0.06, 0.06, 0.3, a), 0, -0.06, 0.55, PI / 2), p(kutu(0.09, 0.18, 0.5, a), 0, -0.05, -0.2));
  else if (tip === 'nisanci') g.add(p(silindir(0.04, 0.04, 1.6, c), 0, 0.03, 0.8, PI / 2), p(kutu(0.1, 0.18, 0.8, c), 0, 0, 0), p(silindir(0.06, 0.06, 0.4, '#111418'), 0, 0.18, 0.1, PI / 2));
  else if (tip === 'roket') g.add(p(silindir(0.13, 0.13, 1.4, c), 0, 0.1, 0.3, PI / 2), p(koni(0.17, 0.4, '#c8312b'), 0, 0.1, 1.15, PI / 2), p(kutu(0.08, 0.25, 0.1, a), 0, -0.08, 0.2));
  else if (tip === 'mini') { for (let i = 0; i < 6; i++) g.add(p(silindir(0.035, 0.035, 1, c), Math.cos(i * PI / 3) * 0.1, Math.sin(i * PI / 3) * 0.1, 0.6, PI / 2)); g.add(p(silindir(0.2, 0.2, 0.4, '#474d57'), 0, 0, 0, PI / 2)); }
  else g.add(p(kutu(0.1, 0.17, 0.75, c), 0, 0, 0.1), p(silindir(0.03, 0.03, 0.55, c), 0, 0.03, 0.72, PI / 2), p(kutu(0.07, 0.32, 0.13, c), 0, -0.2, 0.25, -0.25), p(kutu(0.08, 0.16, 0.35, a), 0, -0.03, -0.4));
  return g;
}
export const kilic = (b = 1.6, c = '#dfe6ee', e = 0) => grup(p(kutu(0.14, b, 0.04, c, { e, m: 0.6, r: 0.3 }), 0, b / 2 + 0.25, 0), p(koni(0.1, 0.25, c, { e, n: 4, m: 0.6, r: 0.3 }), 0, b + 0.36, 0), p(kutu(0.5, 0.09, 0.12, '#c99a2e'), 0, 0.22, 0), p(silindir(0.05, 0.05, 0.34, '#4a2d1a'), 0, 0.02, 0));
export const cekic = (c = '#8d95a1', s = 1) => { const g = grup(p(silindir(0.07, 0.07, 2, '#7a4a22'), 0, 1, 0), p(kutu(1.1, 0.6, 0.6, c, { m: 0.4 }), 0, 2.1, 0), p(kutu(0.12, 0.7, 0.7, '#c99a2e'), 0.4, 2.1, 0), p(kutu(0.12, 0.7, 0.7, '#c99a2e'), -0.4, 2.1, 0)); g.scale.setScalar(s); return g; };
export const balta = (s = 1, c = '#b9c1cc') => { const g = grup(p(silindir(0.05, 0.05, 1.3, '#7a4a22'), 0, 0.65, 0), p(kutu(0.5, 0.42, 0.07, c, { m: 0.5 }), 0.24, 1.15, 0), p(kutu(0.1, 0.6, 0.05, '#eef3f8', { m: 0.5 }), 0.5, 1.15, 0)); g.scale.setScalar(s); return g; };
export const kazma = (s = 1) => { const g = grup(p(silindir(0.05, 0.05, 1.3, '#7a4a22'), 0, 0.65, 0), p(koni(0.1, 0.65, '#aeb7c2', { m: 0.5 }), 0.32, 1.28, 0, 0, 0, -PI / 2), p(koni(0.1, 0.65, '#aeb7c2', { m: 0.5 }), -0.32, 1.28, 0, 0, 0, PI / 2)); g.scale.setScalar(s); return g; };
export const testere = (r = 1) => { const g = grup(p(silindir(1, 1, 0.08, '#cfd6de', { n: 24, m: 0.7, r: 0.3 }), 0, 0, 0, PI / 2), p(silindir(0.2, 0.2, 0.14, '#c8312b'), 0, 0, 0, PI / 2)); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; g.add(p(koni(0.14, 0.3, '#eef3f8', { n: 4 }), Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0, 0, 0, a - PI / 2 - 0.5)); } g.scale.setScalar(r); return g; };

// ---- araçlar ----
export function araba(c = '#e0352b', o = {}) {
  const g = new THREE.Group(), alcak = o.tip === 'spor', y = alcak ? 0.42 : 0.55;
  g.add(p(kutu(1.5, 0.42, 3.3, c, { r: 0.35, m: 0.2 }), 0, y, 0));
  if (alcak) g.add(p(kutu(1.25, 0.34, 1.4, '#1d2733', { r: 0.2 }), 0, y + 0.36, -0.2), p(kutu(1.5, 0.05, 0.35, c), 0, y + 0.52, -1.5), p(kutu(0.06, 0.3, 0.2, c), 0.6, y + 0.35, -1.5), p(kutu(0.06, 0.3, 0.2, c), -0.6, y + 0.35, -1.5));
  else g.add(p(kutu(1.36, 0.5, 1.7, '#1d2733', { r: 0.2 }), 0, y + 0.45, -0.15), p(kutu(1.38, 0.08, 1.6, c), 0, y + 0.72, -0.15));
  g.add(p(kutu(0.3, 0.14, 0.06, '#fff3c4', { e: 3 }), 0.5, y + 0.06, 1.66), p(kutu(0.3, 0.14, 0.06, '#fff3c4', { e: 3 }), -0.5, y + 0.06, 1.66), p(kutu(0.3, 0.12, 0.06, '#ff2b1f', { e: 2 }), 0.5, y + 0.06, -1.66), p(kutu(0.3, 0.12, 0.06, '#ff2b1f', { e: 2 }), -0.5, y + 0.06, -1.66));
  const r = o.buyuk ? 0.5 : 0.34; const te = [];
  [[0.75, 1.05], [-0.75, 1.05], [0.75, -1.05], [-0.75, -1.05]].forEach(([x, z]) => { const t = grup(p(silindir(1, 1, 0.8, '#16181d', { n: 12 }), 0, 0, 0, 0, 0, PI / 2), p(silindir(0.5, 0.5, 0.86, '#aeb7c2', { n: 6 }), 0, 0, 0, 0, 0, PI / 2)); t.scale.setScalar(r); p(t, x, r, z); te.push(t); g.add(t); });
  if (o.buyuk) g.children.forEach(k => { if (!te.includes(k)) k.position.y += 0.3; });
  if (o.polis) g.add(p(kutu(0.4, 0.14, 0.2, '#ff2b1f', { e: 4 }), 0.25, y + 0.86, -0.15), p(kutu(0.4, 0.14, 0.2, '#2b6bff', { e: 4 }), -0.25, y + 0.86, -0.15), p(kutu(1.52, 0.2, 1, '#f2f4f7'), 0, y, 0));
  if (o.silahli) g.add(p(silah('mini'), 0, y + 0.95, 0.4), p(koni(0.2, 0.5, '#9aa3ae'), 0.5, y, 1.8, PI / 2), p(koni(0.2, 0.5, '#9aa3ae'), -0.5, y, 1.8, PI / 2), p(koni(0.2, 0.5, '#9aa3ae'), 0, y, 1.8, PI / 2));
  g.userData.tekerler = te; return g;
}
export function karavan(c = '#f1e6d0', s2 = '#d98a3a') {
  const g = grup(p(kutu(2, 1.7, 4, c), 0, 1.35, -0.2), p(kutu(2.02, 0.25, 4.02, s2), 0, 1.1, -0.2), p(kutu(1.9, 1, 0.8, c), 0, 1, 2), p(kutu(1.7, 0.6, 0.1, '#1d2733', { r: 0.2 }), 0, 1.75, 1.82), p(kutu(0.06, 0.55, 1, '#1d2733'), 1.02, 1.75, -0.4), p(kutu(0.06, 0.55, 1, '#1d2733'), -1.02, 1.75, -0.4), p(kutu(0.35, 0.2, 0.06, '#fff3c4', { e: 3 }), 0.65, 0.9, 2.42), p(kutu(0.35, 0.2, 0.06, '#fff3c4', { e: 3 }), -0.65, 0.9, 2.42), p(kutu(0.7, 0.2, 0.7, '#9aa3ae'), 0, 2.3, -0.8));
  const te = []; [[1, 1.5], [-1, 1.5], [1, -1.4], [-1, -1.4]].forEach(([x, z]) => { const t = p(silindir(0.42, 0.42, 0.3, '#16181d', { n: 12 }), x, 0.42, z, 0, 0, PI / 2); const w = grup(p(silindir(0.42, 0.42, 0.3, '#16181d', { n: 12 }), 0, 0, 0, 0, 0, PI / 2), p(silindir(0.2, 0.2, 0.34, '#aeb7c2', { n: 6 }), 0, 0, 0, 0, 0, PI / 2)); t.visible = false; p(w, x, 0.42, z); te.push(w); g.add(w); });
  g.userData.tekerler = te; return g;
}
export function tir(c = '#2f6fd0') {
  const g = grup(p(kutu(2.2, 2.3, 1.8, c, { r: 0.4 }), 0, 1.75, 2.6), p(kutu(2, 0.8, 0.1, '#1d2733', { r: 0.2 }), 0, 2.2, 3.52), p(kutu(2.1, 0.5, 0.1, '#e8edf2'), 0, 1, 3.53), p(kutu(2.4, 2.7, 6.4, '#e8edf2'), 0, 2.1, -1.8), p(kutu(2.42, 0.4, 6.42, '#e0352b'), 0, 1.6, -1.8), p(kutu(0.4, 0.3, 0.1, '#fff3c4', { e: 4 }), 0.8, 0.95, 3.58), p(kutu(0.4, 0.3, 0.1, '#fff3c4', { e: 4 }), -0.8, 0.95, 3.58));
  const te = []; [2.7, 0.8, -3, -4.1].forEach(z => [1, -1].forEach(x => { const w = grup(p(silindir(0.52, 0.52, 0.4, '#16181d', { n: 12 }), 0, 0, 0, 0, 0, PI / 2), p(silindir(0.24, 0.24, 0.44, '#aeb7c2', { n: 6 }), 0, 0, 0, 0, 0, PI / 2)); p(w, x, 0.52, z); te.push(w); g.add(w); })); g.userData.tekerler = te; return g;
}
export function tank(c = '#6b7447') {
  const kule = grup(p(kutu(1.3, 0.5, 1.4, c), 0, 0, 0), p(silindir(0.1, 0.12, 2.2, c), 0, 0.02, 1.6, PI / 2), p(silindir(0.16, 0.16, 0.3, '#3a3f2c'), 0, 0.02, 2.7, PI / 2), p(silindir(0.25, 0.25, 0.14, c), 0.25, 0.3, -0.2));
  const g = grup(p(kutu(1.9, 0.5, 3.2, c), 0, 0.75, 0), p(kutu(0.5, 0.6, 3.5, '#2b2e26'), 0.95, 0.4, 0), p(kutu(0.5, 0.6, 3.5, '#2b2e26'), -0.95, 0.4, 0), p(kule, 0, 1.22, -0.1));
  g.userData.kule = kule; g.userData.namlu = () => kule.localToWorld(new THREE.Vector3(0, 0.02, 2.9)); return g;
}
export function ucak(c = '#7c8694', o = {}) {
  const g = o.jet
    ? grup(p(silindir(0.35, 0.3, 3, c, { n: 8 }), 0, 0, 0, PI / 2), p(koni(0.35, 1.2, c, { n: 8 }), 0, 0, 2.1, PI / 2), p(kutu(3.4, 0.08, 1.1, c), 0, 0, -0.5), p(kutu(1.6, 0.08, 0.6, c), 0, 0, -1.5), p(kutu(0.07, 0.9, 0.7, c), 0.4, 0.45, -1.4), p(kutu(0.07, 0.9, 0.7, c), -0.4, 0.45, -1.4), p(kure(0.28, '#1d2733'), 0, 0.28, 0.9), p(silindir(0.24, 0.24, 0.2, '#ff8a2b', { e: 4 }), 0, 0, -1.6, PI / 2))
    : grup(p(silindir(0.42, 0.22, 3.4, c, { n: 8 }), 0, 0, 0, PI / 2), p(kutu(5, 0.1, 0.9, c), 0, -0.05, 0.5), p(kutu(1.8, 0.08, 0.5, c), 0, 0.05, -1.5), p(kutu(0.08, 0.8, 0.5, c), 0, 0.4, -1.5), p(kure(0.3, '#1d2733'), 0, 0.35, 0.3), p(koni(0.2, 0.4, '#c8312b'), 0, 0, 1.9, PI / 2));
  if (!o.jet) { const per = p(kutu(1.8, 0.14, 0.04, '#2b2f36'), 0, 0, 1.95); g.add(per); g.userData.per = per; } return g;
}
export function helikopter(c = '#4d5b3a') { const per = p(grup(kutu(6, 0.05, 0.22, '#22262c'), kutu(0.22, 0.05, 6, '#22262c')), 0, 1.05, 0); const g = grup(p(kure(0.9, c), 0, 0, 0.3), p(kutu(0.35, 0.35, 2.6, c), 0, 0.2, -1.7), p(kutu(0.08, 0.9, 0.5, c), 0, 0.5, -2.9), p(kure(0.62, '#1d2733', { r: 0.2 }), 0, 0.05, 0.8), p(silindir(0.06, 0.06, 0.4, '#22262c'), 0, 0.9, 0), p(kutu(0.1, 0.1, 2, '#22262c'), 0.6, -1, 0.1), p(kutu(0.1, 0.1, 2, '#22262c'), -0.6, -1, 0.1), per); g.userData.per = per; return g; }
export function gemi(c = '#7a4a22', yelken = '#f1e6d0') {
  const g = grup(p(kutu(2, 1.1, 5.4, c), 0, 0.5, 0), p(kutu(1.6, 0.6, 1.4, c), 0, 1.2, -2.1), p(koni(1.05, 1.6, c, { n: 4 }), 0, 0.5, 3.4, PI / 2, PI / 4), p(kutu(2.1, 0.12, 5.5, '#c99a2e'), 0, 1.08, 0), p(silindir(0.09, 0.12, 5, '#5a3517'), 0, 3.3, 0.8), p(silindir(0.08, 0.1, 4, '#5a3517'), 0, 2.9, -1.3), p(kutu(2.8, 1.7, 0.08, yelken), 0, 3.8, 0.95, 0, 0.95), p(kutu(2.2, 1.1, 0.08, yelken), 0, 2.2, 0.95, 0, 0.95), p(kutu(2.2, 1.5, 0.08, yelken), 0, 3.3, -1.15, 0, 0.95), p(kutu(0.8, 0.45, 0.04, '#1b1420'), 0.4, 5.75, 0.8));
  for (let i = -1; i < 3; i++) g.add(p(silindir(0.1, 0.12, 0.5, '#22262c'), 1.1, 0.7, i * 0.9 - 0.4, 0, 0, PI / 2), p(silindir(0.1, 0.12, 0.5, '#22262c'), -1.1, 0.7, i * 0.9 - 0.4, 0, 0, PI / 2)); return g;
}
export const roket = (c = '#f2f4f7', c2 = '#e0352b', s = 1) => { const g = grup(p(silindir(0.45, 0.5, 2.6, c), 0, 1.7, 0), p(koni(0.45, 0.9, c2, { n: 10 }), 0, 3.45, 0), p(kure(0.18, '#8fd8ff', { e: 0.6 }), 0, 2.3, 0.42), p(silindir(0.3, 0.42, 0.3, '#474d57'), 0, 0.28, 0)); for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; g.add(p(kutu(0.08, 0.9, 0.6, c2), Math.sin(a) * 0.65, 0.65, Math.cos(a) * 0.65, 0, a, 0)); } g.scale.setScalar(s); return g; };
export const fuze = (c = '#5d6b57', s = 1) => { const g = grup(p(silindir(0.22, 0.22, 1.5, c), 0, 0, 0, PI / 2), p(koni(0.22, 0.5, '#c8312b', { n: 10 }), 0, 0, 1, PI / 2), p(kutu(0.8, 0.05, 0.35, c), 0, 0, -0.65), p(kutu(0.05, 0.8, 0.35, c), 0, 0, -0.65)); g.scale.setScalar(s); return g; };
export const uzayGemisi = (c = '#c9ced6', isik = '#46b8ff', s = 1) => { const g = grup(p(koni(0.7, 3, c, { n: 4 }), 0, 0, 0.6, PI / 2, PI / 4), p(kutu(3, 0.16, 1.2, c), 0, 0, -0.6), p(kutu(0.2, 0.5, 1.4, '#5a606b'), 1.5, 0, -0.5), p(kutu(0.2, 0.5, 1.4, '#5a606b'), -1.5, 0, -0.5), p(kure(0.32, '#1d2733', { r: 0.1 }), 0, 0.3, 0.6), p(silindir(0.26, 0.26, 0.2, isik, { e: 5 }), 0.5, 0, -1.1, PI / 2), p(silindir(0.26, 0.26, 0.2, isik, { e: 5 }), -0.5, 0, -1.1, PI / 2)); g.scale.setScalar(s); return g; };

// ---- hayvan ve yaratık ----
export function balik(c = '#ff9a3a', s = 1, kopek) { // kopek: köpek balığı
  const k = p(grup(kopek ? p(koni(0.7, 1.4, c, { n: 4 }), 0, 0, -0.6, PI / 2, PI / 4) : p(koni(0.55, 0.8, c, { n: 4 }), 0, 0, -0.3, PI / 2)), 0, 0, -1.1);
  const g = grup(p(kure(0.7, c), 0, 0, 0), k, p(koni(0.3, 0.8, c, { n: 4 }), 0, 0.8, -0.1, -0.5), p(kure(0.1, '#fff'), 0.45, 0.2, 0.5), p(kure(0.1, '#fff'), -0.45, 0.2, 0.5), p(kure(0.06, '#111'), 0.5, 0.21, 0.57), p(kure(0.06, '#111'), -0.5, 0.21, 0.57));
  g.children[0].scale.set(0.55, 0.62, 1.15);
  if (kopek) { g.add(p(kutu(0.5, 0.08, 0.5, '#7a1020'), 0, -0.24, 0.8)); for (let i = 0; i < 5; i++) g.add(p(koni(0.06, 0.17, '#fff', { n: 4 }), -0.2 + i * 0.1, -0.16, 1.02, PI)); }
  g.userData.kuyruk = k; g.scale.setScalar(s); return g;
}
export function bocek(c = '#8a5a2b', s = 1, goz = '#ffcf3a') {
  const g = grup(p(kure(0.5, c), 0, 0.55, -0.3), p(kure(0.3, c), 0, 0.5, 0.35), p(kure(0.07, goz, { e: 3 }), 0.14, 0.6, 0.6), p(kure(0.07, goz, { e: 3 }), -0.14, 0.6, 0.6), p(koni(0.06, 0.34, '#2a1a12', { n: 4 }), 0.1, 0.4, 0.72, PI / 2), p(koni(0.06, 0.34, '#2a1a12', { n: 4 }), -0.1, 0.4, 0.72, PI / 2));
  const b = []; for (let i = 0; i < 3; i++) for (const x of [1, -1]) { const l = p(grup(p(kutu(0.6, 0.06, 0.06, '#2a1a12'), x * 0.35, 0.12, 0, 0, 0, x * 0.4), p(kutu(0.06, 0.55, 0.06, '#2a1a12'), x * 0.65, -0.05, 0, 0, 0, x * 0.2)), 0, 0.38, 0.25 - i * 0.35); b.push(l); g.add(l); }
  g.userData.yuru = t => { b.forEach((l, i) => { l.rotation.y = Math.sin(t * 18 + i * 1.9) * 0.4; }); }; g.scale.setScalar(s); return g;
}
export function dino(c = '#6d7d3c', s = 1) {
  const cene = p(grup(p(kutu(0.7, 0.2, 1.2, c), 0, -0.1, 0.5)), 0, -0.15, 0.1); const kafa = p(grup(p(kutu(0.8, 0.6, 1.4, c), 0, 0.22, 0.5), cene, p(kure(0.1, '#ffd23a', { e: 2 }), 0.38, 0.4, 0.45), p(kure(0.1, '#ffd23a', { e: 2 }), -0.38, 0.4, 0.45)), 0, 3.3, 1.5);
  for (let i = 0; i < 5; i++) for (const x of [0.32, -0.32]) { kafa.add(p(koni(0.07, 0.22, '#fff', { n: 4 }), x, -0.12, 0.2 + i * 0.22, PI)); cene.add(p(koni(0.06, 0.2, '#fff', { n: 4 }), x * 0.9, 0.08, 0.15 + i * 0.2)); }
  const bl = p(grup(p(kutu(0.5, 1.2, 0.7, c), 0, -0.4, 0), p(kutu(0.35, 0.9, 0.35, c), 0, -1.2, -0.1), p(kutu(0.5, 0.2, 0.8, '#3c4522'), 0, -1.65, 0.15)), 0.6, 1.75, 0), br = bl.clone(true); br.position.x = -0.6;
  const g = grup(p(kutu(1.3, 1.4, 2.2, c), 0, 2.2, 0, -0.35), p(kutu(0.9, 1.1, 0.9, c), 0, 2.95, 1, -0.7), p(koni(0.6, 3, c, { n: 5 }), 0, 1.9, -2.3, -PI / 2 + 0.15), kafa, bl, br, p(kutu(0.14, 0.5, 0.14, c), 0.55, 2.2, 1.35, -0.8), p(kutu(0.14, 0.5, 0.14, c), -0.55, 2.2, 1.35, -0.8));
  g.userData = { kafa, cene, yuru(t) { bl.rotation.x = Math.sin(t * 6) * 0.5; br.rotation.x = -Math.sin(t * 6) * 0.5; }, agiz(a) { cene.rotation.x = a * 0.7; kafa.rotation.x = -a * 0.35; } }; g.scale.setScalar(s); return g;
}
export function ejderha(c = '#a3282b', s = 1) {
  const kanat = x => p(grup(p(kutu(2.6, 0.08, 0.16, c), x * 1.3, 0, 0.4), p(kutu(2.5, 0.04, 1.5, '#d8683a', { d: 1 }), x * 1.25, 0, -0.4)), x * 0.4, 0.3, 0); const kl = kanat(1), kr = kanat(-1);
  const kafa = p(grup(p(kutu(0.5, 0.36, 0.9, c), 0, 0, 0.35), p(koni(0.08, 0.5, '#f1e6c8'), 0.18, 0.3, -0.05, -0.8), p(koni(0.08, 0.5, '#f1e6c8'), -0.18, 0.3, -0.05, -0.8), p(kure(0.07, '#ffd23a', { e: 4 }), 0.24, 0.1, 0.4), p(kure(0.07, '#ffd23a', { e: 4 }), -0.24, 0.1, 0.4)), 0, 0.75, 2.2);
  const g = grup(p(kure(0.7, c), 0, 0, 0), p(silindir(0.22, 0.4, 1.5, c), 0, 0.4, 1.4, PI / 2 - 0.4), p(koni(0.4, 2.8, c, { n: 5 }), 0, -0.1, -1.9, -PI / 2), kl, kr, kafa); g.children[0].scale.set(0.6, 0.6, 1.1);
  g.userData = { kafa, uc(t) { kl.rotation.z = Math.sin(t * 7) * 0.6; kr.rotation.z = -Math.sin(t * 7) * 0.6; }, agiz: () => kafa.localToWorld(new THREE.Vector3(0, -0.05, 0.9)) }; g.scale.setScalar(s); return g;
}
export function fil(c = '#8d8a92', s = 1) { const h = p(grup(), 0, 1.7, 1.2); let ust = h; for (let i = 0; i < 5; i++) { const b = p(grup(p(silindir(0.14, 0.18, 0.4, c), 0, -0.2, 0)), 0, i ? -0.36 : 0, i ? 0 : 0.6); ust.add(b); ust = b; } const k = [[0.55, 0.8], [-0.55, 0.8], [0.55, -0.8], [-0.55, -0.8]].map(([x, z]) => p(grup(p(silindir(0.25, 0.28, 1.1, c), 0, -0.5, 0)), x, 1.05, z)); const g = grup(p(kure(1.1, c), 0, 1.7, -0.1), p(kure(0.7, c), 0, 2.1, 1.3), h, p(kutu(0.1, 0.9, 0.8, c), 0.75, 2.15, 1.05, 0, 0.5), p(kutu(0.1, 0.9, 0.8, c), -0.75, 2.15, 1.05, 0, -0.5), p(koni(0.09, 0.8, '#fff8e4'), 0.3, 1.6, 2, 1.9), p(koni(0.09, 0.8, '#fff8e4'), -0.3, 1.6, 2, 1.9), p(kure(0.06, '#111'), 0.4, 2.3, 1.85), p(kure(0.06, '#111'), -0.4, 2.3, 1.85), ...k); g.children[0].scale.set(0.95, 0.95, 1.35); g.userData.yuru = t => k.forEach((l, i) => { l.rotation.x = Math.sin(t * 9 + (i % 3 ? PI : 0)) * 0.5; }); g.scale.setScalar(s); return g; }
export function ayi(c = '#5e3d25', s = 1) { const k = [[0.4, 0.55], [-0.4, 0.55], [0.4, -0.6], [-0.4, -0.6]].map(([x, z]) => p(grup(p(kutu(0.32, 0.8, 0.34, c), 0, -0.35, 0)), x, 0.8, z)); const g = grup(p(kure(0.8, c), 0, 1.15, 0), p(kure(0.46, c), 0, 1.5, 1), p(kutu(0.3, 0.24, 0.35, '#a47a54'), 0, 1.38, 1.4), p(kure(0.08, '#111'), 0, 1.46, 1.6), p(kure(0.14, c), 0.28, 1.9, 0.9), p(kure(0.14, c), -0.28, 1.9, 0.9), p(kure(0.05, '#111'), 0.18, 1.62, 1.4), p(kure(0.05, '#111'), -0.18, 1.62, 1.4), ...k); g.children[0].scale.set(0.7, 0.7, 1.05); g.userData.yuru = t => k.forEach((l, i) => { l.rotation.x = Math.sin(t * 12 + (i % 3 ? PI : 0)) * 0.6; }); g.scale.setScalar(s); return g; }
// yuvarlak sevimli yaratık (isimsiz, kendi tasarımımız)
export function minnak(c = '#7ad0c2', o = {}) { const g = grup(p(kure(0.6, c, { s: 2 }), 0, 0.62, 0), p(kure(0.34, '#fff6dc', { s: 2 }), 0, 0.5, 0.34), p(kure(0.08, '#1b1420'), 0.2, 0.85, 0.5), p(kure(0.08, '#1b1420'), -0.2, 0.85, 0.5), p(koni(0.14, 0.5, c), 0.3, 1.25, -0.05, 0, 0, -0.35), p(koni(0.14, 0.5, c), -0.3, 1.25, -0.05, 0, 0, 0.35), p(kure(0.16, c), 0.28, 0.12, 0.15), p(kure(0.16, c), -0.28, 0.12, 0.15), p(kure(0.18, o.c2 ?? '#ff9a3a'), 0, 0.55, -0.7)); if (o.olcek) g.scale.setScalar(o.olcek); return g; }
export function goz(r = 1.4, c = '#c7343a') { const g = grup(kure(1, '#f6efe6', { s: 3 }), p(kure(0.55, c, { s: 2 }), 0, 0, 0.58), p(kure(0.3, '#120a10', { s: 2 }), 0, 0, 0.93)); for (let i = 0; i < 7; i++) g.add(p(koni(0.16, 1.4, '#a3282b', { n: 5 }), rnd(-0.5, 0.5), rnd(-0.5, 0.5), -1.2, -PI / 2 + rnd(-0.3, 0.3), 0, rnd(-0.3, 0.3))); g.scale.setScalar(r); return g; }
export function dokunac(c = '#7a2f5e', n = 9, r = 0.4) { const g = new THREE.Group(), e = []; let u = g; for (let i = 0; i < n; i++) { const k = r * (1 - i / n * 0.85), s = p(grup(p(silindir(k * 0.88, k, 0.75, c, { n: 7 }), 0, 0.37, 0), p(kure(k * 0.4, '#f0b8c8'), 0, 0.35, k * 0.85)), 0, i ? 0.7 : 0, 0); u.add(s); e.push(s); u = s; } g.userData.kivril = (t, a = 0.18, k = 0) => e.forEach((s, i) => { s.rotation.x = k + Math.sin(t * 2.4 - i * 0.55) * a; s.rotation.z = Math.cos(t * 1.8 - i * 0.5) * a * 0.7; }); g.userData.uc = () => e[n - 1].localToWorld(new THREE.Vector3(0, 0.5, 0)); return g; }
export function el(c = '#f0c29a', s = 1) { const f = []; const g = grup(kutu(1.3, 1.4, 0.45, c), p(silindir(0.42, 0.5, 1.6, '#f2f4f7'), 0, -1.4, 0)); for (let i = 0; i < 4; i++) { const u = p(grup(p(kutu(0.27, 0.6, 0.3, c), 0, 0.3, 0)), -0.5 + i * 0.33, 0.65, 0), u2 = p(grup(p(kutu(0.25, 0.5, 0.28, c), 0, 0.25, 0)), 0, 0.6, 0); u.add(u2); g.add(u); f.push([u, u2]); } const bp = p(grup(p(kutu(0.3, 0.8, 0.32, c), 0, 0.4, 0)), 0.75, -0.2, 0, 0, 0, -0.8); g.add(bp); g.userData.kapan = a => { f.forEach(([u, v]) => { u.rotation.x = a * 1.3; v.rotation.x = a * 1.4; }); bp.rotation.x = a * 0.9; }; g.userData.f = f; g.scale.setScalar(s); return g; }

// ---- doğa ve dekor ----
export const agac = (c = '#4f9a45', h = 1) => { const g = grup(p(silindir(0.14, 0.22, 1.5, '#6b4527', { n: 6 }), 0, 0.75, 0), p(kure(0.95, c), 0, 2.1, 0), p(kure(0.6, c), 0.55, 1.75, 0.2), p(kure(0.55, c), -0.5, 1.8, -0.15)); g.scale.setScalar(h); return g; };
export const cam = (c = '#2f6b4a', h = 1, kar) => { const g = grup(p(silindir(0.12, 0.18, 0.9, '#5a3a22', { n: 6 }), 0, 0.45, 0)); [[1.05, 1.4, 1.4], [0.82, 1.2, 2.2], [0.55, 1.1, 3]].forEach(([r, b, y]) => { g.add(p(koni(r, b, c), 0, y, 0)); if (kar) g.add(p(koni(r * 0.62, b * 0.55, '#f4f8fc'), 0, y + b * 0.24, 0)); }); g.scale.setScalar(h); return g; };
export const palmiye = (h = 1) => { const g = new THREE.Group(); for (let i = 0; i < 6; i++) g.add(p(silindir(0.13, 0.17, 0.65, '#8a5f38', { n: 6 }), Math.pow(i / 6, 2) * 0.9, 0.3 + i * 0.6, 0, 0, 0, -i * 0.06)); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; const y = p(grup(p(kutu(0.42, 0.05, 1.5, '#3f9a4d'), 0, 0, 0.75, 0.35), p(kutu(0.3, 0.05, 0.8, '#3f9a4d'), 0, -0.55, 1.75, 0.8)), 0.85, 3.75, 0, 0, a); g.add(y); } g.add(p(kure(0.14, '#5a3517'), 0.8, 3.6, 0.2)); g.scale.setScalar(h); return g; };
export const mantar = (c = '#d9453a', h = 1, e = 0) => { const g = grup(p(silindir(0.18, 0.28, 1.1, '#f0e4cc', { n: 7 }), 0, 0.55, 0), p(koni(0.95, 0.85, c, { n: 9, e }), 0, 1.4, 0)); for (let i = 0; i < 5; i++) { const a = i * 1.3; g.add(p(kure(0.1, '#fff6dc', { e }), Math.cos(a) * 0.5, 1.42, Math.sin(a) * 0.5)); } g.scale.setScalar(h); return g; };
export const kaya = (r = 1, c = '#7d7f86') => { const m = kure(r, c, { s: 0 }); m.scale.set(r * rnd(0.8, 1.3), r * rnd(0.6, 1.1), r * rnd(0.8, 1.3)); m.rotation.set(rnd(3), rnd(3), 0); return m; };
export const kristal = (c = '#66e0ff', h = 1, e = 1) => { const g = new THREE.Group(); [[0, 0, 1, 0], [0.4, 0.1, 0.6, -0.4], [-0.35, 0.15, 0.7, 0.35], [0.1, -0.35, 0.5, 0.15]].forEach(([x, z, s, e2]) => { const k = grup(p(silindir(0.24, 0.3, 1.5, c, { n: 5, e, r: 0.2 }), 0, 0.75, 0), p(koni(0.24, 0.5, c, { n: 5, e, r: 0.2 }), 0, 1.75, 0)); k.scale.setScalar(s); g.add(p(k, x, 0, z, 0, 0, e2)); }); g.scale.setScalar(h); return g; };
const pencere = new Map();
export function bina(w, h, d, c = '#2c3850', isik = '#ffd27a') { // pencereli bina
  const k = c + isik; if (!pencere.has(k)) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if (Math.random() < 0.55) { x.fillStyle = isik; x.globalAlpha = rnd(0.35, 1); x.fillRect(i * 16 + 4, j * 16 + 4, 8, 9); } const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = 1000; const m = new THREE.MeshStandardMaterial({ color: c, emissive: '#fff', emissiveMap: t, emissiveIntensity: 1.1, roughness: 0.8 }); m.userData.ortak = true; pencere.set(k, m); }
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(0.25, Math.round(w * 1.2) / 8), uv.getY(i) * Math.round(h) / 8); const m = new THREE.Mesh(g, pencere.get(k)); return p(grup(p(m, 0, h / 2, 0), p(kutu(w * 1.03, 0.15, d * 1.03, c), 0, h, 0)));
}
export const sandik = (s = 1, c = '#a8763e') => { const g = grup(p(kutu(1, 1, 1, c), 0, 0.5, 0)); for (const y of [0.08, 0.92]) g.add(p(kutu(1.06, 0.14, 1.06, '#7a5128'), 0, y, 0)); g.scale.setScalar(s); return g; };
export const hazine = () => { const k = p(grup(p(silindir(0.45, 0.45, 1.4, '#8a5227', { n: 10 }), 0, 0, 0.45, 0, 0, PI / 2), p(kutu(0.14, 0.5, 0.95, '#e8b93a', { m: 0.5 }), 0.45, 0.24, 0.45), p(kutu(0.14, 0.5, 0.95, '#e8b93a', { m: 0.5 }), -0.45, 0.24, 0.45)), 0, 0.7, -0.45); const g = grup(p(kutu(1.4, 0.7, 0.9, '#8a5227'), 0, 0.35, 0), p(kutu(0.24, 0.3, 0.08, '#e8b93a', { m: 0.5 }), 0, 0.6, 0.47), k); g.userData.kapak = k; return g; };
export const varil = (c = '#c8312b') => grup(p(silindir(0.4, 0.4, 1.1, c, { n: 12 }), 0, 0.55, 0), p(silindir(0.42, 0.42, 0.08, '#2b2f36', { n: 12 }), 0, 0.3, 0), p(silindir(0.42, 0.42, 0.08, '#2b2f36', { n: 12 }), 0, 0.8, 0));
export const top = (r, c = '#22262c') => kure(r, c, { s: 2, m: 0.4, r: 0.4 });
export const disli = (r = 1, c = '#a7834a') => { const g = grup(p(silindir(0.8, 0.8, 0.3, c, { n: 16, m: 0.4 }), 0, 0, 0, PI / 2), p(silindir(0.25, 0.25, 0.36, '#3a3f48'), 0, 0, 0, PI / 2)); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; g.add(p(kutu(0.28, 0.28, 0.3, c, { m: 0.4 }), Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0, 0, 0, a)); } g.scale.setScalar(r); return g; };
export const zincir = (a, b, c = '#8d95a1') => { const v = b.clone().sub(a), n = Math.max(2, Math.round(v.length() / 0.28)), g = new THREE.Group(); for (let i = 0; i <= n; i++) { const s = simit(0.13, 0.04, c, { n: 10, m: 0.5 }); s.position.copy(a).addScaledVector(v, i / n); s.position.y -= Math.sin(i / n * PI) * 0.25; s.rotation.set(0, i % 2 ? PI / 2 : 0, 0); g.add(s); } return g; };
export const zar = (s = 1) => { const g = grup(kutu(1, 1, 1, '#fff8ea')); const n = { z: [[0, 0]], x: [[-0.25, -0.25], [0.25, 0.25], [0, 0]], y: [[-0.25, -0.25], [0.25, 0.25], [0.25, -0.25], [-0.25, 0.25], [0, 0]] }; for (const [a, b] of n.z) g.add(p(kure(0.12, '#c8312b'), a, b, 0.5), p(kure(0.1, '#1b1420'), 0.25, 0.25, -0.5), p(kure(0.1, '#1b1420'), -0.25, -0.25, -0.5)); for (const [a, b] of n.x) g.add(p(kure(0.1, '#1b1420'), 0.5, a, b), p(kure(0.1, '#1b1420'), -0.5, a, -b)); for (const [a, b] of n.y) g.add(p(kure(0.1, '#1b1420'), a, 0.5, b), p(kure(0.1, '#1b1420'), a, -0.5, b)); g.scale.setScalar(s); return g; };
export const balon = (c = '#e0352b', s = 1) => { const g = grup(p(kure(0.5, c, { s: 2, r: 0.25 }), 0, 0, 0), p(koni(0.1, 0.16, c), 0, -0.6, 0), p(kutu(0.02, 1, 0.02, '#f2f4f7'), 0, -1.1, 0)); g.children[0].scale.y = 0.58; g.scale.setScalar(s); return g; };
export const gezegen = (r, c, halka) => { const g = grup(kure(r, c, { s: 3 })); for (let i = 0; i < 7; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(r * 0.86); const k = kure(r * rnd(0.18, 0.34), new THREE.Color(c).offsetHSL(0.02, 0, rnd(-0.12, 0.1)).getStyle(), { s: 1 }); k.position.copy(v); g.add(k); } if (halka) g.add(p(halkaDuz(1.45, 2, halka, { a: 0.6, b: 1 }), 0, 0, 0, PI / 2.4)); if (halka) g.children[g.children.length - 1].scale.setScalar(r); return g; };
export const altigen = (r, h, c) => silindir(r, r, h, c, { n: 6 });
export const tugla = (c = '#e0352b', nx = 2, nz = 2) => { const g = grup(p(kutu(nx * 0.4 - 0.02, 0.44, nz * 0.4 - 0.02, c, { r: 0.35 }), 0, 0.22, 0)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) g.add(p(silindir(0.12, 0.12, 0.1, c, { r: 0.35 }), (i - (nx - 1) / 2) * 0.4, 0.48, (j - (nz - 1) / 2) * 0.4)); return g; };
export const kule = (c = '#8f8aa0', isik = '#46b8ff') => grup(p(silindir(0.7, 0.95, 3.2, c, { n: 7 }), 0, 1.6, 0), p(silindir(1, 0.7, 0.5, c, { n: 7 }), 0, 3.4, 0), p(kristal(isik, 0.8, 1.6), 0, 3.6, 0));
