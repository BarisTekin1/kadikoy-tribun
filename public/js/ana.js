import * as T from 'three';
import { armaYukle, ATKILAR, TENLER, SACLAR, YUZLER, SAKALLAR, BOYALAR, MAKYAJLAR, atkiCiz, tuval, doku, SARI, LACI } from './doku.js';
import { FORMALAR, FORMA_GRUP, forma, onizle } from './forma.js';
import { BAYRAKLAR, PANKARTLAR, DEVLER, KOREOLAR, kucukResim, pankartDoku } from './gorsel.js';
import { atmosferKur } from './atmosfer.js';
import { statKur, zaman, cosku, dalga, kart, atkiMod, ben as benU, goz, uzak, yukseklik, yer, katY, TARAF } from './stat.js';
import { kisiYap, parcaciklar, SINIR, ESYA, SACLAR_AD, SAPKA_AD, GOZLUK_AD, AKS_AD, BOYLAR, YAPILAR, ALT_AD, UST_AD, AYK_AD } from './kisi.js';
import { macKur, NO, MEVKI } from './mac.js';
import { gorevKur } from './gorev.js';
import { cevreKur, gecit, kapida, engel, kapali, pubda, semt, kofteci, barda } from './cevre.js';
import * as S from './ses.js';
import { mekanKur, HZ, YER, icte, odada, tasIc } from './mekan.js';
import { haliKur } from './hali.js';
const $ = i => document.getElementById(i), H = (t, o = {}, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; };
const rnd = n => Math.floor(Math.random() * n), sik = (v, a, b) => Math.max(a, Math.min(b, v)), DK = 'kadikoy-tribun';
const varlik = await fetch('api/varliklar').then(r => r.ok ? r.json() : {}).catch(() => ({}));
await Promise.all([armaYukle(varlik.arma, varlik.yil120), Promise.race([document.fonts.load('900 40px Archivo'), new Promise(r => setTimeout(r, 2500))]).catch(() => { })]);

