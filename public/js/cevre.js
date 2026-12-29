// Stat çevresi: dört turnikeli kapı, pub sokağı, köfteciler, maça gelen kalabalık
import * as T from 'three';
import { SARI, LACI, KOYU, tuval, doku, rozet, yil120, sigdir } from './doku.js';
import { A, B, R, yer, TARAF, zaman, birlestir } from './stat.js';
// ---- kapılar: dış cepheden (d=44) alt koridora (d=23) inen merdivenli geçit
export const KW = 2.4; const TUR = 42.3, B0 = 25, B1 = 40, BAS = 24, YUK = 10.02;
const kapiYer = (x, z) => { const a = Math.abs(x), b = Math.abs(z); return a < 6 && b > 60 ? [z > 0 ? 2 : 0, a, b - B - R] : b < 6 && a > 80 ? [x > 0 ? 1 : 3, b, a - A - R] : null; };
const taban = d => d <= B0 ? YUK : d >= B1 ? 0 : YUK - Math.ceil((d - B0) / (B1 - B0) * BAS - 1e-6) * YUK / BAS, tavan = d => d <= B0 ? 13.3 : d >= B1 ? 3.9 : 13.3 - (d - B0) / (B1 - B0) * 9.4;
// Geçitteyse {t, d, f: taban, c: tavan}; y verilirse üst tribünle geçidi ayırır
export function gecit(x, z, y) { const k = kapiYer(x, z); if (!k) return null; const [t, u, d] = k; if (u > KW || d < 23 || d > 44.05) return null; const f = taban(d), c = tavan(d); return y != null && y > (d < 26 ? 11.8 : c + 1) ? null : { t, u, d, f, c }; }
const direk = (u, d) => (Math.abs(d - TUR) < .55 && Math.abs(u - .8) < .24) || (d > 44 && d < 46.3 && u > KW - .1 && u < 3.3);
export const kapida = (x, z) => { const k = kapiYer(x, z); return k && k[1] < 4.5 && k[2] > 20 && k[2] < 54 ? { t: k[0], d: k[2] } : null; };
// ---- dükkânlar
const PUB = [['KANARYA PUB', 106], ['SARI LACİVERT PUB', 122], ['FENER IŞIĞI PUB', 138]], KOF = [['KÖFTECİ KANARYA', 101], ['EKMEK ARASI 1907', 110], ['MANGALCI FENER USTA', 119], ['DEPLASMAN KÖFTECİSİ', 128], ['KÖMÜR KOKUSU', 137]];
const ARABA = [[2, -13, 53], [2, 13, 53], [0, 12, 52], [1, 11, 52], [3, -11, 52]]; // [taraf, u, d]
const kati = []; // [x0, x1, y0, y1, z0, z1]
export const engel = (x, z, y = 0) => { const k = kapiYer(x, z); if (k && y < 5 && direk(k[1], k[2])) return true; const p = .28; for (const q of kati) if (q[2] < 1.5 && x > q[0] - p && x < q[1] + p && z > q[4] - p && z < q[5] + p) return true; return false; };
export const kapali = (x, y, z) => { const k = kapiYer(x, z); if (k && y < 5.6 && direk(k[1], k[2]) && k[2] > 44) return true; for (const q of kati) if (x > q[0] - .12 && x < q[1] + .12 && y > q[2] - .12 && y < q[3] + .12 && z > q[4] - .12 && z < q[5] + .12) return true; return false; };
export const pubda = (x, z) => x > 36 && x < 45 ? PUB.findIndex(p => Math.abs(z - p[1]) < 7) : -1;
export const semt = (x, z) => { const i = pubda(x, z); if (i >= 0) return ['Kanarya Pub', 'Sarı Lacivert Pub', 'Fener Işığı Pub'][i]; if (z < 96 || z > 148) return null; return x > 25 && x < 46 ? 'Pub sokağı' : x < -25 && x > -46 ? 'Köfteciler' : null; };
const kofNok = [...KOF.map(k => [-34.9, k[1]]), ...ARABA.map(([t, u, d]) => { const p = yer(t, u, d); return [p.x, p.z]; })];
export const kofteci = (x, z) => kofNok.some(([a, b], i) => Math.hypot(x - a, z - b) < (i < KOF.length ? 3 : 2.9));
export const barda = (x, z) => pubda(x, z) >= 0 && x > 38.6;
export function cevreKur(sahne, stat) {
  const G = new T.Group(); sahne.add(G); let toh = 41; const rs = () => (toh = toh * 16807 % 2147483647) / 2147483647, L = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
  // toplu çizim: aynı biçimdeki bütün parçalar tek seferde çizilir
  const yig = { k: [], s: [], h: [], p: [] }, E = new T.Euler(), Q = new T.Quaternion(), M = new T.Matrix4();
  const koy = (l, w, h, d, c, x, y, z, ry = 0, rx = 0, rz = 0) => yig[l].push([new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(E.set(rx, ry, rz, 'YXZ')), new T.Vector3(w, h, d)), c]);
  const kt = (...a) => koy('k', ...a), sl = (r, h, c, x, y, z, ...a) => koy('s', r, h, r, c, x, y, z, ...a), isik = (r, c, x, y, z) => koy('p', r, r, r, c, x, y, z), sert = (x, y, z, w, h, d) => kati.push([x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - d / 2, z + d / 2]);
  const duvar = (w, h, d, c, x, y, z) => { kt(w, h, d, c, x, y, z); sert(x, y, z, w, h, d); };
  const pano = (w, h, m, x, y, z, ry, rx = 0) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.set(rx, ry, 0, 'YXZ'); G.add(q); return q; };
  const resim = (w, h, f) => new T.MeshBasicMaterial({ map: doku(tuval(w, h, f)) }), orta = g => { g.textAlign = 'center'; g.textBaseline = 'middle'; };
  const tabela = (s, z, y) => resim(1024, 128, (g, w, h) => { g.fillStyle = z; g.fillRect(0, 0, w, h); g.strokeStyle = y; g.lineWidth = 6; g.strokeRect(7, 7, w - 14, h - 14); rozet(g, 74, h / 2, 48); rozet(g, w - 74, h / 2, 48); g.fillStyle = y; orta(g); sigdir(g, s, w / 2, h * .54, w * .7, 82); });
  // meydan taşı (halı sahanın yeri boş)
  const td = doku(tuval(512, 512, (g, w) => { g.fillStyle = '#8f96a6'; g.fillRect(0, 0, w, w); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const v = 150 + Math.random() * 26 | 0; g.fillStyle = `rgb(${v},${v + 4},${v + 14})`; g.fillRect(j * 128 + (i & 1) * 64 + 2 - (j === 3 && i & 1 ? 0 : 0), i * 64 + 2, 124, 60); if (i & 1 && j === 3) g.fillRect(-64 + 2, i * 64 + 2, 124, 60); } })); td.wrapS = td.wrapT = T.RepeatWrapping;
  const tm = new T.MeshLambertMaterial({ map: td, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), tas = (x0, x1, z0, z1) => { const g = new T.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * (x1 - x0) / 5, u.getY(i) * (z1 - z0) / 5); const q = new T.Mesh(g, tm); q.position.set((x0 + x1) / 2, -.02, (z0 + z1) / 2); G.add(q); };
  tas(-50, 50, 85, 114.5); tas(-50, -23.5, 114.5, 145.5); tas(23.5, 50, 114.5, 145.5); tas(-50, 50, 145.5, 166); tas(-6, 6, -110, -85); tas(103.5, 128, -14, 14); tas(-128, -103.5, -14, 14);
  // ---- kapılar
  const yanM = [-1, 1].map(yn => new T.MeshLambertMaterial({ side: T.DoubleSide, map: doku(tuval(2048, 1360, (g, w, h) => { // u: d 23-44, v: y -1..13.5
    if (yn < 0) { g.translate(w, 0); g.scale(-1, 1); } const X = d => (yn < 0 ? 44.1 - d : d - 23) / 21.1 * w, Y = y => (13.5 - y) / 14.5 * h; g.fillStyle = '#1b3a94'; g.fillRect(0, 0, w, h); for (let i = 0; i < 24; i += 2) { g.fillStyle = '#17307c'; g.fillRect(i * w / 24, 0, w / 24, h); }
    const x0 = X(yn < 0 ? 40 : 25), y0 = Y(yn < 0 ? 0 : YUK), x1 = X(yn < 0 ? 25 : 40), y1 = Y(yn < 0 ? YUK : 0), a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0), m = h / 14.5; g.save(); g.translate(x0, y0); g.rotate(a); g.fillStyle = SARI; g.fillRect(-300, -m * .5, l + 600, m * .16); g.fillRect(-300, -m * 2.42, l + 600, m * .1); g.fillStyle = SARI; orta(g); sigdir(g, yn < 0 ? 'HOŞ GELDİN KANARYA' : 'YİNE BEKLERİZ', l / 2, -m * 1.42, l * .86, m * 1.35); g.restore();
    rozet(g, X(42.3), Y(2.6), m * .95); rozet(g, X(24), Y(YUK + 1.9), m * .8); })) })), tvM = L('#eef1f8', { side: T.DoubleSide, emissive: '#4a506a' });
  const sek = new T.Shape(); sek.moveTo(23, YUK - .5); sek.lineTo(B0, YUK - .5); sek.lineTo(B1, -.3); sek.lineTo(44.1, -.3); sek.lineTo(44.1, 3.9); sek.lineTo(B1, 3.9); sek.lineTo(B0, 13.3); sek.lineTo(23, 13.3); const sg = new T.ShapeGeometry(sek), su = sg.attributes.uv; for (let i = 0; i < su.count; i++) su.setXY(i, (su.getX(i) - 23) / 21.1, (su.getY(i) + 1) / 14.5);
  const kolG = birlestir([0, 1, 2].map(i => [new T.CylinderGeometry(.022, .022, .5, 8).translate(0, .25, 0).rotateX(1).rotateY(i * 2.094), 0])), kolM = L('#eef1f6'), kollar = [];
  for (let t = 0; t < 4; t++) {
    const o = yer(t, 0, 0), ry = Math.atan2(o.nx, o.nz), P = new T.Group(); P.position.set(o.x, 0, o.z); P.rotation.y = ry; G.add(P); // yerel +z dışarı, z = d
    const e = (m, x, y, z, rx = 0, r2 = 0) => { m.position.set(x, y, z); m.rotation.set(rx, r2, 0, 'YXZ'); P.add(m); return m; }, lk = (w, h, d, c, x, y, z, rx = 0) => { const v = new T.Vector3(x, y, z).applyAxisAngle(new T.Vector3(0, 1, 0), ry); kt(w, h, d, c, v.x + o.x, v.y, v.z + o.z, ry, rx); };
    for (const s of [-1, 1]) { const q = new T.Mesh(sg, yanM[s > 0 ? 1 : 0]); q.position.x = s * (KW + .02); q.rotation.y = -Math.PI / 2; P.add(q); lk(.06, .06, 17.7, SARI, s * (KW - .1), 5.95, 32.5, Math.atan2(YUK, 15)); }
    const eg = Math.atan2(9.4, 15), boy = Math.hypot(9.4, 15); e(new T.Mesh(new T.PlaneGeometry(4.9, boy), tvM), 0, 8.6, 32.5, Math.PI / 2 + eg); e(new T.Mesh(new T.PlaneGeometry(4.9, 2), tvM), 0, 13.3, 24, Math.PI / 2); e(new T.Mesh(new T.PlaneGeometry(4.9, 4.1), tvM), 0, 3.9, 42.05, Math.PI / 2);
    for (let i = 0; i < 6; i++) lk(2.6, .06, .3, '#ffffff', 0, tavan(26 + i * 3) - .12, 26 + i * 3, i < 5 ? eg : 0);
    for (let i = 0; i < BAS; i++) { const d = B0 + (i + .5) * (B1 - B0) / BAS, y = YUK - (i + 1) * YUK / BAS; lk(KW * 2, .42, .66, i & 1 ? '#aab1c2' : '#b9c0cf', 0, y - .21, d); lk(KW * 2, .025, .07, SARI, 0, y + .005, d + .28); } lk(KW * 2, .3, 2.05, '#aab1c2', 0, YUK - .16, 24); lk(KW * 2, .1, 4.3, '#9aa2b5', 0, -.045, 42.1);
    for (const u of [-.8, .8]) { lk(.34, 1.05, 1, LACI, u, .52, TUR); lk(.36, .06, 1.02, SARI, u, 1.07, TUR); lk(.16, .02, .22, '#53e08a', u, 1.11, TUR + .3); } for (const s of [-1, 1]) lk(.16, 1.05, 1, LACI, s * 2.32, .52, TUR);
    for (const [u, s] of [[-.98, -1], [.62, -1], [.98, 1]]) { const q = new T.Mesh(kolG, kolM); e(q, u, .92, TUR); q.rotation.set(0, 0, s * 1.05); q.userData.t = t; kollar.push(q); }
    // dış portal
    for (const s of [-1, 1]) { lk(.8, 5.4, 2.2, SARI, s * 2.85, 2.7, 45.1); lk(.82, 5.4, .3, LACI, s * 2.85, 2.7, 46.1); lk(.12, 1, 7, '#dfe4ee', s * 3.4, .5, 50.2); lk(.14, .1, 7, SARI, s * 3.4, 1, 50.2); }
    lk(6.5, 1.5, 2.3, LACI, 0, 4.75, 45.1); lk(7, .16, 3.4, SARI, 0, 5.56, 45.6);
    const ad = TARAF[t].toLocaleUpperCase('tr') + ' KAPISI'; e(new T.Mesh(new T.PlaneGeometry(6.3, 1.3), resim(1260, 260, (g, w, h) => { g.fillStyle = LACI; g.fillRect(0, 0, w, h); yil120(g, 130, h / 2, 112); yil120(g, w - 130, h / 2, 112); g.fillStyle = SARI; orta(g); sigdir(g, ad, w / 2, h * .53, w * .56, 120); })), 0, 4.75, 46.27);
    e(new T.Mesh(new T.PlaneGeometry(4.4, .8), resim(880, 160, (g, w, h) => { g.fillStyle = '#0f7a3d'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; orta(g); sigdir(g, 'ÇIKIŞ', w / 2, h * .54, w * .5, 120); for (const x of [90, w - 90]) { g.beginPath(); g.moveTo(x - 34, 60); g.lineTo(x + 34, 60); g.lineTo(x, 118); g.fill(); } })), 0, 13.15, 22.84, 0, Math.PI);
  }
  // ---- masa, şemsiye
  const masa = (x, z, c, sm = true, y = .74) => { sl(.42, .05, '#f1f3f8', x, y, z); sl(.045, y, '#5a6378', x, y / 2, z); sert(x, .4, z, .6, .8, .6); if (sm) { sl(.03, 1.8, '#e6e9f0', x, 1.6, z); koy('h', 1.7, .62, 1.7, c, x, 2.62, z); } };
  const bardak = (x, y, z) => { sl(.045, .15, '#e9a21d', x, y + .075, z); sl(.047, .035, '#fffaf0', x, y + .165, z); };
  const kisi = [], ek = (x, z, a, c, son = 3, y = 0, b = 1) => kisi.push({ x, z, a, c, son, y, b }), RENK = [SARI, '#142a72', '#ffd400', '#f2f2f2', '#1f3fa6', '#20232e'], bk = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  // ---- pub'lar
  PUB.forEach(([ad, zc], i) => {
    const TG = ['#7a3b26', '#24386f', '#5b4028'][i], AH = ['#8a5a33', '#6d4526', '#9a6a3a'][i];
    kt(9, .08, 14, '#7c5533', 40.5, .0, zc); duvar(.3, 4, 14, AH, 44.95, 2, zc); for (const s of [-1, 1]) { duvar(9.2, 4, .3, AH, 40.5, 2, zc + s * 7); duvar(.35, 4, .5, TG, 36.1, 2, zc + s * 6.8); duvar(.35, 4, .35, TG, 36.1, 2, zc + s * 1.9); duvar(.2, .95, 4.5, TG, 36.1, .47, zc + s * 4.4); kt(.3, .06, 4.6, SARI, 36.1, .97, zc + s * 4.4); }
    duvar(9.4, .3, 14.4, '#3a2a20', 40.5, 4.05, zc); duvar(9.2, 5, 14.3, TG, 40.6, 6.7, zc); kt(9.9, .4, 14.9, '#e9e2d2', 40.5, 9.35, zc);
    for (let j = 0; j < 5; j++) { kt(.12, 1.9, 1.35, '#f3ead6', 35.98, 7.3, zc - 5.4 + j * 2.7); kt(.14, 1.65, 1.1, j % 2 ? '#ffd98a' : '#8fb6dd', 35.95, 7.3, zc - 5.4 + j * 2.7); }
    pano(9.6, 1.2, tabela(ad, [KOYU, SARI, '#10240f'][i], [SARI, LACI, '#ffe98a'][i]), 35.9, 4.9, zc, -Math.PI / 2); kt(.12, 1.32, 9.8, SARI, 35.98, 4.9, zc);
    // bar
    duvar(.8, 1.1, 8.6, '#5e3c20', 42.2, .55, zc); kt(1, .08, 8.9, '#c98f52', 42.2, 1.13, zc); for (let j = 0; j < 3; j++) { kt(.35, .05, 8, '#c98f52', 44.6, 1.2 + j * .5, zc); for (let q = 0; q < 26; q++) sl(.05 + rs() * .02, .24 + rs() * .1, ['#2f7d46', '#8a4b1d', '#d9b13a', '#b8323a', '#dfe9f2'][Math.floor(rs() * 5)], 44.6, 1.37 + j * .5, zc - 3.8 + q * .3); }
    for (let j = 0; j < 3; j++) { sl(.05, .4, '#d8dce6', 42.2, 1.36, zc - .5 + j * .5); kt(.1, .2, .06, SARI, 42.1, 1.6, zc - .5 + j * .5); } for (let j = 0; j < 6; j++) { const z = zc - 3.6 + j * 1.44; sl(.19, .06, SARI, 41.1, .74, z); sl(.03, .72, '#3a3f4d', 41.1, .37, z); if (j % 2) bardak(41.95, 1.17, z); }
    const ek2 = new T.Mesh(new T.PlaneGeometry(4.4, 1.92), stat.ekM); ek2.position.set(44.74, 3.05, zc); ek2.rotation.y = -Math.PI / 2; G.add(ek2); kt(.1, 2.06, 4.54, '#11141d', 44.82, 3.05, zc);
    for (const s of [-1, 1]) { const y2 = new T.Mesh(new T.PlaneGeometry(2.8, 1.22), stat.ekM); y2.position.set(39.2, 2.8, zc + s * 6.82); y2.rotation.y = s > 0 ? Math.PI : 0; G.add(y2); pano(1.5, 1.5, resim(256, 256, (g, w) => { g.fillStyle = LACI; g.fillRect(0, 0, w, w); yil120(g, w / 2, w / 2, w * .47); }), 42.4, 2.5, zc + s * 6.82, s > 0 ? Math.PI : 0); masa(38.4, zc + s * 4.7, 0, false, 1.05); bardak(38.3, 1.08, zc + s * 4.7 + .15); bardak(38.55, 1.08, zc + s * 4.7 - .12); for (let j = 0; j < 3; j++) { const a = j * 2.1 + s, x = 38.4 + Math.cos(a) * .85, z = zc + s * 4.7 + Math.sin(a) * .85; ek(x, z, bk(x, z, 44.7, zc), RENK[Math.floor(rs() * 6)], rs() * .8); } }
    for (let j = 0; j < 5; j++) isik(.09, '#ffe2a0', 38 + (j % 2) * 2, 3.75, zc - 5.2 + j * 2.6);
    ek(43.4, zc - 1.2, -Math.PI / 2, '#20232e', 1.5); ek(43.4, zc + 1.6, -Math.PI / 2, '#20232e', 1.5); for (const z of [-3.6, -.7, 2.2]) ek(41, zc + z, Math.PI / 2, RENK[Math.floor(rs() * 5)], rs() * .8, .06);
    // teras ve ışık dizileri
    for (const [x, z] of [[33.4, -4.6], [33.4, 4.6], [30.3, -4.6], [30.3, 4.6]]) { masa(x, zc + z, (x > 32) === (z > 0) ? SARI : LACI); bardak(x + .14, .77, zc + z); bardak(x - .1, .77, zc + z + .14); for (let j = 0; j < 3; j++) if (rs() < .8) { const a = rs() * .8 + j * 2.1, X = x + Math.cos(a) * .85, Z = zc + z + Math.sin(a) * .85; ek(X, Z, bk(X, Z, x, zc + z), RENK[Math.floor(rs() * 6)]); } }
    for (const s of [-1, 1]) { sl(.05, 3.8, '#3a3f4d', 28.4, 1.9, zc + s * 6.8); for (let j = 0; j <= 14; j++) { const v = j / 14; isik(.055, j & 1 ? '#ffe46a' : '#fff3cf', 28.4 + v * 7.6, 3.75 - Math.sin(v * Math.PI) * .6, zc + s * 6.8); } } for (let j = 1; j < 20; j++) { const v = j / 20; isik(.055, j & 1 ? '#ffe46a' : '#fff3cf', 28.4, 3.75 - Math.sin(v * Math.PI) * .6, zc - 6.8 + v * 13.6); }
  });
  // ---- köfteciler
  const ocak = [], tente = i => new T.MeshLambertMaterial({ side: T.DoubleSide, map: doku(tuval(512, 128, (g, w, h) => { for (let j = 0; j < 16; j++) { g.fillStyle = j & 1 ? (i & 1 ? '#c8262f' : LACI) : (i & 1 ? '#fff' : SARI); g.fillRect(j * 32, 0, 33, h); } })) }), tn = [tente(0), tente(1)];
  const izgara = (x, y, z, ry, w = 1.7) => { kt(w, .16, .62, '#2b2e36', x, y, z, ry); kt(w - .14, .03, .48, '#ff5a1c', x, y + .085, z, ry); const c = Math.cos(ry), s = Math.sin(ry); for (let i = 0; i < 9; i++) kt(.025, .02, .56, '#9aa0ad', x + c * (i - 4) * w / 9.5, y + .125, z - s * (i - 4) * w / 9.5, ry); for (let i = 0; i < 12; i++) { const a = (i % 6 - 2.5) * w / 7, b = i < 6 ? -.13 : .13; koy('s', .075, .045, .055, i % 5 ? '#6b3219' : '#8f4a24', x + c * a + s * b, y + .15, z - s * a + c * b); } ocak.push([x, y + .2, z]); };
  const menu = resim(512, 384, (g, w, h) => { g.fillStyle = '#17231b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c98f52'; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16); orta(g); g.fillStyle = SARI; sigdir(g, 'KÖFTE EKMEK', w / 2, 84, 430, 66); g.fillStyle = '#fff'; ['Yarım ekmek', 'Çeyrek ekmek', 'Közlenmiş biber', 'Ayran, turşu suyu'].forEach((s, i) => sigdir(g, s, w / 2, 160 + i * 54, 420, 38, 700)); });
  KOF.forEach(([ad, zc], i) => {
    const c = ['#d8c49c', '#b8463c', '#e8e2d4', '#36539f', '#c98f52'][i]; kt(5.4, .08, 7.4, '#a7a9ad', -38.4, 0, zc); duvar(.25, 3.4, 7.4, c, -41, 1.7, zc); for (const s of [-1, 1]) duvar(5, 3.4, .25, c, -38.5, 1.7, zc + s * 3.6); duvar(5.6, .25, 7.8, '#3b3f4b', -38.5, 3.5, zc);
    duvar(.8, 1, 6.9, '#f1f3f8', -36.3, .5, zc); kt(.95, .07, 7, '#8d95a8', -36.3, 1.03, zc); kt(.05, .5, 6.9, i & 1 ? '#c8262f' : LACI, -35.88, .5, zc);
    const a = new T.Mesh(new T.PlaneGeometry(7.6, 2.5), tn[i & 1]); a.position.set(-34.95, 3.05, zc); a.rotation.set(-Math.PI / 2 + .38, Math.PI / 2, 0, 'YXZ'); G.add(a); pano(7.2, .95, tabela(ad, i & 1 ? '#c8262f' : LACI, i & 1 ? '#fff' : SARI), -35.6, 4.1, zc, Math.PI / 2); kt(.1, 1.05, 7.3, '#3b3f4b', -35.68, 4.1, zc);
    izgara(-36.35, 1.12, zc - 1.7, Math.PI / 2); pano(2.4, 1.7, menu, -40.84, 2, zc + 1.7, Math.PI / 2); for (let j = 0; j < 5; j++) { kt(.24, .13, .52, '#d9a55c', -36.3, 1.13, zc + .5 + j * .32); kt(.12, .05, .46, '#6b3219', -36.3, 1.2, zc + .5 + j * .32); } sl(.17, .3, '#b9d36a', -36.35, 1.22, zc + 2.7); isik(.12, '#fff0c0', -37.6, 3.2, zc - 1.6); isik(.12, '#fff0c0', -37.6, 3.2, zc + 1.6);
    ek(-37.4, zc - 1.7, Math.PI / 2, '#ffffff', 1.5); ek(-37.5, zc + 1.4, Math.PI / 2, i & 1 ? '#c8262f' : SARI, 1.5); for (let j = 0; j < 3; j++) if (rs() < .85) ek(-35 + j * .85, zc + 2.3 + rs() * .3, -Math.PI / 2, RENK[Math.floor(rs() * 6)]);
    for (const z of [-2.2, 1.9]) { masa(-30.6, zc + z, i & 1 ? SARI : LACI); kt(.2, .08, .34, '#d9a55c', -30.5, .81, zc + z); for (let j = 0; j < 2; j++) { const w = rs() + j * 2.6, X = -30.6 + Math.cos(w) * .85, Z = zc + z + Math.sin(w) * .85; ek(X, Z, bk(X, Z, -30.6, zc + z), RENK[Math.floor(rs() * 6)]); } }
  });
  ARABA.forEach(([t, u, d], i) => { const p = yer(t, u, d), ry = Math.atan2(p.nx, p.nz), c = Math.cos(ry), s = Math.sin(ry), q = (x, z) => [p.x + c * x + s * z, p.z - s * x + c * z], b = (w, h, dd, r, x, y, z) => { const [X, Z] = q(x, z); kt(w, h, dd, r, X, y, Z, ry); };
    b(2.4, .75, 1, i & 1 ? '#c8262f' : SARI, 0, .75, 0); b(2.5, .08, 1.1, '#e9ecf2', 0, 1.15, 0); for (const x of [-.8, .8]) { const [X, Z] = q(x, .52); sl(.3, .08, '#20232e', X, .3, Z, ry, Math.PI / 2); } for (const x of [-1.15, 1.15]) b(.05, 1.4, .05, '#dfe4ee', x, 1.85, 0); const [gx, gz] = q(-.3, 0); izgara(gx, 1.24, gz, ry, 1.4); const m = new T.Mesh(new T.PlaneGeometry(2.9, 1.7), tn[i & 1]); m.position.set(p.x, 2.6, p.z); m.rotation.set(-Math.PI / 2 + .12, ry, 0, 'YXZ'); G.add(m); pano(2.4, .5, tabela('KÖFTE EKMEK', LACI, SARI), ...(() => { const [X, Z] = q(0, .53); return [X, .76, Z]; })(), ry);
    const yan = t % 2; sert(p.x, .7, p.z, yan ? 1.1 : 2.5, 1.4, yan ? 2.5 : 1.1); const [vx, vz] = q(0, -1); ek(vx, vz, ry, '#ffffff', 1.5); for (let j = 0; j < 3; j++) { const [X, Z] = q(-.6 + j * .75, 1.5 + rs() * .4); ek(X, Z, ry + Math.PI, RENK[Math.floor(rs() * 6)]); } });
  // yığınları kur
  const geo = { k: new T.BoxGeometry(1, 1, 1), s: new T.CylinderGeometry(1, 1, 1, 14), h: new T.ConeGeometry(1, 1, 8, 1, true), p: new T.SphereGeometry(1, 10, 8) }, C = new T.Color();
  for (const a in yig) { const bol = new Map(); for (const v of yig[a]) { const e = v[0].elements, b = e[14] > 86 && Math.abs(e[12]) < 60 ? (e[12] > 20 ? 'd' : e[12] < -20 ? 'b' : 'o') : Math.round(Math.atan2(e[12], e[14]) * 2 / Math.PI); if (!bol.has(b)) bol.set(b, []); bol.get(b).push(v); } for (const l of bol.values()) { const m = new T.InstancedMesh(geo[a], a === 'p' ? new T.MeshBasicMaterial() : L('#fff', { side: a === 'h' ? T.DoubleSide : T.FrontSide }), l.length); l.forEach(([x, c], i) => { m.setMatrixAt(i, x); m.setColorAt(i, C.set(c)); }); m.computeBoundingSphere(); G.add(m); } }
  // ---- insanlar: duranlar ve kapıya yürüyenler
  const YN = 54, tum = kisi.length + YN, aR = new Float32Array(tum * 2), aF = new Float32Array(tum * 3), aT = new Float32Array(tum * 3), fz = stat.figur.clone(), ten = ['#f0c6a4', '#dba67a', '#b97b4c', '#7a4a2a'];
  const yolcu = Array.from({ length: YN }, (_, i) => { const kol = i % 9, s = i & 1 ? 1 : -1, y = (rs() - .5) * 1.4, l = (i % 3 - 1) * 1.55; const n = kol < 6 ? [[s * (26 + rs() * 1.4), 164], [s * (25.6 + rs() * 1.6), 112], [s * (6 + rs() * 5), 100], [l, 91.5], [l, 80]] : kol === 8 ? [[s * 30 + y * 5, -112], [l + y, -96], [l, -91], [l, -80]] : [[(kol === 6 ? 1 : -1) * 132, s * 34 + y * 8], [(kol === 6 ? 1 : -1) * 113, l + s * 3], [(kol === 6 ? 1 : -1) * 109, l], [(kol === 6 ? 1 : -1) * 98.5, l]]; const u = [0]; for (let j = 1; j < n.length; j++) u.push(u[j - 1] + Math.hypot(n[j][0] - n[j - 1][0], n[j][1] - n[j - 1][1])); return { n, u, s: rs() * u[u.length - 1], v: 1.15 + rs() * .7, f: rs() * 6 }; });
  for (let i = 0; i < tum; i++) { const k = kisi[i]; aR.set([k && k.son < 3 ? (k.son > 1 ? 1.55 : k.son) : i % 2 ? 3 : 3.1, k && k.son < 1 ? .3 : -9], i * 2); C.set(k ? k.c : RENK[Math.floor(rs() * 6)]).toArray(aF, i * 3); C.set(ten[Math.floor(rs() * rs() * 4)]).toArray(aT, i * 3); }
  for (const [a, d, b] of [['aR', aR, 2], ['aF', aF, 3], ['aT', aT, 3]]) fz.setAttribute(a, new T.InstancedBufferAttribute(d, b));
  const im = new T.InstancedMesh(fz, stat.sm, tum), P = new T.Vector3(), O = new T.Vector3(1, 1, 1); im.frustumCulled = false; G.add(im); const kur = (i, x, y, z, a, e = 0) => im.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(0, a, e, 'YXZ')), O)); kisi.forEach((k, i) => kur(i, k.x, k.y, k.z, k.a));
  let dum = 0; const don = [0, 0, 0, 0];
  return {
    G, turnike(t) { don[t] = 1; },
    oyna(dt, { ic, faz, par, pos, kam }) {
      G.visible = !ic; if (ic) return; const t = zaman.value, yon = faz === 'son' ? -1 : 1;
      const uz = Math.abs(kam.x) < 90 && Math.abs(kam.z) < 74 && kam.y < 31; im.visible = !uz; // içerideyken sokak görünmez
      if (!uz) { yolcu.forEach((y, i) => { const T_ = y.u[y.u.length - 1]; y.s = (y.s + dt * y.v * yon + T_) % T_; let j = 1; while (y.u[j] < y.s) j++; const k = (y.s - y.u[j - 1]) / (y.u[j] - y.u[j - 1]), a = y.n[j - 1], b = y.n[j], f = t * 5.4 * y.v + y.f; kur(kisi.length + i, a[0] + (b[0] - a[0]) * k, Math.abs(Math.sin(f)) * .055, a[1] + (b[1] - a[1]) * k, Math.atan2((b[0] - a[0]) * yon, (b[1] - a[1]) * yon), Math.sin(f) * .045); }); im.instanceMatrix.needsUpdate = true;
        for (dum = Math.min(dum + dt * 16, 3); dum > 1; dum--) { const o = ocak[Math.floor(Math.random() * ocak.length)]; if (Math.hypot(o[0] - pos.x, o[2] - pos.z) < 75) par.ekle(o[0] + (Math.random() - .5), o[1] + .15, o[2] + (Math.random() - .5), .25 + Math.random() * .3, .9 + Math.random() * .6, (Math.random() - .5) * .3, '#c9ccd4', 2.6, 0); } }
      kollar.forEach(q => { const z = don[q.userData.t]; q.rotateY(z * dt * 7); }); don.forEach((v, i) => { don[i] = Math.max(0, v - dt * 1.4); });
    }
  };
}
