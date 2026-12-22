// The camera: it follows the hero outside, and stands still for conversations.
import * as THREE from 'three';
import { config } from '../config.js';
import { input } from '../core/input.js';

// A shot is a name from SHOTS, the id of a person for a portrait, or a view: [from, to, angle].
export function makeCamera(here, cast) {
  const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 400), state = { yaw: 0, pitch: 0.16, dist: config.cameraDistance, quiet: 9 };
  const look = new THREE.Vector3(), want = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), still = matchMedia('(prefers-reduced-motion: reduce)').matches; let shot = null, shotAt = 0;
  // In a small room the camera stays between the walls
  const outside = (x, z) => { const { closed, bounds: b } = here(); return closed && (x < b.x0 - 0.3 || x > b.x1 + 0.3 || z < b.z0 - 0.3 || z > b.z1 + 0.3); };
  const inside = (x, z) => outside(x, z) || here().solids.some(s => !s.r && !s.low && x > s.x0 - 0.2 && x < s.x1 + 0.2 && z > s.z0 - 0.2 && z < s.z1 + 0.2);
  const follow = (you, dt) => {
    if (input.lookX || input.lookY) { state.yaw -= input.lookX * config.mouseSpeed; state.pitch = Math.max(-0.12, Math.min(0.75, state.pitch + input.lookY * config.mouseSpeed * 0.7)); state.quiet = 0; } else state.quiet += dt;
    if (you.speed > 0.1 && state.quiet > 1.4 && input.y >= 0) state.yaw -= input.x * dt * 0.9;
    const p = you.root.position, c = Math.cos(state.pitch), sx = Math.sin(state.yaw), sz = Math.cos(state.yaw);
    look.set(p.x + sz * 0.55, p.y + config.cameraHeight, p.z - sx * 0.55); let d = 0.6; while (d < config.cameraDistance && !inside(look.x + sx * c * d, look.z + sz * c * d)) d += 0.12;
    state.dist += (d - state.dist) * Math.min(1, dt * (d < state.dist ? 14 : 3));
    want.set(look.x + sx * c * state.dist, look.y + Math.sin(state.pitch) * state.dist + 0.1, look.z + sz * c * state.dist); want.y = Math.max(want.y, (here().height?.(want.x, want.z) || 0) + 0.7); cam.position.copy(want); cam.lookAt(look);
    if (cam.fov !== 50) { cam.fov = 50; cam.updateProjectionMatrix(); }
  };
  // Where people's faces are, also when they sit
  const face = (p, v) => p.head.getWorldPosition(v).add({ x: 0, y: 0.08, z: 0 });
  const portrait = p => { face(p, a); const r = p.root.rotation.y, dx = Math.sin(r), dz = Math.cos(r); want.set(a.x + dx * 1.35 + dz * 0.45, a.y + 0.04, a.z + dz * 1.35 - dx * 0.45); look.set(a.x + dz * 0.12, a.y - 0.05, a.z - dx * 0.12); return 40; };
  const SHOTS = {
    close(s, o) { face(s, a); face(o, b); const d = b.clone().sub(a).setY(0).normalize(), side = new THREE.Vector3(d.z, 0, -d.x); want.copy(a).addScaledVector(d, 1.25).addScaledVector(side, 0.42).add({ x: 0, y: 0.05, z: 0 }); look.copy(a).addScaledVector(side, -0.16); return 40; },
    two(s, o) { face(s, a); face(o, b); const d = b.clone().sub(a).setY(0).normalize(), side = new THREE.Vector3(-d.z, 0, d.x), m = a.clone().lerp(b, 0.5); want.copy(m).addScaledVector(side, 3.1).add({ x: 0, y: 0.25, z: 0 }); if (inside(want.x, want.z)) want.copy(m).addScaledVector(side, -3.1); look.copy(m).add({ x: 0, y: -0.15, z: 0 }); return 42; },
    wide() { want.set(-5.2, 2.5, 8); look.set(-9.4, 1, -1); return 50; },
    milo() { want.set(-7, 1.7, -2.1); look.set(-9.3, 0.45, 0.8); return 42; },
    massage() { want.set(-6.5, 1.35, -2.3); look.set(-9, 0.75, 1); return 44; },
    hands() { want.set(-7.7, 1.15, -0.95); look.set(-9.05, 0.62, 1); return 48; },
    coach() { want.set(-9.05, 1.12, -0.55); look.set(-9.7, 0.95, 1.4); return 40; },
    police() { want.set(16.8, 1.8, 5.6); look.set(21.4, 1.45, 2); return 44; },
    wall() { want.set(-10.7, 2.4, -3.9); look.set(-8.6, 1.5, -13); return 52; },
    brawl() { want.set(-4.4, 1.75, -3); look.set(-7.8, 1.05, -7.4); return 50; },
    last() { want.set(-10.75, 1.3, 2.35); look.set(-9.0, 0.1, -1.2); return 54; },
    clock() { want.set(9, 4, -5); look.set(17.2, 16.5, 14); return 34; },
    court() { want.set(-4.2, 2.3, -6.4); look.set(-10, 1.3, 1.5); return 54; },
    bricks() { want.set(2.2, 1.9, -9.2); look.set(-0.3, 1.9, -16); return 52; },
    opened() { want.set(-1.4, 1.7, -10.4); look.set(0.8, 2, -24); return 58; },
    train() { want.set(-1.6, 1.7, -29.6); look.set(4.6, 1.5, -36); return 50; },
    rise() { want.set(-5.6, 1.6, -1.5); look.set(-9, 1.05, 1); return 46; },
    back() { want.set(1.2, 1.5, -38.2); look.set(2.4, 2, -30); return 50; },
    sky() { want.set(0.6, 1.1, -28.8); look.set(2.6, 4.6, -40); return 58; },
    title() { want.set(-3.2, 1.7, -7.8); look.set(-9.5, 7.2, 14); return 60; },
  };
  const view = ([from, to, angle]) => { want.set(...from); look.set(...to); return angle; };
  return { cam, state, setShot(name, s, o) { cam.fov = Array.isArray(name) ? view(name) : SHOTS[name] ? SHOTS[name](s, o) : portrait(cast[name] || s); cam.updateProjectionMatrix(); shot = name; shotAt = 0; }, release() { shot = null; },
    update(you, dt, t) { if (!shot) follow(you, dt); else { shotAt += dt; cam.position.copy(want); if (!still) cam.position.add({ x: Math.sin(t * 0.5) * 0.02, y: Math.sin(t * 0.37) * 0.02, z: -Math.min(shotAt, 8) * 0.006 }); cam.lookAt(look); } input.lookX = input.lookY = 0; } };
}