// ---- sahne
const cv = $('sahne'), re = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
let pr = Math.min(devicePixelRatio, 1.75); re.setPixelRatio(pr); re.toneMapping = T.NeutralToneMapping;
const sahne = new T.Scene(), kam = new T.PerspectiveCamera(58, 1, .1, 2200);
const gokU = { a: { value: new T.Color() }, b: { value: new T.Color() }, g: { value: 0 } };
const gok = new T.Mesh(new T.SphereGeometry(1500, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: gokU, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b;uniform float g;float r(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}void main(){vec3 n=normalize(p);float y=max(n.y,0.);vec3 c=mix(b,a,pow(y,.55));vec2 q=floor(vec2(atan(n.x,n.z)*160.,n.y*200.));c+=g*step(.9975,r(q))*smoothstep(.05,.4,y);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' })); sahne.add(gok);
const yarim = new T.HemisphereLight(), gunes = new T.DirectionalLight(), proj = new T.DirectionalLight('#fff', 0); gunes.position.set(-120, 140, 90); proj.position.set(40, 160, -50); sahne.add(yarim, gunes, proj);
const mesI = new T.PointLight('#ffb52e', 0, 14, 1.6); sahne.add(mesI);
const ZAMAN = { gunduz: ['Gündüz', '#2f7fd6', '#cfe6f7', '#dfeeff', '#7c8a70', 2.7, '#fff4dd', 2.2, .6, 0], aksam: ['Gün batımı', '#2b3f8f', '#ffb469', '#eeeaff', '#a59a92', 2.5, '#ffcf9a', 1.8, 1.3, 0], mavi: ['Mavi saat', '#0f1d5c', '#6f86d8', '#ccd6ff', '#7a8094', 2.4, '#aebcff', .9, 2.1, .5], gece: ['Gece', '#050a22', '#1c2f6e', '#c3cff5', '#6d7788', 2.5, '#dfe8ff', .6, 3, 1] };
const ayar = { zaman: 'aksam', kam: 'arka', kala: .7, mac: true, hava: 'acik' };
let taban = [1, 1, 1], gece = 0, kar0 = 1; const HAVA = { acik: 'Açık', yagmur: 'Yağmurlu', kar: 'Karlı' };
function zamanSec(z) { ayar.zaman = z; const [, a, b, h, y, hg, gr, gg, p, g] = ZAMAN[z]; gokU.a.value.set(a); gokU.b.value.set(b); gokU.g.value = g; yarim.color.set(h); yarim.groundColor.set(y); yarim.intensity = hg; gunes.color.set(gr); gunes.intensity = gg; proj.intensity = p; sahne.fog = new T.Fog(b, 260, 1300); taban = [hg, gg, p]; gece = { gunduz: 0, aksam: .3, mavi: .65, gece: 1 }[z]; kar0 = -1; }
function karart(c) { if (Math.abs(c - kar0) < .004) return; kar0 = c; yarim.intensity = taban[0] * c; gunes.intensity = taban[1] * c; proj.intensity = taban[2] * c; stat.lamba(.25 + .75 * c); }
zamanSec('aksam');
const stat = statKur(sahne, varlik); stat.seyirci(ayar.kala); const cevre = cevreKur(sahne, stat);
const topM = new T.MeshLambertMaterial({ map: doku(tuval(256, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 14; i++) { g.fillStyle = i & 1 ? '#1b3596' : '#e8c800'; g.beginPath(); g.arc((i % 7 + .5) * w / 7 + (i > 6 ? 16 : 0), i > 6 ? 90 : 38, 11, 0, 7); g.fill(); } })) });
const mekan = mekanKur(sahne), mac = macKur(sahne, topM), par = parcaciklar(sahne), atm = atmosferKur(sahne, stat, par.m.uniforms.h);
function boyut() { const w = innerWidth, h = innerHeight; re.setSize(w, h, false); kam.aspect = w / h; if (mod === 'giris') w > 700 ? kam.setViewOffset(w, h, w * .2, 0, w, h) : kam.setViewOffset(w, h, 0, h * .25, w, h); else kam.clearViewOffset(); kam.updateProjectionMatrix(); par.m.uniforms.h.value = h * pr / (2 * Math.tan(kam.fov * Math.PI / 360)); }

// ---- karakter
let k = { ...Object.fromEntries(Object.keys(SINIR).map(a => [a, 0])), ten: 1, sac: 1, sr: 1, boy: 1, kilo: 1, atki: 1 }, ad = '', mod = 'giris';
try { const s = JSON.parse(localStorage.getItem(DK)); if (s) { for (const a in SINIR) if (Number.isInteger(s.k[a]) && s.k[a] >= 0 && s.k[a] < SINIR[a]) k[a] = s.k[a]; ad = String(s.ad || '').slice(0, 18); } } catch { }
$('ad').value = ad;
let sekme = 'Forma', ben, pos = new T.Vector3(0, 0, 14), yon = Math.PI, vy = 0, yer0 = true, kw = Math.PI, ke = .2, kuz = 3.6;
function benYap() { const e = ben ? ben.esya : 0; if (ben) ben.sil(); ben = kisiYap(mod === 'giris' && sekme === 'Forma' ? { ...k, atki: 0, ust: 0, aks: k.aks === 1 || k.aks === 6 ? 0 : k.aks } : k); sahne.add(ben.g); ben.esyaSec(e); if (mod !== 'giris') ben.ad(ad); }
benYap();
const SEKME = {
  'Forma': [['forma', 'Forma', FORMALAR, 'f'], ['no', 'Sırt numarası', [], 'n']],
  'Yüz': [['yuz', 'İfade', YUZLER], ['ten', 'Ten rengi', TENLER, 'r'], ['sakal', 'Sakal ve bıyık', SAKALLAR], ['makyaj', 'Makyaj', MAKYAJLAR]],
  'Saç': [['sac', 'Saç', SACLAR_AD], ['sr', 'Saç ve örtü rengi', SACLAR, 'r']],
  'Boya': [['boya', 'Yüz boyası', BOYALAR]],
  'Vücut': [['boy', 'Boy', BOYLAR], ['kilo', 'Yapı', YAPILAR]],
  'Giyim': [['ust', 'Üst', UST_AD], ['alt', 'Alt', ALT_AD], ['ayk', 'Ayakkabı', AYK_AD]],
  'Aksesuar': [['atki', 'Atkı', ATKILAR, 'a'], ['sapka', 'Bere ve şapka', SAPKA_AD], ['gozluk', 'Gözlük', GOZLUK_AD], ['aks', 'Ek parça', AKS_AD]],
  'Bayrak': [['bayrak', 'Elindeki bayrak', BAYRAKLAR, 'b'], ['pankart', 'Pankartın', PANKARTLAR, 'p']]
};
function formCiz() {
  $('sekmeler').replaceChildren(...Object.keys(SEKME).map(s => { const b = H('button', { type: 'button', textContent: s, onclick() { sekme = s; benYap(); formCiz(); $('secim').scrollTop = 0; } }); b.role = 'tab'; b.ariaSelected = s === sekme; return b; }));
  $('secim').replaceChildren(...SEKME[sekme].flatMap(([a, bas, liste, tur]) => {
    if (tur === 'n') { const g = H('input', { type: 'number', min: 0, max: 99, value: k.no || '', placeholder: 'Boş bırakabilirsin', oninput() { k.no = sik(Math.round(+this.value) || 0, 0, 99); benYap(); yon = k.no ? 2.6 : yon; } }); g.ariaLabel = bas; return [H('h3', { textContent: bas }), g]; }
    const tus = i => {
      const v = liste[i], b = H('button', { type: 'button', onclick() { k[a] = i; benYap(); if (a === 'bayrak') ben.esyaSec(2); if (a === 'pankart') ben.esyaSec(4); for (const q of $('secim').querySelectorAll(`[data-a=${a}]`)) q.ariaPressed = q === b; } }); b.dataset.a = a; b.ariaPressed = k[a] === i;
      if (tur === 'r') { b.style.background = v; b.ariaLabel = bas + ' ' + (i + 1); return b; }
      if (tur === 'f') b.append(onizle(i)); if (tur === 'a' && i) b.append(tuval(512, 80, (g, w, h) => atkiCiz(g, w, h, i))); if (tur === 'b') b.append(kucukResim('bayrak', i)); if (tur === 'p') b.append(tuval(300, 100, (g, w, h) => g.drawImage(pankartDoku(i).image, 0, 0, w, h)));
      b.append(v); if (tur === 'f') b.append(H('small', { textContent: forma(i)[1] })); return b;
    };
    if (tur === 'f') return [H('p', { className: 'ac', textContent: 'Sezon formaları desenleriyle yeniden çizildi; üretici ve sponsor logosu taşımaz.' }), ...FORMA_GRUP.flatMap(([g, l]) => [H('h3', { textContent: g }), H('div', { className: 'iz g f' }, ...l.map(tus))])];
    return [H('h3', { textContent: bas }), H('div', { className: tur === 'r' ? 'rk' : tur ? 'iz g' : 'iz' }, ...liste.map((_, i) => tus(i)))];
  }));
}
formCiz();
$('rastgele').onclick = () => { for (const a in SINIR) k[a] = rnd(SINIR[a]); if (rnd(3)) k.sakal = 0; if (rnd(3)) k.boya = 0; if (rnd(2)) k.ust = 0; if (rnd(2)) k.aks = 0; if (rnd(2)) k.gozluk = 0; benYap(); formCiz(); };
$('form').onsubmit = e => {
  e.preventDefault(); ad = $('ad').value.trim().replace(/\s+/g, ' ') || 'Taraftar ' + (100 + rnd(900)); try { localStorage.setItem(DK, JSON.stringify({ k, ad })); } catch { }
  S.sesBaslat(); const ilk = !girdi; mod = 'gez'; benYap(); document.body.classList.remove('giris'); $('oyun').hidden = false; $('sohbet').hidden = innerWidth < 700; barCiz(); boyut(); ben.ad(ad); document.activeElement.blur();
  if (ilk) { girdi = true; setTimeout(() => { const g = new Date().toDateString(); gorev.isle('gir'); gorev.isle('gun', g); }, 5000); tribun(2, 0, 7 + rnd(9), rnd(3) - 1); baglan(); S.uguldat(4, .5); bildir(matchMedia('(pointer:coarse)').matches ? 'Soldaki topla yürü, ekranı sürükleyip bak' : 'WASD ile yürü, fareyle bak'); } else { pos.copy(eskiPos); yolla({ t: 'gir', ad, k }); }
};
let girdi = false, eskiPos = new T.Vector3();
$('kuralAc').onclick = () => $('kural').showModal(); $('kuralKapat').onclick = () => $('kural').close(); $('sil').onclick = () => { try { localStorage.removeItem(DK); } catch { } gorev.sil(); if (jeton) { const w = new WebSocket(so ? so.url : (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'), j = jeton; w.onopen = () => w.send(JSON.stringify({ t: 'oysil', j })); w.onmessage = e => { if (JSON.parse(e.data).t === 'oysilindi') { try { localStorage.removeItem(OK); } catch { } anketler.forEach(a => { a.b = -1; }); panelYenile(); w.close(); } }; w.onerror = () => bildir('Oyların silinemedi, sunucuya ulaşılamıyor'); } $('kural').close(); $('ad').value = ''; bildir('Kaydın silindi'); };

// ---- ağ
const OK = 'kadikoy-tribun-oy'; let jeton = '', anketler = [];
try { jeton = localStorage.getItem(OK) || ''; } catch { }
if (jeton.length < 16) { jeton = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); try { localStorage.setItem(OK, jeton); } catch { } }
let so = null, fark = 0, benId = 0, deneme = 0; const digerleri = new Map(), susan = new Set();
const simdi = () => Date.now() + fark, yolla = o => { if (so && so.readyState === 1 && benId) { so.send(JSON.stringify(o)); return true; } return false; };
function baglan() {
  so = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
  so.onopen = () => { deneme = 0; so.send(JSON.stringify({ t: 'gir', ad, k, j: jeton })); };
  so.onclose = () => { hali.kopuk(); if (benId) sistem('Bağlantı koptu, yeniden deneniyor.'); benId = 0; digerleri.forEach(o => o.a.sil()); digerleri.clear(); kisiYaz(); setTimeout(baglan, Math.min(15000, 1000 * 2 ** deneme++)); };
  so.onmessage = e => al(JSON.parse(e.data));
}
function ekleKisi(o) { const v = digerleri.get(o.id); if (v) v.a.sil(); const a = kisiYap(o.k); a.ad(o.ad); sahne.add(a.g); const p = v ? v.h : o.p; a.g.position.set(p[0], p[1], p[2]); a.esyaSec(p[4] < ESYA.length ? p[4] : 0); digerleri.set(o.id, { a, ad: o.ad, h: p, k: o.k }); hali.yenile(); }
function al(m) {
  const o = digerleri.get(m.id);
  if (m.t === 'hos') { benId = m.id; fark = m.z - Date.now(); m.o.forEach(ekleKisi); $('mesajlar').replaceChildren(); m.m.forEach(x => mesaj(x.ad, x.m)); if (m.mars) marsBas(m.mars); sov = m.sov; if (sov) sovHaz(sov); sonP = ''; kisiYaz(); anketler = m.anket || []; panelYenile(); }
  if (m.t === 'anket' || m.t === 'oyum') { const a = anketler.find(x => x.id === m.id); if (a) { if (m.t === 'oyum') { a.b = m.v; try { localStorage.setItem(OK, jeton); } catch { } bildir('Oyun sayıldı'); gorev.isle('oy', m.id); } else a.n = m.n; if (acik === 'Anketler') panelYenile(); } }
  if (m.t === 'dolu') { sistem('Tribün dolu. Yer açılınca yeniden denenecek.'); so.close(); }
  if (m.t === 'geldi') { ekleKisi(m.o); if (!m.g) sistem(m.o.ad + ' tribüne girdi'); kisiYaz(); }
  if (m.t === 'gitti' && o) { o.a.sil(); digerleri.delete(m.id); sistem(o.ad + ' ayrıldı'); kisiYaz(); }
  if (m.t === 'p') for (const [i, ...p] of m.p) { const q = digerleri.get(i); if (q) { q.h = p; if (q.a.esya !== p[4] && p[4] < ESYA.length) q.a.esyaSec(p[4]); } }
  if (m.t === 's' && !susan.has(m.ad)) { mesaj(m.ad, m.m); (m.id === benId ? ben : o && o.a)?.balon(m.m); }
  if (m.t === 'e' && o) olay(o.a, m.e);
  if (m.t === 'mars') { if (m.s) marsBas(m.s); else { S.marsDur(); marsC = null; sistem(m.ad + ' marşı durdurdu'); } }
  if (m.t === 'sov') sovBas(m.s);
  if (m.t[0] === 'h' && m.t !== 'hos') hali.al(m);
  if (m.t === 'pen') sistem(`${m.ad} penaltılarda 5'te ${m.g} yaptı`);
}
function kisiYaz() { $('kisi').textContent = benId ? `${digerleri.size + 1} kişi içeride` : 'Tek kişilik'; }
function mesaj(a, m, sis) { const l = H('li', { className: sis ? 'sis' : '' }); if (a) l.append(H('button', { className: 'link', textContent: a, title: 'Bu kişiyi sustur', onclick() { if (a === ad) return; susan.add(a); sistem(a + ' susturuldu'); } })); l.append(m); const u = $('mesajlar'); u.append(l); while (u.children.length > 80) u.firstChild.remove(); u.scrollTop = 1e6; }
const sistem = m => mesaj('', m, 1);
let bz; function bildir(m) { $('bildirim').textContent = m; $('bildirim').classList.add('a'); clearTimeout(bz); bz = setTimeout(() => $('bildirim').classList.remove('a'), 4200); }
$('sForm').onsubmit = e => { e.preventDefault(); const m = $('sMetin').value.trim(); if (m) gorev.isle('soz'); if (m && !yolla({ t: 's', m })) { mesaj(ad, m); ben.balon(m); } $('sMetin').value = ''; $('sMetin').blur(); };

// ---- marş ve şovlar
let marsC = null, sov = null, golT = -99, sozS = '';
const adi = a => a.startsWith('dosya:') ? a.slice(6).replace(/\.\w+$/, '') : (S.BESTELER.find(b => b.id === a) || {}).ad;
function marsBas(s) { const g = (simdi() - s.z) / 1000; if (!adi(s.a)) return; marsC = S.marsCal(s.a, g, () => { S.marsDur(); marsC = null; S.uguldat(3, .4); panelYenile(); }); if (marsC) { bildir(`${s.ad}: ${adi(s.a)}`); panelYenile(); } }
const marsIste = a => { S.sesBaslat(); if (a) gorev.isle('mars'); if (!yolla({ t: 'mars', a })) a ? marsBas({ a, z: simdi(), ad }) : (S.marsDur(), marsC = null, panelYenile()); };
const SOVAD = { koreo: v => ' koreografi açtı: ' + KOREOLAR[v][0], dalga: () => ' Meksika dalgasını başlattı', bayrak: v => ' dev bayrak açtı: ' + DEVLER[v], mesale: () => ' meşaleleri yaktırdı', isik: () => ' telefon ışıklarını açtırdı', atki: () => ' atkıları havaya kaldırttı', lazer: () => ' ışık gösterisini başlattı', yagmur: v => [' kâğıt yağdırdı', ' konfeti yağdırdı', ' balonları uçurdu'][v], fisek: () => ' havai fişekleri ateşledi' };
const SURE = { koreo: [4, 28, 2.5], atki: [3, 30, 2.5], mesale: [5, 32, 5], isik: [5, 34, 4], lazer: [2, 30, 2], yagmur: [2, 30, 5], fisek: [.5, 24, 2], bayrak: [3.5, 26, 3] };
function sovHaz(s) { if (s.n === 'koreo') stat.koreo(s.v); if (s.n === 'bayrak') stat.devSec(s.v); atkiMod.value = s.n === 'atki' ? 1 : 0; }
function sovBas(s) { sov = s; sovHaz(s); S.uguldat(4, .45); if (s.n === 'mesale') S.fisilti(6); bildir(s.ad + SOVAD[s.n](s.v)); }
const gucS = n => { if (!sov || sov.n !== n) return 0; const g = (simdi() - sov.z) / 1000, [a, b, c] = SURE[n]; return sik(Math.min(g / a, (b - g) / c), 0, 1); };
const sovIste = (n, v = 0) => { gorev.isle(n); if (!yolla({ t: 'sov', n, v })) sovBas({ n, v, z: simdi(), ad }); };
const atilan = [];
function olay(a, e) {
  const p = a.g.position, r = a.g.rotation.y;
  if (e < 5 || e > 6) { a.emote(e); if (e === 7 && p.distanceTo(pos) < 25) for (let i = 0; i < 3; i++) setTimeout(S.alkis, 900 + i * 1100); if (e === 1 && p.distanceTo(pos) < 25) S.alkis(); }
  if (e === 5) par.konfeti(p.x, p.y + 1.9, p.z, r); if (e === 6) { a.emote(3); atilan.push({ x: p.x, y: p.y + 1.9, z: p.z, vx: Math.sin(r) * 11, vy: 9, vz: Math.cos(r) * 11, s: 2.6 }); }
}
const olayIste = e => { if (e === 1) gorev.isle('alkis'); olay(ben, e); yolla({ t: 'e', e }); };
const esya = i => { ben.esyaSec(ben.esya === i ? 0 : i); if (ben.esya === 5) gorev.isle('davul'); panelYenile(); };

// ---- yer değiştirme
let ic = false; const icAl = v => { ic = v; S.bogukla(v); }, icKoy = (x, z, r) => { icAl(true); pos.set(x, YER, z); vy = 0; yon = kw = r; ke = .1; kuz = Math.min(kuz, 3); gec(); };
function gec() { const e = $('gecis'); e.classList.remove('a'); void e.offsetWidth; e.classList.add('a'); }
function sahayaCik() { koy(0, -36, 0); gec(); S.uguldat(6, 1, 820); golT = zaman.value - 2; }
const haliGit = () => { koy(0, 114, 0); haliGir(); };
const koy = (x, z, r) => { icAl(false); if (engel(x, z)) x = Math.sign(x || 1) * 27; pos.set(x, yukseklik(x, z), z); vy = 0; if (r != null) { yon = kw = r; ke = pos.y > 1 ? .32 : .16; } };
const koridor = j => .85 + 14.3 * j;
function tribun(t, kat, s, j = 0) { const { d } = katY(kat, s), p = yer(t, koridor(j), d); koy(p.x, p.z, Math.atan2(-p.nx, -p.nz)); }
function normal(x, z) { const e = .05; return [(uzak(x + e, z) - uzak(x - e, z)) / (2 * e), (uzak(x, z + e) - uzak(x, z - e)) / (2 * e)]; }
function dyeGit(h) { const d = uzak(pos.x, pos.z), [nx, nz] = normal(pos.x, pos.z); koy(pos.x + nx * (h - d), pos.z + nz * (h - d), h > 44 ? Math.atan2(nx, nz) : Math.atan2(-nx, -nz)); }
const taraf = (x, z) => Math.abs(z) - 33 > Math.abs(x) - 51.5 ? (z > 0 ? 2 : 0) : (x > 0 ? 1 : 3);
const kapiGit = (t, iceri) => { const p = yer(t, 0, iceri ? 21.6 : 51); koy(p.x, p.z, iceri ? Math.atan2(-p.nx, -p.nz) : Math.atan2(p.nx, p.nz)); gec(); };
function neredeyim() { const gq = ic ? null : gecit(pos.x, pos.z, pos.y), sm = ic || gq || hali.icte ? null : semt(pos.x, pos.z); if (gq) return TARAF[gq.t] + ' kapısı'; if (sm) return sm; if (ic) return odada(pos.x) ? 'Soyunma odası' : 'Tünel'; if (hali.icte) return "5'e 5 sahası"; const d = uzak(pos.x, pos.z); if (d < -7) return 'Saha'; if (d < 1.5) return 'Saha kenarı'; if (d < 44) return TARAF[taraf(pos.x, pos.z)] + (d < 20 ? ' alt' : d < 23 ? ' koridoru' : ' üst'); return 'Stat çevresi'; }
function eylem() {
  if (ic) { if (!odada(pos.x)) return pos.z > -49 ? ['Sahaya çık', sahayaCik] : null; if (mekan.tahtada(pos)) return ['Taktiği değiştir', () => bildir('Diziliş: ' + mekan.taktik())]; return mekan.dolapta(pos) ? ['Forma değiştir', () => { sekme = 'Forma'; formCiz(); karakterAc(); }] : null; }
  if (Math.abs(pos.x) < 3.5 && pos.z < -33 && pos.z > -43) return ['Tünele gir', () => icKoy(0, -47, Math.PI)];
  if (Math.abs(pos.x) < 25 && Math.abs(pos.z - HZ) < 17) return ["5'e 5 maça gir", haliGir];
  if (kofteci(pos.x, pos.z)) return ben.esya === 10 ? null : ['Köfte ekmek al', () => { ben.esyaSec(10); yemekT = 30; S.izgara(); gorev.isle('kofte'); bildir('Köfte ekmek hazır, afiyet olsun'); }];
  if (barda(pos.x, pos.z)) return ben.esya === 9 ? null : ['Bardan içecek al', () => { ben.esyaSec(9); yemekT = 45; S.cin(); bildir('Şerefe! Maç ekranda'); }];
  const kp = kapida(pos.x, pos.z), gc = gecit(pos.x, pos.z, pos.y); if (gc) return null; if (kp && kp.d < 23 && pos.y < 11) return ['Stattan çık', () => kapiGit(kp.t, false)];
  const d = uzak(pos.x, pos.z); if (Math.hypot(Math.abs(pos.x) - 41.5, pos.z) < 4) return ['Penaltı kullan', penBasla];
  if (d > -7 && d < 1.5) return ['Tribüne çık', () => dyeGit(2.7)]; if (d >= 1.5 && d < 4.5) return ['Saha kenarına in', () => dyeGit(-4)];
  if (d >= 20 && d < 23) return ['Üst kata çık', () => dyeGit(24.2)]; if (d >= 23 && d < 25.5) return ['Alt koridora in', () => dyeGit(21.5)];
  if (d > 44 && d < 58) return kp ? null : ['En yakın kapıya git', () => { const t = taraf(pos.x, pos.z), p = yer(t, 0, 51); koy(p.x, p.z, Math.atan2(-p.nx, -p.nz)); gec(); }]; return null;
}
$('kullan').onclick = () => { const e = eylem(); if (e) e[1](); };

// ---- paneller
let acik = null; const gorev = gorevKur({ H, bildir, yenile: () => { if (acik === 'Görevler') panelYenile(); } });
const PANEL = {
  'Şovlar': () => [H('h3', { textContent: 'Eline al' }), iz(['', '1', '2', '3', '', '', '', '', ''].map((t, i) => [ESYA[i], t, () => esya(i), () => ben.esya === i]).slice(1)), iz([['Konfeti at', '4', () => olayIste(5)], ['Kâğıt at', '5', () => olayIste(6)]]),
    H('h3', { textContent: 'Bütün stat görür' }), iz([['Meksika dalgası', '8', () => sovIste('dalga')], ['Atkılar havaya', '9', () => sovIste('atki')], ['Telefon ışıkları', '', () => sovIste('isik')], ['Meşale gecesi', '', () => sovIste('mesale', 0)], ['Sarı lacivert duman', '', () => sovIste('mesale', 1)], ['Kırmızı meşale', '', () => sovIste('mesale', 2)], ['Işık gösterisi', '', () => sovIste('lazer')], ['Havai fişek', '', () => sovIste('fisek')], ['Kâğıt yağmuru', '', () => sovIste('yagmur', 0)], ['Konfeti yağmuru', '', () => sovIste('yagmur', 1)], ['Balonlar', '', () => sovIste('yagmur', 2)]])],
  'Görseller': () => { const l = (tur, ad, n) => H('div', { className: 'iz g' }, ...ad.map((a, i) => H('button', { onclick: () => sovIste(n, i) }, kucukResim(tur, i), a))); return [H('p', { textContent: 'Seçtiğin görseli içerideki herkes görür.' }), H('h3', { textContent: 'Koreografiler' }), l('koreo', KOREOLAR.map(x => x[0]), 'koreo'), H('h3', { textContent: 'Dev bayraklar' }), l('dev', DEVLER, 'bayrak')]; },
  'Marşlar': () => { const f = varlik.marslar || [], b = (id, a, alt) => { const x = H('button', { onclick: () => marsIste(marsC && marsC.id === id ? '' : id) }, H('span', {}, a, H('small', { textContent: alt }))); x.ariaPressed = !!marsC && marsC.id === id; return x; }; return [H('p', { textContent: 'Başlattığın marşı içerideki herkes aynı anda duyar.' }), H('div', { className: 'iz g' }, ...S.BESTELER.map(x => b(x.id, x.ad, x.alt))), H('h3', { textContent: 'Kayıtlı marşlar' }), f.length ? H('div', { className: 'iz g' }, ...f.map(x => b('dosya:' + x, adi('dosya:' + x), 'Ses dosyası'))) : H('p', { textContent: 'Henüz yok. public/varlik/marslar klasörüne ses dosyası koyunca burada çıkar.' }), ...(marsC ? [H('button', { className: 'ana', textContent: 'Marşı durdur', onclick: () => marsIste('') })] : [])]; },
  'Hareketler': () => [iz([['Alkış', 'Q', () => olayIste(1)], ['Zıpla', 'R', () => olayIste(2)], ['Haydi!', 'T', () => olayIste(3)], ['Selam', 'G', () => olayIste(4)], ['Üçlü çektir', 'B', () => olayIste(7)], ['Omuz omuza', 'N', () => olayIste(8)], ['Dans', 'M', () => olayIste(9)]]), H('button', { textContent: 'Karakterimi değiştir', onclick: () => karakterAc() })],
  'Git': () => { const s = plan(); return [H('p', { textContent: 'Plana dokun, oraya ışınlan.' }), s, H('div', { className: 'iz' }, ...[["5'e 5 maç", haliGit], ['Soyunma odası', () => icKoy(-9, -66, Math.PI)], ['Tünel', () => icKoy(0, -72, 0)], ['Orta saha', () => koy(0, 3, 0)], ['Penaltı', () => { koy(39, 0, Math.PI / 2); }], ['Saha kenarı', () => koy(0, 37, Math.PI)], ['Stat kapısı', () => koy(0, 99, Math.PI)], ["Pub'lar", () => koy(27, 122, Math.PI / 2)], ['Köfteciler', () => koy(-28, 119, -Math.PI / 2)], ['Maraton üst', () => tribun(2, 1, 9)], ['Kale arkası', () => tribun(1, 0, 8)]].map(([a, f]) => H('button', { textContent: a, onclick() { f(); panelAc(null); } })))]; },
  'Anketler': () => [H('p', { textContent: 'Oyunu istediğin zaman değiştirebilirsin. Sonuçlar oy verince açılır ve stat ekranında da döner.' }), ...(anketler.length ? anketler.flatMap(a => {
    const tp = a.n.reduce((x, y) => x + y, 0), oy = a.b >= 0; return [H('h3', { textContent: a.s }), H('div', { className: 'oy' }, ...a.o.map((s, i) => { const p = tp ? Math.round(a.n[i] / tp * 100) : 0, b = H('button', { onclick() { if (!yolla({ t: 'oy', id: a.id, v: i })) bildir('Oy vermek için sunucu bağlantısı gerekiyor'); } }, H('span', { textContent: s }), ...(oy ? [H('b', { textContent: '%' + p })] : [])); b.ariaPressed = a.b === i; if (oy) b.style.setProperty('--p', p + '%'); return b; })), H('p', { textContent: oy ? tp + ' oy' : 'Sonucu görmek için oy ver' })];
  }) : [H('p', { textContent: benId ? 'Şu an açık anket yok.' : 'Anketler sunucuya bağlanınca açılır.' })]), H('p', { textContent: 'Eğlence amaçlı taraftar anketidir, bilimsel ya da resmî değildir.' })],
  'Görevler': () => gorev.panel(),
  'Görünüm': () => { const r = H('input', { type: 'range', min: 0, max: 1, step: .05, value: S.sesDurum(), oninput() { S.sesAc(+this.value); } }); r.ariaLabel = 'Ses'; return [H('h3', { textContent: 'Kamera' }), iz([['Arkadan', '', () => kamSec('arka'), () => ayar.kam === 'arka'], ['Gözünden', 'V', () => kamSec('goz'), () => ayar.kam === 'goz'], ['Drone', 'C', () => kamSec('drone'), () => ayar.kam === 'drone']]), H('h3', { textContent: 'Zaman' }), iz(Object.entries(ZAMAN).map(([a, z]) => [z[0], '', () => { zamanSec(a); panelYenile(); }, () => ayar.zaman === a])), H('h3', { textContent: 'Hava' }), iz(Object.entries(HAVA).map(([a, z]) => [z, '', () => { ayar.hava = a; panelYenile(); }, () => ayar.hava === a])), H('h3', { textContent: 'Kalabalık' }), iz([[.2, 'Az'], [.7, 'Kalabalık'], [1, 'Kapalı gişe']].map(([v, a]) => [a, '', () => { ayar.kala = v; stat.seyirci(v); panelYenile(); }, () => ayar.kala === v])), iz([['Sahada maç', '', () => { ayar.mac = !ayar.mac; panelYenile(); }, () => ayar.mac]]), H('h3', { textContent: 'Ses' }), r]; }
};
function karakterAc() { eskiPos.copy(pos); mod = 'giris'; panelAc(null); document.body.classList.add('giris'); $('oyun').hidden = true; $('gir').textContent = 'Geri dön'; ben.esyaSec(0); benYap(); formCiz(); boyut(); }
const kamSec = v => { ayar.kam = v; panelYenile(); };
function iz(l) { return H('div', { className: 'iz' }, ...l.map(([a, t, f, b]) => { const x = H('button', { onclick: f }, a, ...(t ? [H('kbd', { textContent: t })] : [])); if (b) x.ariaPressed = b(); return x; })); }
function plan() {
  const n = 'http://www.w3.org/2000/svg', s = document.createElementNS(n, 'svg'); s.setAttribute('viewBox', '-125 -105 250 258');
  const e = (t, o, y) => { const q = document.createElementNS(n, t); for (const a in o) q.setAttribute(a, o[a]); if (y) q.textContent = y; s.append(q); return q; }, d = (r, f) => e('rect', { x: -59.5 - r, y: -41 - r, width: 119 + 2 * r, height: 82 + 2 * r, rx: 8 + r, fill: f });
  e('rect', { x: -125, y: -105, width: 250, height: 258, fill: '#5b6a8f' }); d(44, SARI); d(42, '#2743a0'); d(23, SARI); d(20, '#1b3486'); d(1.5, '#3c9a45'); e('rect', { x: -52.5, y: -34, width: 105, height: 68, fill: 'none', stroke: '#fff' }); e('circle', { r: 9, fill: 'none', stroke: '#fff' }); e('path', { d: 'M0-34V34', stroke: '#fff' });
  const y = (a, x, z, r) => e('text', { x, y: z, fill: '#fff', 'font-size': 10, 'font-weight': 800, 'text-anchor': 'middle', 'dominant-baseline': 'central', transform: `rotate(${r || 0} ${x} ${z})` }, a); y('Fenerium', 0, -73); y('Maraton', 0, 73); y('Migros', 92, 0, 90); y('Okul', -92, 0, -90); y('Meydan', 0, 101); for (const [X, Z] of [[0, 85], [0, -85], [103.5, 0], [-103.5, 0]]) e('rect', { x: X - 5, y: Z - 5, width: 10, height: 10, rx: 2, fill: '#fff', stroke: LACI, 'stroke-width': 2 }); e('rect', { x: 36, y: 99, width: 10, height: 46, fill: '#8a4b2a', stroke: SARI }); e('rect', { x: -46, y: 97, width: 10, height: 44, fill: '#c8262f', stroke: SARI }); y('Pub', 56, 122, 90); y('Köfte', -56, 119, -90); e('rect', { x: -24, y: HZ - 14, width: 48, height: 28, fill: '#2f8a3a', stroke: SARI, 'stroke-width': 1.5 }); y("5'e 5", 0, HZ); e('path', { d: 'M-2-42H2V-74H-15V-63H-2Z', fill: '#fff', opacity: .55 });
  for (const o of digerleri.values()) e('circle', { cx: o.h[0], cy: o.h[2], r: 3, fill: '#fff', stroke: LACI }); e('circle', { cx: pos.x, cy: pos.z, r: 4.5, fill: SARI, stroke: LACI, 'stroke-width': 2 });
  s.onclick = v => { const p = new DOMPoint(v.clientX, v.clientY).matrixTransform(s.getScreenCTM().inverse()), q = uzak(p.x, p.y); if (Math.abs(p.x) < 24 && Math.abs(p.y - HZ) < 14) { haliGit(); panelAc(null); return; } if (kapida(p.x, p.y) && q > 40) { kapiGit(kapida(p.x, p.y).t, false); yon = kw = kw + Math.PI; panelAc(null); return; } koy(p.x, p.y, q > 44 ? Math.PI : Math.atan2(-p.x * (q > 0 ? 1 : .01), -p.y)); if (q > 40.5 && q < 47) dyeGit(q < 44 ? 40 : 48); panelAc(null); }; return s;
}
function panelAc(a) { acik = a; $('panel').hidden = !a; if (a) { $('panel').replaceChildren(H('h2', { textContent: a }), ...PANEL[a]()); if (innerWidth < 700) $('sohbet').hidden = true; } barCiz(); }
const panelYenile = () => { if (acik) { const y = $('panel').scrollTop; panelAc(acik); $('panel').scrollTop = y; } };
function barCiz() { $('bar').replaceChildren(...[...Object.keys(PANEL), 'Sohbet', 'Fotoğraf'].map(a => { const b = H('button', { textContent: a, onclick() { if (a === 'Sohbet') { $('sohbet').hidden = !$('sohbet').hidden; if (innerWidth < 700) panelAc(null); barCiz(); } else if (a === 'Fotoğraf') foto(); else panelAc(acik === a ? null : a); } }); if (a !== 'Fotoğraf') b.ariaPressed = a === 'Sohbet' ? !$('sohbet').hidden : acik === a; return b; })); }
function foto() { gorev.isle('foto'); re.render(sahne, kam); const u = cv.toDataURL('image/jpeg', .92); $('fotoImg').src = $('indir').href = u; $('fotoKutu').showModal(); }
$('fotoKapat').onclick = () => $('fotoKutu').close();

// ---- girdi
const tus = {}, cb = [0, 0]; const KIS = { Digit1: () => esya(1), Digit2: () => esya(2), Digit3: () => esya(3), Digit4: () => olayIste(5), Digit5: () => olayIste(6), Digit6: () => sovIste('bayrak'), Digit7: () => sovIste('koreo', 0), Digit8: () => sovIste('dalga'), Digit9: () => sovIste('atki'), KeyB: () => olayIste(7), KeyN: () => olayIste(8), KeyM: () => olayIste(9), Digit0: () => esya(0), KeyQ: () => olayIste(1), KeyR: () => olayIste(2), KeyT: () => olayIste(3), KeyG: () => olayIste(4), KeyV: () => kamSec(ayar.kam === 'goz' ? 'arka' : 'goz'), KeyC: () => kamSec(ayar.kam === 'drone' ? 'arka' : 'drone'), KeyE: () => $('kullan').onclick(), Escape: () => panelAc(null) };
addEventListener('keydown', e => { if (e.target.closest?.('input,dialog') || mod === 'giris' || e.metaKey || e.ctrlKey || e.altKey) return; if (mod === 'penalti') { if (e.code === 'Escape') penBitir(); return; } tus[e.code] = 1; if (mod === 'hali') { if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); if (!e.repeat) { if (e.code === 'Space') hali.bas(); if (e.code === 'KeyE') hali.pas(); if (e.code === 'Escape') haliCik(); } return; } if (e.code === 'Enter' && !e.target.closest?.('button')) { $('sohbet').hidden = false; barCiz(); $('sMetin').focus(); e.preventDefault(); } if (e.code === 'Space') e.preventDefault(); if (!e.repeat && KIS[e.code]) KIS[e.code](); });
addEventListener('keyup', e => { delete tus[e.code]; if (e.code === 'Space' && mod === 'hali') hali.birak(); }); addEventListener('blur', () => { for (const a in tus) delete tus[a]; });
let sur = null; const nis = new T.Vector2();
const nisan = e => nis.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); nisan(e); if (mod === 'penalti') return penBas(); if (mod === 'hali') { if (e.pointerType === 'mouse') hali.bas(); return; } sur = [e.clientX, e.clientY]; if (document.activeElement) document.activeElement.blur(); });
cv.addEventListener('pointermove', e => { nisan(e); if (!sur) return; const dx = e.clientX - sur[0], dy = e.clientY - sur[1]; sur = [e.clientX, e.clientY]; if (mod === 'giris') yon += dx * .01; else { kw -= dx * .005; ke = sik(ke + dy * .004, -1.1, 1.3); } });
for (const a of ['pointerup', 'pointercancel']) cv.addEventListener(a, () => { sur = null; if (mod === 'penalti') penVur(); if (mod === 'hali') hali.birak(); });
cv.addEventListener('wheel', e => { e.preventDefault(); kuz = sik(kuz * (1 + e.deltaY * .001), 1.8, 14); }, { passive: false });
const cu = $('cubuk'), ci = cu.firstChild, cg = e => { const r = cu.getBoundingClientRect(); let x = (e.clientX - r.left - 58) / 44, y = (e.clientY - r.top - 58) / 44; const l = Math.max(1, Math.hypot(x, y)); cb[0] = x / l; cb[1] = y / l; ci.style.transform = `translate(${cb[0] * 33}px,${cb[1] * 33}px)`; };
cu.onpointerdown = e => { cu.setPointerCapture(e.pointerId); cg(e); }; cu.onpointermove = e => { if (cu.hasPointerCapture(e.pointerId)) cg(e); }; cu.onpointerup = cu.onpointercancel = () => { cb[0] = cb[1] = 0; ci.style.transform = ''; };
$('zipla').onpointerdown = () => { tus.Space = 1; setTimeout(() => delete tus.Space, 120); };

