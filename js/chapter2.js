// Runs chapter 2: opens a scene, puts everybody in place, plays the talks, and lets the player walk between them.
import { scenes, start } from './data/chapter2.js';
import { stages, people2, voices, clues } from './data/marseille.js';
import { compile } from './story/chapter.js';
import { first, holds } from './story/rules.js';
import { applyEffects } from './story/runner.js';
import { getState, setFlag, setPlace, setScene, setPart, remember } from './core/state.js';
import { getMode, setMode } from './core/mode.js';
import { save } from './core/save.js';
import { PLACES } from './world/places.js';

const HUB = 'M';
// The written text of a scene, ready to play. In the hub the clues are signs in the street, not a list of answers.
const read = id => compile(id, id === HUB ? { ...scenes[id], items: scenes[id].items.filter(i => i.t !== 'choice') } : scenes[id], voices, stages[id].pause, stages[id].marks);
const plans = () => scenes[HUB].items.find(i => i.t === 'choice').opts.map(o => { const [name, hint] = o.label.split(/\s*\*/); return { ...o, name, hint, if: Object.entries(o.when).map(([flag, is]) => ({ flag, is })) }; });

export function makeChapter2({ scene, W, bake, actors, goat, sound, ui, talk, arrive, showHamburg, hideHamburg, onEnd }) {
  const { cast } = actors;
  let place = null, placeName = '', story = null, id = null, part = 0, view = null;
  const stage = () => stages[id];

  function build(name) {
    if (placeName === name) return;
    place?.dispose(); place = null; placeName = name;
    if (name === 'square') return;
    place = PLACES[name.replace(/Dark|Night/, '')](W, bake, /Dark|Night/.test(name)); scene.add(place.root); place.enter(scene);
  }
  function leave() { place?.dispose(); place = null; placeName = ''; id = null; story = null; goat.place(null); actors.hold(null); }

  // Puts up the scene that the state names, without playing it.
  function show() {
    const s = getState(); id = s.scene; story = read(id); part = 0; view = stage().view; build(stage().place);
    if (place) hideHamburg(); else { showHamburg(); W.setMood('night'); W.setTime(0, 8); W.lights.visible = true; }
    const floor = (x, z) => place?.height?.(x, z) || 0;
    actors.stage(stage().people.filter(([, , , , more]) => holds(more?.if, s)), people2, floor);
    const [x, z, more] = stage().goat || []; goat.place(stage().goat && { at: [x, z], ...more, y: more?.y ?? floor(x, z) });
    actors.hold(first(stage().violin, s)?.id); sound.mood(stage().sound || 'sun');
    if (id === HUB) place.markers(openClues().filter(c => c.spot).map(({ spot: [x, z, name, color] }) => ({ at: [x, z], name, color })));
    arrive(stage().start);
  }
  const openClues = () => plans().filter(o => holds(o.if, getState())).map(o => ({ ...o, spot: clues[o.sets.at] }));

  async function enter(next) {
    if (next === 'END') { save(null); onEnd(); return; }
    setMode('dialogue'); ui.quiet(); ui.hush(); const { title, place: where } = scenes[next];
    await ui.fade(true, title, where); setScene(next); setPlace(stages[next].place); if (next === '14') setPart(2); show(); save(getState()); await ui.fade(true, title, where); ui.fade(false);
    setMode('explore'); const day = getState().flags.days;
    if (next === HUB) { if (getState().flags.greeted === day) return ui.goal(goal()); setFlag('greeted', day); }
    carryOn();
  }
  // Plays the next talk. After the last one, the story moves to the next scene.
  async function carryOn() {
    const now = story.parts[part++], mine = id;
    if (now) await talk(now, cast[stage().talkTo] || cast.elster, story.nodes);
    if (mine === id && part >= story.parts.length && id !== HUB) enter(first(story.routes, getState()).to);
    else ui.goal(goal());
  }
  const goal = () => { const g = stage()?.goal; return Array.isArray(g) ? g[Math.min(part - 1, g.length - 1)] : g || ''; };

  async function follow(option) {
    applyEffects({ set: option.sets });
    if (option.p.length) { const day = compile('day', { items: [{ t: 'text', p: option.p }, { t: 'goto', r: [] }] }, voices); await talk(day.parts[0], cast.elster, day.nodes); note(option.memory); return; }
    enter(first(story.routes, getState()).to);
  }
  const note = text => { ui.note(text); remember(text); };

  // Everything in reach that belongs to this chapter: things to examine, the person who carries the scene on, the clues.
  function reachable() {
    if (!story || getMode() !== 'explore') return [];
    const list = [], beard = () => [goat.root.position.x, goat.root.position.y + 1.2, goat.root.position.z], spot = at => (at === 'goat' ? beard() : at);
    story.looks.forEach((l, i) => { if (part >= l.part) list.push({ name: l.name, at: spot(stage().things[i]), look: { say: l.say } }); });
    if (id === HUB) for (const o of openClues()) { const [x, z, name] = o.spot || []; list.push(o.spot ? { name, at: [x, 3, z], reach: 3, look: { say: o.hint }, use: { label: o.sets.at === 'train' ? 'Climb them, and leave' : 'Go there', run: () => follow(o) } } : { name: 'Préfet', at: beard(), use: { label: o.p.length ? 'Sit with him' : 'No plan today', run: () => follow(o) } }); }
    else if (part < story.parts.length) { const p = cast[stage().talkTo], end = !story.parts[part] && part === story.parts.length - 1; p.head.updateWorldMatrix(true, false); const e = p.head.matrixWorld.elements; list.push({ name: p.data.name, at: [e[12], e[13] + 0.42, e[14]], reach: 2.6, use: { label: end ? stage().onward : 'Talk', run: () => (end ? enter(first(story.routes, getState()).to) : carryOn()) } }); }
    return list;
  }
  return {
    enter, show, leave, reachable, goal, note,
    // Starts here without playing chapter 1 first
    begin() { for (const [k, v] of Object.entries(start)) if (v !== '' && getState().flags[k] === undefined) setFlag(k, v); return enter('1'); },
    skip() { setFlag('name', 'Neuland'); setFlag('saved', 'yes'); setFlag('goodbye'); },
    get place() { return place; }, get on() { return !!id; }, get view() { return view; },
    // A line can change the camera, or make something happen in the place
    mark(m) { if (m.view) view = m.view; if (m.do) { place?.moments[m.do]?.(); if (m.do === 'horses' || m.do === 'dark') sound.low(); } },
  };
}
