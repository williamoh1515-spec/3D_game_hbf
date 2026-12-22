// Puts the people from data/people.js on the square and keeps the crowd walking.
import * as THREE from 'three';
import { makePerson } from './person.js';
import { people, lanes, hero } from '../data/people.js';
import { config } from '../config.js';
import { walkAround } from './collide.js';
import { first } from '../story/rules.js';
import { pick, rnd } from './paint.js';
import { makeViolin } from './scenery.js';

export function buildActors(scene) {
  const cast = {}, crowd = [];
  for (const data of people) { const p = makePerson(data.body); p.data = data; cast[data.id] = p; scene.add(p.root); }
  const you = cast.you = makePerson(hero); you.data = { id: 'you', name: 'You' }; scene.add(you.root);
  for (let i = 0; i < config.walkers; i++) {
    const p = makePerson({ skin: pick(['#e8b698', '#a8714c', '#7c4c38', '#d49b78']), hair: pick(['#2a2033', '#8a5236', '#d9b36a', '#b9b2c8']), style: pick(['short', 'long', 'bun', 'bob']), coat: pick(['#5f8fb8', '#d97c6a', '#7a5ca0', '#e0a854', '#4f8f84', '#c25a80']), legs: pick(['#3b3d63', '#5b4a68', '#4a5a7c']), shoes: '#2d2740', skirt: rnd() > 0.5 }, true);
    p.lane = lanes[i % lanes.length]; p.leg = 1; p.pace = rnd(1, 1.6); const [a, b] = p.lane, k = rnd(); p.root.position.set(a[0] + (b[0] - a[0]) * k, 0, a[1] + (b[1] - a[1]) * k); scene.add(p.root); crowd.push(p);
  }
  const everybody = () => [...Object.values(cast), ...crowd];
  // Everybody takes the place that fits the story so far.
  const place = (state, only) => { for (const p of Object.values(cast)) { if (p === you || !p.data.spots || (only && !only.includes(p.data.id))) continue; const s = state.place === (p.data.place || 'square') ? first(p.data.spots, state) : { hidden: true }; p.root.visible = !s.hidden; p.path = null; p.speed = p.beat = 0; p.frozen = false; if (s.hidden) continue; p.pose = s.pose; p.root.position.set(s.at[0], s.y || 0, s.at[1]); p.root.rotation.y = p.face = s.face; if (s.frozen) { p.lookAt = null; p.snap(); p.frozen = true; } } for (const p of crowd) p.root.visible = state.part === 1 && state.place === 'square'; };
  // Chapter 2: only these people are there. list: [id, x, z, direction, { pose, y, size }]. Somebody new is made the first time they are needed.
  const stage = (list, bodies, floor) => {
    for (const p of everybody()) if (p !== you) p.root.visible = false;
    for (const [id, x, z, face, { pose = 'stand', y = 0, size = 1 } = {}] of list) {
      if (!cast[id]) { const p = cast[id] = makePerson(bodies[id]); p.data = { id, name: bodies[id].name }; scene.add(p.root); }
      const p = cast[id]; p.root.visible = true; p.path = null; p.speed = p.beat = 0; p.frozen = p.talking = false; p.pose = pose; p.root.scale.setScalar(size); p.root.position.set(x, floor(x, z) + y, z); p.root.rotation.y = p.face = face;
    }
  };
  // Who holds the violin
  const violin = makeViolin(); const hold = id => { violin.removeFromParent(); if (id && cast[id]) cast[id].root.add(violin); };
  const update = (dt, t) => {
    for (const p of Object.values(cast)) { if (!p.root.visible || p.frozen || p.data.id === 'spirit') continue; if (p !== you) { const near = p.root.position.distanceTo(you.root.position) < 5; p.lookAt = near && !p.path && !['press', 'kneel', 'crouch', 'lie', 'cheer', 'punch', 'shove', 'guard', 'hold'].includes(p.pose) ? you.root.position : null; if (p.pose === 'stand' && !p.path && p.face !== undefined) p.turnTo(p.talking ? Math.atan2(you.root.position.x - p.root.position.x, you.root.position.z - p.root.position.z) : p.face, dt * 3); } p.update(dt, t); }
    for (const p of crowd) { if (!p.root.visible) continue; const [x, z] = p.lane[p.leg], q = p.root.position; if (Math.hypot(x - q.x, z - q.z) < 0.6) p.leg = 1 - p.leg; else { p.speed = p.pace; p.turnTo(walkAround(p, x, z, p.pace, dt, everybody()), dt * 6); } p.update(dt, t); }
  };
  return { cast, crowd, you, everybody, place, stage, hold, update };
}