// ---- penaltı
let pen = null; const kaleci = kisiYap({ ten: 1, yuz: 0, sac: 0, sr: 0, boy: 2, kilo: 1, forma: 7, atki: 0, sapka: 0, gozluk: 0 }, { mac: 1, no: '1', kol: '#e7662f' }); kaleci.g.rotation.order = 'YXZ'; kaleci.g.visible = false; sahne.add(kaleci.g);
const pTop = new T.Mesh(new T.SphereGeometry(.16, 20, 14), topM), halka = new T.Mesh(new T.RingGeometry(.17, .25, 28).rotateY(-Math.PI / 2), new T.MeshBasicMaterial({ color: SARI, side: T.DoubleSide, depthTest: false })); pTop.visible = halka.visible = false; sahne.add(pTop, halka); const isn = new T.Raycaster(), duz = new T.Plane(new T.Vector3(1, 0, 0), -52.5), hd = new T.Vector3(52.5, 1, 0);
function penBasla() { mod = 'penalti'; document.body.classList.add('penalti'); panelAc(null); pen = { n: 0, gol: 0 }; $('pen').hidden = false; kaleci.g.visible = pTop.visible = halka.visible = true; penHazir(); }
function penHazir() { pen.f = 'nisan'; pen.t = 0; pTop.position.set(41.5, .16, 0); $('guc').firstChild.style.width = 0; $('penSkor').textContent = pen.n < 5 ? `${pen.n + 1}. atış, ${pen.gol} gol` : ''; koy(39.6, .5, Math.PI / 2); S.duduk(); }
function penBas() { if (pen.f === 'nisan') { pen.f = 'guc'; pen.t = 0; } }
const gucu = t => { const x = t / .85 % 2; return x < 1 ? x : 2 - x; };
function penVur() { if (!pen || pen.f !== 'guc') return; const g = pen.g = gucu(pen.t), sac = g > .85 ? (g - .85) * 7 : .12; pen.h = [hd.z + (Math.random() - .5) * sac, Math.max(.16, hd.y + (Math.random() - .3) * sac)]; pen.s = 1.05 - .6 * g; const oku = Math.random() < .5; pen.kz = sik(oku ? pen.h[0] : (Math.random() - .5) * 6, -3.1, 3.1); pen.kz = sik(pen.kz, -pen.s * 5.4, pen.s * 5.4); pen.ky = oku ? sik(pen.h[1], .3, 2.1) : .9; pen.f = 'ucus'; pen.t = 0; S.vurus(); ben.emote(3); }
function penBitir() { if (pen && pen.n >= 5) { gorev.isle('pen', pen.gol); bildir(`5 penaltıda ${pen.gol} gol`); if (!yolla({ t: 'pen', g: pen.gol })) sistem(`5'te ${pen.gol} yaptın`); } pen = null; mod = 'gez'; document.body.classList.remove('penalti'); $('pen').hidden = true; kaleci.g.visible = pTop.visible = halka.visible = false; koy(39, 5, Math.PI / 2); }
$('penCik').onclick = penBitir;
function penOyna(dt) {
  pen.t += dt; const kg = kaleci.g; isn.setFromCamera(nis, kam); if (pen.f === 'nisan' || pen.f === 'guc') { const v = isn.ray.intersectPlane(duz, new T.Vector3()); if (v && pen.f === 'nisan') hd.set(52.5, sik(v.y, .16, 3.4), sik(v.z, -4.8, 4.8)); halka.position.set(52.3, hd.y, hd.z); halka.visible = true; kg.position.set(52.1, 0, Math.sin(pen.t * 2) * .5); kg.rotation.set(0, -Math.PI / 2, 0); if (pen.f === 'guc') $('guc').firstChild.style.width = gucu(pen.t) * 100 + '%'; }
  if (pen.f === 'ucus') {
    halka.visible = false; const q = Math.min(1, pen.t / pen.s), [z, y] = pen.h; pTop.position.set(41.5 + 11 * q, .16 + (y - .16) * q + Math.sin(q * 3.14) * .35, z * q); pTop.rotation.z -= dt * 16;
    const d = sik((q - .15) / .85, 0, 1); kg.position.set(52.1, d * Math.max(0, pen.ky - .7) * .8, pen.kz * d * .72); kg.rotation.z = -Math.sign(pen.kz) * Math.min(1.35, Math.abs(pen.kz) * .6) * d;
    if (q >= 1) { const ic = Math.abs(z) < 3.6 && y < 2.42, tut = ic && Math.abs(z - pen.kz) < .8 && Math.abs(y - pen.ky) < .95; pen.n++; pen.f = 'son'; pen.t = 0; pen.r = tut ? 'k' : ic ? 'g' : 'a'; if (pen.r === 'g') { pen.gol++; coskuGol(); } else S.uguldat(2, .4, 420); soz(tut ? 'Kurtardı' : ic ? 'GOL!' : 'Dışarı', 1.5); }
  }
  if (pen.f === 'son') { const p = pTop.position; if (pen.r === 'k') { p.x = Math.max(47, p.x - dt * 5); p.y = Math.max(.16, p.y - dt * 3); } else if (pen.r === 'g') { p.x = Math.min(53.6, p.x + dt * 6); p.y = Math.max(.16, p.y - dt * 4); } else p.x += dt * 14; if (pen.t > 1.9) pen.n < 5 ? penHazir() : penBitir(); }
  kaleci.oyna(dt, 0, 0);
}
// ---- maç günü
function fazOl(d) {
  if (mod !== 'gez') return; gorev.isle('faz', d.faz); const f = d.faz;
  if (f === 'isinma') { soz('ISINMA BAŞLADI', 2.5); S.uguldat(4, .35); } if (f === 'anons') { soz('KADROMUZ', 2); S.uguldat(3, .5); }
  if (f === 'seremoni') bildir('Takımlar tünele gidiyor, birazdan sahaya çıkacaklar'); if (f === 'y1' || f === 'y2') { S.duduk(); soz(f === 'y1' ? 'MAÇ BAŞLADI!' : 'İKİNCİ YARI!', 2.5); S.uguldat(5, .8); }
  if (f === 'devre') { S.duduk(); setTimeout(S.duduk, 600); soz(`DEVRE ${d.b} - ${d.m}`, 3); } if (f === 'son') { for (const x of [0, 600, 1200]) setTimeout(S.duduk, x); soz(d.b > d.m ? `KAZANDIK! ${d.b} - ${d.m}` : d.b < d.m ? `MAÇ BİTTİ ${d.b} - ${d.m}` : `BERABERE ${d.b} - ${d.m}`, 5); if (d.b > d.m) coskuGol(); else S.alkis(); }
}
function anonsOl(d) { if (mod !== 'gez') return; soz(NO[d.an] + ' NUMARA!', 1.7); S.uguldat(1.8, .7, 820); for (const x of [0, 260, 520]) setTimeout(() => S.vurus(.8), 900 + x); }
let sahnede = false; // takımlar tünelden çıkarken bir kez
function seremoni(d) { const c = d.faz === 'seremoni' && d.ft > 11; if (c && !sahnede && d.ft < 14 && mod === 'gez') { soz('TAKIMLAR SAHADA!', 3.5); gorev.isle('seremoni'); S.uguldat(8, 1.1, 850); S.alkis(); for (const x of [-4.5, 4.5]) for (let i = 0; i < 2; i++) par.konfeti(x, 1.5, -34, 0, 90); for (let i = 0; i < 5; i++) { const p = yer(2, (i - 2) * 18, 6); par.konfeti(p.x, 7, p.z, Math.PI, 60); } } sahnede = c; }
function coskuGol() { golT = zaman.value; S.uguldat(6, 1.1, 850); for (let i = 0; i < 5; i++) { const p = yer(2, (i - 2) * 18, 6); par.konfeti(p.x, 7, p.z, Math.PI, 60); } }
let sozB = 0; function soz(m, s) { const e = $('soz'); if (e.textContent !== m) { e.textContent = m; e.classList.remove('vur'); void e.offsetWidth; e.classList.add('vur'); } sozB = zaman.value + s; }

