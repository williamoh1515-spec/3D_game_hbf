// The square in front of Hamburg Hauptbahnhof. Plus x is right when you leave the station, minus z is the street.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvas, texture, strokes, painted, mat, rnd, pick } from './paint.js';

export const MOODS = {
  arrival: { top: '#4d62b3', mid: '#ee8f8c', low: '#ffd08a', sun: '#ffac62', sunI: 3.4, hemi: '#ffc4b4', ground: '#6a5590', hemiI: 1.5, fog: '#e79a8c', glow: 1, rain: 0 },
  crisis:  { top: '#2c3472', mid: '#a85a8c', low: '#ff9a78', sun: '#ff8a68', sunI: 1.7, hemi: '#b39be0', ground: '#443a78', hemiI: 1.35, fog: '#8c5f94', glow: 1.5, rain: 0 },
  call:    { top: '#33508f', mid: '#f39a86', low: '#ffe0a0', sun: '#ffbd70', sunI: 2.9, hemi: '#ffd2b8', ground: '#75609a', hemiI: 1.6, fog: '#eea58e', glow: 1.7, rain: 0 },
  police:  { top: '#33476e', mid: '#7f8fb4', low: '#d9c3c4', sun: '#b9c4ee', sunI: 1.3, hemi: '#b9c8ee', ground: '#4c4f78', hemiI: 1.6, fog: '#8b98b8', glow: 1.2, rain: 0 },
  back:    { top: '#1f2a52', mid: '#53608f', low: '#a98aa6', sun: '#94a4e0', sunI: 0.9, hemi: '#93a2da', ground: '#3b3d6a', hemiI: 1.45, fog: '#59658f', glow: 1.6, rain: 1 },
};

