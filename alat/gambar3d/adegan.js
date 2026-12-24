import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const C = { mint: 0x5fd3a0, mintTua: 0x35b283, krem: 0xfff0d6, oranye: 0xff8a4c, oranyeMuda: 0xffb27a, kuning: 0xffc94d, ungu: 0x6a5fe0, lavender: 0xb9b2ff, merah: 0xff6b6b, biru: 0x5ab8ff, putih: 0xffffff, tinta: 0x231f4a, pink: 0xff9fb0, kayu: 0xe0a06a, hijau: 0x4cc36a, cokelat: 0x9a5f3a };
const mat = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.45, ...o });
const G = () => new THREE.Group();
function m(geo, c, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], o) {
  const x = new THREE.Mesh(geo, c.isMaterial ? c : mat(c, o));
  x.position.set(...p); x.scale.set(...(Array.isArray(s) ? s : [s, s, s])); x.rotation.set(...r);
  x.castShadow = x.receiveShadow = true; return x;
}
const S = new THREE.SphereGeometry(1, 64, 48);
const bola = (c, p, s, r, o) => m(S, c, p, s, r, o);
const kapsul = (c, p, rad, len, r = [0, 0, 0], o) => m(new THREE.CapsuleGeometry(rad, len, 16, 32), c, p, 1, r, o);
const kotak = (c, p, w, h, d, r = [0, 0, 0], rad = 0.12, o) => m(new RoundedBoxGeometry(w, h, d, 8, rad), c, p, 1, r, o);
const donat = (c, p, R, t, r = [0, 0, 0], arc = Math.PI * 2, o) => m(new THREE.TorusGeometry(R, t, 24, 64, arc), c, p, 1, r, o);
const putar = (c, pts, p = [0, 0, 0], o) => m(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 64), c, p, 1, [0, 0, 0], { side: THREE.DoubleSide, ...o });
const tabung = (c, pts, t) => m(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 48, t, 16), c);
function tebal(shape, c, d = 0.35, b = 0.12) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 10, curveSegments: 40 });
  g.center(); return m(g, c);
}
const isi = (g, ...x) => { g.add(...x); return g; };

