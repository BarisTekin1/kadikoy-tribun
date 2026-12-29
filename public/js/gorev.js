// Günlük görevler, rozetler ve rütbe. Hepsi yalnızca bu tarayıcıda saklanır.
import { SARI, LACI, tuval, sigdir } from './doku.js';
import { yildiz } from './forma.js';
import { kanarya, fener, kalp, yaprak } from './gorsel.js';
const DK = 'kadikoy-tribun-gorev';
// [olay, hedef, metin]
const HAVUZ = [['mars', 1, 'Bir marş başlat'], ['koreo', 1, 'Bir koreografi aç'], ['dalga', 1, 'Meksika dalgası başlat'], ['alkis', 10, '10 kez alkışla'], ['zipla', 15, '15 kez zıpla'], ['gol', 1, 'Tribünde bir Fenerbahçe golü gör'], ['oy', 1, 'Bir ankette oy kullan'], ['pen', 3, 'Penaltı serisinde 3 gol at'], ['hali', 1, "5'e 5 maça katıl"], ['soz', 3, 'Tribüne 3 mesaj yaz'], ['taraf', 4, 'Dört tribünü de gez'], ['foto', 1, 'Bir fotoğraf çek'], ['davul', 1, 'Eline davul al'], ['yuru', 500, '500 metre yürü'], ['seremoni', 1, 'Takımların sahaya çıkışını izle'], ['turnike', 1, 'Turnikeden geçip stada gir'], ['kofte', 1, 'Bir köfte ekmek ye'], ['pub', 1, "Bir pub'a uğra"]];
// [ad, açıklama, olay, hedef, çizim]
const g19 = s => (g, w) => { g.fillStyle = LACI; g.textAlign = 'center'; g.textBaseline = 'middle'; sigdir(g, s, w / 2, w * .53, w * .56, w * .3); };
const ROZET = [
  ['İlk adım', 'Tribüne gir', 'gir', 1, (g, w) => fener(g, w / 2, w / 2, w * .52, false)], ['Sadık taraftar', '7 farklı gün gel', 'gun', 7, g19('7')],
  ['Marşçı', '10 marş başlat', 'mars', 10, (g, w) => kanarya(g, w * .48, w / 2, w * .44, LACI, SARI)], ['Koreograf', '5 koreografi aç', 'koreo', 5, (g, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = i + j & 1 ? LACI : '#fff'; g.fillRect(w * (.3 + i * .1), w * (.3 + j * .1), w * .1, w * .1); } }],
  ['Dört tribün', 'Her tribüne uğra', 'taraf', 4, g19('4')], ['Gol şahidi', '10 gol gör', 'gol', 10, g19('GOL')], ['Penaltıcı', "5'te 5 yap", 'pen', 5, g19('5/5')], ['Halı saha', "3 kez 5'e 5 oyna", 'hali', 3, g19('5-5')],
  ['Gezgin', '5 kilometre yürü', 'yuru', 5000, (g, w) => yaprak(g, w / 2, w / 2, w * .5)], ['Söz sahibi', '5 ankette oy ver', 'oy', 5, (g, w) => { g.strokeStyle = LACI; g.lineWidth = w * .09; g.beginPath(); g.moveTo(w * .32, w * .52); g.lineTo(w * .46, w * .66); g.lineTo(w * .7, w * .36); g.stroke(); }],
  ['Fotoğrafçı', '5 fotoğraf çek', 'foto', 5, (g, w) => { g.fillStyle = LACI; g.fillRect(w * .28, w * .38, w * .44, w * .3); g.fillRect(w * .42, w * .32, w * .16, w * .1); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, w * .53, w * .1, 0, 7); g.fill(); }], ['Tam doksan', 'Isınmadan son düdüğe her bölümü gör', 'faz', 7, (g, w) => { g.fillStyle = LACI; yildiz(g, w / 2, w * .52, w * .27); }],
  ['Köfte ustası', '10 köfte ekmek ye', 'kofte', 10, (g, w) => { g.fillStyle = '#c98a3f'; g.beginPath(); g.ellipse(w / 2, w * .42, w * .28, w * .12, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(w / 2, w * .62, w * .28, w * .1, 0, 0, 7); g.fill(); g.fillStyle = '#5a2a14'; for (const x of [.33, .5, .67]) { g.beginPath(); g.ellipse(w * x, w * .52, w * .09, w * .06, 0, 0, 7); g.fill(); } }],
  ['Pub turu', "Üç pub'a da uğra", 'pub', 3, (g, w) => { g.fillStyle = LACI; g.fillRect(w * .34, w * .36, w * .26, w * .36); g.strokeStyle = LACI; g.lineWidth = w * .05; g.strokeRect(w * .58, w * .44, w * .12, w * .18); g.fillStyle = '#fff'; g.fillRect(w * .31, w * .28, w * .32, w * .1); }],
  ['Kapı kapı', 'Dört kapıdan da gir', 'turnike', 4, (g, w) => { g.fillStyle = LACI; g.fillRect(w * .28, w * .28, w * .09, w * .46); g.fillRect(w * .63, w * .28, w * .09, w * .46); g.fillRect(w * .28, w * .25, w * .44, w * .1); g.fillRect(w * .37, w * .52, w * .26, w * .05); }]
];
const RUTBE = [[0, 'Yeni taraftar'], [50, 'Kombineli'], [150, 'Tribün müdavimi'], [300, 'Amigo'], [600, 'Efsane']];
const COK = { pen: 1 }, KUME = { pub: 1, turnike: 1, taraf: 1, faz: 1, oy: 1, gun: 1 }; // pen: en iyi seri; kümeler: farklı olanlar sayılır
const bugun = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const bos = () => ({ gun: '', gs: {}, ts: {}, bitti: [], roz: [], puan: 0 });
export function gorevKur({ H, bildir, yenile }) {
  let d = bos(); const nesne = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  try { const s = JSON.parse(localStorage.getItem(DK)); if (s) d = { gun: String(s.gun || ''), gs: nesne(s.gs), ts: nesne(s.ts), bitti: Array.isArray(s.bitti) ? s.bitti : [], roz: Array.isArray(s.roz) ? s.roz : [], puan: Number.isFinite(s.puan) ? s.puan : 0 }; } catch { }
  const yaz = () => { try { localStorage.setItem(DK, JSON.stringify(d)); } catch { } };
  const gunluk = () => { let t = [...bugun()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); const l = HAVUZ.slice(), o = []; while (o.length < 3) { t = (Math.imul(t, 1103515245) + 12345) >>> 0; o.push(l.splice((t >>> 8) % l.length, 1)[0]); } return o; };
  const deger = (k, o) => Array.isArray(k[o]) ? k[o].length : Math.floor(k[o] || 0), rutbe = () => RUTBE.filter(r => d.puan >= r[0]).pop();
  const yeniGun = () => { if (d.gun !== bugun()) { d.gun = bugun(); d.gs = {}; d.bitti = []; } };
  function isle(o, v = 1) {
    yeniGun(); for (const k of [d.gs, d.ts]) { if (KUME[o]) { const l = Array.isArray(k[o]) ? k[o] : k[o] = []; if (!l.includes(v)) l.push(v); } else k[o] = COK[o] ? Math.max(k[o] || 0, v) : (k[o] || 0) + v; }
    const r0 = rutbe(), haber = [];
    for (const [a, h, m] of gunluk()) if (a === o && !d.bitti.includes(a) && deger(d.gs, a) >= h) { d.bitti.push(a); d.puan += 10; haber.push('Görev tamam: ' + m); if (d.bitti.length === 3) { d.puan += 20; haber.push('Günün üç görevi de bitti'); } }
    for (const [ad, , a, h] of ROZET) if (a === o && !d.roz.includes(ad) && deger(d.ts, a) >= h) { d.roz.push(ad); d.puan += 25; haber.push('Yeni rozet: ' + ad); }
    if (rutbe() !== r0) haber.push('Yeni rütben: ' + rutbe()[1]); yaz(); if (haber.length) bildir(haber.join('. ')); if (o !== 'yuru' || haber.length) yenile();
  }
  const cubuk = (v, h) => { const i = H('i'); i.style.width = Math.min(100, v / h * 100) + '%'; return H('div', { className: 'cub' }, i); };
  return {
    isle, sil() { d = bos(); try { localStorage.removeItem(DK); } catch { } }, get durum() { return d; }, gunluk,
    panel() {
      yeniGun(); const r = rutbe(), s = RUTBE[RUTBE.indexOf(r) + 1];
      return [H('div', { className: 'kart' }, H('b', { textContent: r[1] }), H('span', { textContent: s ? `${d.puan} puan, ${s[1]} için ${s[0] - d.puan} puan daha` : `${d.puan} puan` }), cubuk(s ? d.puan - r[0] : 1, s ? s[0] - r[0] : 1)),
        H('h3', { textContent: 'Bugünün görevleri' }), ...gunluk().map(([o, h, m]) => { const v = Math.min(h, deger(d.gs, o)), t = d.bitti.includes(o); return H('div', { className: 'kart' + (t ? ' tamam' : '') }, H('b', { textContent: m }), H('span', { textContent: t ? 'Tamamlandı, 10 puan' : `${v} / ${h}` }), cubuk(t ? 1 : v, t ? 1 : h)); }),
        H('h3', { textContent: `Rozetler, ${d.roz.length} / ${ROZET.length}` }), H('div', { className: 'roz' }, ...ROZET.map(([ad, alt, o, h, ciz]) => { const var_ = d.roz.includes(ad); return H('div', { className: var_ ? 'var' : '' }, tuval(120, 120, (g, w) => { g.fillStyle = LACI; g.beginPath(); g.arc(60, 60, 58, 0, 7); g.fill(); g.fillStyle = SARI; g.beginPath(); g.arc(60, 60, 51, 0, 7); g.fill(); ciz(g, w); }), H('b', { textContent: ad }), H('small', { textContent: var_ ? alt : `${alt} (${Math.min(h, deger(d.ts, o))}/${h})` })); })),
        H('p', { textContent: 'Görevler her gün yenilenir. Puan ve rozetlerin yalnızca bu tarayıcıda durur.' })];
    }
  };
}
