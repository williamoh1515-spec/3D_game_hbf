// Copies the written chapter 2 into the game. Run: node tools/import-story.mjs <path to chapter2.json>
// It overwrites js/data/chapter2.js. The lost station is not in 3D yet, so its scenes are left out,
// and the sentences that speak of it are changed below. An error means the written story has changed there.
import { readFileSync, writeFileSync } from 'node:fs';

const LEFT_OUT = ['0', '1', '2', '3', '4', 'D4'];
const CHANGES = [ // [scene, old text, new text]
  ['10', 'You think of a kitchen window at the bottom of a lake.', ''],
  ['12', 'The square. The village under the lake. The horses.', 'The square. The wall that opened. The horses.'],
  ['12', 'Somewhere, next to a lamp, a woman in her good coat is waiting for a sign to turn over.', 'It was on the sign above the train door, that first night. It took turns with *Marseille*.'],
  ['13', 'Up on the plateau it slows down. Forty candles. Thirteen old people and a girl lift their table high above their heads, and all of them are waving with the hand they don\'t have free. You go through underneath, into the stars.', 'Up on the plateau a wild horse runs beside the train for a while. Then there are only stars.'],
  ['14', '**Milo:** "You smell of fish."', '**Milo:** "You smell of fish. Play me something."'],
  ['14', '"You wanted to know, *on what*." *(And she sits down', '"I\'ve got something to play it on now." *(And she sits down'],
  ['14', 'She says the sea isn\'t overrated. She says', 'She says'],
  ['14', 'At the kiosk on the bridge the lamp is burning.', 'At the kiosk the lamp is burning.'],
  ['14', 'Next to the lamp sits **Ama**, in her good coat.', 'Next to the lamp sits a woman you have never met, in her good coat.'],
];
// The journey without the stop. Mostly sentences of the written scenes 1 and 4.
const TRAIN = { title: 'Not on the map', place: 'Aboard. The time is no longer shown.', items: [
  { t: 'text', p: ['The doors close, very gently. Hamburg slides away, still stuck at seven past.', 'Outside there is a high plateau under the moon. White stone, black grass, no road, no house, and more stars than you thought were allowed. A wild horse runs beside the train for a while, only because it can.', '**Elster:** "Keep your ticket safe. As long as it isn\'t punched, you\'ll understand everybody and they\'ll understand you. After that, you\'re back to pointing."'] },
  { t: 'look', name: 'Your ticket', text: 'One word where the destination should be: *Weiter*. Further.' },
  { t: 'look', name: 'The emergency brake', text: 'A sign in nine languages. In all of them it says: *Are you sure?*' },
  { t: 'look', name: 'Your reflection', text: 'It is sitting where you are sitting, for once.' },
  { t: 'text', p: ['There is a noise from the luggage net. You both look up. Two yellow eyes look down. A goat is eating your orange.', '**Elster:** "He has a name on his collar. *Préfet*." *(She thinks about it.)* "He looks like one."', 'Then the window turns blue. It is the sea, so blue it looks like a mistake. Elster is already standing up.'] },
  { t: 'goto', r: [{ when: {}, to: '5' }] },
] };

const story = JSON.parse(readFileSync(process.argv[2], 'utf8')), scenes = { 1: TRAIN };
for (const [id, scene] of Object.entries(story.scenes)) {
  if (LEFT_OUT.includes(id)) continue;
  let text = JSON.stringify(scene);
  for (const [at, from, to] of CHANGES.filter(c => c[0] === id)) { const a = JSON.stringify(from).slice(1, -1), b = JSON.stringify(to).slice(1, -1); if (!text.includes(a)) throw new Error(`Scene ${at} no longer says: ${from}`); text = text.replace(a, b); }
  const s = scenes[id] = JSON.parse(text);
  for (const i of s.items) { if (i.p) i.p = i.p.filter(Boolean); if (i.r) i.r = i.r.filter(r => !LEFT_OUT.includes(r.to)).map(({ when, to }) => ({ when, to })); if (i.alts) i.alts = i.alts.map(({ when, p }) => ({ when, p })); if (i.t === 'count') delete i.rule; }
  // Four days without a plan are three until the letter from the lost station can arrive
  if (id === 'M') { const c = s.items.find(i => i.t === 'choice'); c.opts = c.opts.filter(o => o.sets.at !== 'day3'); c.opts.find(o => o.sets.at === 'day2').sets.days = '4'; }
}
const start = { ...story.start, key: 'no', case: 'no' };
const out = ['// Chapter 2, the way to Marseille. Written story, copied here by tools/import-story.mjs.', '// t is the kind of item: text, look (something to examine), choice, vary (the first text that fits), count (clapping), goto.', `export const start = ${JSON.stringify(start)};`, 'export const scenes = {'];
for (const [id, s] of Object.entries(scenes).sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }))) { out.push(`  ${JSON.stringify(id)}: { title: ${JSON.stringify(s.title)}, place: ${JSON.stringify(s.place)}, items: [`); for (const i of s.items) out.push('    ' + JSON.stringify(i) + ','); out.push('  ] },'); }
writeFileSync(new URL('../js/data/chapter2.js', import.meta.url), out.join('\n') + '\n};\n');
console.log(`${Object.keys(scenes).length} scenes copied.`);
