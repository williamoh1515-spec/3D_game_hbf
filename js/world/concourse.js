// The Wandelhalle: the big walkway above the tracks, with its shops, and the stairs down to platform 13 and 14.
// It starts at the doors to the square (z = 47.6) and ends at the railing (z = 22).
import * as THREE from 'three';
import { canvas, texture, strokes, painted, rnd, pick } from './paint.js';
import { light } from './props.js';

export const FLOOR = 4.6; // how high the walkway lies above the platforms
export const STAIRS = { x: 1.6, top: 22, bottom: 14 }, BACK = 48.4;
const SHOP = 10; // the shop fronts stand at x = 10 and x = -10

// How high the ground is at x, z
export function ground(x, z) {
  if (z >= STAIRS.top) return FLOOR;
  if (Math.abs(x) < STAIRS.x + 0.2 && z > STAIRS.bottom) return FLOOR * (z - STAIRS.bottom) / (STAIRS.top - STAIRS.bottom);
  return 0;
}

// The shops from the doors to the railing. side: -1 left, 1 right, seen from x = 0.
const SHOPS = [
  { side: 1, name: 'Backstube', bg: '#a8542f', kind: 'bread', awning: ['#e8894a', '#fff0d8'] },
  { side: 1, name: 'Blumen', bg: '#2f7a5a', kind: 'flowers', awning: ['#4f9a78', '#fff0d8'] },
  { side: 1, name: 'Fischbrötchen', bg: '#1f6a9a', kind: 'fish', awning: ['#2f8ab0', '#fff0d8'] },
  { side: 1, name: 'Presse & Bücher', bg: '#c2353f', kind: 'books' },
  { side: -1, name: 'Reisezentrum', bg: '#b3202c', kind: 'desk' },
  { side: -1, name: 'Schließfächer', bg: '#24356f', kind: 'lockers' },
  { side: -1, name: 'Kaffee', bg: '#5a3426', kind: 'coffee', awning: ['#8a4a34', '#f3dcc0'] },
  { side: -1, name: 'Souvenirs', bg: '#6a3f8a', kind: 'gifts' },
];
const BACKDROP = { bread: ['#f0b070', '#8a4a34'], flowers: ['#bfe0b0', '#3f7a64'], fish: ['#c4ecec', '#3a8aa0'], books: ['#ffe2b4', '#a05a4a'], desk: ['#ffe8d0', '#b8606a'], lockers: ['#c4cce8', '#5a649a'], coffee: ['#f3c890', '#6a3a34'], gifts: ['#e8c4f0', '#7a4a9a'] };
const GOODS = { bread: ['#d98a42', '#b8662f', '#f0b868'], flowers: ['#ff8fa3', '#ffd166', '#fff3e0', '#c79aff', '#ef5a6f'], fish: ['#dfe8f0', '#ff9f8a', '#a8c8d8'], books: ['#e4572e', '#17bebb', '#ffc914', '#76448a', '#4a6fa5', '#f4f0e6'], desk: ['#fff6e6', '#b3202c'], coffee: ['#fff6e6', '#7a4630', '#d9b48a'], gifts: ['#d3263c', '#fff3e0', '#2f8ab0', '#ffc914'] };

// Frozen at seven past midnight. [x, z, turn, pose, coat, legs, skin, hair, style]
export const PEOPLE = [
  [-3.6, 43, 2.2, 'walk', '#5f8fb8'], [3.9, 42.4, -2.6, 'stand', '#d97c6a'], [4.6, 41.7, -1.4, 'stand', '#e0a854'], [-6.4, 39.4, -1.5, 'stand', '#7a5ca0'], [-7.2, 40.3, -1.7, 'stand', '#4f8f84'],
  [7.9, 44, 1.5, 'stand', '#c25a80'], [8.1, 45, 1.7, 'stand', '#3f6fa8'], [-0.9, 35.4, 0.6, 'walk', '#c98a3c'], [6.9, 36.4, 2.4, 'walk', '#5a9a78'], [-3.9, 31.6, 2.9, 'cheer', '#d3263c'], [-4.7, 30.9, 1.2, 'walk', '#f4ede4'],
  [7.8, 31.4, 1.5, 'stand', '#7a2f4a'], [-7.7, 27.6, -1.6, 'stand', '#5f8fb8'], [3.4, 24.2, 3.1, 'stand', '#8a63ac'], [4.2, 24, 2.8, 'stand', '#e8894a'], [-4.4, 23.8, 3, 'stand', '#2f7a80'],
  // behind the counters
  [11.1, 44.6, -1.57, 'stand', '#fff0d8'], [11.1, 38.4, -1.57, 'stand', '#4f9a78'], [11.1, 32.6, -1.57, 'stand', '#2f8ab0'], [11.1, 26.4, -1.57, 'stand', '#c2353f'], [-11.1, 43.6, 1.57, 'stand', '#b3202c'], [-11.1, 45.4, 1.57, 'stand', '#b3202c'], [-11.1, 32.6, 1.57, 'stand', '#5a3426'], [-11.1, 26.4, 1.57, 'stand', '#6a3f8a'],
  // on the stairs
  [0.95, 18.6, 0, 'walk', '#3f9a8a'],
];

