// Builds one person out of simple shapes and moves their body.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { painted } from './paint.js';

const cache = new Map();
// Everybody is drawn with one painted cloth. The colors sit in the shapes, so a whole person needs few draws.
const cloth = color => { if (!cache.has(color)) { const m = new THREE.MeshBasicMaterial(); m.userData.base = new THREE.Color(color); cache.set(color, m); } return cache.get(color); };
let paintedCloth;
function clothMaterial() {
  if (paintedCloth) return paintedCloth;
  const m = paintedCloth = new THREE.MeshLambertMaterial({ vertexColors: true, map: painted('#f4f2f4', ['#ffffff', '#d6d0dc', '#fff6ea'], { size: 256, n: 420, len: 46, wid: 8, dir: 1.4 }) });
  // a warm rim of light, so people stand out from the background
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += vec3(1.,.62,.42) * pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 3.) * .2;\n#include <opaque_fragment>'); };
  return m;
}
// Joins shapes into one, with their colors. root: the group they are placed in.
export function join(meshes, root) {
  const back = root.matrixWorld.clone().invert(), list = meshes.map(o => { const g = o.geometry.clone().applyMatrix4(back.clone().multiply(o.matrixWorld)), n = g.attributes.position.count; if (!g.attributes.color) { const c = o.material.userData.base, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); } return g; });
  return mergeGeometries(list);
}
// Shapes everybody is made of. People in a crowd get the coarse version.
const shapes = k => { const n = parts => Math.max(3, Math.round(parts / k)); return {
  ball: new THREE.SphereGeometry(1, n(20), n(16)), cap: new THREE.SphereGeometry(1, n(20), n(12), 0, 6.3, 0, 1.75), limb: new THREE.CapsuleGeometry(1, 1, n(5), n(12)), box: new THREE.BoxGeometry(1, 1, 1), ring: new THREE.TorusGeometry(1, 0.34, n(8), n(20)), cyl: new THREE.CylinderGeometry(1, 1, 1, n(18)),
  torso: new THREE.LatheGeometry([[0.001, -0.06], [0.17, -0.05], [0.185, 0.06], [0.17, 0.2], [0.195, 0.38], [0.18, 0.47], [0.1, 0.53], [0.055, 0.56]].map(p => new THREE.Vector2(...p)), n(20)),
  skirt: new THREE.LatheGeometry([[0.27, -0.42], [0.22, -0.15], [0.185, 0.08]].map(p => new THREE.Vector2(...p)), n(20)),
}; };
const FULL = shapes(1), COARSE = shapes(2.6), DOT = new THREE.SphereGeometry(1, 8, 6), SPECK = new THREE.SphereGeometry(1, 5, 3);
const eyeM = new THREE.MeshBasicMaterial({ color: '#2b2036' }), lipM = new THREE.MeshLambertMaterial({ color: '#9c4a4e' }), whiteM = new THREE.MeshBasicMaterial({ color: '#fff3e6' });
for (const m of [eyeM, lipM, whiteM]) m.userData.base = m.color;

const mix = (a, c, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(c), k).getHexString();

