// Forma dolabı. Sezon formaları desen ve renk olarak yorumlanmıştır; üretici ve sponsor logosu yoktur.
import * as T from 'three';
import { SARI, LACI, KOYU, tuval, doku, rozet, sigdir } from './doku.js';
const N = '#16204d', S = '#f5e63c', M = '#1f57b5', B = '#f7f7f4', A = '#d9c488';
// n: çevredeki toplam çubuk (çift), ortadaki çubuk ilk renktir
const cub = (a, b, n, c) => (g, w, h) => { for (let j = -n / 2; j < n / 2; j++) { const x = w / 2 + (j - .5) * w / n; g.fillStyle = j & 1 ? b : a; g.fillRect(x, 0, w / n + 1, h); if (j === -n / 2) g.fillRect(x + w, 0, w / n + 1, h); if (c) { g.fillStyle = c; g.fillRect(x - w / n * .09, 0, w / n * .18, h); } } };
const duz = a => (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); };
const hal = (a, b, n) => (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = i & 1 ? b : a; g.fillRect(0, i * h / n, w, h / n + 1); } };
const yan = (c, e = .05) => (g, w, h) => { g.fillStyle = c; for (const x of [.25, .75]) g.fillRect((x - e / 2) * w, 0, e * w, h); };
const yay = (c, e = .06) => (g, w, h) => { g.fillStyle = c; for (const s of [-1, 1]) { const x = w / 2 + s * w * .25; g.beginPath(); g.moveTo(x - s * w * .11, 0); g.quadraticCurveTo(x - s * w * .05, h * .5, x - s * e * w * .4, h); g.lineTo(x + s * e * w * .5, h); g.lineTo(x + s * w * .03, 0); g.fill(); } };
const roba = (c, y) => (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h * y); };
const bant = (c, y, k) => (g, w, h) => { g.fillStyle = c; g.fillRect(0, h * y, w, h * k); };
const coz = (...f) => (g, w, h) => f.forEach(q => q(g, w, h));
const sac = (n, f) => (g, w, h) => { let t = 11; const r = () => (t = t * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { g.save(); g.translate(r() * w, r() * h); g.rotate(r() * 6.3); f(g, r, w); g.restore(); } };
const tuy = c => (g, r) => { g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 7, 21, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -18); g.lineTo(0, 24); g.stroke(); };
const leke = (...c) => (g, r) => { g.fillStyle = c[Math.floor(r() * c.length)]; g.beginPath(); g.moveTo(0, 0); for (let i = 0; i < 5; i++) g.lineTo((r() - .5) * 70, (r() - .5) * 46); g.fill(); };
export function yildiz(g, x, y, R, d = -Math.PI / 2) { g.beginPath(); for (let i = 0; i < 10; i++) { const q = i & 1 ? R * .382 : R, a = d + i * Math.PI / 5; g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } g.closePath(); g.fill(); }
// [ad, alt yazı, gövde, kol (renk ya da [iki renk]), yaka [tip, renk], şort, seçenek]
const K = [
  ['Çubuklu', 'Tribün klasiği', cub(SARI, LACI, 16), LACI, ['v', LACI], LACI],
  ['Lacivert', 'Sade', duz(LACI), LACI, ['v', SARI], LACI],
  ['Sarı', 'Sade', duz(SARI), SARI, ['v', LACI], LACI],
  ['Beyaz', 'Çift şeritli', coz(duz(B), bant(SARI, .3, .05), bant(LACI, .36, .05)), B, ['v', LACI], B],
  ['Geniş çubuklu', 'Kalın çubuk', cub(LACI, SARI, 8), LACI, ['v', SARI], LACI],
  ['Yarım yarım', 'İki renk, tek forma', coz(duz(SARI), (g, w, h) => { g.fillStyle = LACI; g.fillRect(w / 2, 0, w / 2, h); }), SARI, ['v', LACI], LACI],
  ['Göğüs şeritli', 'Lacivert üstüne sarı', coz(duz(LACI), bant(SARI, .34, .2)), LACI, ['polo', SARI], LACI],
  ['Siyah', 'Kaleci siyahı', coz(duz('#15161c'), bant(SARI, .3, .05), bant('#3553b8', .36, .05)), '#15161c', ['v', SARI], '#15161c'],
  ['120. Yıl', '1907 - 2027', cub('#1d43a3', '#eee23a', 14), ['#1d43a3', '#eee23a'], ['polo', '#1a3a8f'], B, { uzun: 1, ense: '120' }],
  ['100. Yıl altın', '2006-07', coz(duz(A), sac(150, (g, r) => { g.fillStyle = r() > .5 ? 'rgba(255,245,205,.28)' : 'rgba(120,95,40,.2)'; g.fillRect(-8, -10, 16, 20); }), yay(N, .07)), A, ['polo', N], N, { ense: '1907-2007' }],
  ['100. Yıl çubuklu', '2006-07', cub(N, S, 16), [N, S], ['polo', N], B, { ense: '100' }],
  ["70'lerin sarısı", "1970'ler", duz('#f2b92c'), '#f2b92c', ['v', N], '#1c3f97'],
  ["90'ların başı", "1990'lar", cub(M, S, 12), [M, S], ['polo', B], S],
  ['Şampiyon 95-96', '1995-96', cub(N, S, 16), [N, S], ['polo', B], B],
  ['Mavi raglan', '2001-02', coz(duz(M), yay(S, .09)), M, ['polo', S], M],
  ['Yıldızlı', '2001-02', coz(duz(B), (g, w) => { g.fillStyle = M; for (const [x, y] of [[.44, 30], [.5, 62], [.41, 92], [.55, 96], [.46, 128], [.6, 140], [.39, 160], [.52, 172], [.45, 206], [.58, 212], [.05, 60], [.95, 90], [.02, 150], [.93, 180], [.1, 200]]) yildiz(g, x * w, y, 10); }, yan(S, .05), yan(M, .02)), M, ['v', M], B],
  ['Mavi çubuklu', '2002-03', cub(M, S, 16), M, ['polo', M], M],
  ['2004-05 çubuklu', '2004-05', coz(cub(N, S, 10), roba(S, .1)), S, ['v', N], B],
  ['Kadıköy çubuğu', '2005-06', cub(N, S, 18), N, ['v', S], B],
  ['Gümüş geçişli', '2005-06', coz(duz('#1c2a60'), (g, w, h) => { const a = g.createLinearGradient(w * .27, 0, w * .62, h * .8); a.addColorStop(0, 'rgba(225,230,240,0)'); a.addColorStop(.35, 'rgba(225,230,240,.85)'); a.addColorStop(.75, 'rgba(225,230,240,0)'); g.fillStyle = a; g.fillRect(w * .25, 0, w * .5, h); }), '#1c2a60', ['v', '#c9d0de'], '#1c2a60'],
  ['Avrupa gecesi', '2007-08', coz(cub(S, N, 14), yay(N, .1)), N, ['v', S], N],
  ['Turkuaz', '2007-08', coz(duz('#86cde0'), yan('#6db9d0', .06)), '#86cde0', ['v', N], '#86cde0'],
  ['Papatya', '2007-08', coz(cub(B, '#f6ea62', 12)), '#f6ea62', ['v', B], B],
  ['Göğüs bantlı', '2008-09', coz(duz(B), bant(N, .2, .05), bant(S, .25, .09), bant(N, .34, .05)), B, ['polo', B], B],
  ['Arma filigranlı', '2009-10', coz(duz('#4a5468'), (g, w, h) => { g.strokeStyle = 'rgba(20,28,48,.5)'; g.lineWidth = 5; for (const r of [78, 58]) { g.beginPath(); g.arc(w / 2, h * .5, r, 0, 7); g.stroke(); } }), '#4a5468', ['polo', '#4a5468'], '#4a5468'],
  ['Şampiyon 10-11', '2010-11', coz(cub(S, N, 18), roba(N, .06), yan(S, .07)), N, ['v', N], N],
  ['Lacivert robalı', '2012-13', coz(duz(B), roba(N, .28), bant(S, .28, .025)), B, ['v', B], B],
  ['Şampiyon 13-14', '2013-14', (g, w, h) => { const n = 7; for (let i = 0; i < n * 2; i++) { const x = i * w / (n * 2), e = w / (n * 2), a = g.createLinearGradient(x, 0, x + e, 0); a.addColorStop(0, N); a.addColorStop(.3, S); a.addColorStop(.7, S); a.addColorStop(1, N); g.fillStyle = a; g.fillRect(x, 0, e + 1, h); } }, N, ['v', S], B],
  ['Reklamsız', '2014-15', cub(N, S, 14), [S, N], ['v', N], N],
  ['İnce çizgili', '2014-15', coz(duz(B), (g, w, h) => { g.fillStyle = N; for (let i = 0; i < 24; i++) g.fillRect((i + .5) * w / 24, 0, 2.5, h); }), B, ['polo', N], B],
  ['Buz mavisi', '2015-16', coz(hal('#e4e2e8', '#93cbe8', 17), roba('#e4e2e8', .17)), '#e4e2e8', ['v', '#e4e2e8'], '#e4e2e8'],
  ['Zümrüt', '2017-18', coz(duz('#2d6357'), (g, w, h) => { g.lineWidth = 13; for (let i = -1; i < 9; i++) { g.strokeStyle = i & 1 ? 'rgba(80,150,130,.45)' : 'rgba(15,60,50,.4)'; g.beginPath(); g.moveTo(w * .25, i * 34); g.lineTo(w / 2, i * 34 + 48); g.lineTo(w * .75, i * 34); g.stroke(); } }, yan(S, .008)), '#2d6357', ['v', '#2d6357'], '#2d6357'],
  ['Dev çubuk', '2018-19', cub(S, '#262c55', 8), ['#262c55', S], ['v', S], B],
  ['Halkalı', '2018-19', hal('#f2ea85', B, 12), ['#f2ea85', B], ['v', B], B],
  ['Kum fırtınası', '2020-21', coz(duz('#c4b697'), sac(60, leke('#b3a482', '#d3c7ab'))), '#c4b697', ['v', N], '#c4b697'],
  ['Yazılı lacivert', '2021-22', coz(duz('#1a2652'), bant(S, .27, .025), bant(S, .42, .025), (g, w, h) => { g.fillStyle = S; g.textAlign = 'center'; g.textBaseline = 'middle'; sigdir(g, 'FENERBAHÇE', w / 2, h * .362, w * .24, 32); }), '#1a2652', ['v', '#1a2652'], '#1a2652', { rozetY: .16 }],
  ['Üç renkli çubuk', '2022-23', cub(S, '#2c3566', 14, B), ['#2c3566', S], ['v', B], '#2c3566'],
  ['Kanarya tüyü', '2022-23', coz(duz(B), sac(46, tuy('#f3e33f'))), B, ['v', '#2c3566'], '#2c3566'],
  ['Satranç', '2022-23', (g, w, h) => { for (let x = 0; x < 16; x++) for (let y = 0; y < 8; y++) { g.fillStyle = x + y & 1 ? '#2b3860' : '#36466f'; g.fillRect(x * w / 16, y * h / 8, w / 16 + 1, h / 8 + 1); } }, '#2b3860', ['v', S], '#2b3860'],
  ['Çubuklu 23-24', '2023-24', cub(N, S, 12), B, ['v', B], N],
  ['Sarı kanarya', '2023-24', coz(duz('#f4e445'), (g, w, h) => { g.strokeStyle = 'rgba(190,160,20,.6)'; g.lineWidth = 2; for (let y = 0; y < 11; y++) for (let x = 0; x < 21; x++) { g.beginPath(); g.arc((x + (y & 1) / 2) * w / 20, y * 25, w / 40, 0, Math.PI); g.stroke(); } }), '#f4e445', ['v', N], N],
  ['Gece kanaryası', '2023-24', coz(duz('#0d0f1d'), sac(60, leke('#171b33', '#1f2540', '#11142a'))), '#0d0f1d', ['v', S], N],
  ['Tek kalın çubuk', '2024-25', coz(cub(N, S, 8), yan(N, .05)), S, ['v', S], N],
  ['Çapraz çizgili', '2024-25', coz(duz(B), (g, w, h) => { g.lineWidth = 5; g.strokeStyle = '#8ec6dd'; for (let i = -6; i < 24; i++) { g.beginPath(); g.moveTo(i * w / 18, h); g.lineTo(i * w / 18 + h, 0); g.stroke(); } }), B, ['v', N], B],
  ['Çubuklu 25-26', '2025-26', coz(cub(N, S, 16), roba(N, .07)), [S, N], ['v', N], N],
  ['Lacivert altın', '2025-26', cub('#1f2c68', '#1a2456', 16), '#1a2456', ['v', '#b99a68'], '#1a2456', { rozet: '#b99a68' }],
];
export const FORMALAR = K.map(k => k[0]), MISAFIR = 99;
export const FORMA_GRUP = [['Özel yıllar', [8, 9, 10]], ['Damga vuranlar', [13, 16, 18, 25, 27, 39, 44]], ["90'lar ve 2000'ler", [11, 12, 14, 15, 17, 19, 20, 21, 22, 23, 24]], ["2010'lar", [26, 28, 29, 30, 31, 32, 33]], ["2020'ler", [34, 35, 36, 37, 38, 40, 41, 42, 43, 45]], ['Klasikler', [0, 1, 2, 3, 4, 5, 6, 7]]];
const mis = ['Misafir', '', duz('#e9ecf2'), '#e9ecf2', ['v', '#8d95a8'], '#dcdfe6', { rozetsiz: 1 }];
export const forma = f => f === MISAFIR ? mis : K[f] || K[0];
export function govdeCiz(g, w, h, f, no) {
  const [, , ciz, , , , o = {}] = forma(f); g.save(); ciz(g, w, h); g.restore();
  if (!o.rozetsiz) rozet(g, w * .578, h * (o.rozetY || .2), w * .034);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (o.ense) { g.fillStyle = KOYU; for (const x of [0, w]) { g.fillRect(x - 44, 4, 88, 26); } g.fillStyle = '#fff'; for (const x of [0, w]) sigdir(g, o.ense, x, 18, 76, 20); }
  if (no) { g.fillStyle = '#fff'; g.strokeStyle = KOYU; g.lineWidth = 11; g.lineJoin = 'round'; g.font = `900 ${h * .5}px Archivo, "Arial Black", sans-serif`; for (const x of [0, w]) { g.strokeText(no, x, h * .56); g.fillText(no, x, h * .56); } }
}
const kf = new Map(), kk = new Map(), ko = new Map();
export function formaDoku(f, no) {
  const a = f + '|' + (no || ''); if (!kf.has(a)) { const t = doku(tuval(512, 256, (g, w, h) => govdeCiz(g, w, h, f, no))); t.wrapS = T.RepeatWrapping; t.offset.x = .5; kf.set(a, t); } return kf.get(a);
}
const kolCiz = (g, w, h, k) => { const c = Array.isArray(k) ? k : [k, k]; for (let i = 0; i < 6; i++) { g.fillStyle = c[i & 1]; g.fillRect(i * w / 6, 0, w / 6 + 1, h); } };
export function kolMalzeme(f) { if (!kk.has(f)) { const k = forma(f)[3]; kk.set(f, new T.MeshLambertMaterial(Array.isArray(k) ? { map: doku(tuval(96, 8, (g, w, h) => kolCiz(g, w, h, k))) } : { color: k })); } return kk.get(f); }
// Dolap görünümü: önden forma
export function onizle(f) {
  if (!ko.has(f)) ko.set(f, tuval(240, 200, (g, w, h) => {
    const [, , , kol, [tip, yk], , o = {}] = forma(f), gv = tuval(512, 256, (q, a, b) => govdeCiz(q, a, b, f)); g.lineJoin = 'round';
    for (const s of [-1, 1]) { g.save(); g.translate(w / 2 + s * 48, 26); g.rotate(-s * (o.uzun ? .3 : .62)); g.beginPath(); g.roundRect(-17, -4, 36, o.uzun ? 142 : 74, 5); g.clip(); kolCiz(g.translate(-17, -4) || g, 36, 150, kol); g.restore(); }
    g.save(); g.beginPath(); g.moveTo(66, 24); g.quadraticCurveTo(w / 2, 6, 174, 24); g.lineTo(172, 188); g.quadraticCurveTo(w / 2, 196, 68, 188); g.closePath(); g.clip(); g.drawImage(gv, 134, 0, 244, 256, 66, 12, 108, 182);
    const d = g.createLinearGradient(66, 0, 174, 0); d.addColorStop(0, 'rgba(0,0,20,.3)'); d.addColorStop(.25, 'rgba(0,0,0,0)'); d.addColorStop(.75, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(0,0,20,.3)'); g.fillStyle = d; g.fillRect(60, 0, 120, 200); g.restore();
    g.fillStyle = '#0a1230'; g.beginPath(); g.ellipse(w / 2, 17, 20, 9, 0, 0, 7); g.fill(); g.strokeStyle = yk; g.lineWidth = 6; g.beginPath(); g.moveTo(98, 14); tip === 'v' ? (g.lineTo(w / 2, 36), g.lineTo(142, 14)) : g.quadraticCurveTo(w / 2, 34, 142, 14); g.stroke();
    if (tip === 'polo') { g.fillStyle = yk; g.strokeStyle = 'rgba(0,0,30,.35)'; g.lineWidth = 1.5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w / 2 + s * 24, 8); g.lineTo(w / 2 + s * 2, 27); g.lineTo(w / 2 + s * 17, 42); g.lineTo(w / 2 + s * 33, 18); g.closePath(); g.fill(); g.stroke(); } }
  }));
  const c = tuval(240, 200, () => { }); c.getContext('2d').drawImage(ko.get(f), 0, 0); return c;
}
