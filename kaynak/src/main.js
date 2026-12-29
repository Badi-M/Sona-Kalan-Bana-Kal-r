import * as M from './motor.js';
import * as K from './kit.js';
import { ortamKur, ortamGec, ortam } from './ortam.js';
import * as C from './cark.js';
import { SAHNE, sahneBul, esle, sade } from './sahneler.js';
import { ses, baslat, sesAyarla, muzikAyarla, susturAyarla, ayar as sesA, sunucu } from './ses.js';
import * as Muz from './muzik.js';
const $ = s => document.querySelector(s), { saat, zaman, V, E } = M;
const VARSAYILAN = ['Kaan', 'Mehmet', 'Cihan', 'Bora', 'Berkay', 'Barış', 'Emre', 'Ozan', 'Kemal', 'Orhun'];
const kucuk = s => s.toLocaleLowerCase('tr');

// ---- kayıtlı ayarlar ----
const d = { kisiler: VARSAYILAN.map(ad => ({ ad, var: false })), hak: 1, ilk: '', gizli: true, sunucu: true, ses: 0.8, muzikSes: 0.8, sustur: false, kalite: 2, sakin: matchMedia('(prefers-reduced-motion:reduce)').matches };
try { Object.assign(d, JSON.parse(localStorage.getItem('son-kalan') || '{}')); } catch { /* ilk açılış */ }
const kaydet = () => { try { localStorage.setItem('son-kalan', JSON.stringify(d)); } catch { /* gizli sekme */ } };
const secili = () => d.kisiler.filter(k => k.var).map(k => k.ad);
const O = { ekran: 'menu', yazilan: {}, kisi: null, elenen: [], sirada: null, mesgul: false, biletler: [] };

// ---- ekran efektleri ----
Object.assign(M.arayuz, {
  yaz(m, { renk = '#fff3d6', sure = 1.4, boy = 1 } = {}) { if (zaman.hizli) return; const e = document.createElement('div'); e.className = 'yazi'; e.textContent = m; e.style.cssText = `--r:${renk};--s:${sure}s;--b:${boy * (m.length > 13 ? Math.max(0.55, 13 / m.length + 0.1) : 1)}`; $('#yazilar').replaceChildren(e); setTimeout(() => e.remove(), sure * 1000 + 50); },
  parla(c, s, a) { if (zaman.hizli) return; $('#parlama').animate([{ opacity: d.sakin ? a * 0.18 : a, background: c }, { opacity: 0, background: c }], { duration: s * 1000, easing: 'ease-out' }); },
  suz(f) { $('#tuval').style.filter = f || ''; },
});

// ---- ekranlar ----
function git(e) {
  O.ekran = e; const pan = ['menu', 'yaz', 'galeri', 'son'].includes(e); $('#panel').classList.toggle('gizli', !pan); for (const s of ['menu', 'yaz', 'galeri', 'son']) $('#s-' + s).hidden = s !== e; if (pan) $('#panel .ic').scrollTop = 0;
  $('#skor').hidden = e !== 'oyun'; $('#kontrol').hidden = true; $('#cik').hidden = e !== 'oyun'; $('#gec').hidden = true; $('#bant').hidden = true; yerlestir();
}
function yerlestir() { const w = innerWidth, h = innerHeight, pan = !$('#panel').classList.contains('gizli'); M.kaydir.x = pan && w > 820 ? -216 : 0; M.kaydir.y = pan && w <= 820 ? h * 0.275 : 0; }
const KAM = { cark: [[1.1, 3.8, 11.7], [1.1, 3.7, 0]], yakin: [[0.2, 5, 8.6], [0.2, 4.9, 0]], sahne: [[0, 2.7, 10.9], [0, 2.45, 0]] };
const kam = (a, s = 0.9) => M.kameraGit(...KAM[a], s);

