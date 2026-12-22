// The small things on the square: café tables, bins, bollards, taxis, litter around the court.
import * as THREE from 'three';
import { pick, rnd } from './paint.js';
import { light } from './props.js';

export function dressSquare(kit, bits, props, mats) {
  const { box, cyl, put } = kit, { iron, dark } = mats;
  // In front of the station
  for (const x of [-10.4, -7.9, 9.2, 11.4]) props.planter(x, 0, 12.5, 1.7); props.vending(4.9, 0, 13, Math.PI); props.ticketMachine(-4.6, 0, 13, Math.PI); props.ticketMachine(-5.4, 0, 13, Math.PI);
  props.cafe(9.5, 0, 9, 0.3); props.cafe(11.9, 0, 8.8, 1.2, '#c2453f');
  props.column(18.5, 0, 9.6); props.column(-19.6, 0, 9.8); props.bench(9.6, 0, 2.6, Math.PI, 2.2); props.bench(15.6, 0, -3, -Math.PI / 2, 2.2);
  props.bin(3.3, 0, 1.4); props.bin(14.9, 0, 8, '#3f7fc0'); props.bin(-2.6, 0, 12.1, '#e8bd3a'); props.bins(17.4, 0, 12.2, Math.PI);
  // Along the street
  for (let x = 2.4; x < 21; x += 2.3) props.bollard(x, 0, -13.9); for (const [x, z] of [[2.4, -3.2], [-2.8, -6.6], [9.2, -5], [15.8, -8.4], [-6.8, 5.4]]) props.manhole(x, 0, z);
  for (const x of [1.3, 20.6]) { cyl(0.06, 0.08, 3.2, iron, x, 1.6, -14.4, 8); box(0.3, 0.86, 0.26, dark, x, 3, -14.4); for (const [k, c] of [[0.26, '#ff4a4a'], [0, '#5a4a2a'], [-0.26, '#24503a']]) for (const s of [-1, 1]) put(new THREE.SphereGeometry(0.09, 10, 8), light(c), x, 3 + k, -14.4 + s * 0.12); }
  for (const [x, dir] of [[21.8, 1], [-19.5, -1]]) taxi(x, -17.3, dir);
  function taxi(x, z, dir) { // Hamburg's taxis are cream
    const cream = '#f3e2bd'; bits.box(4.3, 0.55, 1.75, cream, x, 0.62, z); bits.ball(1.1, 0.55, 1.75, cream, x + 2.05 * dir, 0.62, z); bits.ball(0.9, 0.55, 1.72, cream, x - 2.05 * dir, 0.62, z); bits.box(2.1, 0.5, 1.5, '#2f3358', x - 0.15 * dir, 1.12, z); for (const s of [-1, 1]) bits.box(0.7, 0.5, 1.48, '#2f3358', x - 0.15 * dir + s * 0.85, 1.06, z, 0, 0, -s * 0.7); bits.box(1.8, 0.08, 1.5, cream, x - 0.15 * dir, 1.4, z); for (const s of [-0.72, 0.1, 0.8]) bits.box(0.07, 0.5, 1.53, cream, x - 0.15 * dir + s, 1.14, z);
    for (const a of [-1.35, 1.35]) for (const s of [-1, 1]) { bits.can(0.66, 0.2, 0.66, '#241c38', x + a, 0.33, z + s * 0.8, 0, 1.57); bits.can(0.36, 0.22, 0.36, '#b9bcd0', x + a, 0.33, z + s * 0.8, 0, 1.57); } for (const s of [-1, 1]) { put(new THREE.SphereGeometry(0.12, 10, 8), light('#fff3c8'), x + 2.5 * dir, 0.68, z + s * 0.6); put(new THREE.SphereGeometry(0.09, 10, 8), light('#ff5a5a'), x - 2.42 * dir, 0.7, z + s * 0.62); bits.box(0.18, 0.04, 0.02, '#8a8fae', x - 0.1, 0.8, z + s * 0.885); } box(0.5, 0.18, 0.24, light('#ffd23f'), x - 0.1 * dir, 1.53, z);
  }
  // What the people of the court own and leave: cardboard, bottles, cups, blankets
  for (const [x, z, r, w] of [[-13.2, 0.6, 0.3, 1.6], [-15.2, 0.2, -0.5, 1.4], [-10.8, -5.4, 0.9, 1.2], [-9.6, -2.8, 0.2, 1.1]]) { bits.box(w, 0.02, 0.8, '#b88a5e', x, 0.012, z, r); bits.box(w * 0.5, 0.02, 0.78, '#a07550', x + 0.1, 0.03, z + 0.05, r + 0.12); }
  for (const [x, z, c] of [[-13.4, 0.5, '#6a4a92'], [-15.1, 0.1, '#3f7f8a']]) for (let i = 0; i < 6; i++) bits.ball(0.6, 0.14, 0.42, c, x - 0.4 + i * 0.16, 0.08, z + rnd(-0.12, 0.12), rnd(1), 0, rnd(-0.2, 0.2));
  for (let i = 0; i < 26; i++) { const x = rnd(-16, -9.6), z = rnd(-5.6, 1.6), up = rnd() > 0.4, c = pick(['#3f9a6a', '#8a5a34', '#b8e0e0']); if (up) { bits.can(0.075, 0.2, 0.075, c, x, 0.1, z); bits.can(0.03, 0.1, 0.03, c, x, 0.24, z); } else bits.can(0.075, 0.22, 0.075, c, x, 0.04, z, rnd(6), 1.57); }
  for (let i = 0; i < 70; i++) { const x = rnd(-20, 20), z = rnd(-14, 12); if (i % 3) bits.box(0.14, 0.006, 0.1, pick(['#fff3df', '#e8b8a0', '#d3263c', '#a8d8d4']), x, 0.008, z, rnd(3)); else bits.can(0.07, 0.09, 0.07, pick(['#fff3df', '#d3263c']), x, 0.035, z, rnd(6), 1.57); }
  // Drains along the front of the station
  for (let x = -20; x < 21; x += 2.5) { bits.box(1.2, 0.01, 0.16, '#4a4468', x, 0.006, 11.6); for (let k = -4; k <= 4; k++) bits.box(0.05, 0.012, 0.14, '#8a84a8', x + k * 0.13, 0.008, 11.6); }
}
