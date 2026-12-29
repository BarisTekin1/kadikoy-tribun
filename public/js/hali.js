// 5'e 5: durum sunucudan gelir, burada yumuşatılıp çizilir ve girdiler yollanır.
import * as T from 'three';
import { kisiYap } from './kisi.js';
import { SARI, LACI } from './doku.js';
import { HZ } from './mekan.js';
const BOT = ['Kaleci', 'Bot Cem', 'Bot Ada', 'Bot Efe', 'Bot Su'];
export function haliKur(sahne, topM, o) {
  const G = new T.Group(); G.position.z = HZ; G.visible = false; sahne.add(G); const { $ } = o;
  const tp = new T.Mesh(new T.SphereGeometry(.13, 18, 12), topM); G.add(tp);
  const hl = (c, a, b) => { const m = new T.Mesh(new T.RingGeometry(a, b, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .9, depthWrite: false })); m.position.y = .03; G.add(m); return m; };
  const benH = hl('#fff', .42, .52), topH = hl(SARI, .56, .64);
  const kd = Array(10).fill(0), g = []; let s = null, sT = -1e9, yr = -1, ilk = true, guc = -1, gT = 0, sutG = 0, pasG = 0, gonT = 0, kx = 0;
  function kur(i) {
    const id = kd[i], v = id && o.kisi(id), tk = i > 4 ? 1 : 0, anh = id + '|' + (v ? v.ad + JSON.stringify(v.k) : ''); if (g[i] && g[i].anh === anh) return;
    const e = g[i], k = v ? { ...v.k, atki: 0, aks: 0 } : { ten: i * 5 % 6, yuz: [1, 0, 2, 7, 3][i % 5], sac: [0, 2, 3, 7, 5][i % 5], sr: i % 4, boy: i % 3, kilo: 1, atki: 0, sapka: 0, gozluk: 0 };
    k.forma = i % 5 ? (tk ? 1 : 2) : 7; const a = kisiYap(k, { sort: 1 }); a.ad(v ? v.ad : BOT[i % 5]); G.add(a.g); if (e) { a.g.position.copy(e.a.g.position); a.g.rotation.y = e.a.g.rotation.y; e.a.sil(); } g[i] = { a, anh };
  }
  const yon = () => yr > 4 ? -1 : 1, ben = () => s && yr >= 0 ? s.q[yr] : null;
  function gucu() { const x = (performance.now() - gT) / 900 % 2; return x < 1 ? x : 2 - x; }
  const f = {
    r: null, get icte() { return yr >= 0; }, get s() { return s; }, get yr() { return yr; },
    yenile() { for (let i = 0; i < 10; i++) if (kd[i]) kur(i); },
    al(m) {
      if (m.t === 'hdolu') o.bildir('Sahada yer yok, biraz sonra yeniden dene');
      if (m.t === 'hk') { const e = yr, z = kd.slice(); m.k.forEach((v, i) => { kd[i] = v; }); z.forEach(v => { if (v && !kd.includes(v)) o.gorun(v, true); }); yr = o.benId() ? kd.indexOf(o.benId()) : -1; for (let i = 0; i < 10; i++) kur(i); if (yr >= 0 && e < 0) { ilk = true; guc = -1; o.basladi(); o.bildir(yr > 4 ? 'Lacivert takımdasın' : 'Sarı takımdasın'); } if (yr < 0 && e >= 0) o.bitti(); }
      if (m.t === 'hs') { s = m; if (performance.now() - sT > 1500) ilk = true; sT = performance.now(); }
      if (m.t === 'ho') { if (m.e === 'vur' && yr >= 0) o.vurus(); if (m.e === 'duduk' && yr >= 0) { o.duduk(); o.soz('BAŞLA!', 1); } if (m.e === 'gol') { o.gol(); const id = m.kim >= 0 && kd[m.kim], v = id && o.kisi(id); o.soz(m.kim < 0 ? 'Kendi kalesine!' : v ? 'GOL! ' + v.ad : 'GOL!', 2.8); } if (m.e === 'bitti' && s) { const [a, b] = s.g; if (yr >= 0) o.duduk(); o.soz(a === b ? `Berabere ${a} - ${b}` : `${a > b ? 'Sarı' : 'Lacivert'} kazandı ${Math.max(a, b)} - ${Math.min(a, b)}`, 7); } }
    },
    kopuk() { const e = yr; yr = -1; kd.fill(0); s = null; if (e >= 0) o.bitti(); },
    bas() { if (yr >= 0 && guc < 0) { guc = 0; gT = performance.now(); if (s && s.o !== yr) { sutG = .1; guc = -1; } } },
    birak() { if (guc >= 0) { sutG = Math.max(.1, gucu()); guc = -1; } }, pas() { pasG = 1; },
    konum(p) { const q = yr >= 0 && g[yr]; if (q) { const a = q.a.g.position; p.set(a.x, 0, a.z + HZ); f.r = q.a.g.rotation.y; } },
    kamera(k, dt) { const q = g[yr]; if (!q) return; const y = yon(), p = q.a.g.position, hx = p.x * .8 + tp.position.x * .2, hz = (p.z * .7 + tp.position.z * .3) * .85; if (ilk) { kx = hx; f.kz = hz; ilk = false; } const u = Math.min(1, dt * 5); kx += (hx - kx) * u; f.kz += (hz - f.kz) * u; const dar = k.aspect < .8 ? 1.35 : 1; k.position.set(kx - y * 8.5 * dar, 6 * dar, HZ + f.kz); k.lookAt(kx + y * 4.5, .6, HZ + f.kz); },
    oyna(dt, n) {
      const taze = s && n - sT < 1500; G.visible = !!taze; for (const v of kd) if (v) o.gorun(v, !taze); if (!taze) return;
      for (let i = 0; i < 10; i++) { if (!g[i]) kur(i); const { a } = g[i], p = a.g.position, [x, z, r, h, kay] = s.q[i], u = Math.hypot(x - p.x, z - p.z) > 4 || ilk ? 1 : Math.min(1, dt * 14); p.x += (x - p.x) * u; p.z += (z - p.z) * u; const e = r - a.g.rotation.y; a.g.rotation.y += Math.atan2(Math.sin(e), Math.cos(e)) * Math.min(1, dt * 14); if (s.d === 'gol' && s.b[0] * (i > 4 ? -1 : 1) > 0 && i % 5) a.emote(2); a.oyna(dt, h, 0); a.g.rotation.x = kay ? -.35 : 0; }
      const b = tp.position, [x, y, z] = s.b, u = Math.hypot(x - b.x, z - b.z) > 6 || ilk ? 1 : Math.min(1, dt * 18), dx = (x - b.x) * u, dz = (z - b.z) * u; b.x += dx; b.y += (y + .02 - b.y) * u; b.z += dz; tp.rotation.z -= dx / .13; tp.rotation.x += dz / .13;
      topH.visible = s.o >= 0; if (s.o >= 0) { const p = g[s.o].a.g.position; topH.position.set(p.x, .03, p.z); topH.material.color.set(s.o > 4 ? '#6f97ff' : SARI); } benH.visible = yr >= 0; if (yr < 0) return; const bp = g[yr].a.g.position; benH.position.set(bp.x, .035, bp.z);
      $('hSkor').textContent = `Sarı ${s.g[0]} - ${s.g[1]} Lacivert`; $('hSure').textContent = Math.floor(s.s / 60) + ':' + String(s.s % 60).padStart(2, '0'); if (s.d === 'hazir') o.soz(String(s.n || 1), .3);
      const bende = s.o === yr; $('hIpucu').textContent = bende ? 'Boşluk: basılı tut, şut. E: pas' : s.o >= 0 && (s.o > 4) === (yr > 4) ? 'E: pas iste' : 'Boşluk: topa müdahale. Shift: koş'; $('hGuc').firstChild.style.width = (guc >= 0 ? gucu() * 100 : 0) + '%';
      gonT -= dt; if (gonT < 0 || sutG || pasG) {
        gonT = .066; const t = o.tus, ile = (t.KeyW || t.ArrowUp ? 1 : 0) - (t.KeyS || t.ArrowDown ? 1 : 0) - o.cb[1], sag = (t.KeyD || t.ArrowRight ? 1 : 0) - (t.KeyA || t.ArrowLeft ? 1 : 0) + o.cb[0], y = yon();
        o.yolla({ t: 'h', x: +(ile * y).toFixed(2), z: +(sag * y).toFixed(2), k: t.ShiftLeft || t.ShiftRight || Math.hypot(...o.cb) > .95 ? 1 : 0, s: +sutG.toFixed(2), p: pasG }); sutG = pasG = 0;
      }
    }
  };
  return f;
}