export function makePerson(b, simple = false) {
  const G = simple ? COARSE : FULL, root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const part = (geo, m, x, y, z, sx, sy = sx, sz = sx, parent = body) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = !simple; parent.add(o); return o; };
  const joint = (x, y, z, parent) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const skin = cloth(b.skin), coat = cloth(b.coat), legs = cloth(b.legs), shoes = cloth(b.shoes), hair = cloth(b.hair);
  const hips = joint(0, 0.9, 0, body), chest = joint(0, 0.02, 0, hips);
  part(G.torso, coat, 0, 0, 0, 1, 1, 0.72, chest);
  if (b.skirt) part(G.skirt, coat, 0, 0, 0, 1, 1, 0.8, hips);

  if (b.apron) part(G.box, cloth(b.apron), 0, 0.16, 0.12, 0.26, 0.42, 0.04, chest);
  if (b.stripes) for (const y of [0.12, 0.3]) part(G.cyl, cloth(b.stripes), 0, y, 0, 0.197, 0.035, 0.143, chest);
  if (b.button) part(G.ball, cloth('#f4f6ff'), 0, 0.3, 0.13, 0.022, 0.022, 0.012, chest);
  if (b.badge) part(G.box, whiteM, 0.09, 0.37, 0.13, 0.06, 0.03, 0.02, chest);
  if (b.pack) { part(G.box, cloth(b.pack), 0, 0.27, -0.21, 0.3, 0.4, 0.17, chest); part(G.box, cloth('#f08a5d'), 0, 0.19, -0.31, 0.2, 0.17, 0.06, chest); for (const s of [-1, 1]) part(G.box, cloth(b.pack), s * 0.11, 0.33, 0.112, 0.035, 0.3, 0.03, chest); }
  if (!simple) { // collar, zip, pockets and hem
    const seam = cloth(mix(b.coat, '#2a1f3a', 0.35)), edge = cloth(mix(b.coat, '#fff0d8', 0.3));
    part(G.ring, edge, 0, 0.515, 0.004, 0.078, 0.072, 0.09, chest).rotation.x = 1.5;
    if (!b.scarf) part(G.box, seam, 0, 0.22, 0.133, 0.009, 0.5, 0.012, chest);
    for (const s of [-1, 1]) part(G.box, seam, s * 0.1, 0.1, 0.123, 0.075, 0.014, 0.014, chest).rotation.z = s * 0.25;
    if (!b.skirt) part(G.cyl, seam, 0, -0.035, 0, 0.178, 0.03, 0.13, chest);
  }
  part(G.limb, skin, 0, 0.56, 0, 0.05, 0.05, 0.05, chest);
  const head = joint(0, 0.62, 0.005, chest);
  part(G.ball, skin, 0, 0.12, 0.01, 0.115, 0.145, 0.125, head);
  const lids = [], face = simple ? SPECK : G.ball;
  for (const s of [-1, 1]) {
    const eye = part(face, eyeM, s * 0.043, 0.13, 0.123, 0.0135, 0.019, 0.01, head); lids.push(eye);
    part(G.box, hair, s * 0.045, 0.168, 0.125, 0.036, 0.009, 0.014, head).rotation.z = -s * (b.brow || 0.05); part(face, skin, s * 0.115, 0.115, 0, 0.018, 0.032, 0.022, head);
    part(face, cloth(mix(b.skin, '#e8604f', 0.4)), s * 0.066, 0.083, 0.106, 0.021, 0.014, 0.012, head); // warm cheeks
    if (!simple) part(DOT, whiteM, 0.35, 0.4, 0.75, 0.3, 0.26, 0.4, eye);
  }
  part(face, skin, 0, 0.098, 0.138, 0.015, 0.025, 0.02, head); const mouth = part(face, lipM, 0, 0.055, 0.121, 0.026, 0.007, 0.01, head);
  if (b.beard) part(G.ball, cloth(b.beard), 0, 0.035, 0.045, 0.092, 0.075, 0.088, head);
  if (b.style !== 'bald') { const c = part(G.cap, hair, 0, 0.14, -0.012, 0.126, 0.145, 0.136, head); c.rotation.x = -0.42; }
  if (b.style === 'curls') for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.03 + (i % 5) * 0.022; part(G.ball, hair, Math.cos(a) * r, 0.265 - r * 0.5, Math.sin(a) * r - 0.01, 0.045, 0.042, 0.045, head); }
  if (b.style === 'long') { part(G.ball, hair, 0, 0.04, -0.07, 0.12, 0.2, 0.075, head); for (const s of [-1, 1]) part(G.ball, hair, s * 0.105, 0.04, 0, 0.03, 0.15, 0.06, head); }
  if (b.style === 'bob') { part(G.ball, hair, 0, 0.1, -0.05, 0.135, 0.14, 0.11, head); for (const s of [-1, 1]) part(G.ball, hair, s * 0.108, 0.09, 0.02, 0.032, 0.1, 0.07, head); }
  if (b.style === 'bun') part(G.ball, hair, 0, 0.24, -0.11, 0.06, 0.06, 0.06, head);
  if (b.cap) { part(G.cap, cloth(b.cap), 0, 0.17, 0, 0.133, 0.125, 0.142, head).rotation.x = -0.12; if (b.badge) part(G.cyl, cloth(b.cap), 0, 0.185, 0.1, 0.11, 0.012, 0.1, head); }
  if (b.helmet) { part(G.cap, cloth(b.helmet), 0, 0.16, -0.01, 0.152, 0.155, 0.165, head).rotation.x = -0.12; }
  if (b.scarf) { const s = cloth(b.scarf); const r = part(G.ring, s, 0, 0.555, 0.005, 0.085, 0.085, 0.13, chest); r.rotation.x = 1.57; part(G.box, s, 0.06, 0.36, 0.142, 0.075, 0.34, 0.025, chest); }
  const limb = (x, y, parent, m1, m2, r, l1, l2, foot) => {
    const a = joint(x, y, 0, parent); part(G.limb, m1, 0, -l1 / 2, 0, r, l1 * 0.62, r, a); const k = joint(0, -l1, 0, a); part(G.limb, m2, 0, -l2 / 2, 0, r * 0.82, l2 * 0.6, r * 0.82, k);
    if (foot) { part(G.ball, shoes, 0, -l2 - 0.005, 0.045, 0.058, 0.045, 0.115, k); part(G.box, cloth(mix(b.shoes, '#fff6ea', 0.6)), 0, -l2 - 0.04, 0.045, 0.095, 0.02, 0.21, k); if (!simple) part(G.cyl, cloth(mix(b.legs, '#1f1a30', 0.3)), 0, -l2 + 0.05, 0, 0.066, 0.03, 0.066, k); }
    else { part(G.ball, skin, 0, -l2 - 0.03, 0, 0.034, 0.05, 0.026, k); part(face, skin, x > 0 ? -0.028 : 0.028, -l2 - 0.018, 0.012, 0.012, 0.028, 0.013, k); if (!simple) { for (let i = 0; i < 3; i++) part(DOT, skin, (i - 1) * 0.019, -l2 - 0.072, 0.004, 0.0105, 0.028, 0.011, k); part(G.cyl, cloth(mix(b.coat, '#2a1f3a', 0.35)), 0, -l2 + 0.012, 0, 0.047, 0.03, 0.047, k); } }
    return { a, k };
  };
  const legL = limb(0.085, 0, hips, legs, legs, 0.077, 0.43, 0.43, true), legR = limb(-0.085, 0, hips, legs, legs, 0.077, 0.43, 0.43, true);
  const armL = limb(0.19, 0.425, chest, coat, coat, 0.054, 0.27, 0.24), armR = limb(-0.19, 0.425, chest, coat, coat, 0.054, 0.27, 0.24);

  // Join everything that hangs on the same joint. Eyes and mouth stay apart, because they move.
  root.updateMatrixWorld(true); const apart = simple ? [] : [...lids, mouth], joints = []; root.traverse(o => { if (!o.isMesh) joints.push(o); });
  for (const g of joints) { const list = g.children.filter(o => o.isMesh && !apart.includes(o)); if (!list.length) continue; const m = new THREE.Mesh(join(list, g), clothMaterial()); m.castShadow = true; g.remove(...list); g.add(m); }

  const p = { root, head, pose: 'stand', speed: 0, talking: false, phase: Math.random() * 6, lookAt: null, path: null, push: 0, beat: 0 };
  const target = { hy: 0.9, tilt: 0, chest: 0, chestZ: 0, legL: 0, legR: 0, kL: 0, kR: 0, aL: 0, aR: 0, eL: 0, eR: 0, aLz: 0.09, aRz: 0.09, headX: 0 }, cur = { ...target };
  const POSES = {
    clap: { aL: -1.15, aR: -1.15, eL: -0.75, eR: -0.75, aLz: 0.12, aRz: 0.12 },
    hold: { aLz: 1.35, aRz: 1.35, eL: -0.3, eR: -0.3, legL: -0.15, legR: 0.15, chest: -0.05 },
    punch: { aR: -1.5, eR: -0.08, aL: -0.9, eL: -1.9, chest: 0.22, legL: -0.5, legR: 0.4, kL: 0.5, kR: 0.25, hy: 0.86 }, shove: { aL: -1.4, aR: -1.45, eL: -0.25, eR: -0.2, chest: 0.32, legL: -0.55, legR: 0.45, kL: 0.6, kR: 0.2, hy: 0.85 }, guard: { aL: -1.7, aR: -1.6, eL: -2, eR: -2.1, chest: 0.3, legL: -0.45, legR: -0.1, kL: 0.8, kR: 0.5, hy: 0.8, headX: 0.35 },
    stand: {}, doze: { hy: 0.42, legL: -1.35, legR: -1.45, kL: 1.3, kR: 1.4, chest: 0.42, chestZ: 0.12, headX: 0.5, aL: -0.55, aR: -0.5, eL: -0.6, eR: -0.7 },
    sit: { hy: 0.5, legL: -1.5, legR: -1.42, kL: 1.5, kR: 1.35, chest: 0.14, aL: -0.55, aR: -0.6, eL: -0.75, eR: -0.65 },
    ground: { hy: 0.13, legL: -2, legR: -1.85, kL: 2.1, kR: 1.75, chest: 0.12, aL: -0.9, aR: -1.05, eL: -0.6, eR: -0.7 },
    kneel: { hy: 0.5, legL: -1.5, legR: 0.12, kL: 1.5, kR: 1.55, chest: 0.6, aL: -0.9, aR: -0.95, eL: -0.35, eR: -0.35, headX: 0.25 },
    crouch: { hy: 0.5, legL: -1.5, legR: 0.12, kL: 1.5, kR: 1.55, chest: 0.22, aL: -0.7, aR: -0.75, eL: -0.6, eR: -0.6, headX: 0.02 },
    press: { hy: 0.5, legL: 0.05, legR: -0.05, kL: 1.52, kR: 1.52, chest: 0.72, aL: -0.78, aR: -0.78, aLz: -0.24, aRz: -0.24, eL: 0, eR: 0, headX: 0.15 },
    lie: { hy: 0.9, tilt: 1, aL: 0.1, aR: -0.1, aLz: 0.5, aRz: 0.35, legR: -0.12 }, walk: { legL: -0.5, legR: 0.45, kL: 0.1, kR: 0.5, aL: 0.4, aR: -0.4, eL: -0.3, eR: -0.3, chest: 0.05 }, cheer: { aLz: 2.6, aRz: 2.7, eL: -0.2, eR: -0.2 },
  };
  p.goTo = (x, z, speed = 1.4) => new Promise(done => { p.path = { x, z, speed, done }; });
  p.update = (dt, t) => {
    if (p.path) { const dx = p.path.x - root.position.x, dz = p.path.z - root.position.z, d = Math.hypot(dx, dz), step = p.path.speed * dt;
      if (d <= step + 0.02) { root.position.x = p.path.x; root.position.z = p.path.z; const f = p.path.done; p.path = null; p.speed = 0; f(); } else { root.position.x += dx / d * step; root.position.z += dz / d * step; p.turnTo(Math.atan2(dx, dz), dt * 8); p.speed = p.path.speed; } }
    Object.assign(target, { hy: 0.9, tilt: 0, chest: 0, chestZ: 0, legL: 0, legR: 0, kL: 0, kR: 0, aL: 0, aR: 0, eL: -0.12, eR: -0.12, aLz: 0.09, aRz: 0.09, headX: 0 }, POSES[p.pose]);
    const moving = p.speed > 0.1, breath = Math.sin(t * 1.7 + p.phase);
    if (moving) { p.phase += dt * p.speed * 2.75; const s = Math.sin(p.phase), a = Math.min(0.32 + p.speed * 0.13, 0.95), run = p.speed > 3.6; Object.assign(target, { legL: -s * a, legR: s * a, kL: Math.max(0, Math.cos(p.phase)) * a * 1.5 + 0.06, kR: Math.max(0, -Math.cos(p.phase)) * a * 1.5 + 0.06, aL: s * a * 0.75, aR: -s * a * 0.75, eL: run ? -1.3 : -0.3, eR: run ? -1.3 : -0.3, chest: run ? 0.2 : 0.05, hy: 0.89 + Math.abs(s) * 0.025 }); }
    else if (p.pose === 'press') { // one press on the chest: down fast, up again
      if (p.beat && Math.floor(t * p.beat / 60) !== Math.floor((t - dt) * p.beat / 60)) p.push = 1;
      p.push = Math.max(0, p.push - dt * 4.2); target.chest += p.push * 0.13; target.aL -= p.push * 0.13; target.aR -= p.push * 0.13; target.hy -= p.push * 0.035; }
    else if (p.pose === 'clap') { p.push = Math.max(0, p.push - dt * 4.2); target.aLz -= p.push * 0.42; target.aRz -= p.push * 0.42; }
    else if (p.pose === 'punch') { if (Math.sin(t * 5 + p.phase) < 0.35) { target.aR = -0.5; target.eR = -1.9; target.chest = 0.05; } } // fist back, then out
    else if (p.pose === 'shove') { target.chest += Math.sin(t * 6 + p.phase) * 0.12; target.hy += Math.sin(t * 6 + p.phase) * 0.03; target.aL += Math.sin(t * 8 + p.phase) * 0.15; }
    else if (p.pose === 'cheer') { target.aLz += Math.sin(t * 5 + p.phase) * 0.25; target.aRz += Math.cos(t * 5 + p.phase) * 0.25; target.hy += Math.abs(Math.sin(t * 5 + p.phase)) * 0.06; }
    else if (p.talking && p.pose !== 'lie' && p.pose !== 'press') { target.aR -= 0.35 + Math.sin(t * 2.3) * 0.25; target.eR -= 0.75 + Math.sin(t * 3.1) * 0.3; target.headX += Math.sin(t * 2.7) * 0.05; }
    const k = Math.min(1, dt * (moving || p.pose === 'press' || p.pose === 'punch' ? 18 : 7)); for (const n in target) cur[n] += (target[n] - cur[n]) * k;
    hips.position.y = cur.hy; body.rotation.x = -cur.tilt * Math.PI / 2; body.position.y = cur.tilt * 0.14;
    chest.rotation.set(cur.chest + breath * 0.012, 0, cur.chestZ); legL.a.rotation.x = cur.legL; legR.a.rotation.x = cur.legR; legL.k.rotation.x = cur.kL; legR.k.rotation.x = cur.kR;
    armL.a.rotation.set(cur.aL, 0, cur.aLz); armR.a.rotation.set(cur.aR, 0, -cur.aRz); armL.k.rotation.x = cur.eL; armR.k.rotation.x = cur.eR;
    let yaw = 0; if (p.lookAt && cur.tilt < 0.5) { yaw = Math.atan2(p.lookAt.x - root.position.x, p.lookAt.z - root.position.z) - root.rotation.y; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw)); yaw = Math.max(-1, Math.min(1, yaw)); }
    head.rotation.y += (yaw - head.rotation.y) * Math.min(1, dt * 5); head.rotation.x = cur.headX;
    if (!simple) { const shut = p.pose === 'lie' || p.pose === 'doze' || p.pose === 'cheer' || (t + p.phase * 3) % 4.1 < 0.12; for (const e of lids) e.scale.y = shut ? 0.003 : 0.019; mouth.scale.y = p.talking ? 0.008 + Math.abs(Math.sin(t * 13) * Math.sin(t * 5.3)) * 0.016 : 0.007; }
  };
  p.snap = () => { for (let i = 0; i < 40; i++) p.update(0.1, i * 0.1); };
  p.turnTo = (a, k) => { const d = a - root.rotation.y; root.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, k); };
  return p;
}
