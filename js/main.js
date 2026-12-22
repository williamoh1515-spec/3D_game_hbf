// Starts everything and runs the loop.
import * as THREE from 'three';
import { config } from './config.js';
import { getState, onChange, resetState, loadState } from './core/state.js';
import { getMode, setMode, onMode, togglePause } from './core/mode.js';
import { advance, time, wait } from './core/clock.js';
import { startInput, onAction } from './core/input.js';
import { first, holds } from './story/rules.js';
import { runDialogue, applyEffects } from './story/runner.js';
import { dialogue } from './data/dialogue.js';
import { objects, goals } from './data/objects.js';
import { buildWorld } from './world/square.js';
import { buildStation } from './world/station.js';
import { makeSpirit } from './world/spirit.js';
import { buildNight, bake } from './world/night.js';
import { makeGoat } from './world/scenery.js';
import { buildActors } from './world/actors.js';
import { movePlayer } from './world/player.js';
import { makeCamera } from './world/camera.js';
import { makeRenderer } from './world/render.js';
import { makeCues } from './world/cues.js';
import { ui } from './ui/hud.js';
import { sound } from './sound.js';
import { saved } from './core/save.js';
import { makeChapter2 } from './chapter2.js';

const $ = id => document.getElementById(id);
const scene = new THREE.Scene(), square = new THREE.Group(), inside = new THREE.Group(); scene.add(square, inside);
const W = buildWorld(square, scene), night = buildNight(square, W), actors = buildActors(scene), { cast, you } = actors;
// The station is built the first time somebody walks in.
let built = null; const station = () => built ||= buildStation(inside, W, bake);
let chapter2 = null; // the journey to Marseille, made below
const here = () => chapter2?.place || (getState().place === 'station' ? station() : W);
const spirit = makeSpirit(scene, id => talk(id, spirit.person), text => ui.call('Milo', text), here); cast.spirit = spirit.person;
const goat = makeGoat(scene);
const eye = makeCamera(here, cast), view = makeRenderer($('view'), scene, eye.cam);
let pace = 'normal', target = null, stride = 0;

// Show the part of the night that the story has reached: 1 is before midnight, 2 is seven past.
function applyPart() {
  if (getState().scene) return chapter2.show(); chapter2.leave(); showHamburg();
}
function showHamburg() {
  const s = getState(), indoors = s.place === 'station', midnight = s.part === 2, mood = midnight ? 'miracle' : 'night';
  W.setMood(mood); sound.mood(mood); W.setTime(midnight ? 0 : 23, midnight ? 7 : 58); W.lights.visible = midnight; night.violin.visible = !midnight;
  W.ambulance.position.x = midnight ? night.GAP + 0.4 : 60; W.ambulance.userData.siren = W.engine.userData.siren = midnight;
  night.setGap(midnight ? { opened: 1.9, pushed: 0.9 }[s.flags.wall] || 0 : 0, true); actors.place(s); night.risen = !!s.flags.track15 && !(s.flags.goodbye && s.flags.saved === 'yes'); night.breathed = false; spirit.place(s);
  square.visible = !indoors; inside.visible = indoors;
  if (indoors) { station().enter(scene); if (s.flags.fifteen) station().openWall(true); else station().closeWall(); }
}
const ARRIVALS = { start: [0, 10.2, Math.PI, 0.62], doors: [0, 10.6, Math.PI, 0.3], station: [0, 43.6, Math.PI, 0.12] }; // x, z, direction, camera
// at: a name from ARRIVALS, or [x, z, direction]
function arrive(at = 'start') { const [x, z, face, yaw = face + Math.PI + 0.2] = Array.isArray(at) ? at : ARRIVALS[at]; eye.release(); you.path = null; you.pose = 'stand'; you.root.position.set(x, here().height?.(x, z) || 0, z); you.root.rotation.y = face; eye.state.yaw = yaw; eye.state.pitch = 0.1; }
const refresh = () => { const s = getState(); ui.goal(s.scene ? chapter2.goal() : first(goals, s).text); ui.bag(s); };
onChange(what => { refresh(); if (what.word) { sound.word(); ui.note('New word learned'); } });

const cues = makeCues({ W, night, spirit, station, actors, sound, ui, applyPart, arrive, board() { talk(getState().flags.boarded ? 'tr_5' : 'tr_1', cast.elster); } });
chapter2 = makeChapter2({ scene, W, bake, actors, goat, sound, ui, talk, arrive, showHamburg, hideHamburg() { square.visible = inside.visible = false; }, onEnd() { ui.ending(getState()); setMode('end'); } });
let busy = false; // true while the world changes, so nobody walks or presses twice
const cue = async name => { if (!cues[name]) return console.warn(`Cue "${name}" is missing`); if (busy) return; busy = true; await cues[name](); busy = false; };

