import { A } from './sahneler1.js';
import { B } from './sahneler2.js';
import { D, GENEL } from './sahneler3.js';
export const SAHNE = { ...A, ...B, ...D };
export { GENEL };
export const sade = s => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f™®]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const dizin = new Map();
for (const [ad, s] of Object.entries(SAHNE)) for (const k of [ad, ...s.k]) if (!dizin.has(sade(k))) dizin.set(sade(k), ad);
const uzaklik = (a, b) => { const m = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 0; j <= b.length; j++) m[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); return m[a.length][b.length]; };
// yazılan adı (kısaltma, küçük yazım hatası) bilinen oyunla eşle
export function esle(ad) {
  const s = sade(ad); if (!s) return null; if (dizin.has(s)) return dizin.get(s); const bit = s.replace(/ /g, '');
  let en = null, ep = 0; for (const [k, v] of dizin) { const kb = k.replace(/ /g, ''); if (kb === bit) return v; if (kb.length >= 5 && bit.length >= 5) { if ((bit.startsWith(kb) || kb.startsWith(bit)) && kb.length > ep && Math.min(kb.length, bit.length) / Math.max(kb.length, bit.length) > 0.55) { en = v; ep = kb.length; } else if (!ep && uzaklik(kb, bit) <= (bit.length > 8 ? 2 : 1)) { en = v; } } } return en;
}
export function sahneBul(ad) { const e = esle(ad); if (e) return { ad: e, ...SAHNE[e] }; let h = 5; for (const c of sade(ad) || ad) h = (h * 33 + c.codePointAt(0)) >>> 0; return { ad: null, ...GENEL[h % GENEL.length] }; }