function mata(g, x, y, z, tutup) {
  if (tutup) { g.add(donat(C.tinta, [x, y + 0.02, z + 0.02], 0.12, 0.028, [0, 0, Math.PI], Math.PI)); return; }
  g.add(bola(C.tinta, [x, y, z], [0.13, 0.165, 0.08], [0, 0, 0], { roughness: 0.15 }));
  g.add(bola(C.putih, [x + 0.04, y + 0.065, z + 0.07], 0.042)); g.add(bola(C.putih, [x - 0.04, y - 0.05, z + 0.07], 0.02));
}
function tunas() {
  const g = G();
  g.add(tabung(C.mintTua, [[0, 0, 0], [0.02, 0.18, 0], [0, 0.34, 0]], 0.04));
  g.add(bola(C.hijau, [-0.2, 0.42, 0], [0.25, 0.1, 0.15], [0, 0, -0.5])); g.add(bola(0x6fdc7f, [0.2, 0.45, 0], [0.25, 0.1, 0.15], [0, 0, 0.5]));
  return g;
}
function kepala(tutup) {
  const h = G();
  h.add(bola(C.mint, [0, 0, 0], [0.95, 0.86, 0.85]));
  mata(h, -0.36, 0.04, 0.76, tutup); mata(h, 0.36, 0.04, 0.76, tutup);
  h.add(bola(C.pink, [-0.6, -0.2, 0.62], [0.14, 0.09, 0.05], [0, -0.6, 0])); h.add(bola(C.pink, [0.6, -0.2, 0.62], [0.14, 0.09, 0.05], [0, 0.6, 0]));
  h.add(donat(C.tinta, [0, -0.12, 0.835], 0.12, 0.024, [0.15, 0, Math.PI], Math.PI));
  const t = tunas(); t.position.y = 0.82; h.add(t); return h;
}
function kura({ pose = 'sapa' } = {}) {
  const g = G();
  g.add(bola(C.oranye, [0, -0.9, -0.3], [1.02, 1.0, 0.66]));
  g.add(donat(C.kuning, [0, -0.92, -0.05], 0.84, 0.12, [0, 0, 0]));
  g.add(bola(C.mint, [0, -0.95, 0.05], [0.72, 0.8, 0.55])); g.add(bola(C.krem, [0, -0.98, 0.2], [0.55, 0.64, 0.45]));
  g.add(kapsul(C.mint, [-0.36, -1.72, 0.15], 0.2, 0.12)); g.add(kapsul(C.mint, [0.36, -1.72, 0.15], 0.2, 0.12));
  g.add(bola(C.mint, [-0.36, -1.85, 0.27], [0.23, 0.13, 0.28])); g.add(bola(C.mint, [0.36, -1.85, 0.27], [0.23, 0.13, 0.28]));
  const h = kepala(pose === 'tidur'); h.position.y = 0.25; g.add(h);
  if (pose === 'sapa') {
    g.add(kapsul(C.mint, [0.92, -0.42, 0.15], 0.16, 0.5, [0, 0, -0.65])); g.add(kapsul(C.mint, [-0.8, -0.95, 0.2], 0.16, 0.42, [0, 0, -0.55]));
    h.rotation.z = -0.08;
  } else if (pose === 'buku') {
    g.add(kapsul(C.mint, [0.68, -0.85, 0.5], 0.15, 0.35, [-0.9, 0, 0.3])); g.add(kapsul(C.mint, [-0.68, -0.85, 0.5], 0.15, 0.35, [-0.9, 0, -0.3]));
    const b = buku(); b.scale.setScalar(0.62); b.position.set(0, -1.0, 0.95); b.rotation.x = -0.25; g.add(b); h.rotation.x = 0.18;
  } else if (pose === 'peta') {
    g.add(kapsul(C.mint, [0.8, -0.95, 0.25], 0.16, 0.4, [-0.3, 0, 0.5])); g.add(kapsul(C.mint, [-0.92, -0.42, 0.15], 0.16, 0.5, [0, 0, 0.65]));
    const p = pin(); p.scale.setScalar(0.42); p.position.set(-1.28, 0.42, 0.2); g.add(p); h.rotation.z = 0.08;
  } else { g.add(kapsul(C.mint, [0.72, -0.95, 0.3], 0.15, 0.4, [-0.3, 0, 0.4])); g.add(kapsul(C.mint, [-0.72, -0.95, 0.3], 0.15, 0.4, [-0.3, 0, -0.4])); }
  return g;
}
function buku() {
  const g = G();
  g.add(kotak(C.ungu, [-0.62, 0, -0.05], 1.25, 1.55, 0.12, [0, 0.35, 0], 0.05)); g.add(kotak(C.ungu, [0.62, 0, -0.05], 1.25, 1.55, 0.12, [0, -0.35, 0], 0.05));
  g.add(kotak(C.krem, [-0.58, 0, 0.07], 1.12, 1.4, 0.14, [0, 0.35, 0], 0.05)); g.add(kotak(C.krem, [0.58, 0, 0.07], 1.12, 1.4, 0.14, [0, -0.35, 0], 0.05));
  g.add(bola(C.oranye, [-0.56, 0.12, 0.2], [0.27, 0.27, 0.06], [0, 0.35, 0]));
  [0.3, 0.05, -0.2].forEach((y, i) => g.add(kotak(C.lavender, [0.56, y, 0.18], i === 2 ? 0.45 : 0.72, 0.09, 0.06, [0, -0.35, 0], 0.03)));
  return g;
}
function pin() {
  const g = G(); g.add(putar(C.merah, new THREE.SplineCurve([[0.01, -1.25], [0.14, -1.05], [0.5, -0.4], [0.78, 0.1], [0.84, 0.45], [0.7, 0.85], [0.38, 1.1], [0.001, 1.18]].map((q) => new THREE.Vector2(...q))).getPoints(60).map((v) => [Math.max(v.x, 0), v.y]))); g.add(bola(C.putih, [0, 0.38, 0.66], [0.36, 0.36, 0.25])); return g;
}
const mangkuk = (c) => putar(c, [[0, -0.62], [0.45, -0.62], [0.5, -0.55], [0.85, -0.3], [1.12, 0.1], [1.2, 0.45], [1.13, 0.47], [1.03, 0.12], [0.75, -0.2], [0, -0.42]]);
function sendok(c) { const g = G(); g.add(kapsul(c, [0, -0.5, 0], 0.09, 1.5)); g.add(bola(c, [0, 0.62, 0], [0.33, 0.46, 0.13])); g.add(bola(0x000000, [0, 0.64, 0.1], [0.23, 0.34, 0.05], [0, 0, 0], { transparent: true, opacity: 0.12 })); return g; }
const letak = (o, p, r = [0, 0, 0], s = 1) => { o.position.set(...p); o.rotation.set(...r); o.scale.setScalar(s); return o; };