// ---- menü ----
const KR = [...C.RENKLER, '#7a8a2a', '#8a4a9a', '#3a9aa8', '#a84a4a'];
function menuCiz() {
  d.kisiler.forEach((o, i) => C.kisiRenkleri.set(o.ad, KR[i % KR.length]));
  const k = $('#kisiler'); k.replaceChildren(...d.kisiler.map((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'bilet'; b.textContent = o.ad; b.style.setProperty('--r', C.kisiRenk(o.ad)); b.setAttribute('aria-pressed', o.var); b.onclick = () => { o.var = !o.var; ses.dugme(); kaydet(); menuCiz(); $('#kisiler').children[i]?.focus(); if (o.var) C.karakterGetir(o.ad); }; return b; }));
  $('#hak').textContent = d.hak; const s = secili(), n = s.length * d.hak; $('#yazmaya').disabled = n < 2 || !s.length; $('#menu-uyari').textContent = !s.length ? 'Oynayacak kişilere dokun.' : n < 2 ? 'Çark için en az 2 oyun lazım. Kişi ekle ya da hakkı artır.' : '';
  const il = $('#ilk'); il.replaceChildren(new Option('Rastgele', ''), ...s.map(a => new Option(a, a))); il.value = s.includes(d.ilk) ? d.ilk : '';
  $('#model-liste').replaceChildren(...['Varsayılan', ...d.kisiler.map(o => o.ad)].map(ad => { const r = document.createElement('div'); r.className = 'model'; const a = ad === 'Varsayılan' ? 'varsayilan' : kucuk(ad), v = C.modeller.kisi.get(a); const s1 = document.createElement('span'); s1.textContent = ad; const e = document.createElement('em'); e.textContent = v ? v.dosya || 'yüklü' : ''; const l = document.createElement('label'); l.textContent = v ? 'Değiştir' : 'Dosya seç'; const i = document.createElement('input'); i.type = 'file'; i.accept = '.glb,.gltf'; i.setAttribute('aria-label', ad + ' için model'); i.onchange = () => i.files[0] && modelEkle(a, i.files[0]); l.append(i); r.append(s1, e, l); return r; }));
}
$('#kisi-ekle').onsubmit = e => { e.preventDefault(); const a = $('#kisi-ad').value.trim(); if (!a) return; const v = d.kisiler.find(k => kucuk(k.ad) === kucuk(a)); if (v) v.var = true; else d.kisiler.push({ ad: a[0].toLocaleUpperCase('tr') + a.slice(1), var: true }); $('#kisi-ad').value = ''; kaydet(); menuCiz(); };
const hak = n => { d.hak = Math.max(1, Math.min(5, d.hak + n)); ses.dugme(); kaydet(); menuCiz(); };
$('#hak-az').onclick = () => hak(-1); $('#hak-cok').onclick = () => hak(1);
$('#ilk').onchange = e => { d.ilk = e.target.value; kaydet(); };
for (const id of ['gizli', 'sunucu', 'sakin']) { const e = $('#' + id); e.checked = d[id]; e.onchange = () => { d[id] = e.checked; kaydet(); }; }
$('#kalite').value = d.kalite; $('#kalite').onchange = e => { d.kalite = +e.target.value; M.kalite.s = d.kalite; otoIndi = true; boyut(); kaydet(); };
// ses paneli: her ekranda sağ üstte
const sesPanel = ac_ => { $('#ses-panel').hidden = !ac_; $('#ses-ac').setAttribute('aria-expanded', ac_); if (ac_) $('#calan').textContent = Muz.durum.ad ? `Çalan şarkı: ${Muz.durum.ad}` : 'Şarkı çark dönünce başlar.'; };
const sesYaz = () => { $('#v-muzik').textContent = Math.round(d.muzikSes * 100); $('#v-ses').textContent = Math.round(d.ses * 100); $('#sustur').textContent = d.sustur ? 'Sesi aç' : 'Hepsini sustur'; $('#ses-ac').textContent = d.sustur ? 'Ses kapalı' : 'Ses'; };
$('#ses-ac').onclick = () => sesPanel($('#ses-panel').hidden);
const sesDegis = () => { if (d.sustur) { d.sustur = false; susturAyarla(false); } sesYaz(); kaydet(); };
$('#ses-muzik').value = d.muzikSes; $('#ses-muzik').oninput = e => { d.muzikSes = +e.target.value; muzikAyarla(d.muzikSes); sesDegis(); };
$('#ses-efekt').value = d.ses; $('#ses-efekt').oninput = e => { d.ses = +e.target.value; sesAyarla(d.ses); sesDegis(); }; $('#ses-efekt').onchange = () => ses.zil();
$('#sustur').onclick = () => { d.sustur = !d.sustur; susturAyarla(d.sustur); if (d.sustur) try { speechSynthesis.cancel(); } catch { /* yok */ } sesYaz(); kaydet(); }; sesYaz();
addEventListener('pointerdown', e => { if (!$('#ses-panel').hidden && !e.target.closest('#ses-panel,#ses-ac')) { sesPanel(false); if (e.target.id === 'tuval') O.yut = true; } });
document.querySelectorAll('[data-git]').forEach(b => { b.onclick = () => { ses.dugme(); if (b.dataset.git === 'menu') menuye(); }; });
$('#cik').onclick = () => { if (O.mesgul) return; menuye(); };
async function menuye() { Muz.bitir(0.8); git('menu'); menuCiz(); zaferDur(); O.biletler = []; await C.goster(false, 0.3); vitrin(); C.karakterGetir(secili()[0] || VARSAYILAN[0]); C.goster(true); kam('cark'); }
function vitrin() { C.cark.bosta = true; C.biletKoy(['Rust', 'LoL', 'CS2', 'Peak', 'Terraria', 'Among Us', 'Forza', 'Palworld', 'Valheim', 'GTA', 'Bloons', 'DRG'].map(ad => ({ ad }))); }

