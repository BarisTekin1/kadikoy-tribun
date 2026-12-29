import * as T from 'three';
import { SARI, LACI, TENLER, SACLAR, YUZLER, SAKALLAR, BOYALAR, MAKYAJLAR, ATKILAR, atkiDoku, yuzDoku, isimlik, tuval, doku } from './doku.js';
import { FORMALAR, forma, formaDoku, kolMalzeme, yildiz } from './forma.js';
import { BAYRAKLAR, PANKARTLAR, bayrakDoku, pankartDoku } from './gorsel.js';
import { zaman } from './stat.js';
const R = .215, kure = new T.SphereGeometry(1, 20, 14), sil = new T.CylinderGeometry(1, 1, 1, 12);
const lam = c => new T.MeshLambertMaterial({ color: c });
const golgeM = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: doku(tuval(64, 64, g => { const r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.45)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); })) });
const renkM = new Map(), rm = c => { if (!renkM.has(c)) renkM.set(c, lam(c)); return renkM.get(c); };
const bM = new Map();
const bayrakMat = i => {
  if (bM.has(i)) return bM.get(i);
  const m = new T.MeshLambertMaterial({ map: bayrakDoku(i), side: T.DoubleSide }); bM.set(i, m);
  m.onBeforeCompile = s => { s.uniforms.uT = zaman; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', 'vec3 transformed=position;transformed.z+=sin(position.x*4.-uT*7.)*.16*position.x;transformed.y+=sin(position.x*3.-uT*5.)*.06*position.x;'); };
  return m;
};
export const SACLAR_AD = ['Kısa', 'Kâküllü', 'Kıvırcık', 'Uzun', 'Topuz', 'At kuyruğu', 'Afro', 'Tepe', 'Kel', 'İki örgü', 'Küt', 'Çift topuz', 'Mohikan', 'Başörtüsü', 'Dalgalı uzun'];
export const SAPKA_AD = ['Yok', 'Çizgili bere', 'Lacivert bere', 'Ponponlu bere', 'Sarı kep', 'Lacivert kep', 'Balıkçı şapkası', 'Ters kep', 'Taç', 'Kanarya başlığı', 'Soytarı şapkası', 'Baret', 'Bandana', 'Kulaklı bere'];
export const GOZLUK_AD = ['Yok', 'Çerçeveli', 'Güneş gözlüğü', 'Sarı camlı', 'Lacivert camlı', 'Kalpli', 'Yıldızlı', 'Kayak gözlüğü'];
export const ESYA = ['Boş', 'Atkı', 'Bayrak', 'Meşale', 'Pankart', 'Davul', 'Megafon', 'Telefon ışığı', 'Köpük el', 'Bardak', 'Köfte ekmek'];
// [ad, renk, kesim, yan şerit]
const ALT = [['Kot', '#2c4478', 'uzun'], ['Forma şortu', '', 'sort'], ['Lacivert eşofman', LACI, 'uzun', SARI], ['Siyah pantolon', '#1b1d25', 'uzun'], ['Açık kot', '#7e9cc4', 'uzun'], ['Kargo pantolon', '#6a6b48', 'uzun'], ['Sarı eşofman', SARI, 'uzun', LACI], ['Kot şort', '#2c4478', 'sort'], ['Lacivert etek', LACI, 'etek'], ['Kapri', '#c9b48c', 'kapri'], ['Gri eşofman', '#8b93a4', 'uzun', '#ffffff'], ['Pileli sarı etek', SARI, 'etek']];
const UST = [['Forma', ''], ['Lacivert mont', '#13265f'], ['Sarı yağmurluk', '#ffdf1f'], ['Şişme yelek', '#1a2f7d', 1], ['Kapüşonlu', '#0f1d4d', 2], ['Kot ceket', '#4d6ea6'], ['Deri ceket', '#1a1a20'], ['Gri kapüşonlu', '#7f8798', 2]];
const AYK = [['Beyaz', '#f5f5f5'], ['Sarı', SARI], ['Lacivert', '#1b3486'], ['Siyah', '#17181d'], ['Kırmızı krampon', '#d8322f'], ['Turkuaz krampon', '#2fc4c0'], ['Taba bot', '#8a5a2e']];
export const AKS_AD = ['Yok', 'Sırt çantası', 'Kulaklık', 'Kaptan pazubandı', 'Küpe', 'Eldiven', 'Bayrak pelerin'];
export const BOYLAR = ['Kısa', 'Orta', 'Uzun', 'Minik', 'Çok uzun'], YAPILAR = ['İnce', 'Orta', 'Geniş', 'İri'], ALT_AD = ALT.map(a => a[0]), UST_AD = UST.map(a => a[0]), AYK_AD = AYK.map(a => a[0]);
// Her alanın seçenek sayısı; server.py içindeki BAKIS bunun bir eksiğidir
export const SINIR = { ten: TENLER.length, yuz: YUZLER.length, sac: SACLAR_AD.length, sr: SACLAR.length, sakal: SAKALLAR.length, boya: BOYALAR.length, makyaj: MAKYAJLAR.length, boy: BOYLAR.length, kilo: YAPILAR.length, forma: FORMALAR.length, no: 100, ust: UST.length, alt: ALT.length, ayk: AYK.length, atki: ATKILAR.length, sapka: SAPKA_AD.length, gozluk: GOZLUK_AD.length, aks: AKS_AD.length, bayrak: BAYRAKLAR.length, pankart: PANKARTLAR.length };
const kalpS = new T.Shape().moveTo(0, -.055).bezierCurveTo(-.1, .015, -.05, .08, 0, .035).bezierCurveTo(.05, .08, .1, .015, 0, -.055), yilS = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i & 1 ? .032 : .075; i ? yilS.lineTo(Math.cos(a) * r, Math.sin(a) * r) : yilS.moveTo(0, r); }
const isikT = doku(tuval(64, 64, g => { const r = g.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.15, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }));
export function kisiYap(k, o = {}) {
  k = { ...Object.fromEntries(Object.keys(SINIR).map(a => [a, 0])), ...k };
  const g = new T.Group(), ten = lam(TENLER[k.ten]), sm = lam(SACLAR[k.sr]), atilacak = [ten, sm], sp2 = o.mac || o.sort, F = forma(k.forma), us = sp2 ? UST[0] : UST[k.ust], fo = F[6] || {};
  const fm = new T.MeshLambertMaterial({ map: formaDoku(k.forma, o.no || (k.no ? String(k.no) : '')) }), kolM = o.kol ? rm(o.kol) : us[1] && us[2] !== 1 ? rm(us[1]) : kolMalzeme(k.forma), al = sp2 ? [0, F[5], 'sort'] : ALT[k.alt], altM = rm(al[1] || F[5]), ayak = rm(AYK[k.ayk][1]), uzunKol = us[1] && us[2] !== 1 || fo.uzun || o.kol; atilacak.push(fm);
  const ekle = (p, gm, m, x, y, z, a, b, c) => { const q = new T.Mesh(gm, m); q.position.set(x, y, z); if (a) q.scale.set(a, b ?? a, c ?? a); p.add(q); return q; };
  const govde = new T.Group(); g.add(govde); const en = [.9, 1, 1.16, 1.3][k.kilo];
  ekle(govde, new T.CylinderGeometry(.225, .19, .56, 24), fm, 0, 1.1, 0, en, 1, .72 * en);
  ekle(govde, kure, kolM, 0, 1.375, 0, .222 * en, .07, .16 * en); ekle(govde, sil, ten, 0, 1.43, 0, .07, .12, .07);
  ekle(govde, sil, altM, 0, .78, 0, .182 * en, .14, .13 * en);
  if (al[2] === 'etek') ekle(govde, new T.CylinderGeometry(.75, 1.25, 1, 14), altM, 0, .62, 0, .25 * en, .38, .2 * en);
  if (us[1]) { const m = lam(us[1]); m.side = T.DoubleSide; atilacak.push(m); const a = us[2] === 2 ? 0 : .42; ekle(govde, new T.CylinderGeometry(.243, .222, .6, 28, 1, true, a, 6.2832 - 2 * a), m, 0, 1.09, 0, en, 1, .75 * en); if (us[2] === 2) { ekle(govde, new T.TorusGeometry(.13, .055, 8, 20).rotateX(1.9), m, 0, 1.42, -.03); ekle(govde, kure, rm('#ffffff'), 0, .95, .16 * en, .1, .055, .02); } if (us[2] === 1) for (let i = 0; i < 4; i++) ekle(govde, new T.TorusGeometry(.236, .013, 5, 28, 6.2832 - 2 * a).rotateX(Math.PI / 2).rotateY(-Math.PI / 2 - a), rm('#2c469f'), 0, .87 + i * .14, 0, en, 1, .75 * en); }
  else { const [yt, yk] = F[4], ym = rm(yk); ekle(govde, new T.TorusGeometry(.092, .02, 6, 20).rotateX(Math.PI / 2), ym, 0, 1.425, .005, 1, 1, .9); if (yt === 'polo') for (const e of [-1, 1]) { const q = ekle(govde, sil, ym, e * .062, 1.4, .1, .05, .012, .034); q.rotation.set(.75, e * .5, e * .25); } }
  const uzuv = (x, y) => { const q = new T.Group(); q.position.set(x, y, 0); govde.add(q); return q; };
  const bacak = [-1, 1].map(s => {
    const b = uzuv(s * .1 * en, .78), t = al[2], cip = t !== 'uzun'; ekle(b, sil, cip ? ten : altM, 0, -.36, 0, .078, .68, .085);
    if (t === 'sort') ekle(b, sil, altM, 0, -.12, 0, .1, .26, .11); if (t === 'kapri') ekle(b, sil, altM, 0, -.23, 0, .092, .46, .098);
    if (cip) ekle(b, sil, sp2 ? kolMalzeme(k.forma) : rm(t === 'etek' ? LACI : '#f5f5f5'), 0, sp2 ? -.52 : -.6, 0, .084, sp2 ? .3 : .16, .09);
    if (al[3]) ekle(b, sil, rm(al[3]), s * .072, -.36, 0, .014, .66, .026); ekle(b, kure, ayak, 0, -.72, .05, .085, .06, .15); ekle(b, sil, rm(k.ayk ? '#f5f5f5' : '#c9ced9'), 0, -.755, .05, .08, .02, .14); return b;
  });
  const elM = !sp2 && k.aks === 5 ? rm(SARI) : ten;
  const kol = [-1, 1].map(s => { const b = uzuv(s * .25 * en, 1.33); ekle(b, kure, kolM, 0, 0, 0, .082); ekle(b, sil, kolM, 0, -.12, 0, .076, .24, .076); ekle(b, sil, uzunKol ? kolM : ten, 0, -.33, 0, uzunKol ? .064 : .054, .26, uzunKol ? .064 : .054); ekle(b, kure, elM, 0, -.49, 0, elM === ten ? .07 : .08); return b; });
  if (!o.mac) {
    if (k.aks === 1) { ekle(govde, kure, rm('#1c3a9c'), 0, 1.1, -.24, .2, .27, .12); ekle(govde, kure, rm(SARI), 0, 1, -.33, .13, .12, .05); for (const e of [-1, 1]) ekle(govde, sil, rm(SARI), e * .13, 1.18, .165 * en, .022, .36, .012); }
    if (k.aks === 3 || o.kaptan) { const p = new T.Mesh(new T.CylinderGeometry(.084, .084, .08, 14), rm(SARI)); p.position.y = -.14; kol[0].add(p); ekle(kol[0], sil, rm(LACI), 0, -.14, 0, .086, .02, .086); }
    if (k.aks === 6) { const p = new T.Mesh(new T.PlaneGeometry(1.05, .72, 10, 6).rotateZ(Math.PI / 2), bayrakMat2(k.bayrak)); const q = p.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const v = .5 - q.getY(i) / 1.05; q.setZ(i, -.05 - v * .13 + Math.sin(q.getX(i) * 22) * .025 * v); q.setX(i, q.getX(i) * (.72 + v * .45)); } p.geometry.computeVertexNormals(); p.position.set(0, .88, -.16 * en); govde.add(p); }
  }
  const bas = new T.Group(); bas.position.y = 1.64; govde.add(bas);
  const yt = o.mac ? null : yuzDoku(k), ym = o.mac ? ten : new T.MeshLambertMaterial({ map: yt }); if (yt) atilacak.push(yt, ym);
  ekle(bas, kure, ym, 0, 0, 0, R, R * 1.08, R); for (const s of [-1, 1]) ekle(bas, kure, ten, s * R, -.01, 0, .04, .055, .03);
  const kapak = (r, t, m) => new T.Mesh(new T.SphereGeometry(r, 24, 12, 0, 6.2832, 0, t), m);
  const s = k.sac, sp = k.sapka, top = (r, x, y, z, m = sm, b, c) => ekle(bas, kure, m, x, y, z, r, b, c);
  if (s === 13) { const c = kapak(R * 1.13, 2.05, sm); c.scale.y = 1.07; c.rotation.x = -.62; bas.add(c); const h = new T.Mesh(new T.TorusGeometry(R * .93, .045, 10, 32), sm); h.scale.y = 1.13; h.position.z = .062; bas.add(h); ekle(bas, new T.CylinderGeometry(.62, 1, 1, 20), sm, 0, -.25, -.005, .215, .2, .17); }
  else if (s !== 8) {
    if (s === 6 && !sp) top(.3, 0, .11, -.06, sm, .26, .27);
    else if (s === 12 && !sp) for (let i = 0; i < 9; i++) top(.032, 0, .22 - i * i * .0045, .12 - i * .05, sm, .1, .045);
    else { const c = kapak(R * 1.09, 1.75, sm); c.scale.y = 1.06; c.rotation.x = -.5; bas.add(c); }
    if (!sp) { if (s === 1 || s === 10) for (let i = -2; i < 3; i++) top(.055, i * .062, .135 - Math.abs(i) * .012, .165 - Math.abs(i) * .02, sm, .05, .04); if (s === 2) for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .06 + i * .009; top(.065, Math.cos(a) * r, .235 - i * .008, Math.sin(a) * r - .03); } if (s === 7) for (let i = 0; i < 6; i++) top(.04, 0, .24 - i * i * .007, .13 - i * .07, sm, .075, .05); if (s === 4) top(.09, 0, .28, -.06); if (s === 11) for (const e of [-1, 1]) top(.085, e * .15, .21, -.04); }
    if (s === 3 || s === 14) { top(.2, 0, -.1, -.1, sm, .3, .11); for (const e of [-1, 1]) top(.05, e * .185, -.1, -.01, sm, .24, .07); if (s === 14) for (let i = 0; i < 9; i++) top(.07, (i - 4) * .055, -.32 - (i & 1) * .06, -.12 + Math.abs(i - 4) * .02); }
    if (s === 10) { top(.21, 0, -.02, -.08, sm, .19, .13); for (const e of [-1, 1]) top(.045, e * .195, -.03, .02, sm, .15, .09); }
    if (s === 5) { top(.06, 0, .06, -.24); top(.065, 0, -.13, -.28, sm, .2, .06); }
    if (s === 9) for (const e of [-1, 1]) for (let i = 0; i < 6; i++) top(.042 - i * .002, e * (.19 + i * .006), -.06 - i * .062, .02 + i * .012, i === 5 ? rm(SARI) : sm);
  }
  if (sp) {
    const sr = rm(SARI), la = rm(LACI), m = [0, sr, la, sr, sr, la, la, sr, rm('#e9bd2c'), sr, la, sr, la, la][sp], m2 = [0, la, sr, la, sr, la, sr, sr, la, rm('#f08a1c'), sr, la, sr, sr][sp], bere = sp < 4 || sp === 13, egik = q => { q.rotation.x = -.16; bas.add(q); return q; };
    const tor = (r, k2, y, m, z = 0) => { const h = new T.Mesh(new T.TorusGeometry(r, k2, 8, 28).rotateX(Math.PI / 2), m); h.position.set(0, y, z); return egik(h); };
    if (sp !== 8 && sp !== 12) { const c = kapak(R * 1.17, sp === 9 ? 1.75 : 1.45, m); c.scale.y = bere ? 1.12 : sp === 9 ? 1.1 : .98; c.position.y = .02; egik(c); if (sp === 9) c.rotation.x = -.42; }
    if (bere) { tor(R * 1.1, .035, .065, m2); if (sp === 3 || sp === 13) ekle(bas, kure, m2, 0, .3, -.04, .065); if (sp === 1) tor(R * .86, .03, .185, m2, -.03); if (sp === 13) for (const e of [-1, 1]) { ekle(bas, kure, m, e * .225, -.04, 0, .035, .1, .07); ekle(bas, sil, m2, e * .23, -.22, .01, .012, .2, .012); ekle(bas, kure, m2, e * .23, -.33, .01, .03); } }
    if (sp === 4 || sp === 5) ekle(bas, kure, m2, 0, .075, .24, .15, .015, .14); if (sp === 7) ekle(bas, kure, m2, 0, .03, -.27, .14, .015, .13);
    if (sp === 6) { egik(ekle(bas, new T.CylinderGeometry(.225, .34, .1, 28, 1, true), Object.assign(lam(LACI), { side: T.DoubleSide }), 0, .06, 0)); tor(R * 1.14, .014, .11, m2); }
    if (sp === 8) { tor(R * .98, .024, .15, m); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.2832, x = Math.sin(a) * R * .98, z = Math.cos(a) * R * .98; ekle(bas, new T.ConeGeometry(1, 1, 5), m, x, .22 - z * .16, z, .045, .14, .045); ekle(bas, kure, i & 1 ? la : rm('#fff'), x, .295 - z * .16, z, .018); } }
    if (sp === 9) { ekle(bas, new T.ConeGeometry(1, 1, 4).rotateX(Math.PI / 2), m2, 0, .15, .27, .06, .035, .12); for (const e of [-1, 1]) { ekle(bas, kure, rm('#fff'), e * .11, .21, .165, .042); ekle(bas, kure, rm('#111'), e * .115, .215, .2, .02); } for (let i = -1; i < 2; i++) { const t = ekle(bas, kure, m, i * .045, .3, -.02, .025, .085, .035); t.rotation.z = -i * .4; } }
    if (sp === 10) for (let i = 0; i < 3; i++) { const e = i - 1, q = ekle(bas, new T.ConeGeometry(1, 1, 10), i === 1 ? la : sr, e * .2, .24 + (i === 1 ? .09 : 0), -.02, .09, .3, .09); q.rotation.z = -e * 1.05; ekle(bas, kure, rm('#fff'), e * .34, .3 + (i === 1 ? .19 : .01), -.02, .035); }
    if (sp === 11) { ekle(bas, kure, m, 0, .06, .05, .27, .018, .29); ekle(bas, sil, m2, 0, .2, 0, .035, .12, .2); }
    if (sp === 12) { tor(R * 1.07, .035, .1, m); ekle(bas, kure, sr, 0, .13, .232, .03); for (const e of [-1, 1]) { const q = ekle(bas, kure, m, e * .05, .0, -.25, .025, .1, .012); q.rotation.z = e * .4; } }
  }
  if (k.gozluk) {
    const z = k.gozluk, cc = [0, '#17181d', '#17181d', LACI, SARI, '#e8365d', '#e9bd2c', LACI][z], m = new T.MeshBasicMaterial({ color: cc }), c = new T.MeshBasicMaterial({ color: ['', '', '#17181d', '#ffd400', '#1f3fa6', '#ff7d9b', '#ffe600', '#7fb8ff'][z] || cc, transparent: z > 2, opacity: .8 }); atilacak.push(m, c);
    if (z === 7) { const v = new T.Mesh(new T.CylinderGeometry(R * 1.09, R * 1.09, .12, 24, 1, true, -.95, 1.9), c); v.position.y = .02; bas.add(v); for (const y of [-.045, .085]) { const h = new T.Mesh(new T.TorusGeometry(R * 1.09, .012, 6, 30).rotateX(Math.PI / 2), m); h.position.y = y; h.scale.z = 1.01; bas.add(h); } }
    else { for (const e of [-1, 1]) { const oz = z > 4, h = new T.Mesh(oz ? new T.ExtrudeGeometry(z === 5 ? kalpS : yilS, { depth: .012, bevelEnabled: false }) : new T.TorusGeometry(.06, .009, 6, 20), oz ? c : m); h.position.set(e * .075, .02, .214); h.rotation.y = e * .3; if (oz) h.scale.setScalar(1.15); bas.add(h); if (z > 1 && !oz) { const d = new T.Mesh(new T.CircleGeometry(.058, 20), c); d.position.copy(h.position); d.rotation.y = e * .3; bas.add(d); } } ekle(bas, sil, m, 0, .025, .222, .03, .012, .008); }
  }
  if (!o.mac && k.aks === 2) { const h = new T.Mesh(new T.TorusGeometry(R * 1.24, .018, 8, 24, Math.PI), rm(LACI)); h.position.y = .01; bas.add(h); for (const e of [-1, 1]) ekle(bas, kure, rm(SARI), e * R * 1.18, -.01, 0, .045, .075, .07); }
  if (!o.mac && k.aks === 4) for (const e of [-1, 1]) ekle(bas, kure, rm(SARI), e * (R + .025), -.075, .01, .02);
  let boyun = null; const at = k.atki;
  if (at && !o.mac) {
    const m = new T.MeshLambertMaterial({ map: atkiDoku(at), side: T.DoubleSide }); atilacak.push(m); boyun = new T.Group(); govde.add(boyun);
    const h = new T.Mesh(new T.TorusGeometry(.135, .058, 10, 28).rotateX(Math.PI / 2), m); h.position.y = 1.43; h.scale.z = .95; boyun.add(h);
    for (const e of [-1, 1]) { const b = new T.Mesh(new T.PlaneGeometry(.5, .1).rotateZ(-Math.PI / 2 * e), m); b.position.set(e * .085, 1.16, .175 * en); b.rotation.x = -.04; b.rotation.y = e * .12; boyun.add(b); }
  }
  g.scale.setScalar([.93, 1, 1.07, .8, 1.13][k.boy]);
  if (!o.golgesiz) { const go = new T.Mesh(new T.PlaneGeometry(.95, .95).rotateX(-Math.PI / 2), golgeM); go.position.y = .02; g.add(go); }
  // eldekiler
  const el = {}; let esya = 0, etiket = null, balonS = 0, ad = '';
  function esyaSec(i) {
    esya = i;
    if (i && !el[i]) {
      const q = new T.Group();
      if (i === 1) { const m = new T.MeshLambertMaterial({ map: atkiDoku(at || 2) }); atilacak.push(m); const p = new T.PlaneGeometry(1.3, .21), a = new T.Mesh(p, m), b = new T.Mesh(p, m); b.rotation.y = Math.PI; b.position.z = -.005; q.add(a, b); q.position.set(0, 1.86, .02); govde.add(q); }
      if (i === 2) { ekle(q, sil, ayak, 0, .7, 0, .014, 1.9, .014); const c = new T.Mesh(new T.PlaneGeometry(1.5, 1, 14, 6).translate(.75, 1.15, 0), bayrakMat(k.bayrak)); q.add(c); q.position.set(.02, -.49, 0); q.rotation.z = Math.PI; kol[1].add(q); }
      if (i === 3) { ekle(q, sil, rm('#c8202a'), 0, .1, 0, .022, .3, .022); const m = new T.MeshBasicMaterial({ color: '#fff3a0' }); ekle(q, kure, m, 0, .29, 0, .06); q.position.y = -.49; q.rotation.z = Math.PI; kol[1].add(q); }
      if (i === 4) { const m = new T.MeshLambertMaterial({ map: pankartDoku(k.pankart) }), p = new T.PlaneGeometry(1.35, .45); atilacak.push(m); const a = new T.Mesh(p, m), b = new T.Mesh(p, m); b.rotation.y = Math.PI; b.position.z = -.01; q.add(a, b); for (const e of [-.5, .5]) ekle(q, sil, rm('#b98a55'), e, -.12, -.005, .012, .62, .012); q.position.set(0, 2.07, .02); govde.add(q); }
      if (i === 5) { ekle(q, sil, rm(SARI), 0, 0, 0, .27, .26, .27); for (const e of [-1, 1]) { ekle(q, sil, rm('#f4f1e6'), 0, e * .135, 0, .255, .012, .255); ekle(q, new T.TorusGeometry(.27, .017, 6, 26).rotateX(Math.PI / 2), rm(LACI), 0, e * .12, 0); } for (let j = 0; j < 8; j++) { const a = j * .785; ekle(q, sil, rm(LACI), Math.sin(a) * .27, 0, Math.cos(a) * .27, .012, .24, .012); } q.position.set(0, .93, .43); q.rotation.x = .3; govde.add(q); for (const b of kol) { const t = ekle(b, sil, rm('#d9b27c'), 0, -.53, .13, .012, .3, .012); t.rotation.x = 1.45; (q.userData.t ||= []).push(t); } }
      if (i === 6) { const m = lam('#f5f5f5'); m.side = T.DoubleSide; atilacak.push(m); ekle(q, new T.CylinderGeometry(.13, .035, .34, 20, 1, true).rotateX(Math.PI / 2), m, 0, 0, .17); ekle(q, new T.TorusGeometry(.13, .012, 6, 24), rm(SARI), 0, 0, .34); ekle(q, sil, rm(LACI), 0, -.08, .05, .02, .14, .025); q.position.set(.02, 1.57, .27); govde.add(q); }
      if (i === 7) { ekle(q, new T.BoxGeometry(.085, .17, .014), rm('#14161d'), 0, .1, 0); const a = new T.Sprite(new T.SpriteMaterial({ map: isikT, blending: T.AdditiveBlending, depthWrite: false, color: '#f3f7ff' })); a.scale.setScalar(.75); a.position.set(0, .16, -.04); q.add(a); atilacak.push(a.material); q.position.y = -.49; q.rotation.z = Math.PI; kol[1].add(q); }
      if (i === 8) { const m = rm(SARI); ekle(q, kure, m, 0, .2, 0, .17, .19, .075); ekle(q, kure, m, -.03, .48, 0, .055, .23, .055); ekle(q, kure, m, .16, .25, 0, .05, .1, .05).rotation.z = -.6; ekle(q, sil, rm(LACI), 0, .03, 0, .12, .04, .07); q.position.y = -.5; q.rotation.z = Math.PI; kol[1].add(q); }
      if (i === 9) { const m = new T.MeshLambertMaterial({ color: '#f0a81c', transparent: true, opacity: .88 }); atilacak.push(m); ekle(q, new T.CylinderGeometry(1, .82, 1, 16), m, 0, .07, 0, .05, .2, .05); ekle(q, sil, rm('#fffaf0'), 0, .185, 0, .052, .04, .052); q.position.set(0, -.53, .03); q.rotation.x = 1.5; kol[1].add(q); }
      if (i === 10) { const e = rm('#dca75e'); ekle(q, kure, e, 0, .075, 0, .15, .045, .065); ekle(q, kure, e, 0, 0, 0, .15, .04, .065); for (const x of [-.085, 0, .085]) { ekle(q, kure, rm('#6b3219'), x, .04, .02, .045, .03, .055); } ekle(q, kure, rm('#5fae3c'), 0, .055, .03, .13, .012, .05); ekle(q, sil, rm('#f5f5f5'), -.09, .03, 0, .075, .09, .07).rotation.z = Math.PI / 2; q.position.set(0, -.54, .04); q.rotation.x = 1.5; kol[1].add(q); }
      el[i] = q;
    }
    for (const j in el) { el[j].visible = +j === i; (el[j].userData.t || []).forEach(t => { t.visible = +j === i; }); } if (boyun) boyun.visible = i !== 1;
  }
  let hz = 0, emo = 0, emoT = 0;
  const f = {
    g, k, bas, get esya() { return esya; }, esyaSec, emote(e) { emo = e; emoT = [0, 3, 4, 2.2, 2, 0, 0, 5, 6, 5][e] || 2; },
    uc(v) { return el[3].children[1].getWorldPosition(v); },
    ad(a) { ad = a; f.balon(''); }, balon(m) { if (etiket) { etiket.material.map.dispose(); etiket.material.dispose(); g.remove(etiket); } etiket = new T.Sprite(new T.SpriteMaterial({ map: isimlik(ad, m), depthTest: false, transparent: true })); etiket.scale.set(1.9, .59, 1); etiket.position.y = 2.3; etiket.renderOrder = 5; g.add(etiket); balonS = m ? 7 : 0; },
    etiketGoster(v) { if (etiket) etiket.visible = v; },
    oyna(dt, hiz, cos) {
      const t = zaman.value; hz += (hiz - hz) * Math.min(1, dt * 10); const w = Math.min(1, hz / 1.5), f1 = t * (5.5 + hz * 1.1); emoT -= dt; if (emoT < 0) emo = 0;
      const s1 = Math.sin(f1) * w * (hz > 5 ? .95 : .6); bacak[0].rotation.x = s1; bacak[1].rotation.x = -s1;
      let a = [-s1 * .8, s1 * .8], z = [-.12, .12], y = Math.abs(Math.sin(f1)) * .035 * w; govde.rotation.x = hz > 5 ? .1 : 0; govde.rotation.z = 0;
      if (esya === 1) { z = [-2.66, 2.66]; a = [0, 0]; govde.rotation.z = Math.sin(t * 2.6) * .07; }
      if (esya === 2) { z[1] = 2.75 + Math.sin(t * 3.2) * .42; a[1] = 0; }
      if (esya === 3) { z[1] = 2.85 + Math.sin(t * 2.4) * .14; a[1] = 0; }
      if (esya === 4) { z = [-2.7, 2.7]; a = [0, 0]; govde.rotation.z = Math.sin(t * 2) * .05; }
      if (esya === 5) { const v = t * 6.0737; z = [.2, -.2]; a = [-1.02 - Math.max(0, Math.sin(v)) * .55, -1.02 - Math.max(0, -Math.sin(v)) * .55]; }
      if (esya === 6) { a[1] = -2.05; z[1] = -.42; a[0] = -.5 + Math.sin(t * 5) * .4; z[0] = -1.9; }
      if (esya === 7) { z[1] = 2.8 + Math.sin(t * 1.6) * .22; a[1] = 0; }
      if (esya === 8) { z[1] = 2.7 + Math.sin(t * 7) * .22; a[1] = 0; }
      if (esya >= 9) { const c = Math.max(0, Math.sin(t * (esya === 9 ? 1.1 : 1.9))) ** 2; a[1] = -1.15 - c * 1.0; z[1] = -.12 - c * .3; }
      if (emo === 7) { const c = Math.max(0, Math.sin(t * 6.1)); z = [-2.45 - c * .55, 2.45 + c * .55]; a = [0, 0]; y = c * .06; }
      if (emo === 8) { z = [-1.5, 1.5]; a = [0, 0]; govde.rotation.z = Math.sin(t * 3) * .16; y = Math.abs(Math.sin(t * 3)) * .05; }
      if (emo === 9) { z = [-.9 - Math.sin(t * 7) * .8, .9 - Math.sin(t * 7) * .8]; a = [-.6, -.6]; govde.rotation.y = Math.sin(t * 3.5) * .5; y = Math.abs(Math.sin(t * 7)) * .09; } else govde.rotation.y = 0;
      if (emo === 1) { const c = Math.abs(Math.sin(t * 9)) * .34; z = [.05 + c * -.6 + .3, -.05 + c * .6 - .3]; a = [-1.75, -1.75]; }
      if (emo === 2 || (cos > .5 && w < .1 && !esya)) { y = Math.abs(Math.sin(t * 5.2)) * .24; if (emo === 2) { z = [-2.9, 2.9]; a = [0, 0]; } }
      if (emo === 3) { z[0] = -2.7; a[0] = Math.sin(t * 10) * .35; } if (emo === 4) { z[0] = -2.6 + Math.sin(t * 11) * .35; a[0] = 0; }
      const q = Math.min(1, dt * 14); kol.forEach((b, i) => { b.rotation.x += (a[i] - b.rotation.x) * q; b.rotation.z += (z[i] - b.rotation.z) * q; }); govde.position.y = y; bas.rotation.x = Math.sin(t * 1.7 + k.ten) * .03;
      if (balonS > 0 && (balonS -= dt) <= 0) f.balon('');
    },
    sil() { g.removeFromParent(); atilacak.forEach(m => m.dispose()); if (etiket) { etiket.material.map.dispose(); etiket.material.dispose(); } }
  };
  esyaSec(0); return f;
}
const bm2 = new Map(), bayrakMat2 = i => { if (!bm2.has(i)) bm2.set(i, new T.MeshLambertMaterial({ map: bayrakDoku(i), side: T.DoubleSide })); return bm2.get(i); };
// Parçacıklar: duman, konfeti, kâğıt
export function parcaciklar(sahne, N = 2600) {
  const p = new Float32Array(N * 3), c = new Float32Array(N * 4), b = new Float32Array(N), v = new Float32Array(N * 3), o = new Float32Array(N * 2), tur = new Uint8Array(N); let i = 0;
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('renk', new T.BufferAttribute(c, 4)); g.setAttribute('boy', new T.BufferAttribute(b, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 900 } }, vertexShader: 'attribute vec4 renk;attribute float boy;varying vec4 k;varying float s;uniform float h;void main(){k=renk;s=step(boy,.3);vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(boy*h/max(.3,-q.z),420.);}', fragmentShader: 'varying vec4 k;varying float s;void main(){float d=length(gl_PointCoord-.5)*2.;float a=mix(smoothstep(1.,.1,d),1.,s);if(a*k.a<.01)discard;gl_FragColor=vec4(k.rgb,k.a*a);\n#include <colorspace_fragment>\n}' });
  const q = new T.Points(g, m); q.frustumCulled = false; sahne.add(q); const C = new T.Color();
  return {
    m, ekle(x, y, z, vx, vy, vz, renk, omur, t) { C.set(renk).toArray(c, i * 4); p.set([x, y, z], i * 3); v.set([vx, vy, vz], i * 3); o[i * 2] = o[i * 2 + 1] = omur; tur[i] = t; b[i] = t === 1 ? .13 : t ? 1.6 : .7; i = (i + 1) % N; },
    konfeti(x, y, z, r, n = 90) { for (let j = 0; j < n; j++) this.ekle(x, y, z, Math.sin(r) * 4 + (Math.random() - .5) * 5, 5 + Math.random() * 5, Math.cos(r) * 4 + (Math.random() - .5) * 5, [SARI, '#1c3fae', '#fff'][j % 3], 3 + Math.random() * 3, 1); },
    oyna(dt) {
      for (let j = 0; j < N; j++) if (o[j * 2] > 0) {
        o[j * 2] -= dt; const k = j * 3, y = tur[j] === 1 ? 1 : 0; if (y) { v[k + 1] = Math.max(-1.3, v[k + 1] - 9 * dt); v[k] *= 1 - dt; v[k + 2] *= 1 - dt; p[k] += Math.sin(o[j * 2] * 6 + j) * dt * .6; } else b[j] += dt * (tur[j] ? 2.4 : .8);
        p[k] += v[k] * dt; p[k + 1] += v[k + 1] * dt; p[k + 2] += v[k + 2] * dt; const f = o[j * 2] / o[j * 2 + 1]; c[j * 4 + 3] = o[j * 2] <= 0 ? 0 : y ? Math.min(1, f * 4) : f * (tur[j] ? Math.min(1, (1 - f) * 8) * .55 : .32);
      }
      g.attributes.position.needsUpdate = g.attributes.renk.needsUpdate = g.attributes.boy.needsUpdate = true;
    }
  };
}
