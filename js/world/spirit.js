// Milo's spirit: he walks his way along data/paths.js and never waits for you.
// Where he has stepped, small lights stay on the ground, so you can still find him when he is out of sight.
import * as THREE from 'three';
import { makePerson } from './person.js';
import { config } from '../config.js';
import { paths } from '../data/paths.js';
import { people } from '../data/people.js';
import { first, holds } from '../story/rules.js';
import { walkAround } from './collide.js';
import { canvas, texture } from './paint.js';

const STEP = 0.6, HEARD = 10; // meters between two lights, and how far his voice carries

export function makeSpirit(scene, onReach, onSay, here) {
  const p = makePerson(people.find(x => x.id === 'milo').body), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  p.data = { id: 'spirit', name: 'Milo' };
  const ghost = new THREE.ShaderMaterial({ transparent: true, uniforms: { fade: { value: 1 } },
    vertexShader: 'varying vec3 n, e; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); e = -m.xyz; gl_Position = projectionMatrix * m; }',
    fragmentShader: 'varying vec3 n, e; uniform float fade; void main(){ float f = pow(1. - abs(dot(normalize(n), normalize(e))), 1.6); gl_FragColor = vec4(mix(vec3(.42,.62,1.), vec3(1.,.97,.9), f) * (1. + f * .5), (.34 + .6 * f) * fade); }' });
  const eyes = new THREE.MeshBasicMaterial({ color: '#35508f', transparent: true });
  p.root.traverse(o => { if (o.isMesh) { o.material = o.material.type === 'MeshBasicMaterial' ? eyes : ghost; o.castShadow = false; } });
  const lamp = new THREE.PointLight('#a9c8ff', 9, 7, 1.5); lamp.position.y = 1.2; p.root.add(lamp); scene.add(p.root); p.root.visible = false;
  // The lights he leaves on the ground
  const N = 260, pos = new Float32Array(N * 3).fill(-99); let head = 0, walked = 0;
  const floor = (x, z) => here().height?.(x, z) || 0;
  const light = (x, z) => { const s = head % 2 ? 0.12 : -0.12; pos.set([x + s, floor(x, z) + 0.2, z + s], head * 3); head = (head + 1) % N; trail.geometry.attributes.position.needsUpdate = true; };
  const dot = texture(canvas(32, 32, g => { const a = g.createRadialGradient(16, 16, 0, 16, 16, 16); a.addColorStop(0, '#ffffff'); a.addColorStop(1, '#ffffff00'); g.fillStyle = a; g.fillRect(0, 0, 32, 32); }));
  const trail = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ map: dot, size: 0.42, color: '#d2e6ff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); trail.frustumCulled = false; scene.add(trail);
  // The white bird he turns into
  const bird = new THREE.Group(), feather = new THREE.MeshBasicMaterial({ color: '#f4f8ff', side: THREE.DoubleSide }), tri = pts => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); return new THREE.Mesh(g, feather); };
  const wings = [-1, 1].map(s => { const w = tri([0, 0, 0.12, 0, 0, -0.14, s * 0.55, 0.02, -0.12]); bird.add(w); return w; }); const body = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), feather); body.scale.set(0.8, 0.8, 2.4); bird.add(body, tri([-0.07, 0, -0.32, 0.07, 0, -0.32, 0, 0, -0.1])); bird.visible = false; scene.add(bird); let flight = 0, home = false;

  let path = null, index = 0;
  const S = { person: p,
    // Where he is going next, or null
    get heading() { return p.root.visible && !flight && path?.[index]?.at || null; },
    // Puts him on the path of a place, after the last stop that already happened, with his lights behind him.
    place(state) {
      path = holds({ flag: 'track15' }, state) ? paths[state.place] : null; p.root.visible = !!path; bird.visible = false; flight = 0; p.path = null; p.speed = 0; p.pose = 'stand'; ghost.uniforms.fade.value = 1; pos.fill(-99); head = 0; trail.geometry.attributes.position.needsUpdate = true; if (!path) return;
      index = 0; path.forEach((s, i) => { if (s.done && holds(s.done, state)) index = i + 1; });
      for (let i = 1; i < index; i++) { const [ax, az] = path[i - 1].at, [bx, bz] = path[i].at, n = Math.ceil(Math.hypot(bx - ax, bz - az) / STEP); for (let k = 0; k < n; k++) light(ax + (bx - ax) * k / n, az + (bz - az) * k / n); }
      const from = path[Math.max(0, index - 1)].at; p.root.position.set(from[0], 0, from[1]); if (index === path.length) p.root.visible = false;
    },
    rise(x, z) { path = paths.square; index = 0; p.root.visible = true; p.root.position.set(x, 0, z); p.root.rotation.y = 0.4; ghost.uniforms.fade.value = 0; },
    // Up over the train, or home to his body
    fly(back) { home = back; flight = 0.001; bird.visible = true; bird.position.copy(p.root.position).setY(1.3); },
    update(dt, t, you, state, free) {
      ghost.uniforms.fade.value = flight ? Math.max(0, 1 - flight * 1.6) : Math.min(1, ghost.uniforms.fade.value + dt * 0.8);
      if (flight) { flight += dt; bird.position.x += dt * (home ? -0.9 : -0.3); bird.position.y += dt * (home ? 0.5 : 1.1); bird.position.z += dt * (home ? 3.2 : -1.5); bird.rotation.set(home ? -0.15 : -0.5, home ? -0.27 : 2.95, 0, 'YXZ'); wings.forEach((w, i) => { w.rotation.z = Math.sin(t * 9) * 0.8 * (i ? 1 : -1); }); if (flight > 1) p.root.visible = false; if (flight > 14) bird.visible = false; }
      if (p.root.visible) {
        const q = p.root.position, gap = Math.hypot(q.x - you.root.position.x, q.z - you.root.position.z);
        if (path && free && !flight) {
          const stop = path[index];
          if (stop) {
            const dx = stop.at[0] - q.x, dz = stop.at[1] - q.z, d = Math.hypot(dx, dz);
            if (d > 0.1 && !(d < 1 && gap < 0.75)) { const v = Math.min(d / dt, config.spiritSpeed); p.speed = v; p.turnTo(walkAround(p, stop.at[0], stop.at[1], v, dt, [you]), dt * 6); walked += v * dt; if (walked > STEP) { walked = 0; light(q.x, q.z); } }
            else if (!stop.start) { index++; const line = first(stop.say, state); if (line && gap < HEARD) onSay(line.text); if (index === path.length) p.root.visible = false; }
            else { p.speed = 0; if (gap < 3) { index++; onReach(stop.start); } }
          } else p.speed = 0;
        } else p.speed = 0;
        p.lookAt = p.speed ? null : you.root.position; if (!p.speed) p.turnTo(Math.atan2(you.root.position.x - q.x, you.root.position.z - q.z), dt * 4);
        p.update(dt, t); q.y = floor(q.x, q.z) + 0.1 + (still ? 0 : Math.sin(t * 1.8) * 0.05); lamp.intensity = 9 * ghost.uniforms.fade.value;
      }
      trail.material.opacity = still ? 0.9 : 0.8 + Math.sin(t * 2) * 0.15;
    } };
  return S;
}
