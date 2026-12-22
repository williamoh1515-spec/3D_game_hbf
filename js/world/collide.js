// Nobody walks through walls or people. Everything here works on positions seen from above.
// A solid is a circle { x, z, r } or a box { x0, x1, z0, z1 }.
export const BODY = 0.3; // how wide a person is, from the middle to the shoulder, in meters

// Moves pos out of a solid when it is inside, for somebody with radius r.
export function push(pos, s, r = BODY) {
  if (s.r) { const dx = pos.x - s.x, dz = pos.z - s.z, d = Math.hypot(dx, dz) || 0.001, m = s.r + r; if (d < m) { pos.x = s.x + dx / d * m; pos.z = s.z + dz / d * m; } return; }
  const x0 = s.x0 - r, x1 = s.x1 + r, z0 = s.z0 - r, z1 = s.z1 + r; if (pos.x <= x0 || pos.x >= x1 || pos.z <= z0 || pos.z >= z1) return;
  const m = Math.min(pos.x - x0, x1 - pos.x, pos.z - z0, z1 - pos.z);
  if (m === pos.x - x0) pos.x = x0; else if (m === x1 - pos.x) pos.x = x1; else if (m === pos.z - z0) pos.z = z0; else pos.z = z1;
}
export const pushFromPeople = (pos, people, self) => { for (const p of people) if (p !== self && p.root.visible) push(pos, { x: p.root.position.x, z: p.root.position.z, r: BODY }); };

// One step of p towards x, z. Goes round people in the way, always on their right. Returns the direction walked.
export function walkAround(p, x, z, speed, dt, people) {
  const pos = p.root.position, d = Math.hypot(x - pos.x, z - pos.z) || 1; let dx = (x - pos.x) / d, dz = (z - pos.z) / d;
  const fx = dx, fz = dz;
  for (const o of people) {
    if (o === p || !o.root.visible) continue;
    const ox = o.root.position.x - pos.x, oz = o.root.position.z - pos.z, ahead = ox * fx + oz * fz, side = ox * -fz + oz * fx;
    if (ahead > -0.2 && ahead < 1.6 && Math.abs(side) < 0.75) { const turn = 1.5 * (1 - Math.max(0, ahead) / 1.8), way = side > 0.25 ? -1 : 1; dx += -fz * turn * way; dz += fx * turn * way; }
  }
  const l = Math.hypot(dx, dz) || 1, step = Math.min(speed * dt, d); pos.x += dx / l * step; pos.z += dz / l * step; pushFromPeople(pos, people, p);
  return Math.atan2(dx, dz);
}
