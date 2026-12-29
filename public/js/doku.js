// Tüm görseller tuvalde çizilir. varlik/arma.* varsa taraftar rozetinin yerine o kullanılır.
import * as T from 'three';
export const SARI = '#ffe600', LACI = '#0d1f57', KOYU = '#081236';
let arma = null, y120 = null;
export async function armaYukle(ad, yil) {
  if (yil) await armaYukle(yil).then(() => { y120 = arma; arma = null; });
  if (!ad) { arma = y120; return; } // ayrı arma yoksa 120. yıl logosu her yerde kullanılır
  const i = new Image(); i.src = 'varlik/' + encodeURIComponent(ad);
  try { await i.decode(); arma = i; } catch { console.warn('arma okunamadı'); }
}
export function tuval(w, h, ciz) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); return c;
}
export function doku(c) {
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
const F = (px, k = 900) => `${k} ${px}px Archivo, "Arial Black", sans-serif`;
export function sigdir(g, s, x, y, en, px, k) {
  g.font = F(px, k); const w = g.measureText(s).width; if (w > en) g.font = F(px * en / w, k); g.fillText(s, x, y);
}
// Özgün taraftar rozeti: çubuklu gövde, meşe yaprağı, 1907
export function rozet(g, x, y, R) {
  if (arma) { const o = Math.min(2 * R / arma.width, 2 * R / arma.height), w = arma.width * o, h = arma.height * o; g.drawImage(arma, x - w / 2, y - h / 2, w, h); return; }
  g.save(); g.translate(x, y);
  const d = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); };
  d(R, SARI); d(R * .95, LACI); d(R * .68, SARI);
  g.save(); g.beginPath(); g.arc(0, 0, R * .64, 0, 7); g.clip();
  for (let i = -3; i < 4; i++) { g.fillStyle = i & 1 ? SARI : LACI; g.fillRect((i - .5) * R * .2, -R, R * .2 + 1, 2 * R); }
  g.restore();
  g.fillStyle = '#1d8a45'; g.strokeStyle = '#fff'; g.lineWidth = R * .045; g.beginPath(); g.moveTo(0, R * .5);
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) {
    const k = s > 0 ? i : 3 - i, y0 = R * (.36 - k * .22), w = R * [.2, .32, .3, .18][k];
    g.quadraticCurveTo(s * w * 1.5, y0, s * w * .45, y0 - s * R * .13);
    if (s > 0 && i === 3) g.quadraticCurveTo(0, -R * .66, -w * .45, y0 - R * .1);
  }
  g.closePath(); g.stroke(); g.fill();
  g.beginPath(); g.moveTo(0, R * .54); g.lineTo(0, -R * .34); g.lineWidth = R * .03; g.stroke();
  g.fillStyle = '#fff'; g.font = F(R * .2); g.textAlign = 'center'; g.textBaseline = 'middle';
  const yaz = (s, m, yon) => [...s].forEach((h, i) => { g.save(); g.rotate(m + yon * (i - (s.length - 1) / 2) * .235); g.fillText(h, 0, -yon * R * .815); g.restore(); });
  yaz('KADIKÖY TRİBÜN', 0, 1); yaz('1907', 0, -1);
  g.restore();
}
// 120. yıl amblemi: rozetin çevresinde 120 yıldız. varlik/yil120.* varsa o kullanılır.
export function yil120(g, x, y, R, c = SARI) {
  if (y120) { const o = Math.min(2 * R / y120.width, 2 * R / y120.height), w = y120.width * o, h = y120.height * o; g.drawImage(y120, x - w / 2, y - h / 2, w, h); return; }
  rozet(g, x, y, R * .72); g.fillStyle = c;
  for (let k = 0; k < 3; k++) for (let i = 0; i < 40; i++) { const a = (i + k * .5) / 40 * 6.2832, u = R * (.79 + k * .085), r = R * (.034 + k * .004), X = x + Math.sin(a) * u, Y = y - Math.cos(a) * u; g.beginPath(); for (let j = 0; j < 10; j++) { const b = a + j * .6283, q = j & 1 ? r * .42 : r; g.lineTo(X + Math.sin(b) * q, Y - Math.cos(b) * q); } g.fill(); }
}
export const ATKILAR = ['Yok', 'Kadıköy', '1907', 'Sarı Lacivert', 'Deplasman Yolu', 'Fenerbahçe', '120. Yıl', 'Ses Ver', 'Bu Sevda Bitmez', 'Efsane', 'Kanaryalar', 'Üniversiteli', 'Çubuklu', 'Damalı', 'Yarım yarım', 'Retro bantlı', 'Türkiye'];
export function atkiCiz(g, w, h, a) {
  const ters = a % 2, y = (s, c, en = .5) => { g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; sigdir(g, s.toLocaleUpperCase('tr'), w / 2, h * .53, w * en, h * .56); };
  if (a === 12) { for (let i = 0; i < 26; i++) { g.fillStyle = i & 1 ? SARI : LACI; g.fillRect(i * w / 26, 0, w / 26 + 1, h); } return; }
  if (a === 13) { for (let i = 0; i < 32; i++) for (let j = 0; j < 5; j++) { g.fillStyle = i + j & 1 ? SARI : LACI; g.fillRect(i * w / 32, j * h / 5, w / 32 + 1, h / 5 + 1); } return; }
  if (a === 14) { g.fillStyle = SARI; g.fillRect(0, 0, w, h); g.fillStyle = LACI; g.fillRect(w / 2, 0, w / 2, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = LACI; sigdir(g, 'SARI', w * .27, h * .54, w * .3, h * .7); g.fillStyle = SARI; sigdir(g, 'LACİVERT', w * .73, h * .54, w * .38, h * .7); return; }
  if (a === 15) { ['#0d1f57', '#ffe600', '#fff', '#ffe600', '#0d1f57'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * h / 5, w, h / 5 + 1); }); return; }
  if (a === 16) { g.fillStyle = '#e30a17'; g.fillRect(0, 0, w, h); y('Türkiye', '#fff'); g.fillStyle = '#fff'; for (const x of [.14, .86]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(w * x - 10, h / 2, h * .3, 0, 7); g.fill(); g.fillStyle = '#e30a17'; g.beginPath(); g.arc(w * x - 2, h / 2, h * .24, 0, 7); g.fill(); } return; }
  g.fillStyle = ters ? LACI : SARI; g.fillRect(0, 0, w, h); g.fillStyle = ters ? SARI : LACI;
  g.fillRect(0, h * .07, w, h * .07); g.fillRect(0, h * .86, w, h * .07);
  for (let i = 0; i < 5; i++) { g.fillRect(w * (.03 + i * .02), 0, w * .01, h); g.fillRect(w * (.88 + i * .02), 0, w * .01, h); }
  rozet(g, w * .185, h / 2, h * .33); rozet(g, w * .815, h / 2, h * .33); y(ATKILAR[a] || '', ters ? SARI : LACI);
}
const ka = new Map();
export function atkiDoku(a) { if (!ka.has(a)) ka.set(a, doku(tuval(1024, 160, (g, w, h) => atkiCiz(g, w, h, a)))); return ka.get(a); }
export const TENLER = ['#fbe3d2', '#f6d3b8', '#eab98f', '#d39a6c', '#b9814f', '#a8703f', '#7c4c2a', '#4f301d'];
export const SACLAR = ['#1c1613', '#33211a', '#4a2d1b', '#8a5a2e', '#d9ad5b', '#f0dc9a', '#a63e1f', '#7a1f2b', '#8d9198', '#e4e6ea', '#233a8f', '#ffd91c'];
export const YUZLER = ['Güleç', 'Kararlı', 'Coşkulu', 'Sakin', 'Göz kırpan', 'Şaşkın', 'Duygulu', 'Hınzır', 'Uykulu', 'Bağıran'];
export const SAKALLAR = ['Yok', 'Kirli sakal', 'Tam sakal', 'Bıyık', 'Pala bıyık', 'Keçi sakalı', 'Favori', 'Top sakal'];
export const BOYALAR = ['Yok', 'Yanak çizgisi', 'Yarım yüz', 'Çubuklu yüz', 'Alın bandı', '1907 yanak', 'Kalpli yanak', 'Savaşçı', 'Göz bandı'];
export const MAKYAJLAR = ['Yok', 'Kirpik', 'Ruj', 'Kirpik ve ruj', 'Çiller'];
export function yuzDoku(k) {
  return doku(tuval(1024, 512, (g, w, h) => {
    g.fillStyle = TENLER[k.ten]; g.fillRect(0, 0, w, h);
    const X = w / 4, Y = h * .52, y = k.yuz, s = SACLAR[k.sr], q = k.sakal, b = k.boya, m = k.makyaj, el = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
    // yüz boyası
    if (b === 2) { g.fillStyle = SARI; g.fillRect(X - 150, Y - 130, 150, 290); g.fillStyle = LACI; g.fillRect(X, Y - 130, 150, 290); }
    if (b === 3) for (let i = -4; i < 4; i++) { g.fillStyle = i & 1 ? SARI : LACI; g.fillRect(X + i * 36, Y - 130, 37, 290); }
    if (b === 4) { g.fillStyle = SARI; g.fillRect(X - 150, Y - 104, 300, 16); g.fillStyle = LACI; g.fillRect(X - 150, Y - 88, 300, 16); }
    if (b === 8) { g.fillStyle = LACI; g.fillRect(X - 150, Y - 46, 300, 66); g.fillStyle = SARI; g.fillRect(X - 150, Y + 20, 300, 9); }
    if (b !== 2 && b !== 3) { g.fillStyle = 'rgba(230,80,70,.22)'; for (const e of [-1, 1]) { g.beginPath(); g.arc(X + e * 82, Y + 34, 24, 0, 7); g.fill(); } }
    // sakal
    g.fillStyle = s;
    if (q === 1 || q === 2) { g.globalAlpha = q === 1 ? .28 : 1; g.beginPath(); g.ellipse(X, Y + 66, 112, 78, 0, 0, Math.PI); g.lineTo(X - 118, Y - 10); g.quadraticCurveTo(X - 90, Y + 40, X - 42, Y + 44); g.quadraticCurveTo(X, Y + 28, X + 42, Y + 44); g.quadraticCurveTo(X + 90, Y + 40, X + 118, Y - 10); g.fill(); g.globalAlpha = 1; }
    if (q === 5 || q === 7) { g.beginPath(); g.ellipse(X, Y + (q === 5 ? 118 : 96), q === 5 ? 24 : 50, q === 5 ? 30 : 48, 0, 0, 7); g.fill(); }
    if (q === 6) for (const e of [-1, 1]) g.fillRect(X + e * 124 - 14, Y - 40, 28, 92);
    if (b === 1) for (const e of [-1, 1]) { g.fillStyle = SARI; g.fillRect(X + e * 80 - 24, Y + 22, 48, 12); g.fillStyle = LACI; g.fillRect(X + e * 80 - 24, Y + 34, 48, 12); }
    if (b === 7) for (const e of [-1, 1]) for (let i = 0; i < 3; i++) { g.strokeStyle = i & 1 ? SARI : LACI; g.lineWidth = 9; g.beginPath(); g.moveTo(X + e * 48, Y + 24 + i * 12); g.lineTo(X + e * 112, Y + 8 + i * 15); g.stroke(); }
    if (b === 5) { g.fillStyle = LACI; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [x, t] of [[-86, '19'], [86, '07']]) { g.fillStyle = SARI; g.beginPath(); g.arc(X + x, Y + 32, 26, 0, 7); g.fill(); g.fillStyle = LACI; sigdir(g, t, X + x, Y + 34, 40, 32); } }
    if (b === 6) for (const [x, c] of [[-84, SARI], [84, LACI]]) { g.save(); g.translate(X + x, Y + 32); g.scale(.5, .5); g.fillStyle = c; g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(-80, -10, -42, -62, 0, -24); g.bezierCurveTo(42, -62, 80, -10, 0, 46); g.fill(); g.restore(); }
    if (m === 4) { g.fillStyle = 'rgba(120,60,30,.55)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(X + (i % 2 ? 1 : -1) * (36 + i * 5), Y + 18 + (i * 7) % 26, 3, 0, 7); g.fill(); } }
    const kas = [-2, 9, -10, 0, -4, -16, 5, 8, 4, 8][y];
    for (const e of [-1, 1]) {
      const x = X + e * 52, kap = y === 4 && e > 0;
      g.strokeStyle = '#2b1a10'; g.lineWidth = 8; g.lineCap = 'round';
      if (kap || y === 9) { g.beginPath(); g.moveTo(x - 22, Y - 8); g.quadraticCurveTo(x, Y - 28, x + 22, Y - 8); g.stroke(); }
      else { const bu = y === 5 ? 1.18 : 1; el(x, Y - 12, 24 * bu, 29 * bu, '#fff'); el(x - e * 3, Y - 9, 16, 21, '#3a2415'); el(x + 4, Y - 18, 6, 6, '#fff'); if (y === 8 || y === 7) { g.fillStyle = TENLER[k.ten]; g.fillRect(x - 28, Y - 46, 56, y === 8 ? 32 : 20); g.beginPath(); g.moveTo(x - 25, Y + (y === 8 ? -14 : -26)); g.lineTo(x + 25, Y + (y === 8 ? -14 : -26)); g.stroke(); } if (y === 6) el(x + e * 6, Y + 26, 7, 11, '#8fd0f5'); }
      if (m === 1 || m === 3) { g.lineWidth = 6; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + e * (10 + i * 7), Y - 34 + i * 7); g.lineTo(x + e * (20 + i * 9), Y - 50 + i * 10); g.stroke(); } }
      g.strokeStyle = s; g.lineWidth = m === 1 || m === 3 ? 7 : 11; g.beginPath(); g.moveTo(x - e * 24, Y - 54 + kas); g.quadraticCurveTo(x, Y - 68, x + e * 26, Y - 54 - (y === 7 && e > 0 ? 12 : 0)); g.stroke();
    }
    el(X, Y + 22, 13, 8, 'rgba(90,30,10,.25)');
    if (q === 3 || q === 4 || q === 7) { g.fillStyle = s; const u = q === 4 ? 80 : 56; g.beginPath(); g.moveTo(X, Y + 36); g.quadraticCurveTo(X + 34, Y + 28, X + u, Y + (q === 4 ? 44 : 58)); g.quadraticCurveTo(X + 20, Y + 62, X, Y + 50); g.quadraticCurveTo(X - 20, Y + 62, X - u, Y + (q === 4 ? 44 : 58)); g.quadraticCurveTo(X - 34, Y + 28, X, Y + 36); g.fill(); }
    const ruj = m === 2 || m === 3;
    if ([0, 2, 9].includes(y)) { const d = [100, 0, 122, 0, 0, 0, 0, 0, 0, 138][y]; if (ruj) { g.strokeStyle = '#c8202a'; g.lineWidth = 10; } g.fillStyle = '#6d1a1a'; g.beginPath(); g.moveTo(X - 34, Y + 58); g.quadraticCurveTo(X, Y + d, X + 34, Y + 58); g.closePath(); if (ruj) g.stroke(); g.fill(); g.fillStyle = '#fff'; g.fillRect(X - 27, Y + 58, 54, 9); }
    else if (y === 5) el(X, Y + 76, 15, 20, ruj ? '#c8202a' : '#6d1a1a');
    else { g.strokeStyle = ruj ? '#c8202a' : '#7a2b22'; g.lineWidth = ruj ? 12 : 7; const d = { 1: 66, 3: 74, 4: 88, 6: 54, 7: 84, 8: 70 }[y]; g.beginPath(); g.moveTo(X - 26, Y + 66); g.quadraticCurveTo(X + (y === 7 ? 16 : 0), Y + d, X + 26, Y + (y === 7 ? 58 : 66)); g.stroke(); }
  }));
}
export function sahaDoku() {
  return doku(tuval(2360, 1640, (g, w, h) => { // 118 x 82 m, 20 px = 1 m
    g.fillStyle = '#2f8a3a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i += 2) { g.fillStyle = '#3a9a42'; g.fillRect(130 + i * 2100 / 18, 0, 2100 / 18, h); }
    for (let i = 0; i < 26000; i++) { g.fillStyle = i & 1 ? 'rgba(255,255,180,.06)' : 'rgba(0,40,0,.09)'; g.fillRect(Math.random() * w, Math.random() * h, 3, 7); }
    g.translate(w / 2, h / 2); g.scale(20, 20); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = .14;
    g.strokeRect(-52.5, -34, 105, 68); g.beginPath(); g.moveTo(0, -34); g.lineTo(0, 34); g.stroke();
    g.beginPath(); g.arc(0, 0, 9.15, 0, 7); g.stroke();
    const n = (x, y) => { g.beginPath(); g.arc(x, y, .2, 0, 7); g.fill(); }; n(0, 0);
    for (const e of [-1, 1]) {
      g.save(); g.scale(e, 1); g.strokeRect(36, -20.16, 16.5, 40.32); g.strokeRect(47, -9.16, 5.5, 18.32); n(41.5, 0);
      g.beginPath(); g.arc(41.5, 0, 9.15, Math.PI - .925, Math.PI + .925); g.stroke();
      for (const s of [-1, 1]) { g.beginPath(); g.arc(52.5, s * 34, 1, s > 0 ? Math.PI : Math.PI / 2, s > 0 ? Math.PI * 1.5 : Math.PI); g.stroke(); }
      g.restore();
    }
  }));
}
export function reklamDoku() {
  return doku(tuval(4096, 64, (g, w, h) => {
    const y = ['KADIKÖY', '1907', 'SARI LACİVERT', 'BURASI KADIKÖY', 'TRİBÜNDEYİZ', 'HER YERDE FENER'];
    g.textAlign = 'center'; g.textBaseline = 'middle'; const n = 12, e = w / n;
    for (let i = 0; i < n; i++) { g.fillStyle = i & 1 ? SARI : LACI; g.fillRect(i * e, 0, e, h); g.fillStyle = i & 1 ? LACI : SARI; sigdir(g, y[i % y.length], (i + .5) * e, h * .55, e * .86, 44); }
  }));
}
export function isimlik(ad, metin) {
  const c = tuval(512, 160, (g, w) => {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (metin) {
      g.font = '600 30px Archivo, sans-serif'; let s = metin.length > 60 ? metin.slice(0, 59) + '…' : metin, sat = [''];
      for (const k of s.split(' ')) { const d = sat[sat.length - 1]; if (g.measureText(d + ' ' + k).width > 450 && d) sat.push(k); else sat[sat.length - 1] = d ? d + ' ' + k : k; }
      sat = sat.slice(0, 2); const bw = Math.min(500, Math.max(...sat.map(q => g.measureText(q).width)) + 40), bh = sat.length * 36 + 18;
      g.fillStyle = '#fff'; g.beginPath(); g.roundRect((w - bw) / 2, 100 - bh, bw, bh, 18); g.fill();
      g.fillStyle = KOYU; sat.forEach((q, i) => g.fillText(q, w / 2, 100 - bh + 28 + i * 36, 480));
    }
    g.lineWidth = 8; g.lineJoin = 'round'; g.strokeStyle = KOYU; g.fillStyle = SARI; g.font = '800 34px Archivo, sans-serif'; g.strokeText(ad, w / 2, 134); g.fillText(ad, w / 2, 134);
  });
  return doku(c);
}