// Conversations
// nodes: the lines, from dialogue.js or from chapter 2
async function talk(id, partner, nodes = dialogue) {
  if (getMode() !== 'explore') return;
  setMode('dialogue'); ui.hush(); $('notes').replaceChildren(); ui.prompt(null);
  const p = partner.root.position, d = Math.max(1.5, Math.hypot(you.root.position.x - p.x, you.root.position.z - p.z)); you.turnTo(Math.atan2(p.x - you.root.position.x, p.z - you.root.position.z), 1); you.lookAt = p; you.speed = 0;
  const names = { voice: 'The voice on the phone', story: '' }, nameOf = ({ who, name }) => names[who] ?? (who === 'you' ? 'You' : name) ?? cast[who]?.data.name ?? who, there = who => who && cast[who]?.root.visible, fill = text => text.replaceAll('[name]', getState().flags.name || 'you');
  await runDialogue(id, nodes, {
    shot(n) { if (n.mark) chapter2.mark(n.mark); if (chapter2.on && !there(n.who)) return eye.setShot(chapter2.view, you, partner); const who = cast[n.who] || you; eye.setShot(n.shot || 'close', who, who === you ? partner : you); },
    async say(n) { const who = cast[n.who]; if (who) who.talking = true; $('talk').classList.toggle('story', n.who === 'story'); if (n.choices) { ui.say(nameOf(n), fill(n.text)); return; } await ui.say(nameOf(n), fill(n.text)); if (who) who.talking = false; },
    async count(spec) { let on = true; if (spec.clap) you.pose = 'clap'; (async () => { for (let at = time(); on; await wait(Math.max(0.05, (at += 60 / spec.bpm) - time()))) sound.tock(); })(); const score = await ui.count(spec, beat => { you.push = 1; if (spec.clap) sound.clap(); else sound.beat(); if (beat) { $('talk').classList.remove('story'); ui.line(nameOf(beat), beat.text); } }); on = false; return score >= (spec.need ?? config.massageNeed); },
    async choose(options, node) { const i = await ui.choose(options, node.timed ? config.choiceSeconds * config.choicePace[pace] : Infinity, node.urgent); for (const c of Object.values(cast)) c.talking = false; return i; },
    cue: async name => { ui.quiet(); await cue(name); }, note: nodes === dialogue ? ui.note : chapter2.note,
  });
  const next = spirit.heading; if (next) you.turnTo(Math.atan2(next[0] - you.root.position.x, next[1] - you.root.position.z), 1); // he leaves at once, so look his way
  ui.quiet(); you.lookAt = null; you.pose = 'stand'; eye.release(); eye.state.yaw = you.root.rotation.y + Math.PI + 0.3; setMode('explore');
  if (getState().flags.boarded === 'yes' && !getState().scene) chapter2.begin(); // the train leaves
}

// Things and people in reach
const v = new THREE.Vector3();
function reachable() {
  const s = getState(), list = [];
  if (s.scene) return chapter2.reachable().map(({ name, at, reach = config.reach, look, use }) => ({ object: true, name, at: new THREE.Vector3(...at), reach, look, use }));
  for (const p of Object.values(cast)) if (p !== you && p.root.visible && p.data.talk) { p.head.getWorldPosition(v); list.push({ person: p, name: p.data.name, at: new THREE.Vector3(v.x, v.y + 0.42, v.z), reach: p.data.reach || config.reach }); }
  for (const o of objects) if ((o.place || 'square') === s.place && holds(o.if, s)) { const at = new THREE.Vector3(...o.at); if (o.follow) at.copy((W[o.follow] || night[o.follow]).position).y += 0.35; list.push({ object: o, name: o.name, at, reach: config.reach, look: first(o.look, s), use: first(o.use, s) }); }
  return list;
}
function findTarget() {
  const p = you.root.position, fx = Math.sin(you.root.rotation.y), fz = Math.cos(you.root.rotation.y), dots = []; let best = null, score = 1e9;
  for (const o of reachable()) {
    if (o.at.y < p.y - 0.8 || o.at.y > p.y + 4) continue; // on another floor
    const dx = o.at.x - p.x, dz = o.at.z - p.z, d = Math.hypot(dx, dz), sc = o.at.clone().project(eye.cam), x = (sc.x + 1) / 2 * innerWidth, y = (1 - sc.y) / 2 * innerHeight, seen = sc.z < 1 && Math.abs(sc.x) < 1;
    if (d < o.reach && seen) { const k = d - (dx * fx + dz * fz) / (d || 1) * 0.8; if (k < score) { score = k; best = { ...o, x, y }; } }
    if (seen && d < 13) dots.push({ x, y, a: Math.min(1, (13 - d) / 5), o: o.name });
  }
  target = best; ui.dots(dots.filter(q => q.o !== best?.name)); ui.prompt(best && { name: best.name, x: best.x, y: best.y, look: best.look && 'Look', use: best.person ? 'Talk' : best.use?.label });
}
function interact(kind) {
  if (!target || busy) return;
  if (target.person) { if (kind === 'use') talk(first(target.person.data.talk, getState()).start, target.person); return; }
  const a = target[kind] || (kind === 'use' ? target.look : null); if (!a) return;
  if (a.say) ui.think(a.say); applyEffects(a); if (a.cue) cue(a.cue); a.run?.();
}
onAction('use', () => { const m = getMode(); if (m === 'dialogue') ui.press() || ui.next(); else if (m === 'explore') interact('use'); else if (m === 'title') begin(); });
onAction('look', () => { if (getMode() === 'explore') interact('look'); });
onAction('tap', () => { if (getMode() === 'dialogue') ui.press() || ui.next(); });
onAction('choose', i => { if (getMode() === 'dialogue') ui.pick(i); });
onAction('pause', togglePause);