const OBJ = {
  sapa: () => kura({ pose: 'sapa' }), baca: () => kura({ pose: 'buku' }), peta: () => kura({ pose: 'peta' }), tidur: () => kura({ pose: 'tidur' }),
  kepala: () => { const g = kepala(false); g.position.y = -0.2; return isi(G(), g); },
  bola: () => isi(G(), bola(C.kuning, [0, 0, 0], 1.15), donat(C.oranye, [0, 0, 0], 1.1, 0.12, [1.2, 0.35, 0]), bola(C.putih, [-0.35, 0.72, 0.78], [0.16, 0.1, 0.05], [0, -0.4, 0.4])),
  drum: () => isi(G(), letak(mangkuk(C.oranye), [0, -0.15, 0], [0.2, 0, 0]), letak(sendok(C.kayu), [0.45, 0.65, 0.2], [0, 0, -0.75], 0.85)),
  balok: () => isi(G(), kotak(C.biru, [-0.6, -0.55, 0], 1.05, 1.05, 1.05, [0, 0.35, 0]), kotak(C.kuning, [0.6, -0.55, 0.1], 1.05, 1.05, 1.05, [0, -0.25, 0]), kotak(C.merah, [0.02, 0.52, 0.05], 1.05, 1.05, 1.05, [0, 0.15, 0.04])),
  buku: () => isi(G(), letak(buku(), [0, 0, 0], [-0.25, 0.15, 0.05], 0.98)),
  cermin: () => { const g = G(); g.add(donat(C.ungu, [0, 0.3, 0], 0.85, 0.15)); g.add(m(new THREE.CylinderGeometry(0.82, 0.82, 0.1, 64), 0xcdeaff, [0, 0.3, 0], 1, [Math.PI / 2, 0, 0], { roughness: 0.08, metalness: 0.2 })); g.add(kapsul(C.ungu, [0, -1.0, 0], 0.14, 0.6)); g.add(kapsul(C.putih, [-0.25, 0.5, 0.08], 0.05, 0.35, [0, 0, -0.7])); return letak(isi(G(), g), [0, 0, 0], [0, 0.25, -0.2]); },
  kain: () => { const geo = new THREE.PlaneGeometry(2.4, 1.9, 60, 50), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.2 * Math.sin(x * 3.2 + y * 0.8)); p.setY(i, y - 0.12 * x * x); } geo.computeVertexNormals(); const g = G(); g.add(m(geo, C.ungu, [0, 0, 0], 1, [-0.2, 0.2, 0.08], { side: THREE.DoubleSide, roughness: 0.75, clearcoat: 0 })); [[-0.8, 0.45], [0, 0.6], [0.8, 0.4], [-0.4, -0.1], [0.45, -0.1], [-0.85, -0.65], [0.02, -0.65], [0.85, -0.7]].forEach(([x, y]) => g.children[0].add(bola(C.kuning, [x, y - 0.12 * x * x, 0.2 * Math.sin(x * 3.2 + y * 0.8) + 0.02], [0.13, 0.13, 0.03]))); return g; },
  sendok: () => isi(G(), letak(sendok(C.kayu), [0.05, 0.1, 0], [0, 0.2, -0.6], 1.15)),
  gelas: () => isi(G(), putar(C.biru, [[0, -1], [0.62, -1], [0.68, -0.92], [0.88, 0.85], [0.8, 0.88], [0.62, -0.8], [0, -0.82]]), m(new THREE.CylinderGeometry(0.78, 0.74, 0.05, 48), 0xd8f1ff, [0, 0.6, 0]), donat(C.biru, [0.95, 0, 0], 0.42, 0.11, [0, 0, -Math.PI / 2 - 0.1], Math.PI)),
  tanaman: () => { const g = G(); g.add(putar(C.oranye, [[0, -1.1], [0.6, -1.1], [0.85, -0.15], [0.95, -0.12], [0.95, 0.1], [0.8, 0.1], [0.75, -0.05], [0, -0.05]])); g.add(bola(C.cokelat, [0, -0.02, 0], [0.76, 0.1, 0.76])); const t = tunas(); t.position.y = 0; t.scale.setScalar(2.1); g.add(t); return g; },
  krayon: () => { const g = G(); [[C.merah, -0.6, 0.3], [C.kuning, 0, 0], [C.biru, 0.6, -0.3]].forEach(([c, x, r]) => { const k = G(); k.add(m(new THREE.CylinderGeometry(0.25, 0.25, 1.5, 32), c, [0, -0.2, 0])); k.add(m(new THREE.ConeGeometry(0.21, 0.5, 32), c, [0, 0.78, 0])); k.add(m(new THREE.CylinderGeometry(0.262, 0.262, 0.8, 32), C.krem, [0, -0.25, 0])); g.add(letak(k, [x, 0, 0], [0, 0, r])); }); return g; },
  kardus: () => isi(G(), kotak(C.kayu, [0, -0.35, 0], 1.7, 1.2, 1.3, [0, 0, 0], 0.06), kotak(0xf0bb88, [-0.98, 0.42, 0], 0.75, 0.07, 1.25, [0, 0, -0.55], 0.03), kotak(0xf0bb88, [0.98, 0.42, 0], 0.75, 0.07, 1.25, [0, 0, 0.55], 0.03), bola(C.mint, [-0.3, 0.42, 0], 0.42), kotak(C.kuning, [0.38, 0.42, 0], 0.62, 0.62, 0.62, [0.2, 0.5, 0.2], 0.08)),
  hati: () => { const s = new THREE.Shape(); s.moveTo(0, -1); s.bezierCurveTo(-0.5, -0.55, -1.15, -0.1, -1.1, 0.45); s.bezierCurveTo(-1.05, 1, -0.3, 1.1, 0, 0.55); s.bezierCurveTo(0.3, 1.1, 1.05, 1, 1.1, 0.45); s.bezierCurveTo(1.15, -0.1, 0.5, -0.55, 0, -1); const x = tebal(s, C.merah, 0.35, 0.2); x.rotation.set(0, -0.25, 0.08); return isi(G(), x); },
  bulan: () => { const s = new THREE.Shape(); s.absarc(0, 0, 1.05, 0.65, Math.PI * 2 - 0.65 + 0.3, false); s.absarc(0.62, 0.1, 0.78, -1.75, 1.75 + 0.1, true); const x = tebal(s, C.kuning, 0.25, 0.12); return isi(G(), x, bola(C.putih, [0.75, 0.75, 0.2], 0.13), bola(C.putih, [0.95, 0.15, 0.2], 0.08)); },
  nada: () => isi(G(), bola(C.ungu, [-0.62, -0.72, 0], [0.42, 0.32, 0.3], [0, 0, 0.35]), bola(C.ungu, [0.62, -0.5, 0], [0.42, 0.32, 0.3], [0, 0, 0.35]), kapsul(C.ungu, [-0.27, 0.08, 0], 0.085, 1.4), kapsul(C.ungu, [0.97, 0.3, 0], 0.085, 1.4), kotak(C.ungu, [0.35, 0.92, 0], 1.38, 0.34, 0.24, [0, 0, 0.18], 0.1)),
  kaus: () => { const s = new THREE.Shape(); s.moveTo(-0.45, 1.05); s.lineTo(0.35, 1.05); s.lineTo(0.35, -0.1); s.bezierCurveTo(0.6, -0.25, 1.1, -0.3, 1.1, -0.7); s.bezierCurveTo(1.1, -1.1, 0.7, -1.05, 0.2, -1.05); s.bezierCurveTo(-0.45, -1.05, -0.5, -0.7, -0.45, -0.1); s.closePath(); const x = tebal(s, C.biru, 0.4, 0.16); return isi(G(), x, kotak(C.putih, [-0.33, 0.95, 0], 1.08, 0.34, 0.78, [0, 0, 0], 0.12), kotak(C.kuning, [-0.33, 0.5, 0], 1.12, 0.2, 0.76, [0, 0, 0], 0.08)); },
  pisang: () => isi(G(), letak(isi(G(), bola(C.merah, [0.55, -0.35, 0], 0.68), tabung(C.cokelat, [[0.55, 0.25, 0], [0.6, 0.45, 0], [0.7, 0.6, 0]], 0.05), bola(C.hijau, [0.88, 0.5, 0], [0.22, 0.08, 0.13], [0, 0, 0.35])), [0, 0, 0]), tabung(C.kuning, [[-1.15, 0.75, 0.3], [-1.05, 0, 0.4], [-0.5, -0.65, 0.5], [0.25, -0.85, 0.6]], 0.27), bola(C.cokelat, [-1.16, 0.95, 0.3], [0.1, 0.16, 0.1]), bola(C.kuning, [0.25, -0.85, 0.6], 0.27)),
  bubur: () => isi(G(), letak(isi(G(), mangkuk(C.mint), m(new THREE.CylinderGeometry(1.08, 1.05, 0.1, 64), C.krem, [0, 0.3, 0]), bola(C.oranye, [-0.35, 0.36, 0.3], 0.17), bola(C.oranye, [0.15, 0.36, 0.45], 0.13), bola(C.hijau, [0.35, 0.36, 0.05], 0.13), bola(C.oranye, [-0.05, 0.36, -0.2], 0.14)), [0, -0.15, 0], [0.4, 0, 0]), letak(sendok(C.kuning), [0.75, 0.6, -0.1], [0, 0, -0.65 + Math.PI], 0.7)),
  perisai: () => { const s = new THREE.Shape(); s.moveTo(0, 1.1); s.bezierCurveTo(0.35, 0.9, 0.7, 0.85, 0.95, 0.8); s.bezierCurveTo(1, -0.1, 0.7, -0.75, 0, -1.15); s.bezierCurveTo(-0.7, -0.75, -1, -0.1, -0.95, 0.8); s.bezierCurveTo(-0.7, 0.85, -0.35, 0.9, 0, 1.1); const x = tebal(s, C.mint, 0.28, 0.14); return letak(isi(G(), x, kotak(C.putih, [0, 0.05, 0.3], 0.95, 0.27, 0.16, [0, 0, 0], 0.07), kotak(C.putih, [0, 0.05, 0.3], 0.27, 0.95, 0.16, [0, 0, 0], 0.07)), [0, 0, 0], [0, -0.25, 0]); },
  rumah: () => { const s = new THREE.Shape(); s.moveTo(-1.15, 0); s.lineTo(0, 0.95); s.lineTo(1.15, 0); s.closePath(); const a = tebal(s, C.oranye, 1.1, 0.1); a.position.y = 0.6; return letak(isi(G(), kotak(C.krem, [0, -0.5, 0], 1.7, 1.2, 1.2, [0, 0, 0], 0.08), a, kotak(C.ungu, [0, -0.68, 0.6], 0.45, 0.8, 0.1, [0, 0, 0], 0.05), bola(C.kuning, [0.12, -0.68, 0.67], 0.05)), [0, 0, 0], [0.1, -0.35, 0]); },
  bintang: () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.52 : 1.08, a = Math.PI / 2 + i * Math.PI / 5; s[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); } s.closePath(); const x = tebal(s, C.kuning, 0.25, 0.2); x.rotation.set(0, -0.2, 0.1); return isi(G(), x); },
  pin: () => isi(G(), pin()),
  kura: () => { const g = G(); g.add(bola(C.oranye, [0, 0.1, 0], [1.05, 0.78, 0.9])); g.add(donat(C.kuning, [0, -0.12, 0], 0.98, 0.13, [Math.PI / 2, 0, 0])); [[0, 0.88, 0], [-0.55, 0.68, 0.35], [0.5, 0.66, 0.4], [0, 0.55, 0.72]].forEach((p) => g.add(bola(C.oranyeMuda, p, [0.2, 0.09, 0.2], [p[2] * 0.9, 0, -p[0] * 0.9]))); [[-0.7, 0.5], [0.7, 0.5], [-0.65, -0.5], [0.65, -0.5]].forEach(([x, z]) => g.add(bola(C.mint, [x, -0.42, z], [0.27, 0.2, 0.32]))); const h = kepala(false); h.scale.setScalar(0.55); h.position.set(-1.12, 0.32, 0.55); h.rotation.y = -0.25; g.add(h); return g; },
  mobil: () => isi(G(), kotak(C.merah, [0, -0.2, 0], 2.3, 0.72, 1.15, [0, 0, 0], 0.25), kotak(C.merah, [-0.1, 0.35, 0], 1.3, 0.72, 1.02, [0, 0, 0], 0.26), kotak(0xcdeaff, [-0.1, 0.4, 0.05], 1.05, 0.42, 1.0, [0, 0, 0], 0.12), ...[[-0.68, 0.5], [0.68, 0.5], [-0.68, -0.5], [0.68, -0.5]].flatMap(([x, z]) => [m(new THREE.CylinderGeometry(0.33, 0.33, 0.26, 40), C.tinta, [x, -0.55, z], 1, [Math.PI / 2, 0, 0]), m(new THREE.CylinderGeometry(0.15, 0.15, 0.3, 32), C.kuning, [x, -0.55, z], 1, [Math.PI / 2, 0, 0])]), bola(C.kuning, [1.13, -0.15, 0.32], 0.12)),
  sikat: () => letak(isi(G(), kapsul(C.biru, [0, -0.35, 0], 0.15, 2.0), kotak(C.biru, [0, 1.0, 0], 0.42, 0.85, 0.26, [0, 0, 0], 0.12), ...[0.72, 0.92, 1.12, 1.3].flatMap((y, i) => [-0.11, 0.11].map((x) => kotak(i % 2 ? C.putih : C.mint, [x, y, 0.28], 0.17, 0.15, 0.36, [0, 0, 0], 0.05)))), [0, 0, 0], [0.1, 0.55, -0.6]),
  pesawat: () => { const f = (v, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v.flat(), 3)); g.computeVertexNormals(); return m(g, c, [0, 0, 0], 1, [0, 0, 0], { side: THREE.DoubleSide, flatShading: true, clearcoat: 0, roughness: 0.7 }); }; return letak(isi(G(), f([[0, 0, 1.6], [-1.15, 0.28, -1.1], [-0.12, 0.1, -1.1]], C.lavender), f([[0, 0, 1.6], [0.12, 0.1, -1.1], [1.15, 0.28, -1.1]], C.lavender), f([[0, 0, 1.6], [-0.12, 0.1, -1.1], [0, -0.5, -1.0]], C.ungu), f([[0, 0, 1.6], [0, -0.5, -1.0], [0.12, 0.1, -1.1]], C.ungu)), [0, 0, 0], [0.75, 2.2, 0.35]); },
  senter: () => letak(isi(G(), m(new THREE.CylinderGeometry(0.3, 0.3, 1.3, 40), C.ungu, [0, -0.5, 0]), m(new THREE.CylinderGeometry(0.52, 0.3, 0.5, 40), C.ungu, [0, 0.38, 0]), m(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 40), 0xfff3b0, [0, 0.64, 0]), bola(C.kuning, [0, -0.25, 0.3], [0.11, 0.17, 0.07]), m(new THREE.CylinderGeometry(0.85, 0.46, 1.0, 48, 1, true), 0xffd95e, [0, 1.17, 0], 1, [0, 0, 0], { transparent: true, opacity: 0.45, side: THREE.DoubleSide })), [0, 0, 0], [0, 0, -0.75]),
  ikan: () => isi(G(), bola(C.oranye, [0.1, 0, 0], [1.0, 0.72, 0.55]), bola(C.krem, [0.1, -0.22, 0.05], [0.8, 0.48, 0.52]), bola(C.oranyeMuda, [-1.05, 0.3, 0], [0.42, 0.22, 0.12], [0, 0, -0.7]), bola(C.oranyeMuda, [-1.05, -0.3, 0], [0.42, 0.22, 0.12], [0, 0, 0.7]), bola(C.oranyeMuda, [0, 0.75, 0], [0.42, 0.24, 0.1], [0, 0, -0.2]), bola(C.oranyeMuda, [0, -0.08, 0.56], [0.27, 0.15, 0.07], [0, 0, -0.4]), bola(C.putih, [0.62, 0.2, 0.42], [0.17, 0.19, 0.1]), bola(C.tinta, [0.66, 0.2, 0.5], [0.1, 0.12, 0.06])),
  topi: () => isi(G(), m(new THREE.CylinderGeometry(1.25, 1.25, 0.1, 64), C.kuning, [0, -0.5, 0]), donat(C.kuning, [0, -0.5, 0], 1.25, 0.06, [Math.PI / 2, 0, 0]), m(new THREE.SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2), C.kuning, [0, -0.45, 0], [0.75, 0.95, 0.75]), donat(C.merah, [0, -0.25, 0], 0.74, 0.1, [Math.PI / 2, 0, 0])),
  awan: () => isi(G(), bola(C.putih, [0, 0.35, 0], [0.75, 0.68, 0.6]), bola(C.putih, [-0.68, 0.12, 0], [0.55, 0.48, 0.5]), bola(C.putih, [0.7, 0.14, 0], [0.58, 0.5, 0.5]), kapsul(C.putih, [0, -0.08, 0], 0.32, 1.3, [0, 0, Math.PI / 2]), ...[[-0.6, -0.75], [0, -0.95], [0.6, -0.75]].flatMap(([x, y]) => [bola(C.biru, [x, y, 0.1], [0.16, 0.18, 0.15]), m(new THREE.ConeGeometry(0.135, 0.26, 32), C.biru, [x, y + 0.2, 0.1])])),
};

