// Walks the hero around and keeps him out of walls and people.
import { config } from '../config.js';
import { input } from '../core/input.js';
import { push, pushFromPeople } from './collide.js';

export function movePlayer(you, camYaw, dt, { solids, bounds, height }, people) {
  const l = Math.hypot(input.x, input.y); if (l < 0.1) { you.speed = 0; return; }
  const a = camYaw + Math.PI + Math.atan2(-input.x, input.y); you.speed = (input.run ? config.runSpeed : config.walkSpeed) * Math.min(1, l);
  const pos = you.root.position; pos.x += Math.sin(a) * you.speed * dt; pos.z += Math.cos(a) * you.speed * dt; you.turnTo(a, dt * 11);
  pushFromPeople(pos, people, you);
  for (const s of solids) push(pos, s); // walls last, so a crowd never pushes you into one
  pos.x = Math.max(bounds.x0, Math.min(bounds.x1, pos.x)); pos.z = Math.max(bounds.z0, Math.min(bounds.z1, pos.z));
  if (height) pos.y = height(pos.x, pos.z);
}
