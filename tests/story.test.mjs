// Checks the story without opening the game. Run: node tests/story.test.mjs
import { dialogue } from '../js/data/dialogue.js';
import { people } from '../js/data/people.js';
import { objects, words, goals, recap } from '../js/data/objects.js';
import { paths } from '../js/data/paths.js';
import { timing } from '../js/story/rhythm.js';
import { holds, openChoices } from '../js/story/rules.js';

import { scenes, start } from '../js/data/chapter2.js';
import { stages, people2, voices, clues } from '../js/data/marseille.js';
import { compile } from '../js/story/chapter.js';
import { readFileSync } from 'node:fs';

const source = f => readFileSync(new URL(`../js/world/${f}.js`, import.meta.url), 'utf8');
const cueNames = new Set([...source('cues').matchAll(/^    (?:async )?(\w+)\(\) \{/gm)].map(m => m[1])), shotNames = new Set([...source('camera').matchAll(/^    (\w+)\([^)]*\) \{/gm)].map(m => m[1]));
const errors = [], fail = m => errors.push(m), ids = new Set([...people.map(p => p.id), 'you', 'voice', 'story', 'spirit']);
const read = new Set(), written = {}, reached = new Set(), queue = [];
const cond = c => [c].flat().forEach(x => { if (!x) return; if (x.flag) read.add(x.flag + ('is' in x ? '=' + x.is : '')); if (x.word && !words[x.word]) fail(`unknown word ${x.word}`); });
const effects = (e, at) => { for (const [k, v] of Object.entries(e.set || {})) (written[k] ||= new Set()).add(String(v)); if (e.learn && !words[e.learn]) fail(`${at}: unknown word ${e.learn}`); };
const go = (id, at) => { if (id && !dialogue[id]) fail(`${at} links to missing line ${id}`); else if (id && !reached.has(id)) { reached.add(id); queue.push(id); } };

for (const p of people) { p.spots.forEach(s => cond(s.if)); p.talk?.forEach(t => { cond(t.if); go(t.start, p.id); }); if (p.spots.at(-1).if) fail(`${p.id} has no default spot`); }
for (const o of objects) { cond(o.if); for (const a of [...(o.look || []), ...(o.use || [])]) { cond(a.if); effects(a, o.id); go(a.start, o.id); if (a.cue && !cueNames.has(a.cue)) fail(`${o.id}: unknown cue ${a.cue}`); } }
go('tr_1', 'the train door');
for (const [place, stops] of Object.entries(paths)) for (const s of stops) { s.say?.forEach(l => cond(l.if)); cond(s.done); go(s.start, `path in ${place}`); }
[...goals, ...recap].forEach(g => cond(g.if));
if (goals.at(-1).if) fail('goals need a default');
while (queue.length) { const id = queue.shift(), n = dialogue[id]; effects(n, id); if (n.who && !ids.has(n.who)) fail(`${id}: unknown speaker ${n.who}`); go(n.next, id); n.branch?.forEach(b => { cond(b.if); go(b.next, id); });
  if (n.count) { for (const k of ['well', 'badly']) { if (!n[k]) fail(`${id}: count without ${k}`); else { effects(n[k], id); go(n[k].next, id); } } let last = 0; for (const b of n.count.beats) { if (b.at <= last || b.at > n.count.to) fail(`${id}: beat ${b.at} is out of order`); last = b.at; if (!ids.has(b.who)) fail(`${id}: unknown speaker ${b.who}`); } }
  if (n.cue && !cueNames.has(n.cue)) fail(`${id}: unknown cue ${n.cue}`);
  if (n.shot && !shotNames.has(n.shot) && !ids.has(n.shot)) fail(`${id}: unknown shot ${n.shot}`);
  if (n.choices) { n.choices.forEach(c => { cond(c.if); effects(c, id); go(c.next, id); }); if (n.timed && !n.silence) fail(`${id}: timed choice without silence`); if (n.silence) { effects(n.silence, id); go(n.silence.next, id); } if (openChoices(n, { flags: {}, words: [], items: [], part: 1, place: 'square' }).length < 2) fail(`${id}: fewer than two choices are always open`); } }
for (const id of Object.keys(dialogue)) if (!reached.has(id)) fail(`${id} can never be reached`);
for (const r of read) { const [f, v] = r.split('='); if (!written[f] || (v !== undefined && !written[f].has(v))) fail(`flag ${r} is read but never set`); }
if (!holds([{ flag: 'a', is: 1 }, { word: 'w', not: true }], { flags: { a: 1 }, words: [], items: [] })) fail('rules: conditions are broken');
const presses = gap => Array.from({ length: 30 }, (_, i) => i * gap); // 110 a minute is one press every 0.545 s
if (timing(presses(0.545), 110, 0.07) !== 1 || timing(presses(0.7), 110, 0.07) !== 0 || timing(presses(0.4), 110, 0.07) !== 0) fail('rhythm: the timing of the massage is judged wrongly');
// Chapter 2: every scene has a stage, every person and thing on it is known, every clue and mark leads somewhere, and no scene is out of reach.
const everyone = new Set([...ids, ...Object.keys(people2)]), placesText = source('places'), sets2 = new Set(Object.keys(start)); let lines2 = 0;
for (const [id, scene] of Object.entries(scenes)) {
  const stage = stages[id], at = `scene ${id}`; if (!stage) { fail(`${at} has no stage`); continue; }
  const { nodes, looks, routes, parts } = compile(id, scene, voices, stage.pause, stage.marks), all = Object.values(nodes); lines2 += all.length;
  if (stage.place !== 'square' && !placesText.includes(`\n  ${stage.place.replace(/Dark|Night/, '')}(W, bake`)) fail(`${at}: unknown place ${stage.place}`);
  for (const [who] of stage.people) if (!everyone.has(who)) fail(`${at}: unknown person ${who}`);
  if (id !== 'M' && !stage.people.some(p => p[0] === stage.talkTo && !p[4]?.if)) fail(`${at}: nobody to talk to`);
  if (parts.at(-1) === null && !stage.onward) fail(`${at}: no way out`);
  if ((stage.things || []).length !== looks.length) fail(`${at}: ${looks.length} things to examine, but ${(stage.things || []).length} positions`);
  for (const [words, mark] of Object.entries(stage.marks || {})) { if (!all.some(n => n.mark === mark)) fail(`${at}: no line begins with "${words}"`); if (mark.do && !new RegExp(`moments\\.${mark.do} =`).test(placesText)) fail(`${at}: unknown moment ${mark.do}`); }
  for (const n of all) for (const next of [n.next, ...(n.choices || []).map(c => c.next), ...(n.branch || []).map(b => b.next), n.silence?.next]) if (next && !nodes[next]) fail(`${at}: broken link ${next}`);
  for (const r of routes) if (r.to !== 'END' && !scenes[r.to]) fail(`${at} leads to missing scene ${r.to}`);
  for (const i of scene.items) for (const o of i.opts || []) { if (id === 'M' && o.sets.at && !/^day/.test(o.sets.at) && !clues[o.sets.at]) fail(`no sign for the clue ${o.sets.at}`); for (const f of [...Object.keys(o.when), ...Object.keys(o.sets)]) if (!sets2.has(f)) fail(`${at}: unknown flag ${f}`); }
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`Story is sound: ${reached.size} lines, ${people.length} people, ${objects.length} objects. Chapter 2: ${Object.keys(scenes).length} scenes, ${lines2} lines.`);