export function buildConcourse(root, W, S, kit, bits, props, floor) {
  const { box, cyl, solid, put } = kit, { stone, stoneDark, iron, wood, red, white, dark } = W.mats, F = FLOOR;
  const hang = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; root.add(m); return m; };
  const plane = (w, h, map, o = {}) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, ...o }));

  // The slab, its polished floor, and the wall under its front edge
  const len = BACK - STAIRS.top; box(39, 0.6, len, stoneDark, 0, F - 0.32, STAIRS.top + len / 2);
  floor(painted('#b59aa8', ['#c8aeb4', '#9a86a4', '#d8b8a8', '#8f86ac'], { size: 512, n: 1100, len: 40, wid: 12, after(g, s) { const n = 4, u = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.globalAlpha = (i + j) % 2 ? 0.28 : 0; g.fillStyle = '#4a5a8a'; g.fillRect(i * u, j * u, u, u); g.globalAlpha = 0.55; g.strokeStyle = '#5a4470'; g.lineWidth = 2; g.strokeRect(i * u, j * u, u, u); g.fillStyle = '#e8b878'; g.globalAlpha = 0.8; g.save(); g.translate(i * u, j * u); g.rotate(0.785); g.fillRect(-9, -9, 18, 18); g.restore(); } g.globalAlpha = 1; } }), 39, BACK, STAIRS.top, 0, F + 0.001);
  for (const s of [-1, 1]) { box(17.9, F, 0.6, stone, s * 10.6, F / 2 - 0.3, STAIRS.top + 0.2); box(17.9, 0.5, 0.3, stoneDark, s * 10.6, F - 0.3, STAIRS.top - 0.1); box(0.12, 0.02, 25, light('#e8b878'), s * 2.6, F + 0.004, 35.2); }
  for (let i = 0; i < 26; i++) bits.box(0.32, 0.02, 0.3, '#fff3dd', -4.9 + i * 0.39, F + 0.01, STAIRS.top + 0.75); // ribbed guide strip in front of the stairs

  // Stairs with a light edge on every step, and railings
  const steps = 26, rise = F / steps, run = (STAIRS.top - STAIRS.bottom) / steps, slope = Math.atan2(F, 8), long = Math.hypot(F, 8);
  for (let i = 0; i < steps; i++) { const y = (i + 1) * rise, z = STAIRS.bottom + (i + 0.5) * run; box(3.3, y, run, stone, 0, y / 2, z); bits.box(3.2, 0.012, 0.05, '#ffe2a8', 0, y + 0.004, z - run / 2 + 0.03); }
  for (const s of [-1, 1]) {
    const x = s * 1.75; put(new THREE.BoxGeometry(0.16, 0.34, long), stoneDark, x, F / 2 + 0.05, 18, -slope); cyl(0.045, 0.045, long, iron, x, F / 2 + 1.02, 18, 8, Math.PI / 2 - slope); cyl(0.03, 0.03, long, iron, x, F / 2 + 0.6, 18, 6, Math.PI / 2 - slope);
    for (let i = 0; i <= 10; i++) { const z = STAIRS.bottom + i * 0.8; cyl(0.03, 0.03, 1, iron, x, ground(0, Math.min(z, 21.99)) + 0.5, z, 6); }
    S.solids.push({ x0: x - 0.1, x1: x + 0.1, z0: STAIRS.bottom, z1: STAIRS.top + 0.4, low: true });
    // The railing over the tracks
    const w = 7.9, cx = s * (1.75 + w / 2); cyl(0.05, 0.05, w, iron, cx, F + 1.08, 22.3, 8, 0, 0, Math.PI / 2); cyl(0.03, 0.03, w, iron, cx, F + 0.16, 22.3, 6, 0, 0, Math.PI / 2); for (let i = 0; i <= 40; i++) bits.can(0.03, 0.94, 0.03, '#4a5480', s * (1.75 + i * w / 40), F + 0.6, 22.3); for (let i = 0; i <= 4; i++) { const px = s * (1.75 + i * w / 4); box(0.14, 1.25, 0.14, iron, px, F + 0.62, 22.3); bits.ball(0.2, 0.2, 0.2, '#e8b878', px, F + 1.32, 22.3); }
    S.solids.push({ x0: s > 0 ? 1.65 : -30, x1: s > 0 ? 30 : -1.65, z0: 21, z1: 22.45 });
    solid(s * (SHOP + 5), 35.2, 10, 27);
  }

  // Shops: a deep window with a counter, shelves and lamps, and an office floor above
  const back = kind => texture(canvas(512, 256, (g, w, h) => { const [a, b] = BACKDROP[kind], l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, w, h); strokes(g, w, h, [a, b, '#fff0d8'], { n: 160, len: 60, wid: 14, alpha: 0.14 });
    if (kind === 'lockers') return; if (kind === 'desk') { g.fillStyle = '#fff3e4'; g.fillRect(40, 30, 190, 120); g.fillRect(286, 30, 190, 120); g.strokeStyle = '#b3202c'; g.lineWidth = 4; for (const x of [60, 306]) for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(x + rnd(20), 45 + i * 17); g.quadraticCurveTo(x + 70, 40 + rnd(90), x + 150, 45 + rnd(90)); g.stroke(); } return; }
    for (const y of [70, 128, 186]) { g.fillStyle = '#4a2a3a66'; g.fillRect(12, y, w - 24, 9); g.fillStyle = '#6a3f34'; g.fillRect(12, y, w - 24, 5); let x = 18; while (x < w - 40) { const c = pick(GOODS[kind]), v = rnd(12, 26), t = rnd(20, 40); g.fillStyle = c; if (kind === 'books' || kind === 'gifts') g.fillRect(x, y - t, v * 0.6, t); else { g.beginPath(); g.ellipse(x + v / 2, y - v * 0.42, v * 0.6, v * 0.42, 0, 0, 7); g.fill(); } g.fillStyle = '#ffffff44'; g.fillRect(x + 2, y - v * 0.6, 3, 5); x += (kind === 'books' || kind === 'gifts' ? v * 0.7 : v * 1.25); } } }));
  SHOPS.forEach(({ side: s, name, bg, kind, awning }, i) => {
    const c = 44.6 - (i % 4) * 6.1, X = d => s * (SHOP + d), b = (w, h, d, m, u, y, dp) => box(d, h, w, m, X(dp), F + y, c + u);
    hang(plane(5.3, 2.85, back(kind)), X(2.2), F + 1.42, c, -s * Math.PI / 2);
    for (const u of [-2.85, 2.85]) { b(0.5, 3.3, 2.4, stone, u, 1.65, 1.2); b(0.62, 0.3, 2.5, stoneDark, u, 0.15, 1.15); b(0.62, 0.16, 2.5, stoneDark, u, 2.86, 1.15); }
    b(6.1, 0.9, 2.4, stone, 0, 3.3, 1.2); b(6.2, 0.14, 0.4, stoneDark, 0, 3.8, -0.02); b(5.2, 0.06, 2.1, light('#ffe2b4'), 0, 2.84, 1.15);
    hang(W.sign(name, 4.4, 0.62, { bg }), X(-0.03), F + 3.3, c, -s * Math.PI / 2);
    // upstairs: windows with a warm light in some of them
    b(6.1, 2.7, 0.8, stone, 0, 5.2, 0.7); b(6.2, 0.22, 1.1, stoneDark, 0, 6.6, 0.5); for (let k = -2; k <= 2; k++) { b(0.78, 1.5, 0.05, k * 7 % 3 ? light('#7f8ac8') : light('#ffd9a0'), k * 1.12, 5.15, 0.28); b(0.05, 1.5, 0.09, iron, k * 1.12, 5.15, 0.26); b(0.78, 0.05, 0.09, iron, k * 1.12, 5.4, 0.26); b(0.96, 0.1, 0.2, stoneDark, k * 1.12, 4.36, 0.22); }
    for (const u of [-1.4, 1.4]) { bits.can(0.02, 0.5, 0.02, '#2d2740', X(0.7), F + 2.6, c + u); bits.can(0.34, 0.16, 0.34, bg, X(0.7), F + 2.34, c + u); put(new THREE.SphereGeometry(0.1, 10, 8), light('#fff0c8'), X(0.7), F + 2.24, c + u); }
    if (awning) for (let k = 0; k < 12; k++) { const u = -2.6 + k * 0.473; bits.box(1.15, 0.04, 0.473, awning[k % 2], X(-0.48), F + 2.62, c + u, 0, 0, s * 0.38); bits.box(0.03, 0.2, 0.473, awning[k % 2], X(-1.01), F + 2.32, c + u); }
    const good = GOODS[kind];
    if (kind === 'lockers') { for (let r = 0; r < 6; r++) for (let k = 0; k < 11; k++) { const u = -2.36 + k * 0.472, y = 0.28 + r * 0.45; bits.box(0.5, 0.42, 0.45, (r * 3 + k * 5) % 7 ? '#8a94c4' : '#e8bd3a', X(0.55), F + y, c + u); bits.box(0.03, 0.09, 0.05, '#2d2740', X(0.29), F + y, c + u + 0.15); bits.box(0.02, 0.06, 0.12, '#fff3dd', X(0.29), F + y + 0.11, c + u - 0.12); } return; }
    // counter
    b(4.4, 0.95, 0.6, wood, 0, 0.48, 0.45); b(4.5, 0.06, 0.72, white, 0, 0.98, 0.45); for (let k = -4; k <= 4; k++) b(0.04, 0.85, 0.02, dark, k * 0.48, 0.48, 0.14);
    if (kind === 'desk') { for (const u of [-1, 1]) { b(0.5, 0.36, 0.04, dark, u, 1.32, 0.5); b(0.44, 0.3, 0.01, light('#a8e4e0'), u, 1.32, 0.53); for (let k = 0; k < 5; k++) bits.box(0.2, 0.012, 0.28, '#fff6e6', X(0.3), F + 1.02 + k * 0.012, c + u + 0.55, k * 0.1); } b(0.03, 1.2, 0.5, white, 0, 1.6, 0.45); return; }
    if (kind === 'coffee') { b(1.1, 0.6, 0.45, iron, -1.2, 1.31, 0.55); b(0.9, 0.12, 0.02, light('#8ce0d0'), -1.2, 1.5, 0.31); for (let k = 0; k < 24; k++) bits.can(0.09, 0.1, 0.09, good[0], X(0.4 + (k % 3) * 0.11), F + 1.06 + Math.floor(k / 12) * 0.1, c + 0.1 + (k % 12 >> 2) * 0.12 + Math.floor(k % 12 / 3) * 0.02); for (let k = 0; k < 10; k++) bits.ball(0.17, 0.1, 0.17, pick(['#d98a42', '#7a4630', '#ff9fb4']), X(0.32 + (k % 2) * 0.2), F + 1.06, c + 1 + Math.floor(k / 2) * 0.2); }
    if (kind === 'bread') { for (let k = 0; k < 60; k++) bits.ball(0.24, 0.13, rnd(0.16, 0.34), pick(good), X(0.26 + (k % 3) * 0.17), F + 1.06 + (k > 38 ? 0.1 : 0), c - 2 + (k % 20) * 0.21, rnd(-0.5, 0.5)); for (let k = 0; k < 9; k++) bits.can(0.09, 0.62, 0.09, '#d98a42', X(0.95), F + 1.5, c - 1.8 + k * 0.13, 0, 0, rnd(-0.12, 0.12)); }
    if (kind === 'fish') { for (let k = 0; k < 90; k++) bits.box(0.07, 0.06, 0.07, '#e8f8fa', X(rnd(0.16, 0.72)), F + 1.03, c + rnd(-2.1, 2.1), rnd(3)); for (let k = 0; k < 22; k++) { const u = -2 + k * 0.19; bits.ball(0.4, 0.07, 0.12, good[k % 3], X(0.42), F + 1.09, c + u, rnd(-0.2, 0.2)); bits.ball(0.1, 0.03, 0.14, good[k % 3], X(0.62), F + 1.09, c + u); } }
    if (kind === 'flowers') { for (let k = 0; k < 9; k++) { const f = k < 5, x = X(f ? -0.55 - (k % 2) * 0.35 : 0.4), z = c - 2.1 + (f ? k * 1.03 : (k - 5) * 1.3), y = f ? 0 : 1; bits.can(0.34, 0.42, 0.34, f ? '#8a94b4' : '#c98a5a', x, F + y + 0.21, z); const color = pick(good); for (let n = 0; n < 16; n++) { const a = n * 2.4, r = Math.sqrt(n) * 0.055, h = 0.72 - r * 0.6 + rnd(0.06); bits.ball(0.12, 0.1, 0.12, n % 5 ? color : pick(good), x + Math.cos(a) * r, F + y + h, z + Math.sin(a) * r); if (n % 2) bits.box(0.012, 0.36, 0.012, '#4f9a78', x + Math.cos(a) * r * 0.7, F + y + h - 0.2, z + Math.sin(a) * r * 0.7); } if (f) kit.round(x, z, 0.24); } }
    if (kind === 'books') { for (let k = 0; k < 40; k++) bits.box(0.22, 0.02 + (k % 4) * 0.012, 0.29, pick(good), X(0.28 + (k % 2) * 0.27), F + 1.03 + Math.floor(k / 26) * 0.05, c - 2 + (k % 13) * 0.33); }
    if (kind === 'gifts') { for (let k = 0; k < 6; k++) { const z = c - 1.9 + k * 0.75; if (k % 2) for (let n = 0; n < 5; n++) bits.can(0.16 - n * 0.018, 0.1, 0.16 - n * 0.018, n % 2 ? '#fff3e0' : '#d3263c', X(0.42), F + 1.06 + n * 0.1, z); else { bits.box(0.12, 0.08, 0.4, '#2f8ab0', X(0.42), F + 1.09, z); bits.box(0.01, 0.34, 0.2, '#fff3e0', X(0.42), F + 1.32, z); bits.can(0.012, 0.42, 0.012, '#6a3f34', X(0.42), F + 1.3, z); } } }
    if (kind === 'books' || kind === 'gifts') { const x = X(-0.75), z = c + 1.9; bits.can(0.05, 1.6, 0.05, '#4a5480', x, F + 0.8, z); for (let k = 0; k < 32; k++) { const a = k % 8 * 0.785; bits.box(0.15, 0.2, 0.012, pick(good), x + Math.sin(a) * 0.2, F + 0.62 + Math.floor(k / 8) * 0.28, z + Math.cos(a) * 0.2, a); } kit.round(x, z, 0.32); }
  });

  // The wall towards the square: three doors under a big painted window
  const evening = texture(canvas(1024, 512, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#1d2a6a'); l.addColorStop(0.6, '#7a4a9a'); l.addColorStop(1, '#ff9a72'); g.fillStyle = l; g.fillRect(0, 0, w, h); strokes(g, w, h, ['#4a3f96', '#a05a9c', '#ffb58a'], { n: 260, len: 130, wid: 26, spread: 0.15, alpha: 0.2 }); g.fillStyle = '#2a2050'; for (let x = 0; x < w; x += 74) { const t = rnd(60, 130); g.fillRect(x, h - t, 70, t); g.beginPath(); g.moveTo(x, h - t); g.lineTo(x + 35, h - t - 36); g.lineTo(x + 70, h - t); g.fill(); g.fillStyle = '#ffce86'; for (let k = 0; k < 7; k++) if (rnd() > 0.4) g.fillRect(x + 9 + (k % 4) * 15, h - t + 14 + Math.floor(k / 4) * 26, 8, 13); g.fillStyle = '#2a2050'; } }));
  { const sh = new THREE.Shape(); sh.moveTo(-9, 0); sh.lineTo(9, 0); sh.absellipse(0, 0, 9, 6.4, 0, Math.PI, false); const g = new THREE.ShapeGeometry(sh, 40), uv = g.attributes.uv, q = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, q.getX(i) / 18 + 0.5, q.getY(i) / 6.4); hang(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: evening })), 0, F + 4.2, BACK - 0.36, Math.PI); for (let i = -4; i <= 4; i++) { const hh = Math.sqrt(1 - (i / 4.5) ** 2) * 6.4; box(0.12, hh, 0.14, iron, i * 2, F + 4.2 + hh / 2, BACK - 0.42); } for (const y of [0, 2.1, 4.2]) { const ww = Math.sqrt(1 - (y / 6.4) ** 2) * 18; box(ww, 0.12, 0.14, iron, 0, F + 4.2 + y, BACK - 0.42); } put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 31 }, (_, i) => new THREE.Vector3(Math.cos(Math.PI * i / 30) * 9, Math.sin(Math.PI * i / 30) * 6.4, 0))), 60, 0.24, 8), stoneDark, 0, F + 4.2, BACK - 0.36); }
  box(40, 16, 0.6, stone, 0, F + 7.4, BACK + 0.1); solid(0, BACK, 40, 0.8);
  for (let i = -1; i <= 1; i++) { box(2.2, 3, 0.14, dark, i * 2.6, F + 1.5, BACK - 0.24); hang(new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.7), W._door), i * 2.6, F + 1.45, BACK - 0.33, Math.PI); for (const u of [-0.12, 0.12]) box(0.05, 0.7, 0.07, white, i * 2.6 + u, F + 1.2, BACK - 0.4); }
  hang(W.sign('Ausgang · Kirchenallee', 5.4, 0.62, { bg: '#24356f' }), 0, F + 3.45, BACK - 0.34, Math.PI);

  // Departures: every train leaves at seven past midnight
  const list = [['ICE 73', 'Basel SBB', '13'], ['IC 2025', 'Frankfurt', '14'], ['RE 7', 'Kiel', '5'], ['EC 379', 'Praha', '8'], ['NJ 401', 'Zürich HB', '11'], ['S 3', 'Harburg', '2'], ['ICE 881', 'München', '12']];
  const table = texture(canvas(1024, 420, (g, w, h) => { g.fillStyle = '#16245e'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff6e0'; g.fillRect(0, 0, w, 58); g.fillStyle = '#16245e'; g.font = '700 38px "Nunito Sans", sans-serif'; g.textBaseline = 'middle'; g.fillText('Abfahrt', 24, 31); g.textAlign = 'right'; g.fillText('00:07', w - 24, 31); list.forEach(([train, to, track], i) => { const y = 84 + i * 48; g.fillStyle = i % 2 ? '#1f3078' : '#1a296a'; g.fillRect(0, y - 24, w, 48); g.textAlign = 'left'; g.font = '700 30px "Nunito Sans", sans-serif'; g.fillStyle = '#ffd76a'; g.fillText('00:07', 24, y); g.fillStyle = '#fff6e0'; g.fillText(train, 160, y); g.fillText(to, 370, y); g.textAlign = 'right'; g.fillText(track, w - 40, y); }); }));
  hang(plane(7.2, 2.95, table), 0, F + 5.1, 27.6); box(7.5, 3.25, 0.4, iron, 0, F + 5.1, 27.36); for (const s of [-1, 1]) { cyl(0.05, 0.05, 6, iron, s * 3, F + 9.6, 27.36, 6); if (s > 0) hang(W.sign('↑ Wandelhalle', 5.6, 1, { bg: '#24356f' }), 0, F + 5.1, 27.14, Math.PI); hang(W.sign(s < 0 ? '↓ 13' : '14 ↓', 1.5, 0.6, { bg: '#24356f' }), s * 2.7, F + 2.9, 22.4); box(1.6, 0.7, 0.1, dark, s * 2.7, F + 2.9, 22.33); cyl(0.04, 0.04, 1.4, iron, s * 2.7, F + 1.9, 22.33, 6); }

  // The big clock, and the ladder of whoever cleans it
  { const f = new THREE.MeshBasicMaterial({ map: W.clockTex, transparent: true }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; hang(new THREE.Mesh(new THREE.CircleGeometry(0.95, 40), f), Math.sin(a) * 1.06, F + 5.6, 37 + Math.cos(a) * 1.06, a); } box(2.05, 2.3, 2.05, iron, 0, F + 5.6, 37); put(new THREE.ConeGeometry(1.6, 0.8, 4), W.mats.copper, 0, F + 7.15, 37, 0, Math.PI / 4); cyl(0.07, 0.07, 6, iron, 0, F + 9.6, 37, 8); bits.ball(0.24, 0.3, 0.24, '#e8b878', 0, F + 4.38, 37); }
  { const x = 2.9, z = 37.4; for (const s of [-1, 1]) for (const k of [-1, 1]) cyl(0.03, 0.03, 3.7, wood, x + s * 0.27, F + 1.8, z + k * 0.45, 6, -k * 0.24); for (let i = 0; i < 8; i++) box(0.54, 0.05, 0.1, wood, x, F + 0.4 + i * 0.4, z + 0.79 - i * 0.096); solid(x, z, 0.7, 1.7); bits.can(0.34, 0.34, 0.34, '#3fa0c0', x + 0.1, F + 3.75, z); bits.ball(0.2, 0.12, 0.16, '#ffd23f', x - 0.12, F + 3.62, z + 0.1);
    const cx = 4.4, cz = 38.4; bits.box(0.62, 0.08, 1.1, '#3b4a6e', cx, F + 0.24, cz); bits.box(0.62, 0.06, 1.1, '#3b4a6e', cx, F + 0.86, cz); for (const u of [-0.28, 0.28]) for (const v of [-0.5, 0.5]) { bits.can(0.04, 1, 0.04, '#8a8fae', cx + u, F + 0.6, cz + v); bits.ball(0.12, 0.12, 0.12, '#241c38', cx + u, F + 0.08, cz + v); } bits.box(0.56, 0.62, 0.5, '#ffd23f', cx, F + 0.56, cz + 0.26); bits.can(0.36, 0.4, 0.36, '#d3453f', cx, F + 0.46, cz - 0.28); for (let i = 0; i < 5; i++) bits.can(0.09, 0.24, 0.09, pick(['#17bebb', '#ef7f9b', '#ffc914', '#7fb86a']), cx - 0.2 + i * 0.1, F + 1.01, cz - 0.3 + (i % 2) * 0.14); bits.can(0.035, 1.7, 0.035, '#c98a5a', cx + 0.2, F + 1.05, cz - 0.4, 0, 0.14); bits.ball(0.3, 0.2, 0.2, '#fff3e0', cx + 0.2, F + 0.24, cz - 0.52); solid(cx, cz, 0.8, 1.3); }

  // Information stand, seats, machines, plants, luggage
  { const x = -4.9, z = 35.6; cyl(1.15, 1.25, 1.05, stone, x, F + 0.53, z, 28); cyl(1.3, 1.3, 0.07, wood, x, F + 1.08, z, 28); cyl(0.09, 0.09, 2.8, iron, x, F + 1.5, z, 10); put(new THREE.SphereGeometry(0.42, 20, 14), light('#6fb8e8'), x, F + 3, z); const m = W.sign('i', 0.6, 0.6, { bg: '#6fb8e8' }); hang(m, x, F + 3, z + 0.44); kit.round(x, z, 1.3); for (let i = 0; i < 18; i++) { const a = i * 0.35 + 3; bits.box(0.16, 0.05 + (i % 3) * 0.03, 0.22, pick(['#fff6e6', '#ffd166', '#7fc8c0', '#ef7f9b']), x + Math.cos(a) * 1.02, F + 1.14, z + Math.sin(a) * 1.02, -a); } }
  for (const [x, z, r] of [[-4.6, 43.4, Math.PI / 2], [5.6, 34, -Math.PI / 2], [5.6, 29.6, -Math.PI / 2], [-5.4, 27.4, Math.PI / 2]]) props.bench(x, F, z, r, 2.2);
  props.bins(-3.9, F, 46.9, Math.PI); props.bins(5.4, F, 26.2, 0); props.bin(6.4, F, 31.8); props.bin(-6.4, F, 24, '#3f7fc0'); props.vending(6.3, F, 47.2, Math.PI); props.vending(7.5, F, 47.2, Math.PI, W.mats.teal); props.ticketMachine(-6, F, 47.4, Math.PI); props.ticketMachine(-7, F, 47.4, Math.PI); props.ticketMachine(-8, F, 47.4, Math.PI);
  for (const [x, z] of [[4.2, 46.6], [-8.8, 41.6], [8.8, 35.4], [-8.8, 29.4], [8.9, 23.6], [-8.9, 23.6]]) props.plant(x, F, z, 1.15); props.wetFloor(3.4, F, 39.9, 0.3); props.timetable(-7.4, F, 33.8, Math.PI / 2); props.timetable(7.2, F, 28.2, Math.PI / 2);
  props.cafe(-7.7, F, 31.6, 0.4, '#a8542f'); props.cafe(-7.1, F, 37.6, 1.2, '#24356f'); for (const [x, z, c, r] of [[-3.1, 42.5, '#17a0a0', 2], [4.9, 42.5, '#e4572e', 0.4], [6.2, 35.7, '#6a5cb0', 0.2], [-8.1, 39.2, '#ffc04a', 1.4], [-8.2, 40.8, '#c2453f', 1.6], [3, 23.7, '#4a8a5a', 0]]) props.suitcase(x, F, z, c, r);
  props.column(6.4, F, 39.6); props.column(-6.8, F, 25.6);
  // Banners between the roof ribs, lamps on tall posts
  ['#d3453f', '#ffd9a0', '#1f8a8a', '#6a4a92'].forEach((c, i) => { for (const s of [-1, 1]) { bits.box(1.1, 3, 0.04, c, s * 7.4, F + 6.2, 43 - i * 5.6); bits.box(1.1, 0.24, 0.05, '#fff3dd', s * 7.4, F + 5.4, 43 - i * 5.6); bits.can(0.05, 1.3, 0.05, '#4a5480', s * 7.4, F + 7.75, 43 - i * 5.6, 0, 0, 1.57); } });
  for (const z of [44.6, 40, 32, 26]) for (const s of [-1, 1]) { const x = s * 3.4, zz = z + (z === 40 && s > 0 ? 1 : 0); cyl(0.05, 0.1, 3.4, iron, x, F + 1.7, zz, 10); cyl(0.16, 0.2, 0.3, iron, x, F + 0.15, zz, 10); for (const k of [-1, 1]) { box(0.5, 0.05, 0.05, iron, x + k * 0.25, F + 3.3, zz); put(new THREE.SphereGeometry(0.19, 14, 10), light('#ffe0a8'), x + k * 0.5, F + 3.5, zz); } kit.round(x, zz, 0.22); }

  // Stopped in the air: pigeons, a balloon, an apple; and a dog who was about to bark
  for (const [x, y, z, r] of [[-1.7, 3.1, 33.4, 0.7], [-0.6, 3.6, 32.2, 0.9], [0.7, 4, 31.3, 0.6], [1.9, 3.3, 30.6, 1.1]]) props.pigeon(x, F + y, z, r, true); for (const [x, z, r] of [[1.5, 45.5, 2], [2, 45.1, 3], [-6.1, 45.4, 1], [6.6, 32.6, 0.4]]) props.pigeon(x, F, z, r);
  bits.ball(0.44, 0.52, 0.44, '#ef4a5f', 4.6, F + 2.7, 41.2); bits.can(0.008, 1.3, 0.008, '#fff3dd', 4.62, F + 1.8, 41.3, 0, 0.12); bits.ball(0.09, 0.09, 0.09, '#d3263c', -3.2, F + 0.9, 43.8);
  { const x = 8.6, z = 42.9; bits.ball(0.24, 0.26, 0.62, '#b8794a', x, F + 0.42, z); bits.ball(0.22, 0.22, 0.24, '#b8794a', x, F + 0.62, z - 0.34); bits.ball(0.1, 0.09, 0.18, '#8a5236', x, F + 0.58, z - 0.49); for (const s of [-1, 1]) { bits.ball(0.05, 0.17, 0.1, '#6b4030', x + s * 0.11, F + 0.62, z - 0.31); for (const k of [-1, 1]) bits.can(0.06, 0.32, 0.06, '#b8794a', x + s * 0.08, F + 0.16, z + k * 0.2); } bits.can(0.04, 0.3, 0.04, '#b8794a', x, F + 0.64, z + 0.36, 0, 0.6); kit.round(x, z, 0.35); }
}