// ---- 5'e 5
const hali = haliKur(sahne, topM, { $, yolla, kisi: i => i === benId ? { ad, k } : digerleri.get(i), benId: () => benId, tus, cb, soz: (m, s) => { if (mod === 'hali') soz(m, s); }, gol: () => { if (Math.hypot(pos.x, pos.z - HZ) < 60) S.uguldat(4, .8, 850); }, duduk: S.duduk, vurus: S.vurus, bildir, gorun: (i, v) => { const o = digerleri.get(i); if (o) o.a.g.visible = v; }, basladi() { gorev.isle('hali'); mod = 'hali'; document.body.classList.add('hali'); panelAc(null); for (const a in tus) delete tus[a]; }, bitti() { if (mod === 'hali') { mod = 'gez'; koy(0, 113, 0); } document.body.classList.remove('hali'); } });
function haliGir() { if (!yolla({ t: 'hgir' })) bildir("5'e 5 için sunucu bağlantısı gerekiyor"); }
function haliCik() { yolla({ t: 'hcik' }); }
$('hCik').onclick = haliCik; $('hPas').onpointerdown = () => hali.pas(); $('hSut').onpointerdown = e => { $('hSut').setPointerCapture(e.pointerId); hali.bas(); }; $('hSut').onpointerup = $('hSut').onpointercancel = () => hali.birak();

