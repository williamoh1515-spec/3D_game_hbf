// Painted textures: every surface is brush strokes on a canvas, so the world looks hand made.
import * as THREE from 'three';

// Computers get pictures with twice the detail. Phones keep the small ones, to save memory.
const SHARP = matchMedia('(pointer: coarse)').matches ? 1 : 2;

let seed = 7;
export const rnd = (a = 1, b) => {
  seed = (seed * 16807) % 2147483647;
  const r = seed / 2147483647;
  return b === undefined ? r * a : a + r * (b - a);
};
export const pick = list => list[Math.floor(rnd(list.length))];

export function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w * SHARP; c.height = h * SHARP;
  const g = c.getContext('2d'); g.scale(SHARP, SHARP); draw(g, w, h);
  return c;
}
export function texture(c, repeat = false) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// Fill a canvas with strokes in nearby colors. dir is the main stroke angle.
export function strokes(g, w, h, colors, { n = 700, len = 40, wid = 9, dir = 0, spread = 0.5, alpha = 0.28 } = {}) {
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = rnd(w), y = rnd(h), a = dir + rnd(-spread, spread), l = rnd(len * 0.4, len);
    g.strokeStyle = pick(colors);
    g.globalAlpha = rnd(alpha * 0.4, alpha);
    g.lineWidth = rnd(wid * 0.4, wid);
    for (const ox of [0, -w, w]) for (const oy of [0, -h, h]) {
      if (x + ox < -len || x + ox > w + len || y + oy < -len || y + oy > h + len) continue;
      g.beginPath();
      g.moveTo(x + ox, y + oy);
      g.quadraticCurveTo(x + ox + Math.cos(a) * l * 0.5 + rnd(-4, 4), y + oy + Math.sin(a) * l * 0.5 + rnd(-4, 4), x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
}
export function painted(base, colors, opt = {}) {
  const s = opt.size || 256;
  return texture(canvas(s, s, g => {
    g.fillStyle = base; g.fillRect(0, 0, s, s);
    strokes(g, s, s, colors, opt);
    opt.after?.(g, s);
  }), true);
}
export const mat = (base, colors, opt = {}) =>
  new THREE.MeshLambertMaterial({ map: painted(base, colors, opt), side: opt.side ?? THREE.FrontSide });
