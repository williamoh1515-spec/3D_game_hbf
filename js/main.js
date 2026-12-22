// Starts everything and runs the loop.
import * as THREE from 'three';
import { config } from './config.js';
import { getState, onChange, resetState, loadState } from './core/state.js';
import { getMode, setMode, onMode, togglePause } from './core/mode.js';
import { advance, time } from './core/clock.js';
import { startInput, onAction } from './core/input.js';
import { first, holds } from './story/rules.js';
import { runDialogue, applyEffects } from './story/runner.js';
import { dialogue } from './data/dialogue.js';
import { objects, goals } from './data/objects.js';
import { buildWorld } from './world/square.js';
import { buildActors } from './world/actors.js';
import { movePlayer } from './world/player.js';
import { makeCamera } from './world/camera.js';
import { makeRenderer } from './world/render.js';
import { makeCues } from './world/cues.js';
import { ui } from './ui/hud.js';
import { sound } from './sound.js';

const $ = id => document.getElementById(id);
const scene = new THREE.Scene(), W = buildWorld(scene), actors = buildActors(scene), { cast, you } = actors;
const eye = makeCamera(W.solids), view = makeRenderer($('view'), scene, eye.cam);
let pace = 'normal', target = null, stride = 0;

// Show the evening that the story has reached.
function applyEvening() {
  const s = getState(), later = s.evening === 2, end = later ? s.flags.kalle : null;
  W.setMood(end || 'arrival'); sound.mood(end || 'arrival'); W.setTime(later ? 19 : 18, later ? 7 : 52);
  W.lights.visible = W.seat.visible = end === 'call'; W.candles.visible = end === 'back'; W.tape.visible = end === 'police'; W.canopy.scale.set(end === 'police' ? 0.25 : 1, end === 'police' ? 2 : 1, end === 'police' ? 0.25 : 1); W.canopy.position.y = end === 'police' ? 2.1 : 2.65;
  W.ambulance.position.x = 60; W.ambulance.userData.siren = W.engine.userData.siren = false; W.bottle.visible = !s.flags.bottleTaken;
  actors.place(s); you.path = null; you.pose = 'stand'; you.root.position.set(0, 0, 10.2); you.root.rotation.y = Math.PI; eye.state.yaw = later ? 0.75 : 0.35; eye.state.pitch = 0.1;
}
const refresh = () => { const s = getState(); ui.goal(first(goals, s).text); ui.bag(s); W.bottle.visible = !s.flags.bottleTaken; };
onChange(what => { refresh(); if (what.word) { sound.word(); ui.note('New word learned'); } if (what.item) sound.pick(); });

const cues = makeCues({ W, actors, sound, ui, applyEvening, endGame() { ui.ending(getState()); setMode('end'); } });
const cue = async name => { if (!cues[name]) return console.warn(`Cue "${name}" is missing`); await cues[name](); };

// Conversations
async function talk(id, partner) {
  setMode('dialogue'); ui.hush(); ui.prompt(null);
  const p = partner.root.position, d = Math.max(1.5, Math.hypot(you.root.position.x - p.x, you.root.position.z - p.z)); you.turnTo(Math.atan2(p.x - you.root.position.x, p.z - you.root.position.z), 1); you.lookAt = p; you.speed = 0;
  if (d > 3.4) console.warn(`${partner.data.id} is far away`);
  await runDialogue(id, dialogue, {
    shot(n) { const who = cast[n.who] || you; eye.setShot(n.shot || 'close', who === you ? you : who, who === you ? partner : you); },
    async say(n) { const who = cast[n.who]; if (who) who.talking = true; const name = n.who === 'voice' ? 'Emergency line' : who?.data.name || n.who; if (n.choices) { ui.say(name, n.text); return; } await ui.say(name, n.text); if (who) who.talking = false; },
    async choose(options, node) { const i = await ui.choose(options, node.timed ? config.choiceSeconds * config.choicePace[pace] : Infinity, node.urgent); for (const c of Object.values(cast)) c.talking = false; return i; },
    cue: async name => { ui.quiet(); await cue(name); }, note: ui.note,
  });
  ui.quiet(); you.lookAt = null; eye.release(); setMode('explore');
}

