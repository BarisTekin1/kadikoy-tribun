// Stadın altı (tünel, soyunma odası) ve meydandaki halı saha
import * as T from 'three';
import { SARI, LACI, KOYU, tuval, doku, rozet, sigdir } from './doku.js';
import { formaDoku, kolMalzeme } from './forma.js';
export const YER = -5, HZ = 130; const TV = 3.2; // iç zemin kotu, halı saha merkezi (z), tavan yüksekliği
const TUNEL = [-1.7, 1.7, -73.6, -43], KAPI = [-3, -1.5, -69.9, -67.9], ODA = [-15.3, -2.9, -75.3, -62.7], MASA = [-10.6, -7.4, -70, -68];
const ic = ([a, b, c, d], x, z, p = 0) => x > a - p && x < b + p && z > c - p && z < d + p;
export const icte = (x, z) => (ic(TUNEL, x, z) || ic(KAPI, x, z) || ic(ODA, x, z)) && !ic(MASA, x, z, .3);
export const odada = x => x < -2.2;
export const tasIc = (x, y, z) => y < YER + .3 || y > YER + TV - .2 || !(ic(TUNEL, x, z) || ic(KAPI, x, z) || ic(ODA, x, z, .3));
const DIZILIS = { '4-2-3-1': [4, 2, 3, 1], '4-3-3': [4, 3, 3], '3-5-2': [3, 5, 2], '4-4-2': [4, 4, 2] };
export function mekanKur(sahne) {
  const G = new T.Group(), L = (c, o) => new T.MeshLambertMaterial({ color: c, ...o }), B = c => new T.MeshBasicMaterial({ color: c }); sahne.add(G); G.visible = false;
  const kutu = (w, h, d, m, x, y, z, p = G) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, YER + y, z); p.add(q); return q; };
  const pano = (w, h, m, x, y, z, r) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), m); q.position.set(x, YER + y, z); q.rotation.y = r; G.add(q); return q; };
  const resim = (w, h, f) => new T.MeshBasicMaterial({ map: doku(tuval(w, h, f)) });
  // tünel
  const zm = L('#30384f'), tv = L('#d5dbe8', { emissive: '#5a6076' }), lac = L('#1b3486'), isik = B('#fffdf0'), ahsap = L('#c98f52'), beyaz = L('#f1f3f8');
  kutu(4.4, .2, 32, zm, 0, -.1, -59); kutu(4.4, .2, 32, tv, 0, TV + .1, -59);
  const dv = u => resim(2048, 210, (g, w, h) => { g.fillStyle = LACI; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i += 2) { g.fillStyle = '#17307a'; g.fillRect(i * w / 40, 0, w / 40, h); } g.fillStyle = SARI; g.fillRect(0, h * .9, w, h * .04); g.textAlign = 'center'; g.textBaseline = 'middle'; u.forEach((y, i) => { const x = (i + .5) * w / u.length; if (y) sigdir(g, y, x, h * .47, w / u.length * .74, 120); else rozet(g, x, h * .46, 78); }); });
  pano(30.6, TV, dv(['BURASI KADIKÖY', '', 'YÜREĞİNLE OYNA']), 1.98, TV / 2, -59, -Math.PI / 2);
  pano(24.6, TV, dv(['1907', '', 'FORMANIN HAKKINI VER']), -1.98, TV / 2, -55.4, Math.PI / 2); pano(4.6, TV, lac, -1.98, TV / 2, -72.4, Math.PI / 2); pano(2.4, .8, lac, -1.98, TV - .4, -68.9, Math.PI / 2);
  pano(4.4, TV, resim(440, 320, (g, w, h) => { g.fillStyle = LACI; g.fillRect(0, 0, w, h); rozet(g, w / 2, h / 2, 118); }), 0, TV / 2, -74.4, 0);
  for (let z = -72; z < -45; z += 3) kutu(2.4, .06, .35, isik, 0, TV - .02, z);
  for (const x of [-.95, .95]) kutu(.12, .02, 30, B(SARI), x, .01, -59);
  // tünelin ucu: gün ışığı ve tribün
  pano(4, TV, resim(512, 420, (g, w, h) => { const a = g.createLinearGradient(0, 0, 0, h); a.addColorStop(0, '#fff'); a.addColorStop(.32, '#fff8cf'); a.addColorStop(.5, '#ffe98a'); a.addColorStop(.62, '#7fce74'); a.addColorStop(1, '#4fae55'); g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = i & 1 ? 'rgba(13,31,87,.35)' : 'rgba(255,214,0,.7)'; g.fillRect(Math.random() * w, h * (.34 + Math.random() * .24), 4, 6); } g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, h * .78); g.lineTo(w, h * .78); g.stroke(); }), 0, TV / 2, -43.2, Math.PI);
  // soyunma odası
  kutu(12.8, .2, 13, L('#c9cfdd'), -9.1, -.1, -69); kutu(12.8, .2, 13, tv, -9.1, TV + .1, -69);
  const dy = L('#e8ebf3'); pano(12.8, TV, dy, -9.1, TV / 2, -75.5, 0); pano(12.8, TV, dy, -9.1, TV / 2, -62.5, Math.PI); pano(13, TV, dy, -15.5, TV / 2, -69, Math.PI / 2);
  pano(5.6, TV, dy, -2.7, TV / 2, -72.7, -Math.PI / 2); pano(5.4, TV, dy, -2.7, TV / 2, -65.2, -Math.PI / 2); pano(2.1, .8, dy, -2.7, TV - .4, -68.9, -Math.PI / 2);
  for (const z of [-69.9, -67.9]) kutu(.8, 2.4, .08, L(SARI), -2.35, 1.2, z); kutu(.8, .08, 2.1, L(SARI), -2.35, 2.42, -68.9);
  const hm = new T.Mesh(new T.CircleGeometry(1.7, 48).rotateX(-Math.PI / 2), resim(512, 512, (g, w) => { g.fillStyle = LACI; g.fillRect(0, 0, w, w); rozet(g, w / 2, w / 2, w / 2); })); hm.position.set(-6, YER + .012, -65.2); G.add(hm);
  for (const r of [1.6, 2.5]) { const h = new T.Mesh(new T.TorusGeometry(r, .06, 8, 48).rotateX(Math.PI / 2), isik); h.position.set(-9, YER + TV - .06, -69); G.add(h); }
  const EFSANE = [8, 13, 39, 9, 10, 12, 16, 15, 14, 17, 18, 21, 20, 22, 23, 25, 27, 28, 32, 37, 41]; let n = 0; // dolaplarda damga vuran formalar asılı
  const dolap = (x, z, r, no) => {
    const g = new T.Group(); g.position.set(x, YER, z); g.rotation.y = r; G.add(g);
    const k = (w, h, d, m, a, b, c) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(a, b, c); g.add(q); };
    k(1.08, 2.3, .04, lac, 0, 1.25, .03); for (const e of [-.55, .55]) k(.05, 2.3, .55, ahsap, e, 1.25, .28); k(1.1, .06, .55, ahsap, 0, 2.4, .28); k(1.1, .09, .62, ahsap, 0, .48, .33); k(1.1, .36, .5, lac, 0, .25, .26); k(1.02, .03, .04, L('#8d95a8'), 0, 1.98, .3);
    const fi = no === 1 ? 7 : EFSANE[n % EFSANE.length], f = new T.Mesh(new T.CylinderGeometry(.25, .23, .68, 20, 1, true), new T.MeshLambertMaterial({ map: formaDoku(fi, no === 1 ? '1' : ''), side: T.DoubleSide })); f.scale.z = .4; f.rotation.y = no === 1 ? Math.PI : 0; f.position.set(0, 1.5, .3); g.add(f);
    for (const e of [-1, 1]) { const q = new T.Mesh(new T.CylinderGeometry(.09, .1, .26, 12), kolMalzeme(fi)); q.position.set(e * .31, 1.69, .3); q.rotation.z = e * .5; q.scale.z = .6; g.add(q); }
    for (const e of [-.12, .12]) k(.1, .08, .26, no % 3 ? beyaz : L(SARI), e, .04, .7);
  };
  const nl = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 17, 18, 19, 20, 21, 23, 26, 35, 99];
  for (let i = 0; i < 9; i++) dolap(-14.4 + i * 1.15, -75.45, 0, nl[n++]); for (let i = 0; i < 9; i++) dolap(-15.45, -73.9 + i * 1.15, Math.PI / 2, nl[n++]); for (let i = 0; i < 4; i++) dolap(-14 + i * 1.15, -62.55, Math.PI, nl[n++]);
  // masa
  kutu(3, .08, 1.8, beyaz, -9, .9, -69); for (const a of [-1.35, 1.35]) for (const b of [-.75, .75]) kutu(.08, .88, .08, L('#5a6378'), -9 + a, .44, -69 + b);
  const ss = L('#7fc4ee', { transparent: true, opacity: .8 }), kp = L(SARI); for (let i = 0; i < 12; i++) { const x = -10 + (i % 6) * .16, z = -69.4 + Math.floor(i / 6) * .17, a = new T.Mesh(new T.CylinderGeometry(.045, .045, .24, 10), ss), b = new T.Mesh(new T.CylinderGeometry(.025, .025, .05, 8), kp); a.position.set(x, YER + 1.06, z); b.position.set(x, YER + 1.2, z); G.add(a, b); }
  for (let i = 0; i < 3; i++) kutu(.62, .05, .4, i & 1 ? kp : lac, -8.1, .97 + i * .05, -68.8);
  // taktik tahtası
  const tc = tuval(900, 560, () => { }), tt = doku(tc); let ti = 0; const ad = Object.keys(DIZILIS);
  function tahta() { const g = tc.getContext('2d'), w = 900, h = 560; g.fillStyle = '#1f7a37'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(30, 80, w - 60, h - 110); g.beginPath(); g.moveTo(w / 2, 80); g.lineTo(w / 2, h - 30); g.stroke(); g.beginPath(); g.arc(w / 2, 305, 70, 0, 7); g.stroke(); g.strokeRect(30, 190, 120, 230); g.strokeRect(w - 150, 190, 120, 230); g.fillStyle = KOYU; g.fillRect(0, 0, w, 64); g.fillStyle = SARI; g.textAlign = 'center'; g.textBaseline = 'middle'; sigdir(g, 'DİZİLİŞ ' + ad[ti], w / 2, 34, 700, 44); const s = [1, ...DIZILIS[ad[ti]]]; s.forEach((k, i) => { for (let j = 0; j < k; j++) { const x = 75 + i * 700 / (s.length - 1), y = 80 + (j + .5) * 450 / k; g.fillStyle = i ? SARI : '#fff'; g.strokeStyle = LACI; g.beginPath(); g.arc(x, y, 23, 0, 7); g.fill(); g.stroke(); } }); tt.needsUpdate = true; }
  tahta(); pano(3.4, 2.1, new T.MeshBasicMaterial({ map: tt }), -2.76, 1.6, -65.1, -Math.PI / 2); kutu(.05, 2.25, 3.55, L('#8d95a8'), -2.72, 1.6, -65.1);
  // sahadaki tünel ağzı
  const ag = new T.Group(); sahne.add(ag); const cz = tuval(512, 64, (g, w, h) => { for (let i = 0; i < 12; i++) { g.fillStyle = i & 1 ? SARI : LACI; g.fillRect(i * w / 12, 0, w / 12 + 1, h); } });
  const kb = new T.Mesh(new T.CylinderGeometry(2.3, 2.3, 5.6, 28, 1, true, Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: doku(cz), side: T.DoubleSide })); kb.scale.y = .72; kb.position.set(0, 1.35, -39.8); if (new T.Box3().setFromObject(kb).max.y < 2) kb.rotation.z = Math.PI; ag.add(kb);
  for (const e of [-1, 1]) { const q = new T.Mesh(new T.BoxGeometry(.1, 1.4, 5.6), L(LACI)); q.position.set(e * 2.27, .7, -39.8); ag.add(q); }
  const kr = new T.Mesh(new T.PlaneGeometry(4.6, 3.1), resim(460, 310, (g, w, h) => { const a = g.createRadialGradient(w / 2, h * .6, 10, w / 2, h * .6, 230); a.addColorStop(0, '#5d6a9c'); a.addColorStop(1, KOYU); g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = SARI; g.textAlign = 'center'; sigdir(g, 'SOYUNMA ODASI', w / 2, h * .5, 270, 34); })); kr.position.set(0, 1.45, -38.6); kr.material.map.center.set(.5, .5); ag.add(kr);
  // halı saha
  const H = new T.Group(); H.position.z = HZ; sahne.add(H);
  const alt = new T.Mesh(new T.PlaneGeometry(47, 31).rotateX(-Math.PI / 2), L('#26396f')); alt.position.y = -.03; H.add(alt);
  const cim = new T.Mesh(new T.PlaneGeometry(40, 24).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: doku(tuval(2000, 1200, (g, w, h) => { for (let i = 0; i < 10; i++) { g.fillStyle = i & 1 ? '#2f8a3a' : '#3a9a42'; g.fillRect(i * 200, 0, 200, h); } for (let i = 0; i < 9000; i++) { g.fillStyle = i & 1 ? 'rgba(255,255,180,.07)' : 'rgba(0,40,0,.1)'; g.fillRect(Math.random() * w, Math.random() * h, 3, 6); } g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 150, 0, 7); g.stroke(); g.beginPath(); g.arc(0, h / 2, 280, -1.57, 1.57); g.stroke(); g.beginPath(); g.arc(w, h / 2, 280, 1.57, 4.71); g.stroke(); rozet(g, w / 2, h / 2, 95); })) })); H.add(cim);
  const hk = (w, h, d, m, x, y, z) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, y, z); H.add(q); }, sr = L(SARI), ld = L(LACI), dr = L('#dfe4ee');
  for (const e of [-1, 1]) { hk(40.4, .9, .12, e > 0 ? ld : sr, 0, .45, e * 12.1); for (const f of [-1, 1]) hk(.12, .9, 9.5, f > 0 ? sr : ld, e * 20.1, .45, f * 7.3); hk(.1, 2, .1, dr, e * 20, 1, -2.5); hk(.1, 2, .1, dr, e * 20, 1, 2.5); hk(.1, .1, 5.1, dr, e * 20, 2, 0); }
  const dk = []; for (let x = -20; x <= 20; x += 5) for (const z of [-12.1, 12.1]) dk.push([x, z]); for (let z = -7; z <= 7; z += 3.5) for (const x of [-20.2, 20.2]) if (Math.abs(z) > 2) dk.push([x, z]);
  for (const [x, z] of dk) hk(.07, 4.2, .07, dr, x, 2.1, z);
  const p = [], ck = (...a) => p.push(...a); for (const z of [-12.1, 12.1]) { for (let y = 1.1; y <= 4.2; y += .44) ck(-20, y, z, 20, y, z); for (let x = -20; x <= 20; x += .5) ck(x, .9, z, x, 4.2, z); }
  for (const x of [-20.2, 20.2]) { for (let y = 1.1; y <= 4.2; y += .44) ck(x, y, -12, x, y, 12); for (let z = -12; z <= 12; z += .5) ck(x, Math.abs(z) < 2.5 ? 2 : .9, z, x, 4.2, z); const s = Math.sign(x); for (let z = -2.5; z <= 2.5; z += .25) ck(s * 20, 2, z, s * 21.3, 1.8, z, s * 21.3, 1.8, z, s * 21.3, 0, z); for (let y = 0; y <= 1.8; y += .3) { ck(s * 21.3, y, -2.5, s * 21.3, y, 2.5); for (const z of [-2.5, 2.5]) ck(s * 20, y, z, s * 21.3, y, z); } }
  H.add(new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)), new T.LineBasicMaterial({ color: '#fff', transparent: true, opacity: .22 })));
  for (const x of [-21.5, 21.5]) for (const z of [-13.6, 13.6]) { hk(.2, 8, .2, dr, x, 4, z); hk(1.5, .6, .3, isik, x, 8, z); }
  const lv = new T.Mesh(new T.PlaneGeometry(9, 1.8), resim(900, 180, (g, w, h) => { g.fillStyle = LACI; g.fillRect(0, 0, w, h); rozet(g, 95, h / 2, 74); g.fillStyle = SARI; g.textAlign = 'center'; g.textBaseline = 'middle'; sigdir(g, "KADIKÖY HALI SAHA", w * .57, h * .54, 640, 100); })); lv.position.set(0, 5.2, -12.1); lv.rotation.y = Math.PI; H.add(lv);
  return { G, taktik() { ti = (ti + 1) % ad.length; tahta(); return ad[ti]; }, tahtada: q => q.x > -6 && q.z > -67, dolapta: q => q.z < -73 || q.x < -13 || (q.z > -65 && q.x < -9) };
}