// ---- döngü
let sonPub = -1, yol = 0, sonTr = -1, sonV = 0, ortT = 3, son = performance.now(), aT = 0, eT = 0, sonP = '', fT = 0, fN = 0, sonE = null; const bak = new T.Vector3(), hed = new T.Vector3(), uc = new T.Vector3();
let yemekT = 0, sonK = null; const zemin = (x, z) => ic ? YER : (gecit(x, z, pos.y) || { f: yukseklik(x, z) }).f;
function yuru(dt) {
  let x = (tus.KeyD || tus.ArrowRight ? 1 : 0) - (tus.KeyA || tus.ArrowLeft ? 1 : 0) + cb[0], z = (tus.KeyW || tus.ArrowUp ? 1 : 0) - (tus.KeyS || tus.ArrowDown ? 1 : 0) - cb[1], l = Math.hypot(x, z), v = 0;
  if (l > .1) {
    v = (tus.ShiftLeft || tus.ShiftRight || Math.hypot(...cb) > .95 ? 6.4 : 3) * Math.min(1, l); const s = Math.sin(kw), c = Math.cos(kw), dx = (z * s - x * c) / l, dz = (z * c + x * s) / l;
    const r = Math.atan2(dx, dz); let f = r - yon; f = Math.atan2(Math.sin(f), Math.cos(f)); yon += f * Math.min(1, dt * 12);
    const h = zemin(pos.x, pos.z), dene = (a, b) => { const y = zemin(a, b) - h; if (ic ? !icte(a, b) : Math.abs(a) < 21.2 && Math.abs(b - HZ) < 13.2) return false; if (y > .7 || y < -.9 || uzak(a, b) > 170 || (!ic && engel(a, b, pos.y) && !engel(pos.x, pos.z, pos.y))) return false; pos.x = a; pos.z = b; return true; };
    if (!dene(pos.x + dx * v * dt, pos.z + dz * v * dt) && !dene(pos.x + dx * v * dt, pos.z) && !dene(pos.x, pos.z + dz * v * dt)) v = 0;
  }
  { // turnike
    const q = ic ? null : gecit(pos.x, pos.z, pos.y), i = q ? q.d < 42.3 : null; if (q && sonK !== null && sonK !== i) { cevre.turnike(q.t); S.bip(); bildir(i ? 'Kombine okundu, iyi maçlar!' : 'Yine bekleriz, güle güle!'); if (i) gorev.isle('turnike', q.t); } sonK = i;
  }
  if (ic && pos.z > -44.6) { sahayaCik(); return v; }
  const y = zemin(pos.x, pos.z); if (tus.Space && yer0) { gorev.isle('zipla'); vy = 4.6; yer0 = false; }
  if (yer0) pos.y += (y - pos.y) * Math.min(1, dt * 14); else { vy -= 13 * dt; pos.y += vy * dt; if (pos.y <= y) { pos.y = y; yer0 = true; } } return v;
}
function kamera(dt, t) {
  if (mod === 'giris') { kam.position.set(0, 1.35, 14 - (innerWidth > 700 ? 2.9 : 3.9)); kam.lookAt(0, 1.2, 14); return; }
  if (mod === 'penalti') { kam.position.set(33.5, 2.5, 0); kam.lookAt(52.5, 1.35, 0); return; }
  if (mod === 'hali') { hali.kamera(kam, dt); return; }
  if (ayar.kam === 'drone') { const a = kw + t * .05, r = 46 + kuz * 8; kam.position.set(Math.sin(a) * r, 74 + ke * 40, Math.cos(a) * r); kam.lookAt(0, 4, 0); return; }
  hed.set(pos.x, pos.y + (ayar.kam === 'goz' ? 1.68 : 1.75), pos.z); bak.set(Math.sin(kw) * Math.cos(ke), -Math.sin(ke), Math.cos(kw) * Math.cos(ke));
  if (ayar.kam === 'goz') { kam.position.copy(hed); kam.lookAt(hed.add(bak)); return; }
  let u = .5; for (; u < kuz; u += .15) { const x = hed.x - bak.x * u, y = hed.y - bak.y * u, z = hed.z - bak.z * u; const gk = ic ? null : gecit(x, z, y); if (ic ? tasIc(x, y, z) : gk ? y < gk.f + .25 || y > gk.c - .2 || gk.u > 2.25 : yukseklik(x, z) > y - .3 || y < .25 || kapali(x, y, z)) break; }
  kam.position.copy(hed).addScaledVector(bak, -Math.max(.5, u - .15)); kam.lookAt(hed);
}
function kare(n) {
  const dt = Math.max(0, Math.min(.05, (n - son) / 1000)); son = n; const t = zaman.value += dt; let v = 0;
  if (mod === 'gez') { v = yuru(dt); yol += v * dt; } const g = ben.g; if (mod === 'giris') g.position.set(0, 0, 14); else g.position.copy(pos); g.rotation.y = yon; g.visible = mod !== 'hali' && !(mod === 'gez' && ayar.kam === 'goz');
  ben.oyna(dt, v, marsC ? 1 : 0); ben.etiketGoster(mod === 'gez' && ayar.kam !== 'goz');
  for (const o of digerleri.values()) { const p = o.a.g.position, [x, y, z, r] = o.h, u = Math.hypot(x - p.x, z - p.z); if (u > 12) p.set(x, y, z); else { const q = Math.min(1, dt * 9); p.x += (x - p.x) * q; p.y += (y - p.y) * q; p.z += (z - p.z) * q; } const e = r - o.a.g.rotation.y; o.a.g.rotation.y += Math.atan2(Math.sin(e), Math.cos(e)) * Math.min(1, dt * 10); o.a.oyna(dt, u > .04 ? Math.min(6.4, u * 9) : 0, marsC ? 1 : 0); }
  hali.oyna(dt, n); mekan.G.visible = ic; if (mod === 'hali') { hali.konum(pos); if (hali.r != null) yon = hali.r; }
  // meşale dumanı
  mesI.intensity = 0; for (const a of [ben, ...[...digerleri.values()].map(o => o.a)]) if (a.esya === 3) { a.uc(uc); if (a === ben) { mesI.position.copy(uc); mesI.intensity = 16 + Math.random() * 8; } if (Math.random() < dt * 26) par.ekle(uc.x, uc.y, uc.z, (Math.random() - .5) * .5, 1.3 + Math.random(), (Math.random() - .5) * .5, Math.random() < .6 ? '#ffd91c' : '#3a5be0', 3.6, 0); if (Math.random() < dt * 30) par.ekle(uc.x, uc.y, uc.z, (Math.random() - .5) * 2, 1 + Math.random() * 2, (Math.random() - .5) * 2, '#fff0a0', .5, 1); }
  for (let i = atilan.length - 1; i >= 0; i--) { const a = atilan[i]; a.s -= dt; a.vy -= 9 * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt; par.ekle(a.x, a.y, a.z, 0, 0, 0, '#ffffff', 3.5, 1); if (a.s < 0 || a.y < yukseklik(a.x, a.z)) atilan.splice(i, 1); }
  par.oyna(dt);
  // ortak şovlar
  const sg = sov ? (simdi() - sov.z) / 1000 : 99; kart.value = Math.max(gucS('koreo'), gucS('atki')); stat.kartGoster(kart.value > .001); dalga.value = sov && sov.n === 'dalga' && sg > 0 && sg < 27 ? sg / 9 % 1 : -1; stat.devBayrak(gucS('bayrak'), t, kam.position);
  const los = atm.oyna(dt, { k: gucS, v: sov ? Math.min(2, sov.v) : 0, gece, hava: ayar.hava, gol: t - golT < 6, toren: sahnede, mars: !!marsC, sakin: gucS('isik') || gucS('atki') || mod === 'hali', kam: kam.position, ic, par, patla: () => S.patla(.25) }); karart(mod === 'hali' ? 1 : los);
  // stat çevresi
  const dis = !ic && mod !== 'giris' && mod !== 'hali' && (uzak(pos.x, pos.z) > 44 || !!gecit(pos.x, pos.z, pos.y)); S.bogukla(ic ? 1 : dis ? 2 : 0); if (yemekT > 0) { yemekT -= dt; if (ben.esya < 9) yemekT = 0; else if (yemekT <= 0) { bildir(ben.esya === 10 ? 'Köfte bitti, ellerine sağlık usta' : 'Bardak boşaldı'); ben.esyaSec(0); } }
  if (mod === 'gez') { const p = ic ? -1 : pubda(pos.x, pos.z); if (p !== sonPub) { sonPub = p; if (p >= 0) gorev.isle('pub', p); } }
  // elindeki davulu çalanlar ve tribünün kendi sesi
  const vr = Math.floor(t * 1.9333); if (vr !== sonV) { sonV = vr; if (mod === 'gez') for (const a of [ben, ...[...digerleri.values()].map(o => o.a)]) if (a.esya === 5 && a.g.position.distanceTo(pos) < 30) S.vurus(.7); }
  if ((ortT -= dt) < 0) { ortT = 2.5 + Math.random() * 5; if (mod !== 'giris') S.ortam(cosku.value); }
  // maç
  const d = mac.durum(simdi()); mac.G.visible = ayar.mac && !ic && mod !== 'penalti' && mod !== 'giris' && mod !== 'hali'; if (mac.G.visible) mac.oyna(d, dt, o => { if (o === 'faz') return fazOl(d); if (o === 'anons') return anonsOl(d); if (o === 'gol') { coskuGol(); if (mod === 'gez') { soz('GOOOL!', 4); gorev.isle('gol'); } } else if (mod === 'gez') S.uguldat(o === 'kacti' ? 2 : 3, .4, o === 'yedik' ? 330 : 560); }); d.gol = d.gol && ayar.mac;
  cevre.oyna(dt, { ic, faz: d.faz, par, pos, kam: kam.position }); if (mac.G.visible) seremoni(d); if (ayar.mac && d.faz === 'devre' && d.ft > 10 && d.ft < 28 && dalga.value < 0 && !(sov && sg < 35)) dalga.value = (d.ft - 10) / 9 % 1; // devre arası dalgası
  if (mod === 'penalti') penOyna(dt);
  const c = marsC ? 1 : t - golT < 7 ? 1 : dalga.value >= 0 || gucS('atki') ? .1 : ['mesale', 'lazer', 'fisek', 'yagmur'].some(gucS) ? .8 : gucS('isik') ? .3 : ayar.mac && !d.h ? (d.faz === 'anons' ? (d.ft % 3 < 1.6 ? .85 : .25) : d.faz === 'seremoni' ? (d.ft > 11 ? .9 : .3) : d.faz === 'son' ? (d.b > d.m ? 1 : .3) : .28) : .3 + (d.h && d.h.ev && d.y > 7 ? .22 : 0); cosku.value += (c - cosku.value) * Math.min(1, dt * 2.5);
  if (marsC && mod === 'gez') { const s = n / 1000 - marsC.bas; let y = ''; for (const [z, m] of marsC.y) if (s >= z) y = m; if (y) soz(y, .3); }
  if (t > sozB && $('soz').textContent) $('soz').textContent = '';
  kamera(dt, t); stat.seyKam(kam.position); benU.value.copy(mod === 'gez' ? pos : bak.set(0, -99, 0)); goz.value.copy(ayar.kam === 'drone' && mod === 'gez' ? pos : mod === 'gez' ? kam.position : bak);
  eT -= dt; if (eT < 0) { eT = .1; const aS = Math.floor(simdi() / 1000), aI = anketler.length ? anketler[Math.floor(aS / 40) % anketler.length] : null; if (ayar.mac && d.an >= 0) d.buyuk = ['KADROMUZ', String(NO[d.an]), MEVKI[d.an]]; else if (aI && (aS % 40 > 27 || ['isinma', 'devre'].includes(d.faz) && aS % 10 > 3)) d.anket = aI; stat.ekran(d, t);
    if (mod === 'gez') { if (yol > 25) { gorev.isle('yuru', Math.round(yol)); yol = 0; } const u = ic ? 99 : uzak(pos.x, pos.z), q = taraf(pos.x, pos.z); if (u > 1.5 && u < 44 && q !== sonTr) { sonTr = q; gorev.isle('taraf', q); } } if (mod === 'gez' || mod === 'hali') { $('nerede').textContent = neredeyim(); $('skor').textContent = ayar.mac ? `Fenerbahçe ${d.b} - ${d.m} Misafir, ${d.yazi}` : ''; const e = mod === 'gez' ? eylem() : null; if ((e && e[0]) !== sonE) { sonE = e && e[0]; $('kullan').hidden = !e; if (e) $('kullan').textContent = e[0] + ' (E)'; } } }
  aT -= dt; if (aT < 0 && benId && mod !== 'giris') { aT = .1; const p = [+pos.x.toFixed(2), +pos.y.toFixed(2), +pos.z.toFixed(2), +Math.atan2(Math.sin(yon), Math.cos(yon)).toFixed(2), ben.esya, 0], s = p.join(); if (s !== sonP) { sonP = s; yolla({ t: 'p', p }); } }
  re.render(sahne, kam);
  fN++; if (n - fT > 3000) { const f = fN * 1000 / (n - fT); if (fT && f < 32 && f > 4 && pr > .8 && !document.hidden) { pr = Math.max(.8, pr * .8); re.setPixelRatio(pr); boyut(); } fT = n; fN = 0; }
}
setInterval(() => { if (benId) yolla({ t: 'n' }); }, 20000);
addEventListener('resize', boyut); boyut(); $('yukleniyor').remove(); re.setAnimationLoop(kare);
window.tribun = { icKoy, gorev, mac, anketler: () => anketler, saat(s) { fark += s * 1000; },  SINIR, sec(a) { Object.assign(k, a); benYap(); }, esya, sovIste, sovKay(n, v = 0, s = 9) { sovBas({ n, v, z: simdi() - s * 1000, ad: 'Deneme' }); }, zamanSec, ayar, S, marsC: () => marsC, hali, get mod() { return mod; }, get ic() { return ic; }, olc(n = 20) { const g = re.getContext(), p = new Uint8Array(4), t = performance.now(); for (let i = 0; i < n; i++) { kare(son + 16); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, p); } return (performance.now() - t) / n; }, git: tribun, koy, get pos() { return pos; }, get fps() { return fN * 1000 / (performance.now() - fT); }, get bilgi() { return re.info.render; }, get kisi() { return digerleri; }, ben: () => ben, kam: (w, e, u) => { kw = w; ke = e; if (u) kuz = u; } };
