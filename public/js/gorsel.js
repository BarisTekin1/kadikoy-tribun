// Çizim kütüphanesi: bayraklar, pankartlar, dev bayraklar, koreografiler
import * as T from 'three';
import { SARI, LACI, KOYU, tuval, doku, rozet, yil120, sigdir } from './doku.js';
import { yildiz } from './forma.js';
const KIR = '#e30a17', sab = (x, a, b) => Math.max(a, Math.min(b, x));
const yaz = (g, s, x, y, en, px, c, k) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (k) { g.strokeStyle = k; g.lineWidth = px * .16; const f = g.fillText; g.font = `900 ${px}px Archivo, "Arial Black", sans-serif`; const w = g.measureText(s).width; if (w > en) g.font = `900 ${px * en / w}px Archivo, "Arial Black", sans-serif`; g.strokeText(s, x, y); } g.fillStyle = c; sigdir(g, s, x, y, en, px); };
export function kanarya(g, x, y, s, c = SARI, goz = KOYU) { // s: yükseklik
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.fillStyle = c;
  g.beginPath(); g.moveTo(-62, 38); g.lineTo(-20, 8); g.quadraticCurveTo(-14, -26, 12, -34); g.quadraticCurveTo(20, -50, 38, -46); g.quadraticCurveTo(54, -42, 53, -26); g.quadraticCurveTo(50, 26, 6, 34); g.quadraticCurveTo(-18, 36, -26, 28); g.lineTo(-56, 48); g.closePath(); g.fill();
  g.fillStyle = '#f08a1c'; g.beginPath(); g.moveTo(52, -36); g.lineTo(70, -28); g.lineTo(52, -22); g.fill(); g.strokeStyle = '#f08a1c'; g.lineWidth = 4; for (const a of [6, 18]) { g.beginPath(); g.moveTo(a, 32); g.lineTo(a + 2, 48); g.stroke(); }
  g.fillStyle = goz; g.beginPath(); g.arc(38, -31, 4.5, 0, 7); g.fill(); g.beginPath(); g.moveTo(-34, 12); g.quadraticCurveTo(-4, -22, 24, -8); g.quadraticCurveTo(16, 18, -34, 12); g.fill(); g.restore();
}
export function fener(g, x, y, s, isik = true) {
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100);
  if (isik) { g.fillStyle = 'rgba(255,240,140,.5)'; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(0, -36); g.lineTo(e * 190, -66); g.lineTo(e * 190, -14); g.fill(); } }
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-10, -26); g.lineTo(10, -26); g.lineTo(18, 48); g.lineTo(-18, 48); g.fill(); g.fillStyle = LACI; for (const [a, b] of [[-14, 0], [14, 28]]) { const q = i => 10 + (i + 26) / 74 * 8; g.beginPath(); g.moveTo(-q(a), a); g.lineTo(q(a), a); g.lineTo(q(b), b); g.lineTo(-q(b), b); g.fill(); }
  g.fillStyle = SARI; g.fillRect(-8, -42, 16, 14); g.fillStyle = KOYU; g.fillRect(-14, -29, 28, 5); g.beginPath(); g.moveTo(-12, -42); g.lineTo(0, -53); g.lineTo(12, -42); g.fill(); g.restore();
}
export function kalp(g, x, y, s, c) { g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.fillStyle = c; g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(-80, -10, -42, -62, 0, -24); g.bezierCurveTo(42, -62, 80, -10, 0, 46); g.fill(); g.restore(); }
export function yaprak(g, x, y, s, c = '#1d8a45') { g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.fillStyle = c; g.beginPath(); g.moveTo(0, 48); for (const e of [1, -1]) for (let i = 0; i < 4; i++) { const k = e > 0 ? i : 3 - i, w = [16, 27, 25, 15][k], v = 32 - k * 20; g.quadraticCurveTo(e * w * 1.6, v, e * w * .5, v - e * 12); if (e > 0 && i === 3) g.quadraticCurveTo(0, -60, -w * .5, v - 10); } g.closePath(); g.fill(); g.restore(); }
function turk(g, w, h) { // resmî oranlar: yükseklik G
  const G = Math.min(h, w / 1.5), x = (w - G * 1.5) / 2, y = h / 2; g.fillStyle = KIR; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + G * .5, y, G * .25, 0, 7); g.fill(); g.fillStyle = KIR; g.beginPath(); g.arc(x + G * .5625, y, G * .2, 0, 7); g.fill(); g.fillStyle = '#fff'; yildiz(g, x + G * .8208, y, G * .125, Math.PI);
}
const zem = (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); }, dik = (g, w, h, n, a = LACI, b = SARI) => { for (let i = 0; i < n; i++) { g.fillStyle = i & 1 ? b : a; g.fillRect(i * w / n, 0, w / n + 1, h); } }, yat = (g, w, h, n, a = LACI, b = SARI) => { for (let i = 0; i < n; i++) { g.fillStyle = i & 1 ? b : a; g.fillRect(0, i * h / n, w, h / n + 1); } };
const gece = (g, w, h) => { const a = g.createLinearGradient(0, 0, 0, h); a.addColorStop(0, KOYU); a.addColorStop(1, '#2a4bb0'); g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 26; i++) yildiz(g, (i * 97.3 % 100) / 100 * w, (i * 37.7 % 55) / 100 * h, h * .012); g.fillStyle = '#123a86'; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 12; i++) g.lineTo(i * w / 12, h * (.83 + (i & 1) * .035)); g.lineTo(w, h); g.fill(); };
export const BAYRAKLAR = ['Rozetli', '1907', 'Dikey çubuklu', 'Kanarya', 'Deniz feneri', 'Meşe yaprağı', 'Türkiye', '120. yıl', 'Damalı', 'Kalpli'];
const BC = [
  (g, w, h) => { yat(g, w, h, 5); rozet(g, w / 2, h / 2, h * .36); },
  (g, w, h) => { zem(g, w, h, LACI); g.fillStyle = SARI; g.fillRect(0, 0, w, h * .1); g.fillRect(0, h * .9, w, h * .1); yaz(g, '1907', w / 2, h * .53, w * .86, h * .62, SARI); },
  (g, w, h) => dik(g, w, h, 10),
  (g, w, h) => { zem(g, w, h, LACI); kanarya(g, w * .48, h * .5, h * .78); },
  (g, w, h) => { gece(g, w, h); fener(g, w / 2, h * .5, h * .92); },
  (g, w, h) => { zem(g, w / 2, h, SARI); g.fillStyle = LACI; g.fillRect(w / 2, 0, w / 2, h); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, h * .36, 0, 7); g.fill(); yaprak(g, w / 2, h / 2, h * .62); },
  turk,
  (g, w, h) => { zem(g, w, h, LACI); yil120(g, w / 2, h / 2, h * .46); },
  (g, w, h) => { const n = Math.round(w / h * 6); for (let x = 0; x < n; x++) for (let y = 0; y < 6; y++) { g.fillStyle = x + y & 1 ? SARI : LACI; g.fillRect(x * w / n, y * h / 6, w / n + 1, h / 6 + 1); } },
  (g, w, h) => { zem(g, w, h, LACI); kalp(g, w / 2, h * .5, h * .95, SARI); yaz(g, 'FB', w / 2, h * .46, h * .5, h * .26, LACI); },
];
const bk = new Map(); export const bayrakDoku = i => { if (!bk.has(i)) bk.set(i, doku(tuval(768, 512, (g, w, h) => BC[i](g, w, h)))); return bk.get(i); };
// Tribünde sallanan büyük bayraklar: hepsi armalı ya da 120. yıl amblemli
const TB = [
  (g, w, h) => { zem(g, w, h, SARI); rozet(g, w / 2, h / 2, h * .43); },
  (g, w, h) => { zem(g, w, h, LACI); yil120(g, w / 2, h / 2, h * .47); },
  (g, w, h) => { dik(g, w, h, 9); g.fillStyle = LACI; g.beginPath(); g.arc(w / 2, h / 2, h * .46, 0, 7); g.fill(); rozet(g, w / 2, h / 2, h * .41); },
  (g, w, h) => { zem(g, w, h, LACI); g.fillStyle = SARI; g.fillRect(0, 0, w, h * .07); g.fillRect(0, h * .93, w, h * .07); rozet(g, w / 2, h / 2, h * .39); },
  (g, w, h) => { zem(g, w, h, SARI); yil120(g, w / 2, h / 2, h * .47, LACI); },
  (g, w, h) => { zem(g, w / 2, h, SARI); g.fillStyle = LACI; g.fillRect(w / 2, 0, w / 2, h); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, h * .44, 0, 7); g.fill(); rozet(g, w / 2, h / 2, h * .41); },
];
export const TRIBUN_BAYRAK = TB.length, tribunBayrak = i => doku(tuval(768, 512, (g, w, h) => TB[i](g, w, h)));
export const PANKARTLAR = ['Ses ver Kadıköy', 'Bu sevda bitmez', 'Formanı ver kaptan', 'İlk maçım!', 'Okulu astım geldim', 'Annem duymasın', '120 yıldır buradayız', 'Deplasmandan geldim', 'Bir gol yeter', 'Hep destek tam destek'];
const pk = new Map(); export const pankartDoku = i => { if (!pk.has(i)) pk.set(i, doku(tuval(768, 256, (g, w, h) => { const t = i % 3; zem(g, w, h, ['#fff', SARI, LACI][t]); g.strokeStyle = [LACI, LACI, SARI][t]; g.lineWidth = 14; g.strokeRect(12, 12, w - 24, h - 24); yaz(g, PANKARTLAR[i].toLocaleUpperCase('tr'), w / 2, h * .54, w * .84, h * .5, [LACI, LACI, SARI][t]); }))); return pk.get(i); };
export const DEVLER = ['1907 rozetli', 'Kanarya', 'Fener gecesi', '120. yıl', 'Türkiye', 'Kadıköy kalbi'];
const DC = [
  (g, w, h) => { yat(g, w, h, 9); rozet(g, w / 2, h / 2, h * .38); yaz(g, '19', w * .16, h * .53, w * .3, h * .55, '#fff', KOYU); yaz(g, '07', w * .84, h * .53, w * .3, h * .55, '#fff', KOYU); },
  (g, w, h) => { dik(g, w, h, 14); g.fillStyle = LACI; g.beginPath(); g.ellipse(w / 2, h / 2, w * .27, h * .46, 0, 0, 7); g.fill(); kanarya(g, w * .49, h * .5, h * .8); },
  (g, w, h) => { gece(g, w, h); fener(g, w / 2, h * .5, h * .94); yaz(g, 'YOLUMUZU', w * .2, h * .56, w * .3, h * .2, SARI); yaz(g, 'SEN AYDINLAT', w * .8, h * .56, w * .32, h * .2, SARI); },
  (g, w, h) => { zem(g, w, h, LACI); yil120(g, w / 2, h * .5, h * .42); yaz(g, '1907', w * .17, h * .53, w * .26, h * .42, SARI); yaz(g, '2027', w * .83, h * .53, w * .26, h * .42, SARI); g.fillStyle = SARI; g.fillRect(0, 0, w, h * .07); g.fillRect(0, h * .93, w, h * .07); },
  turk,
  (g, w, h) => { zem(g, w, h, LACI); for (let i = 0; i < 7; i++) kalp(g, w * (.5 + (i - 3) * .15), h * .5, h * (.98 - Math.abs(i - 3) * .17), i & 1 ? '#fff' : SARI); yaz(g, 'KADIKÖY', w / 2, h * .46, h * .68, h * .2, LACI); },
];
const dk = new Map(); export const devDoku = i => { if (!dk.has(i)) dk.set(i, doku(tuval(2048, 720, (g, w, h) => DC[i](g, w, h)))); return dk.get(i); };
// Koreografi: her koltuk bir piksel. uz: uzun kenar mı
const Y = SARI, Q = '#102a7c'; const met = (s, a = Q, b = Y) => (g, w, h) => { zem(g, w, h, a); yaz(g, s, w / 2, h * .55, w * .95, h * 1.02, b); };
export const KOREOLAR = [
  ['1907', (g, w, h, uz) => met('1907', uz ? Q : Y, uz ? Y : Q)(g, w, h)], ['FENER', met('FENER')], ['KADIKÖY', (g, w, h, uz) => met(uz ? 'KADIKÖY' : 'SARI', uz ? Q : Y, uz ? Y : Q)(g, w, h)], ['Çubuklu', (g, w, h) => dik(g, w, h, Math.round(w / 9), Q, Y)],
  ['120. YIL', (g, w, h, uz) => uz ? met('120. YIL')(g, w, h) : met('120', Y, Q)(g, w, h)], ['EFSANE', met('EFSANE', Y, Q)], ['12 NUMARA', (g, w, h, uz) => met(uz ? '12 NUMARA' : '12')(g, w, h)], ['Kanarya', (g, w, h) => { zem(g, w, h, Q); kanarya(g, w / 2, h * .5, h * .95, Y, Q); if (w > 120) for (const x of [.17, .83]) kanarya(g, w * x, h * .55, h * .6, '#fff', Q); }],
  ['Kalpler', (g, w, h) => { zem(g, w, h, Q); const n = w > 120 ? 5 : 3; for (let i = 0; i < n; i++) kalp(g, (i + .5) * w / n, h * .5, h * .85, i & 1 ? '#fff' : Y); }], ['Yıldızlar', (g, w, h) => { zem(g, w, h, Q); const n = w > 120 ? 4 : 3; g.fillStyle = Y; for (let i = 0; i < n; i++) yildiz(g, (i + .5) * w / n, h * .54, h * .46); }],
  ['Damalı', (g, w, h) => { for (let x = 0; x * 11 < w; x++) for (let y = 0; y < 4; y++) { g.fillStyle = x + y & 1 ? Y : Q; g.fillRect(x * 11, y * 11, 11, 11); } }], ['Ay yıldız', turk], ['Güneş', (g, w, h) => { zem(g, w, h, Q); g.fillStyle = Y; for (let i = 0; i < 16; i += 2) { g.beginPath(); g.moveTo(w / 2, h); g.arc(w / 2, h, w, Math.PI * (1 + i / 16), Math.PI * (1 + (i + 1) / 16)); g.fill(); } g.beginPath(); g.arc(w / 2, h, h * .42, 0, 7); g.fill(); }], ['FENERBAHÇE', (g, w, h, uz) => { uz ? (zem(g, w, h, Y), yaz(g, 'FENERBAHÇE', w / 2, h * .54, w * .97, h, Q)) : (dik(g, w, h, 8, Q, Y)); }],
];
export function koreoIzgara(v, w) { const c = tuval(w, 44, g => KOREOLAR[v][1](g, w, 44, w > 120)), d = c.getContext('2d').getImageData(0, 0, w, 44).data; return (x, y) => { const i = (sab(y, 0, 43) * w + sab(x, 0, w - 1)) * 4; return `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`; }; }
export function kucukResim(tur, i) { return tuval(210, tur === 'dev' ? 74 : tur === 'koreo' ? 56 : 140, (g, w, h) => tur === 'dev' ? DC[i](g, w, h) : tur === 'koreo' ? KOREOLAR[i][1](g, w, h, 1) : BC[i](g, w, h)); }
// Tribün cephesindeki kalıcı pankartlar
export const CEPHE = ['KADIKÖY UYUMAZ', '120 YILDIR AYNI HEYECAN', 'BU SEVDA BİTMEZ', 'SES VER KADIKÖY', 'ÇOCUKLUĞUMUZUN RENGİ', 'YAĞMUR ÇAMUR DİNLEMEYİZ', 'HER DEPLASMAN EVİMİZ', 'BABADAN OĞULA, ANADAN KIZA', 'ÜNİVERSİTELİ FENERLİLER', 'MOTORLU KANARYALAR', 'ADALAR BURADA', 'ON İKİNCİ ADAM'];
export const cepheDoku = i => doku(tuval(1024, 176, (g, w, h) => { const t = i % 4; zem(g, w, h, [LACI, SARI, '#fff', LACI][t]); const c = [SARI, LACI, LACI, '#fff'][t]; if (t === 3) { g.fillStyle = SARI; g.fillRect(0, 0, w, 18); g.fillRect(0, h - 18, w, 18); } [() => rozet(g, 88, h / 2, 74), () => kanarya(g, 96, h / 2, 130, LACI, SARI), () => yaprak(g, 88, h / 2, 140), () => yil120(g, 92, h / 2, 82)][t](); yaz(g, CEPHE[i], w * .57, h * .54, w * .78, h * .66, c); }));
