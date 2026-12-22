// Inside the station at 00:07: the hall with platform 13 and 14, a brick wall, and track 15 behind it.
// Minus z leads away from the square, towards track 15.
import * as THREE from 'three';
import { makeBuilder } from './build.js';
import { canvas, texture, strokes, painted, mat, rnd, pick } from './paint.js';

const WALL = -16, END = -56, HOLE = { w: 9, h: 5.6 };

export function buildStation(root, W, bake) {
  const S = { solids: [], bounds: { x0: -4.1, x1: 4.1, z0: -52, z1: 18.4 } }, { put, boxGeo, box, cyl, solid, round, flush } = makeBuilder(S.solids);
  const { stone, stoneDark, iron, wood, teal, red, white, dark } = W.mats, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const light = c => new THREE.MeshBasicMaterial({ color: c }), glow = light('#ffd9a0');
  const hang = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; root.add(m); return m; };
  const both = (text, w, h, o, x, y, z) => { for (const s of [1, -1]) hang(W.sign(text, w, h, o), x, y, z + s * 0.07, s > 0 ? 0 : Math.PI); box(w + 0.1, h + 0.1, 0.1, dark, x, y, z); };

  // Sky: deep violet with stars, apricot where it meets the ground
  const sky = texture(canvas(1024, 512, (g, w, h) => { const a = g.createLinearGradient(0, 0, 0, h * 0.56); a.addColorStop(0, '#1b1650'); a.addColorStop(0.55, '#5a3c98'); a.addColorStop(0.85, '#c670a8'); a.addColorStop(1, '#ffbf86'); g.fillStyle = a; g.fillRect(0, 0, w, h); strokes(g, w, h * 0.55, ['#7a56b8', '#33297a', '#b06ab4'], { n: 260, len: 120, wid: 22, spread: 0.12, alpha: 0.16 }); for (let i = 0; i < 420; i++) { g.globalAlpha = rnd(0.3, 1); g.fillStyle = pick(['#fff', '#ffe3c0', '#cfd6ff']); const r = rnd(0.5, 1.6); g.fillRect(rnd(w), rnd(h * 0.42), r, r); } g.globalAlpha = 1; }));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(170, 32, 20), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, fog: false, depthWrite: false })); dome.position.z = -20; root.add(dome);

  // Floors
  const tiles = (base, colors) => { const t = painted(base, colors, { size: 512, n: 1200, len: 50, wid: 14, after(g, s) { const n = 6, u = s / n; g.strokeStyle = '#4a3a6a'; g.lineWidth = 2; g.globalAlpha = 0.4; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) g.strokeRect(i * u, j * u, u, u); g.globalAlpha = 1; } }); return t; };
  const floor = (map, w, z0, z1, x = 0) => { map.repeat.set(w / 5, Math.abs(z0 - z1) / 5); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, z0 - z1), new THREE.MeshStandardMaterial({ map, roughness: 0.35 })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.001, (z0 + z1) / 2); m.receiveShadow = true; root.add(m); };
  const cool = () => tiles('#7f7aa8', ['#9490bd', '#68639a', '#a58fb4', '#5c5a92']);
  floor(cool(), 9, 20, WALL); floor(tiles('#8a62a4', ['#a678bc', '#74508f', '#c98aa8', '#6a4a92']), 9, WALL, END);
  box(9, 1.1, 36, stoneDark, 0, -0.56, 2); box(9, 1.1, 40, stoneDark, 0, -0.56, -36);
  for (const s of [-1, 1]) { box(8, 1.1, 36, stoneDark, s * 13.6, -0.56, 2); floor(cool(), 8, 20, WALL, s * 13.6); for (const z of [2, -36]) box(5.2, 0.1, z > 0 ? 36 : 40, dark, s * 7.1, -1.1, z); for (const x of [-0.72, 0.72]) box(0.08, 0.14, 76, iron, s * 7.1 + x, -1, -18); for (let z = 19; z > WALL; z -= 0.9) box(0.36, 0.02, 0.36, white, s * 3.9, 0.01, z); }

  // The hall: iron ribs, a painted glass roof, brick sides
  const glass = texture(canvas(1024, 512, (g, w, h) => { const a = g.createLinearGradient(0, 0, w, 0); a.addColorStop(0, '#e58f8c'); a.addColorStop(0.3, '#6a58b0'); a.addColorStop(0.5, '#3a3a92'); a.addColorStop(0.7, '#6a58b0'); a.addColorStop(1, '#e58f8c'); g.fillStyle = a; g.fillRect(0, 0, w, h); strokes(g, w, h, ['#8a78d0', '#4b56b4', '#d487b0', '#7fb6d8'], { n: 700, len: 70, wid: 20, dir: 1.57 }); g.strokeStyle = '#2f2c5c'; g.lineWidth = 3; for (let i = 0; i < 34; i++) { g.beginPath(); g.moveTo(i * w / 34, 0); g.lineTo(i * w / 34, h); g.stroke(); } for (let i = 0; i < 18; i++) { g.beginPath(); g.moveTo(0, i * h / 18); g.lineTo(w, i * h / 18); g.stroke(); } }));
  const RX = 20, RY = 14.5, arc = (rx, ry, z, n = 40) => Array.from({ length: n + 1 }, (_, i) => new THREE.Vector3(Math.cos(Math.PI * i / n) * rx, Math.sin(Math.PI * i / n) * ry + 1.5, z));
  { const p = [], uv = [], ix = [], n = 40; arc(RX, RY, 0, n).forEach((v, i) => { p.push(v.x, v.y, 21, v.x, v.y, WALL); uv.push(i / n, 0, i / n, 1); if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); root.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: glass, side: THREE.DoubleSide }))); }
  for (let z = 19; z > WALL; z -= 5.6) { put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arc(RX - 0.4, RY - 0.4, z)), 48, 0.2, 6), iron); put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arc(RX - 1.6, RY - 1.6, z)), 48, 0.09, 5), iron); const a = arc(RX - 0.4, RY - 0.4, z, 26), b = arc(RX - 1.6, RY - 1.6, z, 26); for (let i = 0; i < 26; i++) { const u = a[i], v = b[i + 1], m = u.clone().lerp(v, 0.5), l = u.distanceTo(v); put(new THREE.CylinderGeometry(0.05, 0.05, l, 5), iron, m.x, m.y, z, 0, 0, Math.atan2(-(v.x - u.x), v.y - u.y)); } }
  for (let i = 2; i < 19; i += 2) { const v = arc(RX - 0.5, RY - 0.5, 0, 20)[i]; box(0.12, 0.12, 36, iron, v.x, v.y, 2); }
  for (const s of [-1, 1]) { box(1, 7, 37, stone, s * 19, 3, 2); for (let z = 16; z > -14; z -= 5.6) hang(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.6), W._door), s * 18.45, 3, z, -s * Math.PI / 2); }

  // The way back to the square
  box(40, 16, 0.6, stoneDark, 0, 8, 21); for (let i = -1; i <= 1; i++) { box(2.1, 2.9, 0.1, dark, i * 2.4, 1.45, 20.6); hang(new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.6), W._door), i * 2.4, 1.45, 20.5, Math.PI); } hang(W.sign('Ausgang · Kirchenallee', 4.6, 0.6, { bg: '#24356f' }), 0, 3.5, 20.5, Math.PI);

  // Lamps, signs, benches, clock
  const lamps = []; for (let z = 14; z > WALL; z -= 7) for (const s of [-1, 1]) { cyl(0.05, 0.09, 3.6, iron, s * 2.9, 1.8, z, 8); put(new THREE.SphereGeometry(0.22, 14, 10), glow, s * 2.9, 3.75, z); round(s * 2.9, z, 0.2); }
  for (const z of [9, -8]) { both('13', 0.9, 0.9, { bg: '#24356f' }, -3.2, 3, z); both('14', 0.9, 0.9, { bg: '#24356f' }, 3.2, 3, z); }
  hang(W.sign('← Gleis 1–14', 3.4, 0.56, { bg: '#24356f' }), 0, 6.5, WALL + 0.36);
  for (const z of [4, -5]) { for (let i = 0; i < 3; i++) box(0.13, 0.06, 2, wood, -0.17 + i * 0.17, 0.46, z); for (const a of [-0.8, 0.8]) box(0.5, 0.46, 0.07, iron, 0, 0.23, z + a); solid(0, z, 0.7, 2.1); }
  { const f = new THREE.MeshBasicMaterial({ map: W.clockTex, transparent: true }); for (const s of [1, -1]) hang(new THREE.Mesh(new THREE.CircleGeometry(0.8, 36), f), 0, 5.2, 0.5 + s * 0.12, s > 0 ? 0 : Math.PI); cyl(0.86, 0.86, 0.2, iron, 0, 5.2, 0.5, 30, Math.PI / 2); cyl(0.04, 0.04, 9, iron, 0, 10.5, 0.5, 6); }

  // A train on track 14 that never finished arriving
  const lit = texture(canvas(512, 96, (g, w, h) => { g.fillStyle = '#c23a44'; g.fillRect(0, 0, w, h); strokes(g, w, h, ['#e25a56', '#9a2a40'], { n: 120, len: 90, wid: 12, spread: 0.1 }); for (let i = 0; i < 7; i++) { g.fillStyle = '#ffe0a0'; g.fillRect(14 + i * 72, 18, 50, 36); } g.fillStyle = '#fff1dd'; g.fillRect(0, 70, w, 7); }), true); lit.repeat.set(3, 1);
  const car = (map, x, z, len, h = 2.7) => { const m = new THREE.Mesh(new THREE.BoxGeometry(2.7, h, len), [0, 1].map(() => new THREE.MeshBasicMaterial({ map, color: '#cbb8d8' })).concat([0, 1, 2, 3].map(() => dark))); m.position.set(x, h / 2 - 0.35, z); m.castShadow = true; root.add(m); return m; };
  car(lit, 7.1, 0, 24); box(2.9, 0.3, 24.2, iron, 7.1, 2.45, 0); for (const s of [-1, 1]) put(new THREE.SphereGeometry(0.16, 10, 8), light('#fff3c8'), 7.1 + s * 0.8, 0.5, -12.05);

  // Travelers, papers and a falling cup, all stopped in the middle of something
  const vc = new THREE.MeshLambertMaterial({ vertexColors: true });
  const frozen = [[-1.8, 11, 2.6, 'walk', '#5f8fb8'], [1.6, 7.4, 0.3, 'stand', '#d97c6a'], [-1.9, -1.5, 2.9, 'walk', '#7a5ca0'], [1.9, -3.2, -1.4, 'stand', '#e0a854'], [-12, 6, 1.5, 'stand', '#4f8f84'], [-11.4, 4.6, 1.3, 'cheer', '#d3263c'], [-12.4, -4, 1.6, 'walk', '#c25a80'], [12.5, 9, -1.6, 'stand', '#5f8fb8']];
  for (const [x, z, r, pose, coat] of frozen) { const m = new THREE.Mesh(bake({ skin: pick(['#e8b698', '#a8714c', '#d49b78']), hair: pick(['#2a2033', '#8a5236', '#b9b2c8']), style: pick(['short', 'long', 'bob']), coat, legs: '#3b3d63', shoes: '#2d2740', skirt: rnd() > 0.6 }, pose), vc); m.position.set(x, 0, z); m.rotation.y = r; m.castShadow = true; root.add(m); if (Math.abs(x) < 4) round(x, z, 0.35); }
  box(0.42, 0.62, 0.24, teal, 2.25, 0.36, 7.5, 0.3); round(2.25, 7.5, 0.3);
  const O = new THREE.Object3D(), papers = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.21, 0.29), new THREE.MeshLambertMaterial({ color: '#fff3df', side: THREE.DoubleSide, emissive: '#5a4470' }), 46); for (let i = 0; i < 46; i++) { O.position.set(rnd(-3.6, 3.6), rnd(0.7, 4.6), rnd(-6, 3)); O.rotation.set(rnd(6), rnd(6), rnd(6)); O.updateMatrix(); papers.setMatrixAt(i, O.matrix); } papers.frustumCulled = false; root.add(papers);
  S.cup = new THREE.Group(); { const add = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); S.cup.add(o); return o; }; add(new THREE.CylinderGeometry(0.05, 0.036, 0.12, 12), white, 0, 0, 0).rotation.z = 1.9; const c = new THREE.MeshLambertMaterial({ color: '#7a4630', emissive: '#3a1a10' }); for (let i = 0; i < 14; i++) add(new THREE.SphereGeometry(rnd(0.008, 0.026), 8, 6), c, 0.07 + i * 0.022 + rnd(0.02), -0.03 - i * i * 0.0016 + rnd(0.05), rnd(-0.06, 0.06)); S.cup.position.set(1.15, 0.85, 7.3); root.add(S.cup); }

  // The wall that is not supposed to open. The middle is built from single bricks that can float away.
  const brick = mat('#a4566a', ['#bf6c74', '#8a4464', '#cf8078', '#7a3c62'], { n: 500, wid: 12, after(g, s) { g.strokeStyle = '#4a2a4c'; g.globalAlpha = 0.6; g.lineWidth = 3; for (let r = 0; r < 10; r++) { g.beginPath(); g.moveTo(0, r * s / 10); g.lineTo(s, r * s / 10); g.stroke(); for (let c = 0; c < 5; c++) { const x = (c + (r % 2) / 2) * s / 5; g.beginPath(); g.moveTo(x, r * s / 10); g.lineTo(x, (r + 1) * s / 10); g.stroke(); } } g.globalAlpha = 1; } });
  { const sh = new THREE.Shape(); sh.moveTo(-RX, -1.2); sh.lineTo(-RX, 1.5); sh.absellipse(0, 1.5, RX, RY, Math.PI, 0, true); sh.lineTo(RX, -1.2); const h = new THREE.Path(); h.moveTo(-HOLE.w / 2, 0); h.lineTo(-HOLE.w / 2, HOLE.h); h.lineTo(HOLE.w / 2, HOLE.h); h.lineTo(HOLE.w / 2, 0); sh.holes.push(h); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: false, curveSegments: 40 }), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3, uv.getY(i) / 3); put(g, brick, 0, 0, WALL - 0.3); }
  const COLS = 15, ROWS = 20, bw = HOLE.w / COLS, bh = HOLE.h / ROWS, bricks = new THREE.InstancedMesh(new THREE.BoxGeometry(bw - 0.03, bh - 0.03, 0.4), new THREE.MeshLambertMaterial({ color: '#ffffff' }), COLS * ROWS + ROWS), B = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c <= COLS; c++) { const i = B.length, x = Math.max(-HOLE.w / 2 + bw / 4, Math.min(HOLE.w / 2 - bw / 4, -HOLE.w / 2 + (c + (r % 2 ? 0 : 0.5)) * bw)), y = (r + 0.5) * bh, a = Math.atan2(y - 1.6, x) + rnd(-0.3, 0.3), d = rnd(3.9, 6.4); B.push({ x, y, d: Math.hypot(x, y - 1.5) / 6, tx: Math.cos(a) * d, ty: Math.max(0.3, 2.4 + Math.sin(a) * d * 0.8), tz: rnd(-3, 1.6), r: [rnd(6), rnd(6), rnd(6)], p: rnd(6) }); if (Math.abs(B[i].tx) < 3 && B[i].ty < 3.2) B[i].ty += 3.4; bricks.setColorAt(i, new THREE.Color(pick(['#b05c6e', '#94486a', '#c4707a', '#a0506c', '#7f3f66']))); } bricks.count = B.length; bricks.castShadow = true; bricks.frustumCulled = false; root.add(bricks);
  const seam = new THREE.Mesh(new THREE.PlaneGeometry(HOLE.w, HOLE.h), new THREE.MeshBasicMaterial({ color: '#ffcf9a', transparent: true, opacity: 0.9 })); seam.position.set(0, HOLE.h / 2, WALL - 0.24); root.add(seam);
  const shut = { x0: -5, x1: 5, z0: WALL - 0.7, z1: WALL + 0.35 }; let open = 0, want = 0;
  S.openWall = now => { want = 1; if (now) open = 1; const i = S.solids.indexOf(shut); if (i >= 0) S.solids.splice(i, 1); }; S.closeWall = () => { want = open = 0; if (!S.solids.includes(shut)) S.solids.push(shut); };

  // Track 15: violet and apricot lamps, white flowers where the safety line should be
  const warm = light('#ffc08a'), violet = light('#c79aff'); let n = 0;
  for (let z = -20; z > END; z -= 5) { const m = n++ % 2 ? warm : violet; cyl(0.05, 0.1, 3, iron, -3.7, 1.5, z, 8); put(new THREE.SphereGeometry(0.26, 14, 10), m, -3.7, 3.2, z); round(-3.7, z, 0.2); }
  both('15', 1.1, 1.1, { bg: '#5a3a9a', fg: '#ffe0b0' }, -2.2, 3.4, -21.5); for (const a of [-0.45, 0.45]) cyl(0.03, 0.03, 3.4, iron, -2.2 + a, 1.45, -21.5, 6);
  const petals = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.05, 0), new THREE.MeshLambertMaterial({ color: '#fffaf0', emissive: '#8a7ab0' }), 520), stems = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 4), new THREE.MeshLambertMaterial({ color: '#5aa088' }), 130);
  for (let i = 0; i < 130; i++) { const x = 3.9 + rnd(-0.05, 0.05), z = -17.5 - i * 0.28, h = rnd(0.16, 0.3); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.position.set(x, h / 2, z); O.scale.y = h / 0.2; O.updateMatrix(); stems.setMatrixAt(i, O.matrix); O.scale.setScalar(1); for (let k = 0; k < 4; k++) { const a = k * 1.57; O.position.set(x + Math.cos(a) * 0.045, h, z + Math.sin(a) * 0.045); O.updateMatrix(); petals.setMatrixAt(i * 4 + k, O.matrix); } } root.add(petals, stems);
  // Its train: one carriage, one lit door, one lamp at the front
  const night = texture(canvas(1024, 160, (g, w, h) => { g.fillStyle = '#25496e'; g.fillRect(0, 0, w, h); strokes(g, w, h, ['#33658c', '#1c3458', '#4a7fa0'], { n: 260, len: 120, wid: 16, spread: 0.08 }); g.fillStyle = '#f6dfb4'; g.fillRect(0, 118, w, 7); g.fillRect(0, 20, w, 4); for (let i = 0; i < 12; i++) { if (i === 5 || i === 6) continue; const x = 22 + i * 84; g.fillStyle = '#ffd792'; g.beginPath(); g.roundRect(x, 40, 56, 54, 14); g.fill(); g.fillStyle = '#e58a6a66'; g.fillRect(x, 40, 12, 54); g.fillRect(x + 44, 40, 12, 54); } }));
  car(night, 7.1, -36, 26, 3.1); put(new THREE.CylinderGeometry(1.42, 1.42, 26, 20, 1, false, Math.PI / 2, Math.PI).scale(1, 1, 0.4), teal, 7.1, 2.72, -36, Math.PI / 2);
  hang(new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.3), light('#ffe2a6')), 5.73, 1.16, -35.4, -Math.PI / 2); box(1.2, 0.08, 1.7, wood, 5, -0.03, -35.4); put(new THREE.SphereGeometry(0.3, 14, 10), warm, 7.1, 1, -49.1);
  const boards = ['MARSEILLE', 'TEMA'].map(t => { const m = hang(W.sign(t, 2.2, 0.42, { bg: '#1b1650', fg: '#ffcf8a' }), 5.7, 2.62, -35.4, -Math.PI / 2); return m; });
  // Lanterns over nothing, on the side where the ground has gone
  const lan = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial(), 70), LN = []; for (let i = 0; i < 70; i++) { LN.push([-7 - rnd(26), rnd(-3, 9), -18 - rnd(44), rnd(6)]); lan.setColorAt(i, new THREE.Color(pick(['#ffc08a', '#c79aff', '#ff9fb4', '#ffe6b0']))); } lan.frustumCulled = false; root.add(lan);
  flush(root);

  // Light
  const hemi = new THREE.HemisphereLight('#c9b4ff', '#7a4f80', 1.7), moon = new THREE.DirectionalLight('#ffc4a0', 1.5); moon.position.set(-9, 16, -8); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); moon.shadow.bias = -0.0006; moon.shadow.normalBias = 0.05; Object.assign(moon.shadow.camera, { left: -11, right: 11, top: 12, bottom: -12, near: 1, far: 50 }); root.add(hemi, moon, moon.target);
  const spots = [['#ffb878', 0, 4, 10, 30], ['#ffb878', 0, 4, -8, 30], ['#c79aff', -1, 4, -24, 34], ['#ffc08a', 3, 3, -35.4, 40]]; for (const [c, x, y, z, i] of spots) { const l = new THREE.PointLight(c, i, 17, 1.4); l.position.set(x, y, z); root.add(l); }
  const fog = new THREE.Fog('#7a58a8', 30, 120); S.enter = air => { air.fog = fog; };

  const v = new THREE.Vector3();
  S.tick = (dt, t, player) => {
    // Shadows follow the player along the platform
    moon.position.set(-9, 16, player.z - 6); moon.target.position.set(0, 0, player.z - 2);
    if (want > open) open = Math.min(1, open + dt * 0.42);
    const drift = still ? 0 : t;
    B.forEach((b, i) => { const k = THREE.MathUtils.smoothstep(open * 1.9 - b.d * 0.9, 0, 1); v.set(b.tx, b.ty + Math.sin(drift * 0.6 + b.p) * 0.12 * k, b.tz); O.position.set(b.x + (v.x - b.x) * k, b.y + (v.y - b.y) * k, WALL + v.z * k); O.rotation.set(b.r[0] * k + drift * 0.05 * k, b.r[1] * k, b.r[2] * k); O.scale.setScalar(1 - 0.3 * k); O.updateMatrix(); bricks.setMatrixAt(i, O.matrix); }); bricks.instanceMatrix.needsUpdate = true;
    seam.visible = open < 0.98; seam.material.opacity = 0.9 * (1 - open);
    LN.forEach(([x, y, z, p], i) => { O.position.set(x, y + Math.sin(drift * 0.4 + p) * 0.4, z); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); lan.setMatrixAt(i, O.matrix); }); lan.instanceMatrix.needsUpdate = true;
    boards[0].visible = Math.floor(t / 2.4) % 2 === 0; boards[1].visible = !boards[0].visible;
  };
  S.closeWall();
  return S;
}
