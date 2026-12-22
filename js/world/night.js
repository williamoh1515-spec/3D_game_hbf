// The night of chapter 1: the wall of football fans, their red smoke, the bicycles and the violin case.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makePerson } from './person.js';
import { rnd, canvas, texture } from './paint.js';

// Turns a posed person into one single shape, so that a big crowd stays cheap to draw.
export function bake(body, pose) {
  const p = makePerson(body, true); p.pose = pose; p.snap(); p.root.updateMatrixWorld(true); const list = [];
  p.root.traverse(o => { if (!o.isMesh) return; const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld), c = o.material.userData.base || new THREE.Color('#888'), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); list.push(g); });
  return mergeGeometries(list);
}

export function buildNight(scene, W) {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true }), red = '#d3263c', fans = [], PER = 22;
  const looks = [
    { skin: '#e8b698', hair: '#6b4030', style: 'short', coat: '#f4ede4', legs: '#39456e', shoes: '#2d2740', scarf: red },
    { skin: '#c98f6c', hair: '#2a2033', style: 'curls', coat: red, legs: '#2f3358', shoes: '#f4ede4', scarf: '#f4ede4' },
    { skin: '#f0c4aa', hair: '#d9a24e', style: 'long', coat: '#7a2238', legs: '#4a5a8a', shoes: '#2d2740', scarf: red },
  ];
  const O = new THREE.Object3D();
  looks.forEach((look, k) => { const m = new THREE.InstancedMesh(bake(look, 'cheer'), material, PER); m.frustumCulled = false; m.castShadow = true; scene.add(m); for (let i = 0; i < PER; i++) fans.push({ m, i, k }); });
  // Three singing rows between the street and the boy
  fans.forEach((f, n) => { const j = (n * 7) % fans.length, row = j % 3; f.x = f.home = -15.6 + Math.floor(j / 3) * 0.68 + rnd(-0.12, 0.12); f.z = -9.7 - row * 0.85 + rnd(-0.12, 0.12); f.p = rnd(6); f.turn = rnd(-0.25, 0.25); f.s = rnd(0.94, 1.08); });
  const GAP = -9.4, wall = { x0: -16.2, x1: -0.6, z0: -12.2, z1: -9.2 }, left = { x0: -18, x1: -11.2, z0: -12.2, z1: -9.2 }, right = { x0: -7.6, x1: 1, z0: -12.2, z1: -9.2 }; W.solids.push(wall, left, right);
  const off = s => { s.x1 = s.x0 = 99; s.z1 = s.z0 = 99; };
  let gap = 0, want = 0;
  const N = { fans, GAP, get gap() { return want; },
    setGap(w, now) { want = w; if (now) gap = w; const parts = w > 1 ? [left, right] : [wall]; [wall, left, right].forEach(off); if (parts[0] === wall) Object.assign(wall, { x0: -16.2, x1: -0.6, z0: -12.2, z1: -9.2 }); else { Object.assign(left, { x0: -18, x1: GAP - 1.2, z0: -12.2, z1: -9.2 }); Object.assign(right, { x0: GAP + 1.2, x1: 1, z0: -12.2, z1: -9.2 }); } } };

  // Red smoke
  const puff = texture(canvas(128, 128, g => { for (let i = 0; i < 26; i++) { const x = 64 + rnd(-30, 30), y = 64 + rnd(-30, 30), r = rnd(12, 32), a = g.createRadialGradient(x, y, 0, x, y, r); a.addColorStop(0, '#ffffff30'); a.addColorStop(1, '#ffffff00'); g.fillStyle = a; g.fillRect(0, 0, 128, 128); } }));
  const smoke = Array.from({ length: 16 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: i % 3 ? '#e2384e' : '#ff7a62', transparent: true, depthWrite: false, opacity: 0.5 })); s.userData.p = i / 16; s.userData.x = -15 + (i * 5.3) % 14; scene.add(s); return s; });
  const flare = new THREE.PointLight('#ff3a4a', 26, 13, 1.5); flare.position.set(-10, 2.6, -8.6); scene.add(flare);

  // Two bicycles, a yellow sign, the violin case, the lamp in the kiosk
  const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; parent.add(o); return o; };
  const lam = c => new THREE.MeshLambertMaterial({ color: c }), tyre = lam('#2c2f4c'), { iron, dark } = W.mats;
  const bike = (color, x, z, ry, lean) => { const g = new THREE.Group(), m = lam(color), tube = (a, b, mat = m) => { const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], 0), o = add(new THREE.CylinderGeometry(0.018, 0.018, v.length(), 6), mat, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, 0, 0, 0, g); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); };
    for (const s of [-0.5, 0.5]) add(new THREE.TorusGeometry(0.31, 0.022, 6, 28), tyre, s, 0.33, 0, 0, 0, 0, g); tube([-0.5, 0.33], [-0.05, 0.33]); tube([-0.05, 0.33], [-0.2, 0.8]); tube([-0.2, 0.72], [0.34, 0.76]); tube([-0.05, 0.33], [0.34, 0.76]); tube([0.5, 0.33], [0.3, 0.95]); tube([-0.5, 0.33], [-0.18, 0.72]); add(new THREE.BoxGeometry(0.24, 0.05, 0.1), dark, -0.21, 0.83, 0, 0, 0, 0, g); add(new THREE.BoxGeometry(0.05, 0.03, 0.5), iron, 0.29, 0.97, 0, 0, 0, 0, g); g.position.set(x, 0, z); g.rotation.set(lean, ry, 0, 'YXZ'); scene.add(g); };
  bike('#3aa6a0', -11.4, 0.9, 1.35, 0.16); bike('#e8a13c', -6.4, 1.5, 1.8, -0.14); W.round(-11.4, 0.9, 0.5); W.round(-6.4, 1.5, 0.5);
  { const x = -5.6, z = 9.2; add(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 8), iron, x, 1.25, z); W.round(x, z, 0.2); add(new THREE.BoxGeometry(1.5, 0.76, 0.05), iron, x, 2.1, z); for (const s of [1, -1]) { const m = W.sign('RETTUNGSWEG', 1.46, 0.72, { bg: '#ffd23f', fg: '#33234f', sub: 'PLATZ MACHEN!' }); m.position.set(x, 2.1, z + s * 0.03); m.rotation.y = s > 0 ? 0 : Math.PI; scene.add(m); } }
  N.violin = new THREE.Group(); { const m = lam('#2a2540'); add(new THREE.BoxGeometry(0.78, 0.13, 0.24), m, 0, 0.07, 0, 0, 0, 0, N.violin); add(new THREE.BoxGeometry(0.06, 0.15, 0.26), lam(red), 0.12, 0.075, 0, 0, 0, 0, N.violin); N.violin.position.set(-10.55, 0, -0.35); N.violin.rotation.y = 0.5; scene.add(N.violin); }
  add(new THREE.CylinderGeometry(0.09, 0.11, 0.1, 12), lam('#c98a3c'), -10.05, 1.24, 8); add(new THREE.SphereGeometry(0.1, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffcf70' }), -10.05, 1.38, 8); const lamp = new THREE.PointLight('#ffae5a', 9, 7, 1.5); lamp.position.set(-10.3, 1.9, 7.3); scene.add(lamp);
  // The boy's breath, hanging in the air while the clock stands still
  N.breath = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 1 })); N.breath.scale.set(0.8, 0.5, 1); N.breath.position.set(-9.45, 0.62, 0.55); scene.add(N.breath); N.risen = N.breathed = false; let out = 0;

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  N.tick = (dt, t) => {
    const frozen = W.mood === 'miracle', time = frozen || still ? 1 : t; gap += (want - gap) * Math.min(1, dt * 1.8);
    for (const f of fans) { const d = f.home - GAP, side = d < 0 ? -1 : 1, x = f.home + side * gap * Math.max(0, 1 - Math.abs(d) / 7), open = gap > 0.6 && Math.abs(d) < 5; O.position.set(x, Math.abs(Math.sin(time * 4.3 + f.p)) * 0.09, f.z); O.rotation.set(0, open ? -side * 1.2 + f.turn : f.turn, Math.sin(time * 2.1 + f.home * 0.3) * 0.07); O.scale.setScalar(f.s); O.updateMatrix(); f.m.setMatrixAt(f.i, O.matrix); }
    for (const f of [0, PER, PER * 2]) fans[f].m.instanceMatrix.needsUpdate = true;
    for (const s of smoke) { const k = (s.userData.p + (frozen || still ? 0 : t * 0.05)) % 1; s.position.set(s.userData.x + Math.sin(k * 5 + s.userData.p * 9) * 1.2 + k * 2, 0.8 + k * 6, -11 + s.userData.p * 1.5); s.scale.setScalar(2 + k * 5); s.material.opacity = Math.sin(k * Math.PI) * 0.5; }
    flare.intensity = frozen ? 14 : 24 + Math.sin(t * 9) * 4 + Math.sin(t * 23) * 3; N.breath.visible = (frozen || N.breathed) && !N.risen; out = frozen ? 1 : N.breathed ? Math.min(1, out + dt * 0.5) : 0; N.breath.scale.set(0.8 * out, 0.5 * out, 1); N.breath.position.y = 0.4 + 0.22 * out;
  };
  N.setGap(0, true);
  return N;
}