// ---- oyunları yazma ----
$('#yazmaya').onclick = () => { ses.dugme(); O.yazilan = {}; git('yaz'); yazCiz(secili()[0]); };
function yazCiz(kisi) {
  O.kisi = kisi; const s = secili(), n = d.hak, bitti = s.every(a => O.yazilan[a]?.length); $('#yaz-form').hidden = !kisi; $('#basla').hidden = !!kisi || !bitti; $('#yaz-uyari').textContent = '';
  $('#yaz-baslik').textContent = kisi ? kisi : 'Herkes yazdı'; $('#yaz-alt').textContent = kisi ? (d.gizli ? `Oyun${n > 1 ? 'larını' : 'unu'} yaz, kimse bakmasın. Çarkta kimin yazdığı görünmez.` : `Oyun${n > 1 ? 'larını' : 'unu'} yaz. Çarkta kimin yazdığı görünmez.`) : 'Düzeltmek için bir isme dokun, hazırsan çarkı kur.';
  if (kisi) {
    const eski = O.yazilan[kisi] || []; $('#kutular').replaceChildren(...Array.from({ length: n }, (_, i) => { const w = document.createElement('div'); w.className = 'kutu'; const e = document.createElement('input'); e.maxLength = 60; e.setAttribute('list', 'oyunlar'); e.placeholder = n > 1 ? `${i + 1}. oyun` : 'Oyunun adı'; e.setAttribute('aria-label', `${kisi}, ${i + 1}. oyun`); e.value = eski[i] || ''; e.autocomplete = 'off'; const k = document.createElement('small'); const bak = () => { const m = esle(e.value); k.textContent = m ? `${m} animasyonu hazır` : ''; }; e.oninput = bak; bak(); w.append(e, k); return w; }));
    const son = s.filter(a => !O.yazilan[a]?.length && a !== kisi); $('#yaz-kaydet').textContent = son.length ? `Kaydet, sıra ${son[0]}` : 'Kaydet'; if (innerWidth > 820) $('#kutular input').focus(); C.karakterGetir(kisi);
  }
  $('#yazanlar').replaceChildren(...s.map(a => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--r', C.kisiRenk(a)); const y = O.yazilan[a]; const t = document.createElement('b'); t.textContent = a; const q = document.createElement('span'); q.textContent = a === kisi ? 'yazıyor' : !y?.length ? 'bekliyor' : d.gizli ? `${y.length} oyun yazdı` : y.join(', '); b.append(t, q); b.onclick = () => yazCiz(a); return b; }));
  const hep = s.flatMap(a => (O.yazilan[a] || []).map(g => ({ ad: d.gizli ? '?' : g }))); C.cark.bosta = true; if (hep.length) C.biletKoy(hep); else vitrin();
}
const KISA = new Set('lol cs cs2 csgo gta pubg drg cod bo3 bf bf4 bf5 bf6 bfv r6 tf2 scp rdr rdr2 ets ets2 btd6 sotf tabg dbd dst wow eso poe hd2 fc fifa nba rl rv vr ark ror2 ii iii iv vi vii'.split(' '));
const guzelAd = t => { const m = esle(t); if (m && sade(m) === sade(t)) return m; return t !== t.toLowerCase() ? t : t.split(' ').map(k => KISA.has(k) ? k.toUpperCase() : k[0].toUpperCase() + k.slice(1)).join(' '); };
$('#yaz-form').onsubmit = e => { e.preventDefault(); const y = [...document.querySelectorAll('#kutular input')].map(i => i.value.trim().replace(/\s+/g, ' ')).filter(Boolean).map(guzelAd); if (!y.length) { $('#yaz-uyari').textContent = 'En az bir oyun yaz.'; $('#kutular input').focus(); return; } if (new Set(y.map(t => esle(t) || kucuk(t))).size < y.length) { $('#yaz-uyari').textContent = 'Aynı oyunu iki kez yazdın, birini değiştir.'; return; } O.yazilan[O.kisi] = y; ses.dugme(); yazCiz(secili().find(a => !O.yazilan[a]?.length) || null); };

// ---- oyun ----
const karistir = a => { for (let i = a.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
$('#basla').onclick = () => { const b = secili().flatMap(a => O.yazilan[a].map(ad => ({ ad, kisi: a }))); if (b.length < 2) { $('#yaz-uyari').textContent = 'Çark için en az 2 oyun lazım. İkinci bir oyun ekle.'; return; } ses.dugme(); oyunaBasla(b); };
async function oyunaBasla(b) {
  O.hepsi = b.map(x => ({ ad: x.ad, kisi: x.kisi })); O.elenen = []; O.mesgul = true; zaferDur(); git('oyun'); C.cark.bosta = false; await C.goster(false, 0.4); O.biletler = karistir(b.map(x => ({ ad: x.ad, kisi: x.kisi }))); C.biletKoy(O.biletler); skorCiz(); kam('cark');
  const s = secili(); O.sirada = s.includes(d.ilk) ? d.ilk : s[crypto.getRandomValues(new Uint32Array(1))[0] % s.length]; ortamGec('lunapark', 1); await Promise.all([C.goster(true), C.karakterGetir(O.sirada)]); bekle();
}
function bekle() { O.mesgul = false; $('#kontrol').hidden = false; const p = $('#sirada'), b = document.createElement('b'); b.textContent = O.sirada; p.replaceChildren(b, O.elenen.length ? ' çeviriyor, oyunu elendi' : ' ilk çeviriyor'); $('#cevir').focus({ preventScroll: true }); }
function skorCiz() { const n = C.cark.biletler.length; $('#skor-ac').textContent = `Çarkta ${n} oyun`; const e = [...C.cark.biletler].sort((a, b) => a.ad.localeCompare(b.ad, 'tr')).map(b => { const p = document.createElement('p'), i = document.createElement('i'); i.style.setProperty('--r', b.renk); p.append(i, b.ad); return p; }); if (O.elenen.length) e.push(document.createElement('hr'), ...[...O.elenen].reverse().map(b => { const p = document.createElement('p'); p.className = 'giden'; const s = document.createElement('s'); s.textContent = b.ad; const k = document.createElement('span'); k.textContent = b.kisi; p.append(s, k); return p; })); $('#skor-ic').replaceChildren(...e); }
$('#skor-ac').onclick = () => { const a = $('#skor').classList.toggle('acik'); $('#skor-ac').setAttribute('aria-expanded', a); };
$('#cevir').onclick = () => tur(); $('#tuval').onclick = () => { if (O.yut) { O.yut = false; return; } if (O.ekran === 'oyun' && !O.mesgul) tur(); };
addEventListener('keydown', e => { if (e.code === 'Space' && O.ekran === 'oyun' && !O.mesgul && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); tur(); } if (e.key === 'Escape') { if (!$('#ses-panel').hidden) sesPanel(false); else if (!$('#gec').hidden) gecildi(); } });
const gecildi = () => { zaman.hizli = true; sesA.sessiz = true; $('#yazilar').replaceChildren(); $('#gec').hidden = true; try { speechSynthesis.cancel(); } catch { /* yok */ } }; $('#gec').onclick = gecildi;

const CEKIS = 0.5 + 0.28 + 0.45; // karakterin çekmesi + çarkın geri yaylanması
async function tur() {
  if (O.mesgul) return; O.mesgul = true; baslat(); $('#kontrol').hidden = true; $('#cik').hidden = true; O.sahnede = true;
  const sure = C.cark.biletler.length > 2 ? 6.2 : 7.6; Muz.basla(CEKIS + sure); O.donuyor = true; await C.karakter?.cek(); kam('yakin', 5); const b = await C.cevir(sure, () => ses.gerilim(2.6), Muz.kalan); O.donuyor = false;
  if (Muz.patla()) { ses.dusus(); M.sarsEkran(0.75); M.arayuz.parla('#fff3d6', 0.45, 0.8); O.muzikli = true; } else { ses.davul(1); ses.zil(); O.muzikli = false; } await sahneOyna(b.ad, b);
  O.elenen.push(b); O.sirada = b.kisi; $('#bant-oyun').textContent = `${b.ad} elendi`; $('#bant-alt').textContent = C.cark.biletler.length > 2 ? `${b.kisi} yazmıştı, çark artık onda` : `${b.kisi} yazmıştı`; $('#bant').hidden = false; if (d.sunucu) sunucu(`${b.ad} elendi`); kam('cark', 1);
  const kal = C.cark.biletler.filter(x => x !== b); if (kal.length === 1) { C.cark.biletler = kal; skorCiz(); await saat.bekle(1.7); $('#bant').hidden = true; O.sahnede = false; return kazandi(kal[0]); }
  await Promise.all([C.goster(true, 0.8), C.karakterGetir(b.kisi)]); ses.tahta(); await C.daralt(b, 0.8); skorCiz(); await saat.bekle(0.7); $('#bant').hidden = true; $('#cik').hidden = false; O.sahnede = false; bekle();
}
// dilim çarktan sökülür, levhaya dönüşür, oyunun dünyası açılır, sahne oynar
async function sahneOyna(ad, b) {
  const s = sahneBul(ad); let renk = b?.renk || C.RENKLER[ad.length % 8];
  if (b) { const k = C.sok(b), o = k.m; const y = V(Math.cos(k.orta), Math.sin(k.orta), 0); for (let i = 0; i < 3; i++) { if (!O.muzikli) ses.bip(700 + i * 200, 0.07, 0.1); await saat.gec(0.2, a => { o.position.set(y.x * 0.35 * Math.sin(a * Math.PI), y.y * 0.35 * Math.sin(a * Math.PI), 0.2); }); } ses.vus(0.6); await saat.gec(0.45, a => { o.position.set(y.x * a * 0.8, y.y * a * 0.8, 0.2 + a * 3); o.scale.setScalar(1 + a * 0.25); }, E.in2); k.sil(); }
  M.arayuz.parla('#fff3d6', 0.4, 0.7); ses.patla(0.35); const S = new M.Oyun(ad, renk); S.serbest = false; S.T.position.set(0, 4.6, 2.6); $('#gec').hidden = false; C.goster(false, 0.55); C.karakterGetir(null); const ot = ortamGec(s.o, 1); kam('sahne', 0.9);
  await saat.gec(0.9, a => { S.T.position.set(0, 4.6 + (S.P.y - 4.6) * a, 2.6 * (1 - a)); S.T.rotation.y = (1 - a) * 6.28; S.T.scale.setScalar(0.4 + 0.6 * Math.min(1, a * 2)); }, E.out); S.T.rotation.set(0, 0, 0); S.serbest = true; await ot; await saat.bekle(0.15);
  const gm = s.ad && C.modeller.oyun.get(kucuk(s.ad)); if (gm) { const g = C.normalle(gm, 2.6); S.ek(g, -4.4, 0, -1, 0.5); S.belir(g, 0.4); if (gm.animations?.length) { const mx = new K.THREE.AnimationMixer(g); mx.clipAction(gm.animations[0]).play(); S.her(t => { mx.update(t); }); } else S.don(g, 0.8); }
  try { await Promise.race([s.f(S), saat.bekle(26)]); if (S.kirSoz) await S.kirSoz; else if (!S.kirik) await S.kir('patla'); } catch (h) { console.error('Sahne hatası:', ad, h); window.__hata = `${ad}: ${h.stack || h}`; if (!S.kirik) try { await S.kir('patla'); } catch { /* geç */ } }
  await saat.bekle(0.25); S.bitir(); M.arayuz.suz(''); $('#yazilar').replaceChildren(); $('#gec').hidden = true; zaman.hizli = false; sesA.sessiz = false;
}

// ---- kazanan ----
let zafer = null; const zaferDur = () => { zafer?.bitir(); zafer = null; };
async function kazandi(b) {
  Muz.bitir(0.9);
  const s = sahneBul(b.ad); O.sirada = b.kisi; const S = zafer = new M.Oyun(b.ad, b.renk); S.serbest = false; S.T.visible = false; await Promise.all([ortamGec(s.o, 1), saat.bekle(0.6)]); S.T.visible = true; S.P.set(0, 3.4, 0); S.serbest = true; S.T.scale.setScalar(1.15); if (Muz.patla()) { ses.dusus(); M.sarsEkran(0.6); } else ses.zafer(); ses.alkis(3); M.arayuz.yaz('SON KALAN', { renk: '#ffe08a', sure: 1.8 }); S.parla('#ffe8a8', 0.6, 0.8);
  const R = ['#e0352b', '#f5b82e', '#7fdcc4', '#2f68c8', '#fff3d6', '#cf4f86']; S.belir(S.T, 0.5); S.yay(() => S.parca([(Math.random() - 0.5) * 14, 9, (Math.random() - 0.5) * 8], 1, R, { h: 1.4, b: 0.15, g: 1.6, o: 5 }), 26); let n = 0; S.yay(() => { const q = [(Math.random() - 0.5) * 22, 6 + Math.random() * 6, -9], c = R[n % 6]; if (n++ < 14) ses.patla(0.25); S.isik(q, 42, [c, '#fff'], { h: 8, b: 0.42, o: 1.3, g: 2.6 }); }, 1.5); S.run([0, 0.07, 0], '#ffcf5a', 4.6, 600);
  C.karakterGetir(b.kisi).then(k => { if (k && zafer === S) k.durum = 'sevin'; }); if (d.sunucu) setTimeout(() => sunucu(`Bu akşam ${b.ad} oynanıyor`), 1800); await saat.bekle(2);
  $('#kazanan').textContent = b.ad; $('#kazanan-alt').textContent = `${b.kisi} yazmıştı.`; $('#sira').replaceChildren(...O.elenen.map(e => { const l = document.createElement('li'), q = document.createElement('span'); q.textContent = ` ${e.kisi}`; l.append(e.ad, q); return l; })); O.mesgul = false; git('son');
}
$('#tekrar').onclick = () => { ses.dugme(); Muz.bitir(0.8); oyunaBasla(O.hepsi); };
$('#yeni').onclick = async () => { ses.dugme(); Muz.bitir(0.8); O.yazilan = {}; zaferDur(); git('yaz'); yazCiz(secili()[0]); C.goster(true); kam('cark'); };

// ---- animasyon galerisi ----
const adlar = Object.keys(SAHNE).sort((a, b) => a.localeCompare(b, 'tr')); $('#oyunlar').replaceChildren(...adlar.map(a => new Option(a)));
const galeri = () => { const q = $('#ara').value.trim(), e = q && esle(q); $('#galeri').replaceChildren(...adlar.filter(a => !q || a === e || kucuk(a).includes(kucuk(q))).map(a => { const b = document.createElement('button'); b.type = 'button'; b.textContent = a; b.onclick = () => izle(a); return b; })); if (!$('#galeri').children.length) { const p = document.createElement('p'); p.className = 'alt'; p.textContent = 'Bu oyunun özel sahnesi yok, çarkta genel bir animasyonla elenir.'; $('#galeri').append(p); } };
$('#ara').oninput = galeri; $('#galeriye').onclick = () => { ses.dugme(); git('galeri'); galeri(); };
async function izle(a) { if (O.mesgul) return; O.mesgul = true; O.sahnede = true; baslat(); $('#panel').classList.add('gizli'); yerlestir(); await sahneOyna(a, null); kam('cark', 0.8); await Promise.all([C.goster(true), C.karakterGetir(secili()[0] || VARSAYILAN[0])]); O.sahnede = false; O.mesgul = false; $('#panel').classList.remove('gizli'); yerlestir(); }

// ---- modeller ----
const depo = () => new Promise((ok, red) => { const r = indexedDB.open('son-kalan', 1); r.onupgradeneeded = () => r.result.createObjectStore('model'); r.onsuccess = () => ok(r.result); r.onerror = () => red(r.error); });
async function modelEkle(ad, dosya) { try { const v = await dosya.arrayBuffer(); const g = await C.glbOku(v.slice(0)); g.dosya = dosya.name; C.modeller.kisi.set(ad, g); try { const b = await depo(); b.transaction('model', 'readwrite').objectStore('model').put({ v, ad: dosya.name }, ad); } catch { /* bu oturumluk */ } const k = C.karakter?.ad; if (k && (kucuk(k) === ad || ad === 'varsayilan')) { await C.karakterGetir(null); C.karakterGetir(k); } menuCiz(); } catch (h) { console.error(h); $('#menu-uyari').textContent = `${dosya.name} açılamadı. Tek dosyalık .glb olarak dışa aktarıp yeniden dene.`; $('#menu-uyari').scrollIntoView({ block: 'center' }); } }
async function modelleriYukle() {
  if (location.protocol.startsWith('http')) try { const r = await fetch('modeller/modeller.json', { cache: 'no-cache' }); if (r.ok) { const j = await r.json(); await Promise.all([['kisiler', C.modeller.kisi], ['oyunlar', C.modeller.oyun]].flatMap(([t, m]) => Object.entries(j[t] || {}).filter(([, f]) => f).map(async ([ad, f]) => { try { const g = await C.glbOku('modeller/' + f); g.dosya = f; const a = t === 'oyunlar' ? kucuk(esle(ad) || ad) : kucuk(ad); m.set(a === 'varsayılan' ? 'varsayilan' : a, g); } catch (h) { console.warn('Model yüklenemedi:', f, h); } }))); } } catch { /* modelsiz de çalışır */ }
  try { const b = await depo(); await new Promise(ok => { const c = b.transaction('model').objectStore('model').openCursor(); const isler = []; c.onsuccess = () => { const q = c.result; if (!q) return Promise.allSettled(isler).then(ok); isler.push(C.glbOku(q.value.v).then(g => { g.dosya = q.value.ad; C.modeller.kisi.set(q.key, g); })); q.continue(); }; c.onerror = ok; }); } catch { /* depo kapalı */ }
  if (C.modeller.kisi.size) { menuCiz(); const k = C.karakter?.ad; if (k && O.ekran === 'menu') { await C.karakterGetir(null, 0.1); C.karakterGetir(k); } }
}

// ---- döngü ----
const boyut = () => { M.boyutla(innerWidth, innerHeight); yerlestir(); }; addEventListener('resize', boyut);
let on = 0, otoIndi = false, yavasT = 0;
export function adim(dt) { let k = dt * (zaman.hizli ? 14 : zaman.yavas); while (k > 0) { const q = Math.min(k, 1 / 30); M.adimla(q); C.adim(q); k -= q; } if (d.sakin) M.sakinles(); M.kaydirAdim(innerWidth, innerHeight, dt); }
function dongu(t) { requestAnimationFrame(dongu); const g = (t - on) / 1000; on = t; Muz.adim(); C.isik.bas = Muz.vurus(); adim(Math.min(O.donuyor ? 0.4 : 0.05, g || 0.016)); M.ciz(); if (!otoIndi && !document.hidden && g < 0.5) { yavasT = g > 1 / 24 ? yavasT + g : Math.max(0, yavasT - g * 2); if (yavasT > 3 && M.kalite.s > 0) { M.kalite.s--; yavasT = 0; boyut(); } } }
async function ac() {
  try { await Promise.all([document.fonts.load('40px Shrikhand', 'ABCşğıİ'), document.fonts.load('700 20px "Barlow Semi Condensed"', 'ABCşğıİ')]); } catch { /* yedek yazı tipi */ }
  try { M.kur($('#tuval')); } catch { $('#menu-uyari').textContent = 'Bu tarayıcıda 3D (WebGL) kapalı. Donanım hızlandırmayı açıp sayfayı yenile.'; return; }
  M.kalite.s = d.kalite; sesA.ses = d.ses; sesA.muzik = d.muzikSes; sesA.sustur = d.sustur; boyut(); ortamKur(); await ortamGec('lunapark', 0); M.kameraGit(...KAM.cark, 0); vitrin(); menuCiz(); git('menu'); C.karakterGetir(secili()[0] || VARSAYILAN[0]);
  const ilk = () => { baslat(); Muz.hazirla(); }; addEventListener('pointerdown', ilk, { once: true }); addEventListener('keydown', ilk, { once: true });
  if (location.hash.startsWith('#test')) Object.assign(window, { T: { Muz, M, C, O, d, adim, izle, ortamGec, ortam, sahneOyna, oyunaBasla, tur, adlar, git, kam, menuCiz, yazCiz, K, esle } }); if (location.hash !== '#test') requestAnimationFrame(dongu);
  modelleriYukle();
}
ac();