export function buildWorld(scene) {
  const W = { solids: [], update: [], glow: [], lamps: [] };
  const batches = new Map();
  const tmp = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();

  // Static pieces are collected per material and merged, which keeps the frame rate up.
  const put = (geo, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(tmp.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1)));
    if (!batches.has(material)) batches.set(material, []);
    batches.get(material).push(g);
  };
  const boxGeo = (w, h, d, s = 3) => {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
      const k = f * 4 + i;
      uv.setXY(k, uv.getX(k) * dims[f][0] / s, uv.getY(k) * dims[f][1] / s);
    }
    return g;
  };
  const box = (w, h, d, m, x, y, z, ry = 0, rx = 0, rz = 0) => put(boxGeo(w, h, d), m, x, y, z, rx, ry, rz);
  const cyl = (r1, r2, h, m, x, y, z, seg = 12, rx = 0, ry = 0, rz = 0) => put(new THREE.CylinderGeometry(r1, r2, h, seg), m, x, y, z, rx, ry, rz);
  const solid = (x, z, w, d) => W.solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
  const round = (x, z, r) => W.solids.push({ x, z, r });
  W.solid = solid; W.round = round;

  // Materials
  const stone = mat('#d9a988', ['#eec3a0', '#c98f7c', '#e8b48e', '#b98390', '#f2d0a8'], { n: 900, len: 46, wid: 12, after(g, s) {
    g.globalAlpha = 0.22; g.strokeStyle = '#7e5068'; g.lineWidth = 2;
    for (let r = 0; r < 4; r++) { g.beginPath(); g.moveTo(0, r * s / 4); g.lineTo(s, r * s / 4 + rnd(-2, 2)); g.stroke();
      for (let c = 0; c < 3; c++) { const x = (c + (r % 2) / 2) * s / 3; g.beginPath(); g.moveTo(x, r * s / 4); g.lineTo(x, (r + 1) * s / 4); g.stroke(); } }
    g.globalAlpha = 1; } });
  const stoneDark = mat('#a87683', ['#bd8a88', '#8f6280', '#c79a8c', '#7d5878'], { n: 700, wid: 12 });
  const copper = mat('#5fa596', ['#7cc4ac', '#4a8a90', '#90d2b4', '#3f7484'], { n: 700, dir: 1.57, wid: 10 });
  const iron = mat('#3f4668', ['#525c86', '#2f3454', '#66709a'], { n: 300 });
  const wood = mat('#a9693f', ['#c98452', '#87503a', '#db9b62', '#74463c'], { n: 500, len: 90, wid: 6, spread: 0.06 });
  const teal = mat('#2f8c8c', ['#3da8a2', '#256f7c', '#56bdb0'], { n: 400 });
  const red = mat('#cf3d3c', ['#e4584a', '#aa2f42', '#f0705a'], { n: 400 });
  const white = mat('#f1e6dc', ['#ffffff', '#e0cfd0', '#f8efe2'], { n: 300 });
  const dark = mat('#2c2f4c', ['#3b3f63', '#20223b'], { n: 200 });
  const curb = mat('#b49aa6', ['#c9b0b4', '#967f98'], { n: 300 });
  const asphalt = mat('#574f72', ['#665d84', '#4a4366', '#75698c', '#554a78'], { n: 900, len: 60, wid: 14 });
  W.mats = { stone, stoneDark, copper, iron, wood, teal, red, white, dark };

  // Ground: painted paving with warm and violet stones
  const paving = painted('#b78f94', ['#c9a19a', '#a07f92', '#d6b09f', '#93779a', '#c3949c'], { size: 512, n: 1500, len: 50, wid: 14, alpha: 0.3, after(g, s) {
    const n = 8, u = s / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      g.globalAlpha = rnd(0.03, 0.2); g.fillStyle = pick(['#ffd9b0', '#6d5690', '#e99a86', '#7a86b8', '#f3c39c']);
      g.fillRect(x * u + 2, y * u + 2, u - 4, u - 4);
      g.globalAlpha = 0.35; g.strokeStyle = '#6f5476'; g.lineWidth = 2; g.strokeRect(x * u, y * u, u, u);
    } g.globalAlpha = 1; } });
  paving.repeat.set(16, 11);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(76, 48), new THREE.MeshStandardMaterial({ map: paving, roughness: 0.55, metalness: 0.05 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, 9); ground.receiveShadow = true; scene.add(ground);
  W.ground = ground;
  box(150, 0.1, 14, asphalt, 0, -0.17, -22.2);
  box(150, 0.24, 0.5, curb, 0, -0.08, -15.2);
  box(150, 0.3, 14, curb, 0, -0.12, -35);
  for (let x = -60; x < 60; x += 5) box(2.2, 0.02, 0.16, white, x, -0.1, -22.2);
  for (let i = 0; i < 9; i++) box(0.55, 0.02, 11, white, -1.5 + i * 1.1, -0.1, -22);

  // The station: glass arch between two clock towers
  const Z = 15;
  const hall = canvas(1024, 640, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#6d6fc0'); gr.addColorStop(0.35, '#e58a9a'); gr.addColorStop(0.7, '#ffbe74'); gr.addColorStop(1, '#fff0b4');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    strokes(g, w, h, ['#ffd694', '#ff9c84', '#ffe9b8', '#c477a8', '#8a86d6'], { n: 900, len: 120, wid: 26, dir: 1.57, alpha: 0.2 });
    // hints of the roof ribs inside
    g.strokeStyle = '#8a4f78'; g.globalAlpha = 0.4;
    for (let i = 0; i < 6; i++) { g.lineWidth = 9 - i; g.beginPath(); g.ellipse(w / 2, h, w * 0.46 - i * 62, h * 0.86 - i * 74, 0, Math.PI, 0); g.stroke(); }
    g.globalAlpha = 1;
  });
  const arch = new THREE.Shape();
  const AW = 11, AH = 13;
  arch.moveTo(-AW, 0); arch.lineTo(-AW, 4); arch.absellipse(0, 4, AW, AH - 4, Math.PI, 0, true); arch.lineTo(AW, 0);
  const hallGeo = new THREE.ShapeGeometry(arch, 40);
  { const p = hallGeo.attributes.position, uv = hallGeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 - p.getX(i) / (AW * 2), p.getY(i) / AH); }
  const hallMat = new THREE.MeshBasicMaterial({ map: texture(hall), color: 0xffffff });
  const hallGlass = new THREE.Mesh(hallGeo, hallMat);
  hallGlass.rotation.y = Math.PI; hallGlass.position.set(0, 0, Z + 0.35); scene.add(hallGlass);
  W.glow.push({ m: hallMat, base: 0.86, gain: 0.16 });

  const wall = new THREE.Shape();
  wall.moveTo(-14.5, 0); wall.lineTo(-14.5, 15); wall.lineTo(-11, 15); wall.quadraticCurveTo(0, 20.5, 11, 15); wall.lineTo(14.5, 15); wall.lineTo(14.5, 0);
  wall.lineTo(-14.5, 0);
  const hole = new THREE.Path();
  hole.moveTo(-AW, 0.01); hole.lineTo(-AW, 4); hole.absellipse(0, 4, AW, AH - 4, Math.PI, 0, true); hole.lineTo(AW, 0.01); hole.lineTo(-AW, 0.01);
  wall.holes.push(hole);
  const wallGeo = new THREE.ExtrudeGeometry(wall, { depth: 1.4, bevelEnabled: false, curveSegments: 40 });
  { const uv = wallGeo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3, uv.getY(i) / 3); }
  put(wallGeo, stone, 0, 0, Z);
  // mullions
  for (let x = -9; x <= 9; x += 1.5) { const h = 4 + (AH - 4) * Math.sqrt(1 - (x / AW) ** 2); box(x % 4.5 === 0 ? 0.26 : 0.1, h, 0.2, iron, x, h / 2, Z + 0.2); }
  for (const y of [3.4, 5.6, 7.8, 10]) { const w = y < 4 ? AW : AW * Math.sqrt(1 - ((y - 4) / (AH - 4)) ** 2); box(w * 2, y < 4 ? 0.34 : 0.12, 0.24, iron, 0, y, Z + 0.18); }
  { const c = new THREE.EllipseCurve(0, 4, AW + 0.35, AH - 3.6, 0, Math.PI), pts = c.getPoints(48).map(p => new THREE.Vector3(p.x, p.y, 0));
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.36, 8), stoneDark, 0, 0, Z - 0.05); }
  // wings with arched windows
  const winTex = lit => texture(canvas(128, 256, (g, w, h) => {
    g.fillStyle = '#4a4574'; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, 0, h);
    if (lit) { gr.addColorStop(0, '#ff9f6b'); gr.addColorStop(1, '#ffe7a0'); } else { gr.addColorStop(0, '#6f78c4'); gr.addColorStop(1, '#e08a9c'); }
    g.fillStyle = gr; g.beginPath(); g.moveTo(14, h - 8); g.lineTo(14, 64); g.arc(w / 2, 64, 50, Math.PI, 0); g.lineTo(w - 14, h - 8); g.fill();
    g.save(); g.clip(); strokes(g, w, h, lit ? ['#fff4c4', '#ffb573', '#f98a6a'] : ['#8c93dc', '#f0a0a4', '#565ea8'], { n: 90, len: 70, wid: 14, dir: 1.2 }); g.restore();
    g.strokeStyle = '#4a4574'; g.lineWidth = 7; g.beginPath(); g.moveTo(w / 2, 14); g.lineTo(w / 2, h); g.moveTo(14, 80); g.lineTo(w - 14, 80); g.moveTo(14, 164); g.lineTo(w - 14, 164); g.stroke();
  }));
  const winLit = new THREE.MeshBasicMaterial({ map: winTex(true) }), winDim = new THREE.MeshBasicMaterial({ map: winTex(false) });
  W.glow.push({ m: winLit, base: 0.8, gain: 0.2 }, { m: winDim, base: 0.75, gain: 0 });
  const pane = (w, h, m, x, y, z, ry = Math.PI) => put(new THREE.PlaneGeometry(w, h), m, x, y, z, 0, ry);
  for (const s of [-1, 1]) {
    box(20, 10.5, 6, stone, s * 31, 5.25, Z + 3.2);
    box(20.6, 0.6, 6.6, stoneDark, s * 31, 10.7, Z + 3.2);
    box(20.4, 0.35, 6.3, stoneDark, s * 31, 5.3, Z + 3.1);
    box(20.6, 3, 0.4, copper, s * 31, 12.2, Z + 2.4, 0, 0.55);
    for (let i = 0; i < 6; i++) { const x = s * (22.8 + i * 3.2); pane(1.9, 3.8, rnd() > 0.35 ? winLit : winDim, x, 2.5, Z + 0.16); pane(1.7, 3.2, rnd() > 0.5 ? winLit : winDim, x, 7.9, Z + 0.16); }
    // tower
    const tx = s * 17.7;
    box(6.4, 26, 6.4, stone, tx, 13, Z + 2.2);
    for (const y of [5.5, 15.5, 21]) box(6.9, 0.45, 6.9, stoneDark, tx, y, Z + 2.2);
    box(7.2, 0.8, 7.2, stoneDark, tx, 26.2, Z + 2.2);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { cyl(0.05, 0.42, 2.4, copper, tx + a * 3.1, 27.8, Z + 2.2 + b * 3.1, 6); }
    put(new THREE.CylinderGeometry(1.5, 4.7, 4.6, 4, 1), copper, tx, 28.9, Z + 2.2, 0, Math.PI / 4);
    cyl(1.1, 1.1, 1.8, stoneDark, tx, 32, Z + 2.2, 8);
    cyl(0.05, 1.5, 3.6, copper, tx, 34.7, Z + 2.2, 8);
    pane(1.6, 3.4, winLit, tx - 1.3, 10.6, Z - 1.02); pane(1.6, 3.4, winDim, tx + 1.3, 10.6, Z - 1.02);
    pane(1.7, 3.2, winDim, tx, 2.6, Z - 1.02);
    solid(tx, Z + 2, 6.8, 7);
  }
  solid(0, Z + 2, 80, 3.6);
  // clocks on the towers
  W.clock = canvas(256, 256, () => {});
  W.clockTex = texture(W.clock);
  W.setTime = (h, m) => {
    const g = W.clock.getContext('2d'), c = 128;
    g.fillStyle = '#5a3d5e'; g.beginPath(); g.arc(c, c, 126, 0, 7); g.fill();
    g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(c, c, 112, 0, 7); g.fill();
    g.strokeStyle = '#3a3158'; g.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = i % 3 ? 6 : 12; g.beginPath(); g.moveTo(c + Math.sin(a) * 84, c - Math.cos(a) * 84); g.lineTo(c + Math.sin(a) * 100, c - Math.cos(a) * 100); g.stroke(); }
    const hand = (a, l, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(c - Math.sin(a) * 14, c + Math.cos(a) * 14); g.lineTo(c + Math.sin(a) * l, c - Math.cos(a) * l); g.stroke(); };
    hand((h % 12 + m / 60) * Math.PI / 6, 54, 14); hand(m * Math.PI / 30, 82, 8);
    W.clockTex.needsUpdate = true;
  };
  W.setTime(18, 52);
  const clockMat = new THREE.MeshBasicMaterial({ map: W.clockTex, transparent: true });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CircleGeometry(2.2, 40), clockMat); m.position.set(s * 17.7, 18.3, Z - 1.06); m.rotation.y = Math.PI; scene.add(m); }

  // Lettered signs
  const sign = (text, w, h, { bg = '#2b3f8f', fg = '#fff6e0', font = '700', px = 128, basic = true, sub = '' } = {}) => {
    const c = canvas(Math.round(px * w / h), px, (g, cw, ch) => {
      g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.globalAlpha = 0.5; strokes(g, cw, ch, [bg, '#ffffff22', '#00000022'], { n: 40, len: 80 });
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      let s = ch * (sub ? 0.42 : 0.66); g.font = `${font} ${s}px "Barlow Condensed", Arial Narrow, sans-serif`;
      while (g.measureText(text).width > cw * 0.9) { s -= 2; g.font = `${font} ${s}px "Barlow Condensed", Arial Narrow, sans-serif`; }
      g.fillText(text, cw / 2, ch * (sub ? 0.36 : 0.54));
      if (sub) { g.font = `500 ${ch * 0.24}px "Barlow Condensed", Arial Narrow, sans-serif`; g.fillText(sub, cw / 2, ch * 0.76); }
    });
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: texture(c) }) : new THREE.MeshLambertMaterial({ map: texture(c) }));
  };
  W.sign = sign;
  const hang = (m, x, y, z, ry = Math.PI, parent = scene) => { m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; };
  hang(sign('HAMBURG HAUPTBAHNHOF', 12, 1.05, { bg: '#7d4d6c', fg: '#ffe9bd' }), 0, 14.4, Z - 0.03);
  // canopy and doors
  box(14, 0.3, 3, iron, 0, 3.75, Z - 1.4); box(14.2, 0.5, 0.12, teal, 0, 3.8, Z - 2.95);
  for (const x of [-6.6, 6.6]) { cyl(0.09, 0.12, 3.7, iron, x, 1.85, Z - 2.7); round(x, Z - 2.7, 0.25); }
  for (let i = -2; i <= 2; i++) { box(1.9, 2.7, 0.08, dark, i * 2.2, 1.35, Z + 0.1); pane(1.66, 2.4, winLitDoor(), i * 2.2, 1.38, Z + 0.04); }
  function winLitDoor() { return W._door ||= new THREE.MeshBasicMaterial({ map: painted('#ffd98e', ['#fff1c0', '#ffb56e', '#ffcf8a'], { n: 200, dir: 1.5 }) }); }
  hang(sign('Ausgang', 2.4, 0.5, { bg: '#24356f' }), 0, 3.2, Z - 2.9);
  hang(sign('S', 0.72, 0.72, { bg: '#2d8f5a' }), 4.6, 3.1, Z - 2.92); hang(sign('U', 0.72, 0.72, { bg: '#2456b8' }), 5.5, 3.1, Z - 2.92);

  // Buildings across the street, with a gap where the sun goes down
  const facade = (cols, rows, base, lines, lit) => texture(canvas(cols * 48, rows * 64, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); strokes(g, w, h, lines, { n: 500, len: 70, wid: 16 });
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const on = rnd() < lit; g.fillStyle = on ? pick(['#ffe09a', '#ffc27a', '#ffd1a8']) : pick(['#4d4a86', '#5c5a98', '#8a6a9c']);
      g.fillRect(c * 48 + 13, r * 64 + 14, 22, 36); g.fillStyle = '#ffffff33'; g.fillRect(c * 48 + 23, r * 64 + 14, 2, 36); g.fillRect(c * 48 + 10, r * 64 + 51, 28, 3);
    }
  }));
  const cityMats = [
    ['#b96a78', ['#cf8084', '#9c5a76', '#e09a8c']], ['#c98a6c', ['#dfa27c', '#a86f6e', '#f0b88c']],
    ['#7878a8', ['#8f8fc0', '#62628e', '#a59cc4']], ['#d8b090', ['#eccaa4', '#b98f8c', '#c79a90']], ['#8a5a7c', ['#a06c8c', '#70486c', '#b88296']],
  ].map(([b, l]) => new THREE.MeshLambertMaterial({ map: facade(7, 6, b, l, 0.42) }));
  const row = [[-62, 14, 17, 0], [-48, 13, 21, 2], [-24, 10, 18, 3], [-13, 12, 22, 0], [-1, 12, 17, 1], [11.5, 13, 23, 4], [24, 12, 19, 3], [37, 14, 22, 2], [52, 16, 18, 0], [68, 16, 21, 1]];
  for (const [x, w, h, k] of row) {
    put(new THREE.BoxGeometry(w - 0.3, h, 10), cityMats[k], x, h / 2 - 0.1, -44);
    put(new THREE.CylinderGeometry(0.01, 7.4, 4, 4), rnd() > 0.5 ? copper : stoneDark, x, h + 1.8, -44, 0, Math.PI / 4);
    box(w - 1, 0.3, 1.6, pick([teal, red, white, wood]), x, 3.3, -38.4);
    pane(w - 1.6, 2.5, W._door, x, 1.6, -38.95, 0);
  }
  const shops = [['HOTEL ALSTERBLICK', '#d1495b'], ['Spätkauf', '#2d8f8a'], ['Döner & Mehr', '#e07a3f'], ['Pension Möwe', '#5b5ea6'], ['Wäscherei', '#3f88c5']];
  [-24, -13, -1, 11.5, 24].forEach((x, i) => hang(sign(shops[i][0], 6, 0.9, { bg: shops[i][1] }), x, 4.1, -38.4, 0));
  // Side street walls
  put(new THREE.BoxGeometry(10, 20, 26), cityMats[2], -46, 10, -4); put(new THREE.BoxGeometry(10, 18, 14), cityMats[1], -47, 9, 18);
  put(new THREE.BoxGeometry(12, 19, 16), cityMats[0], 47, 9.5, -6);

  // Police station on the right side of the square
  box(6, 5, 11, white, 25.2, 2.5, 3); box(6.4, 0.4, 11.4, W.mats.iron, 25.2, 5.1, 3); box(0.12, 0.7, 11.05, new THREE.MeshLambertMaterial({ color: '#2b56b0' }), 22.16, 3.9, 3);
  solid(25.2, 3, 6.4, 11.2);
  hang(sign('POLIZEI', 4.2, 0.8, { bg: '#1f48a8' }), 22.08, 3.9, 3, -Math.PI / 2);
  for (const z of [-0.8, 6.8]) pane(2.2, 1.7, winDim, 22.17, 1.9, z, -Math.PI / 2);
  pane(1.5, 2.5, W._door, 22.17, 1.25, 3, -Math.PI / 2);
  const blue = new THREE.MeshBasicMaterial({ color: '#4d86ff' });
  put(new THREE.SphereGeometry(0.26, 16, 12), blue, 21.8, 3, 4.6); box(0.5, 0.08, 0.08, iron, 22, 3.3, 4.6);

  // Kiosk on the left by the station
  { const x = -11, z = 9.4;
    box(4.4, 1.1, 2.6, teal, x, 0.55, z); box(4.6, 0.1, 0.8, wood, x, 1.14, z - 1.35); box(4.4, 0.35, 2.6, teal, x, 2.75, z);
    for (const a of [-2.1, 2.1]) box(0.14, 2, 2.6, teal, x + a, 1.8, z); box(4.4, 2, 0.12, W._door, x, 1.8, z + 1.2);
    for (let i = 0; i < 9; i++) box(0.5, 0.06, 1.5, i % 2 ? white : red, x - 2 + i * 0.5, 2.66, z - 1.9, 0, -0.32);
    solid(x, z - 0.1, 4.7, 3.1); hang(sign('KIOSK · KAFFEE · FRANZBRÖTCHEN', 4.2, 0.42, { bg: '#24615f', fg: '#ffeab8' }), x, 3.12, z - 1.33); box(4.3, 0.5, 0.06, teal, x, 3.12, z - 1.27);
    const cols = ['#ffd166', '#ef476f', '#ff8c61', '#9b5de5', '#fff1e6'].map(c => new THREE.MeshLambertMaterial({ color: c }));
    for (let b = 0; b < 4; b++) { const bx = x - 3.2 - (b % 2) * 0.7, bz = z - 1.4 - Math.floor(b / 2) * 0.8; cyl(0.24, 0.18, 0.5, iron, bx, 0.25, bz);
      for (let i = 0; i < 14; i++) { const a = rnd(6.3), r = rnd(0.24); put(new THREE.IcosahedronGeometry(rnd(0.06, 0.1), 0), cols[(b + (i > 10)) % 5], bx + Math.cos(a) * r, rnd(0.6, 0.86), bz + Math.sin(a) * r); } }
    solid(x - 3.6, z - 1.8, 1.5, 1.6);
    const jars = [red, white, wood, W.mats.copper]; for (let i = 0; i < 7; i++) cyl(0.09, 0.09, 0.24, jars[i % 4], x - 1.7 + i * 0.28, 1.3, z - 1.2, 8);
  }

  // Trees with painted leaves
  const leaf = ['#f2a65a', '#e8705a', '#f7c873', '#c9587a'].map((c, i) => mat(c, [['#ffd08a', '#d9813f'], ['#ff9a78', '#b84a5a'], ['#ffe6a0', '#dd9a4a'], ['#ea80a0', '#93406e']][i], { n: 260, len: 24, wid: 12, spread: 3 }));
  const tree = (x, z, k) => {
    cyl(0.13, 0.26, 3.4, stoneDark, x, 1.7, z, 8); round(x, z, 0.45); cyl(0.9, 0.9, 0.16, curb, x, 0.05, z, 20);
    for (let i = 0; i < 4; i++) { const a = i * 1.6 + k; put(new THREE.CylinderGeometry(0.05, 0.1, 1.8, 6), stoneDark, x + Math.cos(a) * 0.55, 3.8, z + Math.sin(a) * 0.55, 0, -a, -0.7); }
    for (let i = 0; i < 15; i++) { const a = rnd(6.3), r = rnd(0.2, 1.7), g = new THREE.IcosahedronGeometry(rnd(0.6, 1.15), 2), p = g.attributes.position;
      for (let v = 0; v < p.count; v++) { const n = 1 + 0.16 * Math.sin(p.getX(v) * 9 + i) * Math.cos(p.getY(v) * 8 + p.getZ(v) * 7); p.setXYZ(v, p.getX(v) * n, p.getY(v) * n * 0.85, p.getZ(v) * n); } g.computeVertexNormals();
      put(g, leaf[(k + (i % 5 === 0 ? 1 : 0)) % 4], x + Math.cos(a) * r, rnd(4, 6.1) - r * 0.35, z + Math.sin(a) * r); }
  };
  tree(-17.5, 3, 0); tree(-6, -11.8, 1); tree(6.5, -12, 2); tree(18, -11, 3); tree(-20.5, -11, 1);

  // Lamps
  const bulb = new THREE.MeshBasicMaterial({ color: '#ffe2a0' }); W.glow.push({ m: bulb, base: 1, gain: 0.7 });
  for (const [x, z] of [[-8.4, -5.6], [8.6, -1.8], [-3, -12.6], [14.5, -12.6], [-16, 7.5], [13.6, 9.6]]) {
    cyl(0.06, 0.11, 4.2, iron, x, 2.1, z, 8); cyl(0.2, 0.26, 0.3, iron, x, 0.15, z, 8); put(new THREE.SphereGeometry(0.24, 16, 12), bulb, x, 4.4, z); cyl(0.02, 0.3, 0.2, iron, x, 4.72, z, 8); round(x, z, 0.28);
    W.lamps.push([x, z]);
  }
  // Low steps around an old plinth: the heart of the court
  { const x = -14.6, z = -6.2;
    box(5, 0.36, 5, stoneDark, x, 0.18, z); box(3.6, 0.36, 3.6, stone, x, 0.54, z); box(2, 2.1, 2, stone, x, 1.75, z); box(2.4, 0.24, 2.4, stoneDark, x, 2.9, z);
    put(new THREE.SphereGeometry(0.55, 18, 14), copper, x, 3.5, z); put(new THREE.TorusGeometry(0.8, 0.05, 8, 40), copper, x, 3.5, z, 0.5, 0.4);
    solid(x, z, 5, 5); }
  // Benches
  for (const [x, z, r] of [[1.6, -8.8, 0], [12.6, 4.6, -Math.PI / 2]]) {
    const c = Math.cos(r), s = Math.sin(r);
    for (let i = 0; i < 3; i++) box(2, 0.06, 0.13, wood, x + s * (i * 0.17 - 0.17), 0.46, z + c * (i * 0.17 - 0.17), r);
    for (let i = 0; i < 2; i++) box(2, 0.13, 0.05, wood, x - s * 0.3, 0.68 + i * 0.2, z - c * 0.3, r);
    for (const a of [-0.8, 0.8]) box(0.07, 0.46, 0.5, iron, x + c * a, 0.23, z - s * a, r);
    solid(x, z, r ? 0.8 : 2.1, r ? 2.1 : 0.8);
  }
  // Emergency pillar
  { const x = 4.6, z = 0.4; box(0.5, 2.1, 0.34, red, x, 1.05, z); solid(x, z, 0.6, 0.5);
    hang(sign('NOTRUF 112', 0.44, 0.24, { bg: '#fff3e0', fg: '#b3202c' }), x, 1.85, z + 0.18, 0); hang(sign('SOS', 0.3, 0.3, { bg: '#fff3e0', fg: '#b3202c' }), x, 1.35, z + 0.18, 0); hang(sign('NOTRUF 112', 0.44, 0.24, { bg: '#fff3e0', fg: '#b3202c' }), x, 1.85, z - 0.18); }
  // City map: the way out to the rest of the game
  { const x = -3.4, z = 3.2; for (const a of [-1.35, 1.35]) box(0.12, 2.5, 0.12, iron, x + a, 1.25, z); box(2.9, 1.9, 0.1, iron, x, 1.55, z); box(2.9, 0.12, 0.3, teal, x, 2.56, z); solid(x, z, 3, 0.5);
    const map = canvas(768, 500, (g, w, h) => {
      g.fillStyle = '#f8e3bd'; g.fillRect(0, 0, w, h); strokes(g, w, h, ['#ffeecb', '#f0cfa4', '#f6d8b8'], { n: 300, len: 80, wid: 24 });
      g.fillStyle = '#5aa7b8'; g.beginPath(); g.moveTo(0, 380); g.bezierCurveTo(200, 330, 420, 440, w, 360); g.lineTo(w, 452); g.bezierCurveTo(460, 500, 240, 410, 0, 460); g.fill();
      g.beginPath(); g.ellipse(430, 128, 62, 88, 0.3, 0, 7); g.ellipse(392, 224, 34, 26, 0, 0, 7); g.fill();
      g.strokeStyle = '#d8806a'; g.lineWidth = 5; for (const p of [[0, 200, 768, 250], [120, 0, 300, 400], [560, 0, 500, 400], [0, 320, 768, 300], [680, 60, 420, 390]]) { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.stroke(); }
      g.fillStyle = '#c9364a'; g.beginPath(); g.arc(520, 262, 17, 0, 7); g.fill(); g.fillStyle = '#4b2f55'; g.font = '700 30px "Barlow Condensed", sans-serif';
      for (const [t, a, b] of [['Hauptbahnhof', 545, 272], ['Alster', 455, 60], ['Reeperbahn', 90, 290], ['Landungsbrücken', 150, 368], ['Speicherstadt', 470, 352], ['Steindamm', 600, 210]]) g.fillText(t, a, b);
      g.fillStyle = '#24615f'; g.fillRect(0, 0, w, 44); g.fillStyle = '#ffeab8'; g.fillText('STADTPLAN · Sie sind hier', 18, 33);
    });
    for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.72), new THREE.MeshLambertMaterial({ map: texture(map), emissive: '#5a3a30', emissiveIntensity: 0.4 })); m.position.set(x, 1.55, z + s * 0.06); m.rotation.y = s > 0 ? 0 : Math.PI; scene.add(m); } }

  // Pfand bottle, ball, guitar
  const bottle = new THREE.Group(); { const m = new THREE.MeshLambertMaterial({ color: '#4fae7a', emissive: '#1c5a3c' }); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.18, 10), m), b = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.04, 0.1, 10), m); b.position.y = 0.14; bottle.add(a, b); } bottle.position.set(2.2, 0.59, -8.8); scene.add(bottle); W.bottle = bottle;
  const ballTex = texture(canvas(256, 128, (g, w, h) => { g.fillStyle = '#fff6e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f8a8a'; for (let y = 0; y < 3; y++) for (let x = 0; x < 6; x++) { g.beginPath(); g.arc((x + (y % 2) / 2) * 43 + 10, y * 43 + 22, 10, 0, 7); g.fill(); } }));
  W.ball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), new THREE.MeshLambertMaterial({ map: ballTex })); W.ball.position.set(8.3, 0.15, -6.6); W.ball.castShadow = true; scene.add(W.ball); W.ballV = new THREE.Vector3();

  // The court: blankets, crates, a patched parasol, a shopping cart, a guitar
  const court = W.court = new THREE.Group(); scene.add(court);
  const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0, parent = court) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const patch = texture(canvas(256, 256, (g, s) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = pick(['#e4572e', '#17bebb', '#ffc914', '#76448a', '#ef7f9b', '#4a6fa5']); g.fillRect(x * 64, y * 64, 64, 64); } strokes(g, s, s, ['#ffffff', '#3b2a55', '#ffd9a0'], { n: 240, len: 40, alpha: 0.18 }); g.strokeStyle = '#fff3d6'; g.setLineDash([7, 7]); g.lineWidth = 3; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } }), true);
  const patchMat = new THREE.MeshLambertMaterial({ map: patch, side: THREE.DoubleSide });
  W.parasol = new THREE.Group(); court.add(W.parasol); W.parasol.position.set(-12.9, 0, -1.5);
  add(new THREE.CylinderGeometry(0.03, 0.03, 2.7, 8), iron, 0, 1.35, 0, 0, 0, 0, W.parasol);
  W.canopy = add(new THREE.ConeGeometry(2, 0.7, 10, 1, true), patchMat, 0, 2.65, 0, 0, 0, 0, W.parasol);
  add(new THREE.BoxGeometry(2.1, 0.04, 1.4), patchMat, -13.6, 0.02, -0.9, 0, 0.3); add(new THREE.BoxGeometry(1.7, 0.05, 1.1), new THREE.MeshLambertMaterial({ map: painted('#6b4a8a', ['#8a63ac', '#523a72', '#d47aa0'], { n: 300 }) }), -11.2, 0.03, -1.6, 0, -0.4);
  for (const [x, z, r] of [[-11.3, -2.5, 0.2], [-13.5, -2.7, -0.3], [-14.6, -1.5, 1]]) add(boxGeo(0.55, 0.42, 0.42), wood, x, 0.21, z, 0, r);
  round(-11.3, -2.5, 0.5); round(-13.5, -2.6, 0.5); round(-14.6, -1.5, 0.5); round(-12.9, -1.5, 0.2);
  { const cart = new THREE.Group(); court.add(cart); cart.position.set(-16.3, 0, -1.2); cart.rotation.y = 0.5; round(-16.3, -1.2, 0.7);
    const wire = new THREE.MeshLambertMaterial({ color: '#b8bfdc' }); for (let i = 0; i < 6; i++) { add(new THREE.BoxGeometry(0.02, 0.5, 0.02), wire, -0.45 + i * 0.18, 0.75, 0.28, 0, 0, 0, cart); add(new THREE.BoxGeometry(0.02, 0.5, 0.02), wire, -0.45 + i * 0.18, 0.75, -0.28, 0, 0, 0, cart); } for (const y of [0.5, 0.75, 1]) for (const z of [-0.28, 0.28]) add(new THREE.BoxGeometry(0.96, 0.02, 0.02), wire, 0, y, z, 0, 0, 0, cart);
    [['#e4572e', -0.2, 0.75], ['#ffc914', 0.2, 0.8], ['#17bebb', 0, 1.08], ['#ef7f9b', 0.28, 1.1]].forEach(([c, x, y], i) => add(new THREE.IcosahedronGeometry(0.24, 1), new THREE.MeshLambertMaterial({ color: c }), x, y, (i % 2) * 0.12 - 0.06, 0, 0, 0, cart)); for (const x of [-0.35, 0.35]) for (const z of [-0.22, 0.22]) add(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 10), dark, x, 0.07, z, 1.57, 0, 0, cart); }
  { const g = W.guitar = new THREE.Group(); court.add(g); g.position.set(-10.2, 0.42, -4.1); g.rotation.set(-0.22, 0.5, 0);
    const body = new THREE.MeshLambertMaterial({ map: painted('#c97a36', ['#e79a4a', '#9c5528', '#f3b562'], { n: 200 }) }); const a = add(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 22), body, 0, -0.18, 0, 1.57, 0, 0, g); const b = add(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 22), body, 0, 0.1, 0, 1.57, 0, 0, g); add(new THREE.CylinderGeometry(0.07, 0.07, 0.105, 16), dark, 0, 0, 0.002, 1.57, 0, 0, g); add(new THREE.BoxGeometry(0.06, 0.6, 0.04), dark, 0, 0.5, 0.02, 0, 0, 0, g); add(new THREE.BoxGeometry(0.09, 0.14, 0.04), wood, 0, 0.84, 0.01, 0, 0, 0, g);
    add(boxGeo(0.5, 0.5, 0.4), wood, -10.35, 0.25, -4.4, 0, 0.5); round(-10.3, -4.3, 0.45); }

  // What the next evening can hold, depending on the choice
  const lights = W.lights = new THREE.Group(); scene.add(lights); { const a = [[-8.4, 3.9, -5.6], [-12.9, 3.1, -1.5], [-17.5, 3.6, 3], [-16, 4, 7.5]]; const c = ['#ffd166', '#ff8fa3', '#8ce0d0', '#ffb26b'].map(x => new THREE.MeshBasicMaterial({ color: x }));
    for (let s = 0; s < 3; s++) { const p = new THREE.Vector3(...a[s]), r = new THREE.Vector3(...a[s + 1]); const mid = p.clone().lerp(r, 0.5); mid.y -= 0.8; const curve = new THREE.QuadraticBezierCurve3(p, mid, r); lights.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.012, 4), dark)); for (let i = 1; i < 11; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), c[i % 4]); m.position.copy(curve.getPoint(i / 11)); m.position.y -= 0.08; lights.add(m); } } const l = new THREE.PointLight('#ffb870', 14, 9, 1.6); l.position.set(-12.6, 2.4, -2.4); lights.add(l); }
  const seat = W.seat = new THREE.Group(); scene.add(seat); { add(boxGeo(0.6, 0.46, 0.46), new THREE.MeshLambertMaterial({ map: painted('#ffc05c', ['#ffd98a', '#f29b3f'], { n: 200 }) }), -11.9, 0.23, -3.9, 0, 0.7, 0, seat); const s = sign('NEU', 0.5, 0.26, { bg: '#ffb84f', fg: '#7a2f4a' }); s.position.set(-11.72, 0.25, -3.72); s.rotation.y = 0.7; s.translateZ(0.02); seat.add(s); }
  const candles = W.candles = new THREE.Group(); scene.add(candles); { const wax = new THREE.MeshLambertMaterial({ color: '#fff0d8', emissive: '#7a3a20' }), wr = new THREE.MeshLambertMaterial({ color: '#d8364a', emissive: '#7a1420' }), fl = new THREE.MeshBasicMaterial({ color: '#ffd27a' }); W.flames = [];
    for (let i = 0; i < 22; i++) { const x = -14.6 + rnd(-1.9, 1.9), up = i % 3 === 0, z = up ? -4.1 : rnd(-3.4, -2.9), y = up ? 0.36 : 0, h = rnd(0.1, 0.24); add(new THREE.CylinderGeometry(0.05, 0.05, h, 10), i % 2 ? wax : wr, x, y + h / 2, z, 0, 0, 0, candles); const f = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), fl); f.scale.y = 1.9; f.position.set(x, y + h + 0.05, z); candles.add(f); W.flames.push(f); }
    const fc = ['#ffd166', '#ef476f', '#fff1e6', '#c77dff'].map(c => new THREE.MeshLambertMaterial({ color: c })); for (let b = 0; b < 4; b++) for (let i = 0; i < 9; i++) add(new THREE.IcosahedronGeometry(0.07, 0), fc[(b + i % 2) % 4], -16 + b * 0.95 + rnd(-0.15, 0.15), 0.45 + rnd(0.1), -4.1 + rnd(-0.1, 0.12), 0, 0, 0, candles);
    const l = W.candleLight = new THREE.PointLight('#ff9a50', 12, 8, 1.6); l.position.set(-14.5, 0.9, -2.7); candles.add(l); const sc = add(new THREE.TorusGeometry(0.13, 0.05, 8, 20), teal, -8.4, 1.5, -5.6, 1.57, 0, 0, candles); sc.scale.set(1, 1, 1.8); add(new THREE.BoxGeometry(0.14, 0.6, 0.03), teal, -8.4, 1.2, -5.44, 0, 0, 0.1, candles); }
  const tape = W.tape = new THREE.Group(); scene.add(tape); { const t = texture(canvas(256, 32, g => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#fff6ec' : '#d63a44'; g.beginPath(); g.moveTo(i * 32 - 16, 0); g.lineTo(i * 32 + 16, 0); g.lineTo(i * 32, 32); g.lineTo(i * 32 - 32, 32); g.fill(); } }), true); const pts = [[-10.4, -0.4], [-10.4, -4], [-17.6, -0.4]]; const link = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), tt = t.clone(); tt.repeat.set(l / 1.4, 1); add(new THREE.PlaneGeometry(l, 0.12), new THREE.MeshLambertMaterial({ map: tt, side: THREE.DoubleSide }), (a[0] + b[0]) / 2, 0.95, (a[1] + b[1]) / 2, 0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0, tape); }; for (const p of pts) { add(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 8), red, p[0], 0.55, p[1], 0, 0, 0, tape); add(new THREE.CylinderGeometry(0.2, 0.24, 0.08, 12), dark, p[0], 0.04, p[1], 0, 0, 0, tape); } link(pts[0], pts[1]); link(pts[2], pts[0]); }

  // Vehicles of the Feuerwehr: in Hamburg the fire department also sends the ambulances
  W.vehicle = kind => {
    const g = new THREE.Group(), L = kind === 'engine' ? 7.4 : 5.6, H = kind === 'engine' ? 2.5 : 2.3;
    const body = kind === 'engine' ? red : white, stripe = kind === 'engine' ? white : red;
    add(boxGeo(L - 1.7, H, 2.2), body, -0.85, 0.55 + H / 2, 0, 0, 0, 0, g); const cab = add(boxGeo(1.8, H * 0.86, 2.15), body, L / 2 - 0.9, 0.55 + H * 0.43, 0, 0, 0, 0, g);
    add(new THREE.BoxGeometry(L, 0.28, 2.24), stripe, 0, 1.25, 0, 0, 0, 0, g); add(new THREE.BoxGeometry(0.06, H * 0.36, 1.9), winDim, L / 2 + 0.01, 0.55 + H * 0.6, 0, 0, 0, 0, g); add(new THREE.BoxGeometry(1, H * 0.34, 2.2), winDim, L / 2 - 0.85, 0.55 + H * 0.6, 0, 0, 0, 0, g);
    for (const x of [-L / 2 + 1.1, L / 2 - 1.1]) for (const z of [-0.95, 0.95]) add(new THREE.CylinderGeometry(0.44, 0.44, 0.3, 18), dark, x, 0.42, z, 1.57, 0, 0, g);
    for (const s of [1, -1]) { const t = sign(kind === 'engine' ? 'FEUERWEHR' : 'FEUERWEHR · RETTUNGSDIENST', 3, 0.42, { bg: kind === 'engine' ? '#c43a3c' : '#f3e7dc', fg: kind === 'engine' ? '#fff3dd' : '#b3202c', basic: false }); t.position.set(-0.9, 2, s * 1.115); t.rotation.y = s > 0 ? 0 : Math.PI; g.add(t); }
    if (kind === 'engine') { for (const z of [-0.3, 0.3]) add(new THREE.BoxGeometry(5, 0.08, 0.08), iron, -0.9, H + 0.75, z, 0, 0, 0, g); for (let i = 0; i < 10; i++) add(new THREE.BoxGeometry(0.06, 0.06, 0.6), iron, -3.2 + i * 0.5, H + 0.75, 0, 0, 0, 0, g); }
    const bm = new THREE.MeshBasicMaterial({ color: '#3f7dff' }); add(new THREE.BoxGeometry(0.3, 0.2, 1.5), bm, L / 2 - 1, H * 0.86 + 0.66, 0, 0, 0, 0, g);
    const light = new THREE.PointLight('#4f8bff', 0, 26, 1.3); light.position.set(L / 2 - 1, 3.4, 0); g.add(light);
    g.userData = { bm, light, siren: false }; scene.add(g); return g;
  };
  W.engine = W.vehicle('engine'); W.engine.position.set(11.5, -0.1, -17.2);
  W.ambulance = W.vehicle('ambulance'); W.ambulance.position.set(60, -0.1, -17.4); W.ambulance.rotation.y = Math.PI;

  // Pigeons
  W.pigeons = []; const pg = new THREE.MeshLambertMaterial({ color: '#8f93b8' }), pn = new THREE.MeshLambertMaterial({ color: '#4d8f8a' }), pb = new THREE.MeshLambertMaterial({ color: '#ff9f6b' });
  for (let i = 0; i < 9; i++) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), pg); b.scale.set(0.8, 0.8, 1.45); b.position.y = 0.15; const t = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.14), pg); t.position.set(0, 0.15, -0.18); const h = new THREE.Group(); h.position.set(0, 0.2, 0.1); const n = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), pn); n.scale.y = 1.5; n.position.y = 0.04; const k = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.05, 6), pb); k.rotation.x = 1.57; k.position.set(0, 0.07, 0.06); h.add(n, k); const wings = [-1, 1].map(s => { const w = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.015, 0.16), pg); w.geometry.translate(s * 0.1, 0, 0); w.position.set(s * 0.05, 0.2, 0); w.visible = false; g.add(w); return w; }); g.add(b, t, h); g.position.set(rnd(-1.5, 3), 0, rnd(-5.5, -2)); g.rotation.y = rnd(6); b.castShadow = true; scene.add(g); W.pigeons.push({ g, h, wings, home: g.position.clone(), p: rnd(6), fly: 0, v: new THREE.Vector3() }); }

  // Merge the static world
  for (const [m, list] of batches) { const o = new THREE.Mesh(mergeGeometries(list), m); o.castShadow = o.receiveShadow = !(m instanceof THREE.MeshBasicMaterial); scene.add(o); }

  // Sky, sun, light
  const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sun: { value: new THREE.Color() }, dir: { value: new THREE.Vector3(-0.62, 0.2, -0.76).normalize() }, t: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 top,mid,low,sun,dir; uniform float t;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+3.1; a*=.5; } return s; }
      void main(){ vec3 v=normalize(d); float y=v.y; float s=max(dot(v,dir),0.);
        vec3 c=mix(low,mid,smoothstep(-.02,.26,y)); c=mix(c,top,smoothstep(.18,.72,y));
        vec2 p=v.xz/(abs(y)+.22); float cl=smoothstep(.45,.8,fb(vec2(p.x*1.5+t*.006,p.y*2.6)));
        vec3 cc=mix(mid*1.12,low*1.15,smoothstep(.2,.9,s)); c=mix(c,cc,cl*.75*smoothstep(-.02,.1,y));
        c+=sun*(pow(s,900.)*2.2+pow(s,28.)*.42+pow(s,5.)*.14);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` })); scene.add(sky);
  const sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 26, bottom: -22, near: 1, far: 120 }); scene.add(sun, sun.target); sun.position.set(-34, 24, -42); sun.target.position.set(0, 0, -1);
  const hemi = new THREE.HemisphereLight('#fff', '#fff', 1); scene.add(hemi);
  // The station glows onto the square
  const spill = new THREE.PointLight('#ffb878', 60, 24, 1.3); spill.position.set(0, 5, 10); scene.add(spill);
  scene.fog = new THREE.Fog('#fff', 34, 150);
  W.sun = sun; W.sky = sky;

  // Light shafts, drifting leaves and dust, rain
  const shaft = texture(canvas(64, 256, (g, w, h) => { const a = g.createLinearGradient(0, 0, 0, h); a.addColorStop(0, '#fff'); a.addColorStop(1, '#000'); g.fillStyle = a; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'multiply'; const b = g.createLinearGradient(0, 0, w, 0); b.addColorStop(0, '#000'); b.addColorStop(0.5, '#fff'); b.addColorStop(1, '#000'); g.fillStyle = b; g.fillRect(0, 0, w, h); }));
  const shaftMat = new THREE.MeshBasicMaterial({ map: shaft, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0.1, fog: false });
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4 + (i % 3), 46), shaftMat); m.position.set(-22 + i * 5.6, 8, -18 + (i % 2) * 5); m.rotation.set(-1.17, 0, 0, 'YXZ'); m.rotation.y = 0.69; m.rotation.order = 'YXZ'; m.rotateZ(Math.PI * 0); scene.add(m); }
  const N = 130, leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.09), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: '#6a2a20' }), N), L = [];
  for (let i = 0; i < N; i++) { L.push({ x: rnd(-24, 24), y: rnd(0, 7), z: rnd(-15, 13), s: rnd(0.25, 0.6), p: rnd(6) }); leaves.setColorAt(i, new THREE.Color(pick(['#ffb05c', '#f0705a', '#ffd982', '#d8587c']))); } leaves.frustumCulled = false; scene.add(leaves);
  const dustN = 260, dp = new Float32Array(dustN * 3); for (let i = 0; i < dustN; i++) dp.set([rnd(-24, 24), rnd(0.2, 7), rnd(-16, 13)], i * 3);
  const dotTex = texture(canvas(32, 32, g => { const a = g.createRadialGradient(16, 16, 0, 16, 16, 16); a.addColorStop(0, '#ffffffff'); a.addColorStop(1, '#ffffff00'); g.fillStyle = a; g.fillRect(0, 0, 32, 32); }));
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(dp, 3)), new THREE.PointsMaterial({ map: dotTex, size: 0.07, transparent: true, depthWrite: false, color: '#ffe0a8', opacity: 0.8, blending: THREE.AdditiveBlending })); scene.add(dust);
  const rp = new Float32Array(900 * 6); for (let i = 0; i < 900; i++) { const x = rnd(-24, 24), y = rnd(0, 12), z = rnd(-18, 13); rp.set([x, y, z, x + 0.03, y - 0.45, z], i * 6); }
  const rain = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(rp, 3)), new THREE.LineBasicMaterial({ color: '#cfdcff', transparent: true, opacity: 0.4 })); rain.frustumCulled = false; scene.add(rain);

  W.setMood = name => {
    const m = MOODS[name], u = sky.material.uniforms; u.top.value.set(m.top); u.mid.value.set(m.mid); u.low.value.set(m.low); u.sun.value.set(m.sun);
    sun.color.set(m.sun); sun.intensity = m.sunI; hemi.color.set(m.hemi); hemi.groundColor.set(m.ground); hemi.intensity = m.hemiI; scene.fog.color.set(m.fog);
    for (const g of W.glow) g.m.color.setScalar(g.base + g.gain * m.glow); spill.intensity = 40 * m.glow; shaftMat.opacity = 0.035 * m.sunI; shaftMat.color.set(m.sun); rain.visible = !!m.rain; ground.material.roughness = m.rain ? 0.28 : 0.55; dust.visible = !m.rain; W.mood = name;
  };

  const O = new THREE.Object3D(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  W.tick = (dt, t, player) => {
    sky.material.uniforms.t.value = still ? 0 : t;
    for (let i = 0; i < N; i++) { const l = L[i]; if (!still || t < 0.1) { l.y -= l.s * dt * 0.6; l.x += dt * (0.5 + Math.sin(t * 0.7 + l.p) * 0.5); if (l.y < 0.02) { l.y = 0.02; l.rest = (l.rest || 0) + dt; if (l.rest > 9) { l.rest = 0; l.y = 7; l.x = rnd(-26, 18); } else l.x -= dt * 0.5; } } O.position.set(l.x, l.y, l.z); O.rotation.set(l.y > 0.03 ? t * 1.3 + l.p : -1.57, l.p, l.y > 0.03 ? t + l.p : l.p); O.updateMatrix(); leaves.setMatrixAt(i, O.matrix); } leaves.instanceMatrix.needsUpdate = true;
    dust.position.set(Math.sin(t * 0.1) * 0.8, Math.sin(t * 0.17) * 0.4, 0);
    if (rain.visible) { rain.position.y = -((t * 9) % 4); }
    for (const f of W.flames) f.scale.set(1, 1.7 + Math.sin(t * 9 + f.position.x * 30) * 0.35, 1); W.candleLight.intensity = 11 + Math.sin(t * 7) * 1.4 + Math.sin(t * 11.3);
    for (const v of [W.engine, W.ambulance]) { const u = v.userData, on = u.siren ? (Math.sin(t * (still ? 1.5 : 5)) * 0.5 + 0.5) : 0; u.light.intensity = on * 90; u.bm.color.setRGB(0.18 + on * 0.5, 0.35 + on * 0.9, 1 + on * 2); }
    // ball
    const b = W.ball, v = W.ballV; if (v.lengthSq() > 0.0004) { b.position.addScaledVector(v, dt); b.position.y = Math.max(0.15, b.position.y); v.y = b.position.y > 0.15 ? v.y - 9 * dt : Math.abs(v.y) > 0.6 ? -v.y * 0.5 : 0; v.x *= 1 - dt * 0.8; v.z *= 1 - dt * 0.8; b.rotation.x += v.z * dt * 6; b.rotation.z -= v.x * dt * 6;
      if (Math.abs(b.position.x) > 21) { v.x *= -0.7; b.position.x = Math.sign(b.position.x) * 21; } if (b.position.z < -14.3 || b.position.z > 11.5) { v.z *= -0.7; b.position.z = b.position.z < 0 ? -14.3 : 11.5; }
      for (const s of W.solids) if (s.r) { const dx = b.position.x - s.x, dz = b.position.z - s.z, d = Math.hypot(dx, dz), m = s.r + 0.15; if (d < m) { b.position.x = s.x + dx / d * m; b.position.z = s.z + dz / d * m; const dot = (v.x * dx + v.z * dz) / d; if (dot < 0) { v.x -= 1.6 * dot * dx / d; v.z -= 1.6 * dot * dz / d; } } } else if (b.position.x > s.x0 - 0.15 && b.position.x < s.x1 + 0.15 && b.position.z > s.z0 - 0.15 && b.position.z < s.z1 + 0.15) { const px = Math.min(b.position.x - s.x0, s.x1 - b.position.x), pz = Math.min(b.position.z - s.z0, s.z1 - b.position.z); if (px < pz) { const g = b.position.x < (s.x0 + s.x1) / 2 ? -1 : 1; b.position.x = g < 0 ? s.x0 - 0.15 : s.x1 + 0.15; v.x = g * Math.abs(v.x) * 0.6; } else { const g = b.position.z < (s.z0 + s.z1) / 2 ? -1 : 1; b.position.z = g < 0 ? s.z0 - 0.15 : s.z1 + 0.15; v.z = g * Math.abs(v.z) * 0.6; } } }
    // pigeons peck, and take off when somebody comes too close
    for (const p of W.pigeons) { const g = p.g, d = g.position.distanceTo(player);
      if (!p.fly && d < 1.7) { p.fly = 0.01; p.v.copy(g.position).sub(player).setY(0).normalize().multiplyScalar(3.4); g.rotation.y = Math.atan2(p.v.x, p.v.z); W.onFlap?.(); }
      if (p.fly) { p.fly += dt; const k = p.fly / 2.6; g.position.x += p.v.x * dt * (k < 0.6 ? 1 : 0.4); g.position.z += p.v.z * dt * (k < 0.6 ? 1 : 0.4); g.position.y = Math.sin(Math.min(k, 1) * Math.PI) * 2.6; p.wings.forEach((w, i) => { w.visible = true; w.rotation.z = Math.sin(t * 26) * (i ? 1 : -1); }); if (k >= 1) { p.fly = 0; g.position.y = 0; p.wings.forEach(w => w.visible = false); if (Math.abs(g.position.x) > 9 || g.position.z < -12 || g.position.z > 6) g.position.copy(p.home); } }
      else p.h.rotation.x = Math.max(0, Math.sin(t * 2.2 + p.p * 3)) > 0.7 ? 1.3 : Math.sin(t * 5 + p.p) * 0.12; }
  };
  return W;
}