function begin() { if (getMode() !== 'title') return; sound.start(); eye.release(); setMode('explore'); ui.think(['Two minutes to midnight. Rain, blue light, red smoke. Everything is happening at the same time.', 'And my cousin’s address is a blue cloud on wet paper.']); }
// Chapter 2 without playing chapter 1, or the saved game
function travel(old) { if (getMode() !== 'title') return; sound.start(); eye.release(); if (old && loadState(old)) chapter2.enter(old.scene); else { chapter2.skip(); chapter2.begin(); } }
onMode(ui.screen); onMode(m => { if (m === 'title') ui.offerSave(!!saved()?.scene); });
$('skip').addEventListener('click', () => travel()); $('goon').addEventListener('click', () => travel(saved()));
$('start').addEventListener('click', begin);
$('talk').addEventListener('click', e => { if (!e.target.closest('button')) ui.next(); });
$('pause').addEventListener('click', togglePause); $('resume').addEventListener('click', togglePause);
$('stay').addEventListener('click', () => setMode('explore'));
$('again').addEventListener('click', () => { resetState(); applyPart(); arrive(); eye.setShot('title'); setMode('title'); });
// The massage counts when the finger comes down. A click without a finger or mouse (detail 0) is the keyboard.
$('pulse').addEventListener('pointerdown', () => ui.press()); $('pulse').addEventListener('click', e => { if (e.detail === 0) ui.press(); });
$('pace').addEventListener('change', e => { pace = e.target.value; }); $('quality').addEventListener('change', e => view.setQuality(e.target.value)); $('sound').addEventListener('change', e => sound.toggle(e.target.checked));
startInput($('view'), $('stick')); W.onFlap = sound.flap;

function step(dt) {
  const mode = getMode();
  if (mode !== 'paused') {
    advance(dt); ui.tickTimer(dt);
    if (mode === 'explore') { if (!busy) movePlayer(you, eye.state.yaw, dt, here(), actors.everybody()); stride += you.speed * dt; if (stride > 0.85) { stride = 0; sound.step(); } } else if (!you.path) you.speed = 0;
    actors.update(dt, time()); if (here() === W) { W.tick(dt, time(), you.root.position); night.tick(dt, time()); } else here().tick(dt, time(), you.root.position);
    goat.update(dt, time(), you.root.position, (x, z) => here().height?.(x, z) || 0); spirit.update(dt, time(), you, getState(), mode === 'explore' && !busy); eye.update(you, dt, time()); eye.cam.updateMatrixWorld();
    if (mode === 'explore') findTarget(); else { ui.dots([]); ui.prompt(null); }
    sound.tick();
  }
}
applyPart(); arrive(); refresh(); eye.setShot('title'); setMode('title'); document.body.classList.add('ready');
document.fonts?.load('700 20px "Barlow Condensed"').catch(() => console.warn('Sign lettering uses a fallback font'));

// Keep a running game alive when a new version of the page arrives.
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ state: getState(), started: getMode() !== 'title' }));
hot?.ready?.(d => { if (d?.started && loadState(d.state)) { if (d.state.scene) return chapter2.enter(d.state.scene); applyPart(); arrive(getState().place === 'station' ? 'station' : 'start'); eye.release(); setMode('explore'); } });

let last = performance.now(), running = true;
function frame(now) { if (running) { const raw = (now - last) / 1000, dt = Math.min(raw, config.maxFrame); last = now; step(dt); view.render(raw < 0.5 ? raw : 0); } requestAnimationFrame(frame); }
requestAnimationFrame(frame);
// For the browser console and the tests: look inside, or step the game by hand.
window.game = { show: applyPart, getState, getMode, step, view, eye, cast, you, crowd: actors.crowd, W, night, spirit, station, chapter2, goat, stop() { running = false; }, go() { running = true; last = performance.now(); }, get target() { return target; } };
