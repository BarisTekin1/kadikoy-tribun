// Maç, ortak saatten hesaplanır: aynı anda bakan herkes aynı pozisyonu ve aynı skoru görür.
import * as T from 'three';
import { kisiYap } from './kisi.js';
const SURE = 14, YARI = 10, ADET = YARI * 2;
// Maç günü: [bölüm, saniye, skorbord yazısı]
export const FAZ = [['isinma', 45, 'Isınma'], ['anons', 33, 'Kadro anonsu'], ['seremoni', 34, 'Takımlar sahaya çıkıyor'], ['y1', YARI * SURE, ''], ['devre', 42, 'Devre arası'], ['y2', YARI * SURE, ''], ['son', 28, 'Maç bitti']];
const DONGU = FAZ.reduce((a, f) => a + f[1], 0) * 1000;
export const NO = [1, 3, 4, 5, 2, 8, 6, 20, 11, 9, 7], MEVKI = ['Kaleci', 'Sol bek', 'Stoper', 'Stoper', 'Sağ bek', 'Orta saha', 'Orta saha', 'Orta saha', 'Sol kanat', 'Santrfor', 'Sağ kanat'];
const TUNEL = -37, CIKIS = 11;
// Oyun dışı bölümlerde oyuncunun hedefi: [x, z, bakış, en yüksek hız]
function mola(f, tk, i, t, galip) {
  const y = tk ? 1 : -1, tun = [y * 1.1, TUNEL, Math.PI, 8.5];
  if (f === 'isinma' || (f === 'anons' && tk)) { if (!i) return [y * (47 + Math.sin(t * .9)), Math.sin(t * 1.4) * 2.6, -y * Math.PI / 2, 5]; if (i < 6) { const a = t * .55 + i * 1.257; return [y * 24 + Math.cos(a) * 7, -11 + Math.sin(a) * 7, 0, 6]; } return [y * (14 + 11 * (.5 + .5 * Math.sin(t * .75))), 5 + (i - 6) * 3, 0, 7]; }
  if (f === 'anons') { const o = Math.floor(t / 3) >= i; return [(i - 5) * 1.7, o ? 17 : 12, 0, 6]; }
  if (f === 'seremoni') return t < CIKIS + i * .75 ? tun : [y * (1.6 + i * 1.25), 2, 0, 5];
  if (f === 'devre') return t < 33 ? tun : [y * (6 + i * 3), (i % 3 - 1) * 8, -y * Math.PI / 2, 8.5];
  return tk ? tun : [(i - 5) * 2.2, 28 + (galip ? 0 : -3), 0, 7];
}
const say = n => { let t = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); t = Math.imul(t ^ t >>> 13, 0xc2b2ae35); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
const DIZ = [[-49, 0], [-32, -22], [-36, -8], [-36, 8], [-32, 22], [-16, -14], [-19, 2], [-12, 15], [6, -21], [10, 0], [6, 21]];
const yum = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const hucum = (mac, i) => { const s = mac * 97 + i * 13, ev = say(s) < .58; return { s, ev, y: ev ? 1 : -1, gol: say(s + 1) < (ev ? .34 : .16), z: (say(s + 2) - .5) * 44, gz: (say(s + 3) - .5) * 6 }; };
function odak(h, t) { const k = yum(t / 11); return [h.y * (-18 + 52 * k), h.z * Math.sin(k * 2.6)]; }
function konum(tk, i, h, t) {
  const y = tk ? -1 : 1, [ox, oz] = odak(h, t), d = DIZ[i];
  if (!i) return [y * d[0], Math.max(-3, Math.min(3, oz * .12))];
  const w = i * 1.7 + tk * 3; return [Math.max(-50, Math.min(50, y * d[0] * .8 + ox * .62 + Math.sin(t * .7 + w) * 2.6)), Math.max(-32, Math.min(32, y * d[1] * .85 + oz * .3 + Math.cos(t * .6 + w) * 2.6))];
}
function top(h, t) {
  const tk = h.ev ? 0 : 1, sira = [6, 5 + Math.floor(say(h.s + 5) * 3), 1 + Math.floor(say(h.s + 6) * 4), 7, 8 + Math.floor(say(h.s + 7) * 3), 9], an = [0, 1.9, 3.8, 5.7, 7.6, 9.5], sut = 10.7;
  if (t >= sut) { const a = konum(tk, 9, h, sut), k = (t - sut) / .75, gx = h.y * (h.gol ? 53.6 : 50.4), b = [gx, h.gz * (h.gol ? .9 : 1)]; if (k < 1) return [a[0] + (b[0] - a[0]) * k, .15 + 1.3 * Math.sin(k * 2.2), a[1] + (b[1] - a[1]) * k]; return [b[0], h.gol ? .12 : 1, b[1]]; }
  let i = 5; while (an[i] > t) i--; const a = konum(tk, sira[i], h, t); if (i === 5) return [a[0] + h.y * .7, .12, a[1]];
  const k = (t - an[i] - .9) / 1; if (k < 0) return [a[0] + h.y * .7, .12, a[1]]; const s = konum(tk, sira[i], h, an[i] + .9), b = konum(tk, sira[i + 1], h, an[i + 1]);
  return [s[0] + h.y * .7 + (b[0] - s[0]) * k, .12 + (i % 2 ? 2.6 : .2) * Math.sin(k * Math.PI), s[1] + (b[1] - s[1]) * k];
}
export function macKur(sahne, topM) {
  const G = new T.Group(); sahne.add(G); const ks = [];
  for (let t = 0; t < 2; t++) for (let i = 0; i < 11; i++) { const s = t * 11 + i, k = kisiYap({ ten: s * 7 % 6, yuz: 0, sac: [0, 2, 8, 0, 7, 0, 5, 2, 0][s % 9], sr: s % 3, boy: s % 3, kilo: 1, forma: !i ? 7 : t ? 99 : 0, atki: 0, sapka: 0, gozluk: 0 }, { mac: 1, no: i ? String([0, 3, 4, 5, 2, 8, 6, 20, 11, 9, 7][i]) : '1', kol: !i ? (t ? '#e7662f' : '#39b36b') : undefined }); G.add(k.g); ks.push(k); }
  const tp = new T.Mesh(new T.SphereGeometry(.17, 16, 12), topM); G.add(tp); let sonGol = null, sonFaz = null, sonAn = -1, ters = false;
  return {
    G, durum(ms) {
      const mac = Math.floor(ms / DONGU); let ft = (ms % DONGU) / 1000, n = 0; while (ft >= FAZ[n][1]) ft -= FAZ[n++][1];
      const [faz, fs, ad] = FAZ[n], oyun = faz === 'y1' || faz === 'y2', i = oyun ? Math.floor(ft / SURE) + (faz === 'y2' ? YARI : 0) : -1, y = oyun ? ft % SURE : 0, h = oyun ? hucum(mac, i) : null, biten = oyun ? i + (y > 11.4 ? 1 : 0) : n < 3 ? 0 : n < 5 ? YARI : ADET;
      let b = 0, m = 0; for (let q = 0; q < biten; q++) { const c = hucum(mac, q); if (c.gol) c.ev ? b++ : m++; }
      const kal = Math.max(1, Math.ceil(fs - ft)), an = faz === 'anons' ? Math.min(10, Math.floor(ft / 3)) : -1;
      return { mac, i, y, h, b, m, faz, ft, kal, an, gol: !!h && h.gol && h.ev && y > 11.4, yazi: oyun ? Math.floor(ft / fs * 45) + 1 + (faz === 'y2' ? 45 : 0) + '. dakika' : faz === 'seremoni' ? ad : `${ad}, ${kal} sn` };
    },
    oyna(d, dt, olay) {
      const a = d.mac + ':' + d.i, h = d.h;
      if (h && d.y > 11.4 && sonGol !== a) { if (sonGol !== null || d.y < 12) olay(h.gol ? (h.ev ? 'gol' : 'yedik') : 'kacti'); sonGol = a; }
      if (sonFaz !== d.faz) { if (sonFaz !== null || d.ft < 2) olay('faz', d); sonFaz = d.faz; }
      if (d.an !== sonAn) { sonAn = d.an; if (d.an >= 0) olay('anons', d); }
      if (ters !== (d.faz === 'y2')) { ters = !ters; G.rotation.y = ters ? Math.PI : 0; for (const { g } of ks) { g.position.x *= -1; g.position.z *= -1; g.rotation.y += Math.PI; } } // ikinci yarıda kaleler değişir
      ks.forEach((k, n) => {
        const t = n > 10 ? 1 : 0, i = n % 11; let x, z, bak = null, hm = 8.5;
        if (h) { [x, z] = konum(t, i, h, Math.min(d.y, 12)); if (d.gol && !t && i) { x = 47 - i * .9 + Math.sin(i) * 1.5; z = 25 + Math.cos(i * 2.3) * 2.5; } } else [x, z, bak, hm] = mola(d.faz, t, i, d.ft, d.b > d.m);
        const p = k.g.position, dx = x - p.x, dz = z - p.z, u = Math.hypot(dx, dz), v = Math.min(u * 2.2, hm), s = u > .01 ? v * dt / u : 0; if (u > 60) p.set(x, 0, z); else { p.x += dx * Math.min(1, s); p.z += dz * Math.min(1, s); }
        if (v > .4) { const r = Math.atan2(dx, dz); let e = r - k.g.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); k.g.rotation.y += e * Math.min(1, dt * 7); } else if (bak !== null) { let e = bak - k.g.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); k.g.rotation.y += e * Math.min(1, dt * 6); }
        k.g.visible = !!h || p.z > -34.5 || Math.abs(p.x) > 4;
        if (d.gol && !t && u < 4) k.emote(2); if (!t && d.faz === 'anons' && d.an === i && u < 3) k.emote(4); if (!t && d.faz === 'son' && u < 2) k.emote(d.b > d.m ? 7 : 1); k.oyna(dt, v, 0);
      });
      if (h) { const q = top(h, d.y); tp.position.set(...q); tp.rotation.x += dt * 9; tp.visible = true; } else tp.visible = false;
    }
  };
}
