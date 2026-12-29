// Kadıköy'deki stadın yorumu: kapalı köşeli dikdörtgen çanak, iki kat, dört köşe kulesi.
import * as T from 'three';
import { SARI, LACI, tuval, doku, sahaDoku, reklamDoku, rozet, sigdir } from './doku.js';
import { koreoIzgara, devDoku } from './gorsel.js';
export const A = 51.5, B = 33, R = 8;
export const zaman = { value: 0 };
export const ben = { value: new T.Vector3(0, -99, 0) }, goz = { value: new T.Vector3(0, -99, 0) };
const KES = `vec3 iP=instanceMatrix[3].xyz+vec3(0.,1.2,0.),sA=uP+vec3(0.,1.2,0.),sB=uQ-sA;float sK=clamp(dot(iP-sA,sB)/max(.01,dot(sB,sB)),0.,1.);if(distance(iP,sA+sB*sK)<.95)transformed*=0.;`;
export const cosku = { value: 0 }, dalga = { value: -1 }, kart = { value: 0 }, atkiMod = { value: 0 };
const ALT = { d: 1.5, n: 22, e: .84, y: 1.2, r: .42 }, UST = { d: 23, n: 22, e: .82, y: 13.5, r: .6 };
export const uzak = (x, z) => { const q = Math.abs(x) - A, s = Math.abs(z) - B; return Math.hypot(Math.max(q, 0), Math.max(s, 0)) + Math.min(Math.max(q, s), 0) - R; };
export function yukseklik(x, z) {
  const d = uzak(x, z);
  if (d < 1.5 || d > 44) return 0;
  if (d < 20) return ALT.y + Math.floor((d - ALT.d) / ALT.e) * ALT.r;
  if (d < 23) return 10.02;
  return UST.y + Math.min(21, Math.floor((d - UST.d) / UST.e)) * UST.r;
}
export const katY = (kat, sira) => { const k = kat ? UST : ALT; return { d: k.d + (sira + .45) * k.e, y: k.y + sira * k.r }; };
// Taraflar: 0 Fenerium (-z), 1 Migros (+x), 2 Maraton (+z), 3 Okul (-x)
export const TARAF = ['Fenerium', 'Migros', 'Maraton', 'Okul'];
const N4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export function yer(taraf, u, d) { const [nx, nz] = N4[taraf], L = taraf % 2 ? A : B; return { x: nx * (L + R + d) - nz * u, z: nz * (L + R + d) + nx * u, nx, nz }; }
function ornek(k = 10) {
  const o = [];
  N4.forEach(([nx, nz], i) => {
    const e = i % 2 ? B : A, L = i % 2 ? A : B;
    for (const u of [-e, e]) o.push({ cx: nx * L - nz * u, cz: nz * L + nx * u, nx, nz });
    const [mx, mz] = N4[(i + 1) % 4], cx = nx * L - nz * e, cz = nz * L + nx * e;
    for (let j = 1; j < k; j++) { const t = j / k * Math.PI / 2, c = Math.cos(t), s = Math.sin(t); o.push({ cx, cz, nx: nx * c + mx * s, nz: nz * c + mz * s }); }
  });
  o.push(o[0]); return o;
}
const cevre = ornek();
export function supur(prof, mat, uvM) {
  mat.side = T.DoubleSide;
  const p = [], uv = []; let L = 0;
  const v = (o, [d, y]) => [o.cx + o.nx * (R + d), y, o.cz + o.nz * (R + d)];
  for (let i = 0; i < cevre.length - 1; i++) {
    const a = cevre[i], b = cevre[i + 1], a0 = v(a, prof[0]), b0 = v(b, prof[0]), l = Math.hypot(a0[0] - b0[0], a0[2] - b0[2]);
    for (let j = 0; j < prof.length - 1; j++) {
      const a1 = v(a, prof[j]), a2 = v(a, prof[j + 1]), b1 = v(b, prof[j]), b2 = v(b, prof[j + 1]);
      p.push(...a1, ...a2, ...b1, ...b1, ...a2, ...b2);
      const s = L / (uvM || 1), t = (L + l) / (uvM || 1); uv.push(s, 0, s, 1, t, 0, t, 0, s, 1, t, 1);
    }
    L += l;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  return new T.Mesh(g, mat);
}
const L_ = (c, o = {}) => new T.MeshLambertMaterial({ color: c, ...o });
export function birlestir(liste) { // [geometri, parça no]
  const p = [], n = [], q = [];
  for (let [g, k] of liste) { g = g.index ? g.toNonIndexed() : g; p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) q.push(k); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('parca', new T.Float32BufferAttribute(q, 1)); return g;
}
const kutu = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z);
function yaziIzgara(s, w, h, bosluk = 0) { // koltuk ızgarasına yazı
  const c = tuval(w, h, g => { g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = bosluk + 'px'; sigdir(g, s, w / 2, h * .56, w * .94, h * 1.12); });
  const d = c.getContext('2d').getImageData(0, 0, w, h).data;
  return (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 110;
}
// Kapı geçitlerinin duvardan geçtiği yerleri açar
const kapiAc = (m, y0, y1) => { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vKp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKp=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vKp;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nif((abs(vKp.x)<2.4||abs(vKp.z)<2.4)&&vKp.y>${y0.toFixed(2)}&&vKp.y<${y1.toFixed(2)})discard;`); }; m.customProgramCacheKey = () => 'kapi' + y0 + '_' + y1; return m; };
export function statKur(sahne, varlik) {
  const beton = L_('#a9b0bd'), koyu = L_('#1a2958'), dis = { side: T.DoubleSide };
  // zemin, saha
  const yerM = new T.Mesh(new T.CircleGeometry(900, 48).rotateX(-Math.PI / 2), L_('#6f7a74')); yerM.position.y = -.06; sahne.add(yerM);
  const kenar = new T.Mesh(new T.PlaneGeometry(126, 90).rotateX(-Math.PI / 2), L_('#2c6e3a')); kenar.position.y = -.02; sahne.add(kenar);
  sahne.add(new T.Mesh(new T.PlaneGeometry(118, 82).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: sahaDoku() })));
  // çanak
  const pr = k => { const o = []; for (let i = 0; i < k.n; i++) o.push([k.d + i * k.e, k.y + i * k.r], [k.d + (i + 1) * k.e, k.y + i * k.r]); return o; };
  sahne.add(supur([[1.5, 0], ...pr(ALT), [20, 10.02], [23, 10.02]], beton));
  sahne.add(supur([[23, 10.02], [23, 13.5]], kapiAc(L_('#1a2958'), 10, 12.7))); sahne.add(supur([...pr(UST), [44, 26.1]], beton));
  sahne.add(supur([[1.45, .1], [1.45, 1.55]], L_(SARI)));
  // localar: ışıklı cam şerit
  sahne.add(supur([[22.9, 10.9], [22.9, 12.7]], kapiAc(new T.MeshBasicMaterial({ color: '#ffdf9a' }), 10, 12.7)));
  // reklam panoları
  const rk = reklamDoku(); rk.wrapS = T.RepeatWrapping; sahne.add(supur([[-2.2, 0], [-2.1, .95]], new T.MeshBasicMaterial({ map: rk, ...dis }), 100));
  // koltuklar
  const ara = .62, yerler = [];
  const yz = [[yaziIzgara('FENERİUM', 166, 22, 2), yaziIzgara('SARI LACİVERT', 166, 22, 2)], [yaziIzgara('KADIKÖY', 106, 22, 1), yaziIzgara('1907', 106, 22, 6)], [yaziIzgara('FENERBAHÇE', 166, 22, 2), yaziIzgara('KADIKÖY', 166, 22, 6)], [yaziIzgara('1907', 106, 22, 6), yaziIzgara('FENER', 106, 22, 3)]];
  for (let kat = 0; kat < 2; kat++) for (let s = 0; s < 22; s++) {
    const { d, y } = katY(kat, s);
    let aci = 0;
    for (let t = 0; t < 4; t++) {
      const e = t % 2 ? B : A, n = Math.floor(2 * e / ara);
      for (let i = 0; i < n; i++) {
        const u = (i - (n - 1) / 2) * ara; if (Math.abs(((u + 206.5) % 14.3) - 7.15) < .75) continue;
        const p = yer(t, u, d); yerler.push({ ...p, y, t, kat, s, i, m: yz[t][kat](i, 21 - s), a: aci + (u + e) });
      }
      aci += 2 * e;
      const L = t % 2 ? A : B, [nx, nz] = N4[t], [mx, mz] = N4[(t + 1) % 4], cx = nx * L - nz * e, cz = nz * L + nx * e, r = R + d, m = Math.floor(r * Math.PI / 2 / ara);
      for (let i = 0; i < m; i++) {
        const q = (i + .5) / m * Math.PI / 2; if (Math.abs(Math.abs(q - Math.PI / 4) - .39) * r < .7) continue;
        const c = Math.cos(q), w = Math.sin(q), X = nx * c + mx * w, Z = nz * c + mz * w;
        yerler.push({ x: cx + X * r, z: cz + Z * r, nx: X, nz: Z, y, t: t + 4, kat, s, i, m: 0, a: aci + q / (Math.PI / 2) * 20 });
      }
      aci += 20;
    }
  }
  const TOP = 4 * A + 4 * B + 80; yerler.forEach(p => p.a /= TOP);
  const M = new T.Matrix4(), q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), bir = new T.Vector3(1, 1, 1), C = new T.Color();
  const yerles = (m, i, p, dy, s = bir) => { q.setFromEuler(E.set(0, Math.atan2(-p.nx, -p.nz), 0)); m.setMatrixAt(i, M.compose(P.set(p.x, p.y + dy, p.z), q, s)); };
  const BL = 28, bol = p => Math.min(BL - 1, Math.floor(p.a * BL)) + p.kat * BL;
  // Örnekleri bölümlere ayırır: görüş dışındaki bölümler hiç çizilmez
  function parcala(idx, geoF, mat, kurF, attrF) {
    const gr = Array.from({ length: BL * 2 }, () => []); idx.forEach(i => gr[bol(yerler[i])].push(i));
    return gr.filter(l => l.length).map(l => {
      const g = geoF(), m = new T.InstancedMesh(g, mat, l.length); if (attrF) for (const [ad, dizi, b] of attrF) { const y = new Float32Array(l.length * b); l.forEach((i, j) => { for (let q = 0; q < b; q++) y[j * b + q] = dizi[i * b + q]; }); g.setAttribute(ad, new T.InstancedBufferAttribute(y, b)); }
      l.forEach((i, j) => kurF(m, j, i)); m.liste = l; m.computeBoundingSphere(); m.boundingSphere.radius += 3; sahne.add(m); return m;
    });
  }
  const kG = birlestir([[kutu(.5, .08, .42, 0, .4, 0), 0], [kutu(.5, .45, .07, 0, .62, -.22), 0]]);
  const hepsi = yerler.map((_, i) => i);
  const kM = L_('#fff'); kM.onBeforeCompile = s => { s.uniforms.uQ = goz; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uQ;').replace('#include <begin_vertex>', 'vec3 transformed=position;if(distance(instanceMatrix[3].xyz+vec3(0.,.6,0.),uQ)<2.2)transformed*=0.;'); };
  parcala(hepsi, () => kG.clone(), kM, (m, j, i) => { const p = yerler[i]; yerles(m, j, p, 0); const x = Math.sin(p.x * 12.9 + p.z * 78.2) * 43758; const g = (x - Math.floor(x)) * .12; m.setColorAt(j, C.set(p.m ? SARI : p.t > 3 && p.s % 6 === 5 ? SARI : '#1f3fa6').multiplyScalar(.9 + g)); });
  // seyirci: tek geometri, hareket gölgelendiricide
  const cok = (d) => { // d: yakın mı
    const l = d ? [[new T.CylinderGeometry(.2, .17, .6, 12).scale(1, 1, .7).translate(0, 1.05, 0), 0], [new T.SphereGeometry(.21, 14, 10).scale(1, .3, .7).translate(0, 1.34, 0), 0], [new T.SphereGeometry(.17, 16, 12).translate(0, 1.58, 0), 1], [new T.SphereGeometry(.183, 16, 8, 0, 6.2832, 0, 1.6).rotateX(-.45).translate(0, 1.6, 0), 3], [kutu(.32, .75, .2, 0, .38, 0), 4], [new T.TorusGeometry(.13, .045, 8, 16).rotateX(Math.PI / 2).translate(0, 1.4, 0), 5]]
      : [[new T.CylinderGeometry(.2, .17, .62, 5, 1, true).scale(1, 1, .7).translate(0, 1.07, 0), 0], [new T.OctahedronGeometry(.2).translate(0, 1.57, 0), 1], [new T.ConeGeometry(.2, .16, 5, 1, true).translate(0, 1.7, -.02), 3], [new T.PlaneGeometry(.32, .75).translate(0, .38, 0), 4]];
    for (const e of [-.27, .27]) l.push(d ? [new T.CylinderGeometry(.045, .055, .55, 8).translate(e, 1.58, 0), 2] : [new T.PlaneGeometry(.12, .55).translate(e, 1.58, 0), 2]);
    return birlestir(l);
  };
  const kar = yerler.map((_, i) => i); let tohum = 7; const rs = () => (tohum = tohum * 16807 % 2147483647) / 2147483647;
  for (let i = kar.length - 1; i > 0; i--) { const j = Math.floor(rs() * (i + 1));[kar[i], kar[j]] = [kar[j], kar[i]]; }
  const n = Math.floor(yerler.length * .92);
  const sm = L_('#fff', dis);
  sm.onBeforeCompile = s => {
    s.uniforms.uT = zaman; s.uniforms.uC = cosku; s.uniforms.uD = dalga; s.uniforms.uP = ben; s.uniforms.uQ = goz;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute float parca;attribute vec2 aR;attribute vec3 aF,aT;uniform float uT,uC,uD;uniform vec3 uP,uQ;varying vec3 vK;varying float vS,vX;float hs(float n){return fract(sin(n*12.9898)*43758.5453);}`).replace('#include <begin_vertex>', `vec3 transformed=position;
float dd=abs(fract(aR.y-uD+.5)-.5);float dg=uD<0.?0.:exp(-dd*dd*900.);
float ist=clamp((uC-aR.x*.55)*2.2,0.,1.);float kisi=step(aR.x,1.),uy=smoothstep(.1,.2,uC)*kisi;
// tezahürat blokları: bölümler sırayla coşar, aynı ritimde zıplar
float bl=floor(aR.y*36.)+(instanceMatrix[3].y>13.?50.:0.),bz=uT/9.+hs(bl)*6.,bf=fract(bz);float blk=step(.55,hs(bl+floor(bz)*7.3))*smoothstep(0.,.12,bf)*(1.-smoothstep(.86,1.,bf))*uy*step(aR.x,.86);
// tek tek kalkıp el sallayanlar
float tk=smoothstep(.9,.97,sin(uT*(.35+aR.x*.4)+aR.x*173.))*uy;
ist=max(ist,max(blk,tk*.8));
float el=max(ist*(.72+.28*sin(uT*5.2+blk*1.5+aR.x*(9.-7.*blk))),dg);
if(parca>1.5&&parca<2.5){transformed.y=mix(2.6-position.y,position.y,el);transformed.z+=.3*sin(el*3.14);}
transformed.y+=abs(sin(uT*5.2+aR.x*(1.6-blk)))*.28*ist+dg*.35;transformed.x+=(sin(uT*1.3+aR.x*40.)*.035+sin(uT*2.6+bl)*.09*blk+sin(uT*2.6)*.07*step(.95,uC)*kisi)*position.y;transformed.z+=sin(uT*.9+aR.x*77.)*.03*position.y*kisi;${KES}
vK=parca<.5?aF:parca<2.5?aT:parca<3.5?aT*.18:parca<4.5?vec3(.06,.08,.16):vec3(1.,.8,0.);vX=position.x;vS=parca<.5&&fract(aR.x*7.)<.55&&distance(iP,uQ)<26.?1.:0.;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vK;varying float vS,vX;').replace('#include <color_fragment>', '#include <color_fragment>\nvec3 cK=vS>.5?(sin(vX*46.)>0.?vec3(1.,.78,0.):vec3(.012,.025,.17)):vK;diffuseColor.rgb*=cK;');
  };
  const tn = ['#f0c6a4', '#dba67a', '#b97b4c', '#7a4a2a'], N = yerler.length, ra = new Float32Array(N * 2), rf = new Float32Array(N * 3), rk2 = new Float32Array(N * 3), rb = new Float32Array(N);
  for (let i = 0; i < n; i++) {
    const y = kar[i], p = yerler[y]; rb[y] = .92 + rs() * .16; ra[y * 2] = rs(); ra[y * 2 + 1] = p.a;
    const f = rs(); C.set(f < .46 ? SARI : f < .9 ? '#142a72' : f < .96 ? '#f2f2f2' : '#20232e').toArray(rf, y * 3); C.set(tn[Math.floor(rs() * rs() * 4)]).toArray(rk2, y * 3);
  }
  const uG = cok(0), yG = cok(1), nit = [['aR', ra, 2], ['aF', rf, 3], ['aT', rk2, 3]], dolu = kar.slice(0, n), olc = new T.Vector3();
  const uzakS = parcala(dolu, () => uG.clone(), sm, (m, j, i) => yerles(m, j, yerler[i], 0, olc.setScalar(rb[i])), nit);
  const yakinS = uzakS.map(m => { const g = yG.clone(); for (const [ad] of nit) g.setAttribute(ad, m.geometry.attributes[ad]); const y = new T.InstancedMesh(g, sm, m.count); y.instanceMatrix = m.instanceMatrix; y.boundingSphere = m.boundingSphere; y.visible = false; sahne.add(y); return y; });
  let oran = .7; const seyKam = p => uzakS.forEach((m, i) => { const y = m.boundingSphere.center.distanceTo(p) < 24, c = Math.floor(m.liste.length * oran); m.visible = !y; yakinS[i].visible = y; m.count = yakinS[i].count = c; });
  // koreografi kartonları
  const kg = new T.PlaneGeometry(.64, .72).rotateX(-.35), km = new T.MeshBasicMaterial({ side: T.DoubleSide });
  km.onBeforeCompile = s => { s.uniforms.uK = kart; s.uniforms.uP = ben; s.uniforms.uQ = goz; s.uniforms.uT = zaman; s.uniforms.uA = atkiMod; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uA;varying float vX;').replace('#include <color_fragment>', '#include <color_fragment>\nif(uA>.5)diffuseColor.rgb=fract(vX*3.2+.25)>.5?vec3(1.,.78,0.):vec3(.012,.03,.2);'); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aA;varying float vX;uniform float uA,uK,uT;uniform vec3 uP,uQ;').replace('#include <begin_vertex>', `float k=smoothstep(aA,aA+.35,uK*1.35);vX=position.x;vec3 transformed=position*k;if(uA>.5){transformed*=vec3(1.9,.27,.27)*step(.5,fract(aA*3517.));transformed.x+=.06*sin(uT*2.+aA*60.);}transformed.y+=1.75*k+.04*sin(uT*4.+aA*300.);${KES}if(distance(iP,uQ)<7.)transformed*=0.;`); };
  const kr = parcala(hepsi, () => kg.clone(), km, (m, j, i) => { yerles(m, j, yerler[i], 0); m.setColorAt(j, C.set(SARI)); m.visible = false; }, [['aA', new Float32Array(yerler.map(p => p.a)), 1]]);
  function koreo(v) {
    const kz = [koreoIzgara(v, 166), koreoIzgara(v, 106)], renk = new Map();
    for (const m of kr) { m.liste.forEach((i, j) => {
      const p = yerler[i], y = p.kat * 22 + p.s, s = p.t > 3 ? v === 11 ? '#e30a17' : y % 8 < 4 ? SARI : '#102a7c' : kz[p.t % 2](p.i, 43 - y);
      if (!renk.has(s)) renk.set(s, new T.Color(s)); m.setColorAt(j, renk.get(s));
    }); m.instanceColor.needsUpdate = true; }
  }
  koreo(0);
  // çatı
  const cat = L_('#aab3c6', { ...dis, emissive: '#2a3146' }); sahne.add(supur([[9, 31], [44, 34.5]], cat)); sahne.add(supur([[9, 31], [9, 32.4], [44, 36]], cat));
  const demir = [], isik = [], kt = (a, b, k) => { const v = b.clone().sub(a), l = v.length(); return new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()), new T.Vector3(k, l, k)); };
  const V = (x, y, z) => new T.Vector3(x, y, z);
  for (let t = 0; t < 4; t++) { const e = t % 2 ? B : A; for (let u = -e; u <= e; u += 8.2) { const a = yer(t, u, 9), b = yer(t, u, 43), c = yer(t, u, 26); demir.push(kt(V(a.x, 30.9, a.z), V(b.x, 34, b.z), .3), kt(V(a.x, 30.9, a.z), V(c.x, 30.4, c.z), .16), kt(V(c.x, 30.4, c.z), V(b.x, 34, b.z), .16)); } for (let u = -e; u <= e; u += 3.1) { const a = yer(t, u, 9.4); isik.push(V(a.x, 30.7, a.z)); } }
  // dört köşe kulesi ve taşıyıcı kirişler
  const tepe = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (A + 34), z = sz * (B + 34), w = 2.6, H = 60; tepe.push([sx, sz, x, z]);
    const k = [[-w, -w], [w, -w], [w, w], [-w, w]];
    k.forEach(([a, b], i) => { const [c, d] = k[(i + 1) % 4]; demir.push(kt(V(x + a, 0, z + b), V(x + a * .6, H, z + b * .6), .7)); for (let y = 0; y < H; y += 6) { const f = 1 - .4 * y / H, g = 1 - .4 * (y + 6) / H; demir.push(kt(V(x + a * f, y, z + b * f), V(x + c * g, y + 6, z + d * g), .28), kt(V(x + a * g, y + 6, z + b * g), V(x + c * g, y + 6, z + d * g), .28)); } });
    for (const [t, u] of [[sz > 0 ? 2 : 0, 0], [sx > 0 ? 1 : 3, 0]]) for (const f of [.95, .6, .25]) { const e = (t % 2 ? B : A) * f; const p = t % 2 ? V(sx * (A + R + 12), 32.8, sz * e) : V(sx * e, 32.8, sz * (B + R + 12)); demir.push(kt(V(x, H - 1, z), p, .14)); }
  }
  for (const sz of [-1, 1]) { const z = sz * (B + 34); for (const y of [42, 46]) demir.push(kt(V(-A - 34, y, z), V(A + 34, y, z), .55)); for (let x = -A - 34; x < A + 30; x += 5) demir.push(kt(V(x, 42, z), V(x + 5, 46, z), .2)); }
  const dm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), L_('#eef1f6'), demir.length); demir.forEach((m, i) => dm.setMatrixAt(i, m)); dm.frustumCulled = false; sahne.add(dm);
  const lm = new T.InstancedMesh(new T.BoxGeometry(1.5, .25, .8), new T.MeshBasicMaterial({ color: '#fffbe6' }), isik.length); isik.forEach((p, i) => lm.setMatrixAt(i, M.makeTranslation(p.x, p.y, p.z))); lm.frustumCulled = false; sahne.add(lm);
  // dış cephe
  sahne.add(supur([[44, 0], [44, 36]], kapiAc(L_('#22357a', dis), -1, 3.9)));
  const kan = []; for (let t = 0; t < 4; t++) { const e = t % 2 ? B : A; for (let u = -e; u <= e; u += 4) if (Math.abs(u) > 3.6) kan.push(yer(t, u, 44.5)); }
  const km2 = new T.InstancedMesh(new T.BoxGeometry(1.1, 30, .8).translate(0, 17, 0), L_(SARI), kan.length); kan.forEach((p, i) => { p.y = 0; yerles(km2, i, p, 0); }); km2.frustumCulled = false; sahne.add(km2);
  const tb = new T.Mesh(new T.PlaneGeometry(44, 9), new T.MeshBasicMaterial({ map: doku(tuval(1408, 288, (g, w, h) => { g.fillStyle = LACI; g.fillRect(0, 0, w, h); rozet(g, 150, h / 2, 125); g.fillStyle = SARI; g.textAlign = 'center'; g.textBaseline = 'middle'; sigdir(g, 'BURASI KADIKÖY', w * .59, h * .54, w * .74, 170); })) })); tb.position.set(0, 20, B + R + 45.4); sahne.add(tb);
  // kaleler
  const dir = L_('#fff'), agM = new T.LineBasicMaterial({ color: '#fff', transparent: true, opacity: .45 });
  for (const s of [-1, 1]) {
    const g = new T.Group(), c = (l, x, y, z, r) => { const m = new T.Mesh(new T.CylinderGeometry(.07, .07, l, 10), dir); m.position.set(x, y, z); if (r) m.rotation.x = Math.PI / 2; g.add(m); };
    c(2.5, 0, 1.25, -3.7); c(2.5, 0, 1.25, 3.7); c(7.5, 0, 2.5, 0, 1); const p = [];
    for (let z = -3.7; z <= 3.71; z += .37) p.push(0, 2.5, z, 1.2, 2.3, z, 1.2, 2.3, z, 2, 0, z); for (let i = 0; i <= 6; i++) { const y = 2.3 * i / 6, x = 2 - .8 * i / 6; p.push(x, y, -3.7, x, y, 3.7); for (const z of [-3.7, 3.7]) p.push(0, y, z, x, y, z); }
    g.add(new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)), agM)); g.position.x = s * 52.5; g.scale.x = s; sahne.add(g);
    for (const z of [-34, 34]) { const f = new T.Mesh(new T.PlaneGeometry(.5, .35).translate(.25, 1.4, 0), new T.MeshBasicMaterial({ color: SARI, ...dis })); f.position.set(s * 52.5, 0, z); const d = new T.Mesh(new T.CylinderGeometry(.03, .03, 1.6, 6).translate(0, .8, 0), dir); d.position.copy(f.position); sahne.add(f, d); }
  }
  // şehir, dere ve deniz
  const ev = []; for (let i = 0; i < 520; i++) { const a = rs() * 6.283, r = 145 + rs() * 420, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z < -230 || Math.abs(x + 125 + z * .12) < 16 || (z > 70 && z < 168 && Math.abs(x) < 60)) continue; ev.push([x, z, 9 + rs() * 9, 9 + rs() * 26, rs()]); }
  const em = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), L_('#fff'), ev.length), cm = new T.InstancedMesh(new T.ConeGeometry(.75, 1, 4, 1).rotateY(Math.PI / 4).translate(0, .5, 0), L_('#b4553c'), ev.length);
  ev.forEach(([x, z, w, h, c], i) => { q.identity(); em.setMatrixAt(i, M.compose(P.set(x, 0, z), q, new T.Vector3(w, h, w))); em.setColorAt(i, C.set(['#f1e4cf', '#e9d2b4', '#d9dde4', '#e7c3a5'][Math.floor(c * 4)])); cm.setMatrixAt(i, M.compose(P.set(x, h, z), q, new T.Vector3(w, 3.5, w))); });
  em.frustumCulled = cm.frustumCulled = false; sahne.add(em, cm);
  const su = L_('#2f7fb5'); const dn = new T.Mesh(new T.PlaneGeometry(1800, 700).rotateX(-Math.PI / 2), su); dn.position.set(0, .02, -590); const dr = new T.Mesh(new T.PlaneGeometry(15, 640).rotateX(-Math.PI / 2), su); dr.position.set(-125, .03, 50); dr.rotation.y = .12; sahne.add(dn, dr);
  // ekranlar
  const ec = tuval(1024, 448, () => { }), et = doku(ec), ekM = new T.MeshBasicMaterial({ map: et });
  for (const s of [-1, 1]) { const e = new T.Mesh(new T.PlaneGeometry(16, 7), ekM); e.position.set(s * (A + R + 9.8), 27, 0); e.rotation.y = -s * Math.PI / 2; const k = new T.Mesh(new T.BoxGeometry(.5, 7.5, 16.5), koyu); k.position.set(s * (A + R + 10.2), 27, 0); sahne.add(e, k); }
  const medya = (varlik.goruntuler || []).map(ad => { const url = 'varlik/goruntuler/' + encodeURIComponent(ad); if (/\.(mp4|webm)$/i.test(ad)) { const v = document.createElement('video'); Object.assign(v, { src: url, muted: true, loop: true, playsInline: true }); return v; } const i = new Image(); i.src = url; return i; });
  let mi = -1;
  function ekran(skor, t) {
    const g = ec.getContext('2d'), w = 1024, h = 448, kay = medya.length ? Math.floor(t / 9) % (medya.length + 1) - 1 : -1;
    if (kay !== mi) { if (medya[mi] && medya[mi].pause) medya[mi].pause(); mi = kay; if (medya[mi] && medya[mi].play) medya[mi].play().catch(() => { }); }
    const m = medya[mi], mw = m && (m.videoWidth || m.naturalWidth), mh = m && (m.videoHeight || m.naturalHeight);
    g.fillStyle = '#07102e'; g.fillRect(0, 0, w, h);
    if (mw) { const o = Math.max(w / mw, h / mh); g.drawImage(m, (w - mw * o) / 2, (h - mh * o) / 2, mw * o, mh * o); }
    else if (skor.gol) { const f = Math.floor(t * 4) & 1; g.fillStyle = f ? SARI : LACI; g.fillRect(0, 0, w, h); g.fillStyle = f ? LACI : SARI; g.textAlign = 'center'; g.textBaseline = 'middle'; sigdir(g, 'GOOOL!', w / 2, h * .54, w * .9, 300); }
    else if (skor.buyuk) { const [a, b, c] = skor.buyuk; g.fillStyle = SARI; g.fillRect(0, 0, w, 88); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = LACI; sigdir(g, a, w / 2, 48, 900, 58); g.fillStyle = SARI; sigdir(g, b, w / 2, 232, 900, 230); g.fillStyle = '#fff'; sigdir(g, c, w / 2, 392, 900, 64); }
    else if (skor.anket) {
      const { s, o, n } = skor.anket, tp = n.reduce((a, b) => a + b, 0), sh = (h - 128) / o.length, bh = Math.min(62, sh - 8); g.fillStyle = SARI; g.fillRect(0, 0, w, 84); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = LACI; sigdir(g, s, w / 2, 45, 960, 52);
      o.forEach((a, i) => { const y = 94 + i * sh + (sh - bh) / 2, p = tp ? n[i] / tp : 0; g.fillStyle = '#1c337f'; g.fillRect(40, y, w - 80, bh); g.fillStyle = '#3f66d8'; g.fillRect(40, y, (w - 80) * p, bh); g.fillStyle = '#fff'; g.textAlign = 'left'; sigdir(g, a, 62, y + bh * .55, 700, bh * .72); g.textAlign = 'right'; sigdir(g, '%' + Math.round(p * 100), w - 62, y + bh * .55, 160, bh * .72); });
      g.textAlign = 'center'; g.fillStyle = SARI; sigdir(g, tp ? tp + ' oy, sen de Anketler panelinden katıl' : 'İlk oyu sen ver: Anketler paneli', w / 2, h - 18, 900, 30, 700);
    }
    else {
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = SARI; g.fillRect(0, 0, w / 2, 88); g.fillStyle = '#e9edf5'; g.fillRect(w / 2, 0, w / 2, 88);
      g.fillStyle = LACI; sigdir(g, 'FENERBAHÇE', w / 4, 48, 440, 58); sigdir(g, 'MİSAFİR', w * .75, 48, 440, 58); g.fillStyle = '#fff'; sigdir(g, skor.b + ' - ' + skor.m, w / 2, 240, 640, 220); rozet(g, 120, 245, 82); g.fillStyle = SARI; sigdir(g, skor.yazi, w / 2, 392, 900, 60, 700);
    }
    et.needsUpdate = true;
  }
  // dev bayrak: Fenerium alt kat üstüne açılır
  const dbG = new T.PlaneGeometry(1, 1, 48, 20), db = new T.Mesh(dbG, new T.MeshLambertMaterial({ map: devDoku(0), ...dis })); db.frustumCulled = false; db.visible = false; sahne.add(db);
  function devBayrak(k, t, kamera) {
    const alt = kamera.z < -40 && kamera.y < 13 && Math.abs(kamera.x) < 36; db.material.transparent = alt; db.material.opacity = alt ? .25 : 1; db.material.depthWrite = !alt;
    db.visible = k > .01; if (!db.visible) return; const p = dbG.attributes.position;
    for (let j = 0; j <= 20; j++) for (let i = 0; i <= 48; i++) { const v = 1 - j / 20, u = (i / 48 - .5) * 62, d = 1.8 + v * 17.5 * k, o = yer(0, u, d); p.setXYZ(j * 49 + i, o.x, 1.2 + (d - 1.5) / .84 * .42 + 2.15 + cosku.value * 1.05 + Math.sin(u * .35 + t * 2.4) * .3 + Math.sin(d * .9 - t * 3) * .22, o.z); }
    p.needsUpdate = true; dbG.computeVertexNormals();
  }
  return { ekM, yerler, sm, figur: yG, devSec: v => { db.material.map = devDoku(v); }, lamba: v => lm.material.color.set('#fffbe6').multiplyScalar(v), koreo, kartGoster: v => { if (kr[0].visible !== v) kr.forEach(m => { m.visible = v; }); }, ekran, devBayrak, seyKam, seyirci: k => { oran = k; } };
}
