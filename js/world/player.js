// Walks the hero around and keeps him out of walls and people.
import { config } from '../config.js';
import { input } from '../core/input.js';

const push = (pos, s, r) => {
  if (s.r) { const dx = pos.x - s.x, dz = pos.z - s.z, d = Math.hypot(dx, dz) || 0.001, m = s.r + r; if (d < m) { pos.x = s.x + dx / d * m; pos.z = s.z + dz / d * m; } return; }
  const x0 = s.x0 - r, x1 = s.x1 + r, z0 = s.z0 - r, z1 = s.z1 + r; if (pos.x <= x0 || pos.x >= x1 || pos.z <= z0 || pos.z >= z1) return;
  const m = Math.min(pos.x - x0, x1 - pos.x, pos.z - z0, z1 - pos.z);
  if (m === pos.x - x0) pos.x = x0; else if (m === x1 - pos.x) pos.x = x1; else if (m === pos.z - z0) pos.z = z0; else pos.z = z1;
};
export function movePlayer(you, camYaw, dt, { solids, bounds }, cast) {
  const l = Math.hypot(input.x, input.y); if (l < 0.1) { you.speed = 0; return; }
  const a = camYaw + Math.PI + Math.atan2(-input.x, input.y); you.speed = (input.run ? config.runSpeed : config.walkSpeed) * Math.min(1, l);
  const pos = you.root.position; pos.x += Math.sin(a) * you.speed * dt; pos.z += Math.cos(a) * you.speed * dt; you.turnTo(a, dt * 11);
  for (const s of solids) push(pos, s, 0.3);
  for (const p of Object.values(cast)) if (p.data.spots && p !== you && p.root.visible) push(pos, { x: p.root.position.x, z: p.root.position.z, r: 0.3 }, 0.28);
  pos.x = Math.max(bounds.x0, Math.min(bounds.x1, pos.x)); pos.z = Math.max(bounds.z0, Math.min(bounds.z1, pos.z));
}