const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 0.92; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.append(r.domElement);
const env = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture;
window.daftar = Object.keys(OBJ);
window.render = (nama, px) => {
  r.setPixelRatio(1); r.setSize(px, px);
  const sc = new THREE.Scene(); sc.environment = env; sc.environmentIntensity = 0.6;
  const k = new THREE.DirectionalLight(0xfff4e6, 2.1); k.position.set(-3, 5, 6); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.radius = 8; k.shadow.bias = -0.0008; k.shadow.normalBias = 0.03; Object.assign(k.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); sc.add(k);
  const f = new THREE.DirectionalLight(0xc9c2ff, 0.9); f.position.set(5, 1, 3); sc.add(f);
  const o = OBJ[nama](); if (!['sapa', 'baca', 'peta', 'tidur', 'kepala', 'kain'].includes(nama)) { o.rotation.y += -0.3; o.rotation.x += 0.18; }
  sc.add(o); o.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(o, true), c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3());
  const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 100); const d = (Math.max(z.x, z.y) / 2 * 1.08) / Math.tan(THREE.MathUtils.degToRad(12)) + z.z / 2;
  cam.position.set(c.x, c.y + d * 0.06, c.z + d); cam.lookAt(c); r.setClearColor(0, 0); r.render(sc, cam);
  return r.domElement.toDataURL('image/png');
};
window.siap = true;