// Things and people in reach
const v = new THREE.Vector3();
function reachable() {
  const s = getState(), list = [];
  for (const p of Object.values(cast)) if (p !== you && p.root.visible && p.data.talk) { p.head.getWorldPosition(v); list.push({ person: p, name: p.data.name, at: new THREE.Vector3(v.x, v.y + 0.42, v.z), reach: p.data.reach || config.reach }); }
  for (const o of objects) if (holds(o.if, s)) { const at = new THREE.Vector3(...o.at); if (o.follow) at.copy(W[o.follow].position).y += 0.35; list.push({ object: o, name: o.name, at, reach: config.reach, look: first(o.look, s), use: first(o.use, s) }); }
  return list;
}
function findTarget() {
  const p = you.root.position, fx = Math.sin(you.root.rotation.y), fz = Math.cos(you.root.rotation.y), dots = []; let best = null, score = 1e9;
  for (const o of reachable()) {
    const dx = o.at.x - p.x, dz = o.at.z - p.z, d = Math.hypot(dx, dz), sc = o.at.clone().project(eye.cam), x = (sc.x + 1) / 2 * innerWidth, y = (1 - sc.y) / 2 * innerHeight, seen = sc.z < 1 && Math.abs(sc.x) < 1;
    if (d < o.reach && seen) { const k = d - (dx * fx + dz * fz) / (d || 1) * 0.8; if (k < score) { score = k; best = { ...o, x, y }; } }
    if (seen && d < 13) dots.push({ x, y, a: Math.min(1, (13 - d) / 5), o: o.name });
  }
  target = best; ui.dots(dots.filter(q => q.o !== best?.name)); ui.prompt(best && { name: best.name, x: best.x, y: best.y, look: best.look && 'Look', use: best.person ? 'Talk' : best.use?.label });
}
function interact(kind) {
  if (!target) return;
  if (target.person) { if (kind === 'use') talk(first(target.person.data.talk, getState()).start, target.person); return; }
  const a = target[kind] || (kind === 'use' ? target.look : null); if (!a) return;
  if (a.say) ui.think(a.say); applyEffects(a); if (a.cue) cue(a.cue);
}
onAction('use', () => { const m = getMode(); if (m === 'dialogue') ui.next(); else if (m === 'explore') interact('use'); else if (m === 'title') begin(); });
onAction('look', () => { if (getMode() === 'explore') interact('look'); });
onAction('tap', () => { if (getMode() === 'dialogue') ui.next(); });
onAction('choose', i => { if (getMode() === 'dialogue') ui.pick(i); });
onAction('pause', togglePause);

function begin() { if (getMode() !== 'title') return; sound.start(); eye.release(); setMode('explore'); ui.think(['Hamburg. I practiced the word on the train. Ham-burg.', 'Nobody told me it would be this loud, or this beautiful.']); }
onMode(ui.screen);
$('start').addEventListener('click', begin);
$('talk').addEventListener('click', e => { if (!e.target.closest('button')) ui.next(); });
$('pause').addEventListener('click', togglePause); $('resume').addEventListener('click', togglePause);
$('stay').addEventListener('click', () => setMode('explore'));
$('again').addEventListener('click', () => { resetState(); applyEvening(); eye.setShot('title'); setMode('title'); });
$('pace').addEventListener('change', e => { pace = e.target.value; }); $('quality').addEventListener('change', e => view.setQuality(e.target.value)); $('sound').addEventListener('change', e => sound.toggle(e.target.checked));
startInput($('view'), $('stick')); W.onFlap = sound.flap;

function step(dt) {
  const mode = getMode();
  if (mode !== 'paused') {
    advance(dt); ui.tickTimer(dt);
    if (mode === 'explore') { movePlayer(you, eye.state.yaw, dt, W.solids, cast); stride += you.speed * dt; if (stride > 0.85) { stride = 0; sound.step(); } } else if (!you.path) you.speed = 0;
    actors.update(dt, time()); W.tick(dt, time(), you.root.position); eye.update(you, dt, time()); eye.cam.updateMatrixWorld();
    if (mode === 'explore') findTarget(); else { ui.dots([]); ui.prompt(null); }
    sound.tick();
  }
}
applyEvening(); refresh(); eye.setShot('title'); ui.screen('title'); document.body.classList.add('ready');
document.fonts?.load('700 20px "Barlow Condensed"').catch(() => console.warn('Sign lettering uses a fallback font'));

// Keep a running game alive when a new version of the page arrives.
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ state: getState(), started: getMode() !== 'title' }));
hot?.ready?.(d => { if (d?.started && loadState(d.state)) { applyEvening(); eye.release(); setMode('explore'); } });

let last = performance.now(), running = true;
function frame(now) { if (running) { const raw = (now - last) / 1000, dt = Math.min(raw, config.maxFrame); last = now; step(dt); view.render(raw < 0.5 ? raw : 0); } requestAnimationFrame(frame); }
requestAnimationFrame(frame);
// For the browser console and the tests: look inside, or step the game by hand.
window.game = { getState, getMode, step, view, eye, cast, you, W, stop() { running = false; }, go() { running = true; last = performance.now(); }, get target() { return target; } };
