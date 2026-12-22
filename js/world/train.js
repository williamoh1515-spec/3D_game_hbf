// Trains with doors, windows, wheels, roof gear and people inside.
import * as THREE from 'three';
import { canvas, texture, strokes, pick, rnd } from './paint.js';
import { light } from './props.js';

// One side of a carriage. body, dark, shade: its paint. lines: thin stripes. glass: the light in the windows.
function side({ body, shade, stripe, glass, round = 6, doorAt = [2, 9], count = 12, people = true }) {
  return texture(canvas(1536, 192, (g, w, h) => {
    g.fillStyle = body; g.fillRect(0, 0, w, h); strokes(g, w, h, shade, { n: 320, len: 120, wid: 12, spread: 0.08, alpha: 0.2 });
    const u = w / count;
    for (let i = 0; i < count; i++) {
      const x = i * u, door = doorAt.includes(i);
      if (door) { g.fillStyle = shade[1]; g.fillRect(x + 14, 26, u - 28, h - 34); g.strokeStyle = '#1f1a38'; g.lineWidth = 3; g.strokeRect(x + 14, 26, u - 28, h - 34); g.beginPath(); g.moveTo(x + u / 2, 26); g.lineTo(x + u / 2, h - 8); g.stroke(); for (const s of [0, 1]) { g.fillStyle = glass; g.beginPath(); g.roundRect(x + 22 + s * (u / 2 - 12), 40, u / 2 - 30, 78, 8); g.fill(); } g.fillStyle = '#8dffb0'; g.beginPath(); g.arc(x + u / 2 - 10, 134, 4, 0, 7); g.fill(); g.fillStyle = '#fff3dd'; g.fillRect(x + 10, 30, 3, 96); }
      else {
        const a = g.createLinearGradient(0, 40, 0, 104); a.addColorStop(0, glass); a.addColorStop(1, '#ffb878'); g.fillStyle = '#1f1a38'; g.beginPath(); g.roundRect(x + 9, 36, u - 18, 72, round + 3); g.fill(); g.save(); g.fillStyle = a; g.beginPath(); g.roundRect(x + 13, 40, u - 26, 64, round); g.fill(); g.clip();
        for (const s of [0.27, 0.73]) { g.fillStyle = '#8a4a6a'; g.beginPath(); g.roundRect(x + u * s - 16, 78, 32, 40, 8); g.fill(); if (people && rnd() > 0.35) { g.fillStyle = pick(['#3b3d63', '#7a2f4a', '#2f6a70', '#c98a3c']); g.beginPath(); g.ellipse(x + u * s, 104, 15, 20, 0, 0, 7); g.fill(); g.fillStyle = pick(['#c98f6c', '#8a5236', '#e8b698']); g.beginPath(); g.arc(x + u * s, 76, 9, 0, 7); g.fill(); g.fillStyle = '#2a2033'; g.beginPath(); g.arc(x + u * s, 73, 9.5, Math.PI, 0); g.fill(); } }
        g.fillStyle = '#ffffff40'; g.beginPath(); g.moveTo(x + 22, 40); g.lineTo(x + 40, 40); g.lineTo(x + 24, 104); g.lineTo(x + 8, 104); g.fill(); g.restore();
      }
      g.fillStyle = '#1f1a3855'; g.fillRect(x, 24, 2, h - 30);
    }
    for (const [y, t, c] of stripe) { g.fillStyle = c; g.fillRect(0, y, w, t); }
    g.fillStyle = '#1f1a38'; g.fillRect(0, h - 8, w, 8); g.fillStyle = '#ffffff50'; g.fillRect(0, 20, w, 2);
  }));
}
export const SIDES = {
  red: () => side({ body: '#c23a44', shade: ['#e25a56', '#9a2a40'], stripe: [[128, 9, '#fff1dd'], [141, 3, '#fff1dd']], glass: '#ffe6b0' }),
  cream: () => side({ body: '#e9d8c0', shade: ['#fff0da', '#c23a44'], stripe: [[126, 24, '#c23a44'], [154, 3, '#c23a44']], glass: '#d8f0e4', doorAt: [1, 5, 10] }),
  night: () => side({ body: '#25496e', shade: ['#33658c', '#1c3458', '#4a7fa0'], stripe: [[140, 7, '#f6dfb4'], [24, 4, '#f6dfb4'], [152, 2, '#f6dfb4']], glass: '#ffd792', round: 16, doorAt: [], people: false }),
};

// A carriage along z. face: a texture from SIDES. nose: 1 or -1 gives it a driver's cab at that end.
export function makeCar(root, kit, bits, mats, { face, x, z, len, h = 2.9, nose = 0, pantograph = true }) {
  const { box, cyl, put } = kit, { iron, dark } = mats, floor = -0.3, top = floor + h;
  const flank = new THREE.MeshBasicMaterial({ map: face, color: '#d8c8e0' }), m = new THREE.Mesh(new THREE.BoxGeometry(2.7, h, len), [flank, flank, dark, dark, dark, dark]); m.position.set(x, floor + h / 2, z); m.castShadow = true; root.add(m);
  put(new THREE.CylinderGeometry(1.35, 1.35, len, 18, 1, false, Math.PI / 2, Math.PI).scale(1, 1, 0.3), iron, x, top, z, Math.PI / 2);
  for (let i = -1; i <= 1; i++) { box(1.1, 0.24, 2, dark, x, top + 0.42, z + i * len * 0.3); for (let k = 0; k < 7; k++) bits.box(1, 0.03, 0.07, '#8a8fae', x, top + 0.55, z + i * len * 0.3 - 0.75 + k * 0.25); }
  if (pantograph) { const p = z + len * 0.16; for (const s of [-1, 1]) { cyl(0.025, 0.025, 1.2, iron, x + s * 0.4, top + 0.72, p - 0.36, 6, 0.9); cyl(0.02, 0.02, 1.1, iron, x + s * 0.34, top + 1.33, p - 0.4, 6, -0.9); } box(1.5, 0.04, 0.1, iron, x, top + 1.64, p); }
  // Wheels in pairs, boxes under the floor
  for (const e of [-1, 1]) for (const k of [-0.65, 0.65]) for (const s of [-1, 1]) { const wz = z + e * (len / 2 - 3) + k * 1.6; cyl(0.42, 0.42, 0.14, iron, x + s * 0.72, -0.62, wz, 18, 0, 0, Math.PI / 2); cyl(0.14, 0.14, 0.2, dark, x + s * 0.76, -0.62, wz, 10, 0, 0, Math.PI / 2); }
  for (const e of [-1, 0, 1]) box(2.2, 0.5, e ? 3.4 : 5, dark, x, -0.55, z + e * (len / 2 - 3));
  if (nose) { const f = z + nose * (len / 2 + 0.02); box(2.2, 1, 0.06, light('#ffe6b8'), x, floor + 1.95, f); box(2.4, 0.1, 0.1, dark, x, floor + 1.4, f); box(0.05, 1, 0.1, dark, x, floor + 1.95, f); box(2.5, 0.5, 0.3, iron, x, floor + 0.15, f + nose * 0.1); for (const s of [-1, 1]) { put(new THREE.SphereGeometry(0.15, 12, 8), light('#fff3c8'), x + s * 0.85, 0.65, f); bits.can(0.26, 0.2, 0.26, '#8a8fae', x + s * 0.75, 0.05, f + nose * 0.3, 0, 1.57); } cyl(0.02, 0.02, 0.7, iron, x + 0.3, floor + 1.8, f + nose * 0.06, 5, 0, 0, 0.7); }
  return m;
}
