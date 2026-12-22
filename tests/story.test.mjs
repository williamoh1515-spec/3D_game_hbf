// Checks the story without opening the game. Run: node tests/story.test.mjs
import { dialogue } from '../js/data/dialogue.js';
import { people } from '../js/data/people.js';
import { objects, words, items, goals } from '../js/data/objects.js';
import { holds, openChoices } from '../js/story/rules.js';

const errors = [], fail = m => errors.push(m), ids = new Set([...people.map(p => p.id), 'you', 'voice']);
const read = new Set(), written = {}, reached = new Set(), queue = [];
const cond = c => [c].flat().forEach(x => { if (!x) return; if (x.flag) read.add(x.flag + ('is' in x ? '=' + x.is : '')); if (x.word && !words[x.word]) fail(`unknown word ${x.word}`); if (x.item && !items[x.item]) fail(`unknown item ${x.item}`); });
const effects = (e, at) => { for (const [k, v] of Object.entries(e.set || {})) (written[k] ||= new Set()).add(String(v)); if (e.learn && !words[e.learn]) fail(`${at}: unknown word ${e.learn}`); for (const i of [e.give, e.take]) if (i && !items[i]) fail(`${at}: unknown item ${i}`); };
const go = (id, at) => { if (id && !dialogue[id]) fail(`${at} links to missing line ${id}`); else if (id && !reached.has(id)) { reached.add(id); queue.push(id); } };

for (const p of people) { p.spots.forEach(s => cond(s.if)); p.talk?.forEach(t => { cond(t.if); go(t.start, p.id); }); if (p.spots.at(-1).if) fail(`${p.id} has no default spot`); }
for (const o of objects) { cond(o.if); for (const a of [...(o.look || []), ...(o.use || [])]) { cond(a.if); effects(a, o.id); go(a.start, o.id); } }
goals.forEach(g => cond(g.if));
while (queue.length) { const id = queue.shift(), n = dialogue[id]; effects(n, id); if (n.who && !ids.has(n.who)) fail(`${id}: unknown speaker ${n.who}`); go(n.next, id); n.branch?.forEach(b => { cond(b.if); go(b.next, id); });
  if (n.choices) { n.choices.forEach(c => { cond(c.if); effects(c, id); go(c.next, id); }); if (n.seconds && !n.silence) fail(`${id}: timed choice without silence`); if (n.silence) { effects(n.silence, id); go(n.silence.next, id); } if (openChoices(n, { flags: {}, words: [], items: [], evening: 1 }).length < 2) fail(`${id}: fewer than two choices are always open`); } }
for (const id of Object.keys(dialogue)) if (!reached.has(id)) fail(`${id} can never be reached`);
for (const r of read) { const [f, v] = r.split('='); if (!written[f] || (v !== undefined && !written[f].has(v))) fail(`flag ${r} is read but never set`); }
if (!holds([{ flag: 'a', is: 1 }, { word: 'w', not: true }], { flags: { a: 1 }, words: [], items: [] })) fail('rules: conditions are broken');
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`Story is sound: ${reached.size} lines, ${people.length} people, ${objects.length} objects.`);
