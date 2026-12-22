// Turns a written scene into lines the game can play. Pure functions.
// A written paragraph looks like: **Elster:** "Hello." *(She sits down.)* "And you?"
// who: the id behind a name, such as { Elster: 'elster' }. A name without an id is shown as it is.
const plain = s => s.replace(/\*+/g, '').replace(/(\w)'(\w)/g, '$1’$2').trim();
const conditions = when => Object.entries(when || {}).map(([flag, is]) => ({ flag, is }));

// Long paragraphs become several boxes, cut between sentences.
export function cut(text, max = 210) {
  const parts = []; let box = '';
  for (const s of text.match(/[^.!?…]+(?:[.!?…]+["”’)]*\s*|$)/g) || [text]) { if (box && (box + s).length > max) { parts.push(box.trim()); box = ''; } box += s; }
  if (box.trim()) parts.push(box.trim()); return parts;
}
export function lines(paragraph, who = {}) {
  const m = paragraph.match(/^\*\*([^*:]+):?\*\*\s*(\*\([^)]*\)\*)?\s*(:?)\s*(.*)$/s), spoken = m && (m[0].startsWith(`**${m[1]}:`) || m[3] || (m[2] && m[4].startsWith('"')));
  const told = t => (/^["“(]/.test(t) ? t : t[0].toUpperCase() + t.slice(1)), story = text => cut(plain(text)).map(t => ({ who: 'story', text: told(t) }));
  if (!spoken) return story(paragraph);
  const [, name, , , rest] = m, bits = rest.match(/\*\([^]*?\)\*|"[^"]*"/g) || [], left = rest.replace(/\*\([^]*?\)\*|"[^"]*"/g, '').trim(), out = [];
  const speak = t => cut(plain(t)).map(text => ({ who: who[name] || name, name, text }));
  const aside = t => story(plain(t).replace(/^\(|\)$/g, '')); // what somebody does while speaking
  if (left) return story(rest); // speech mixed with telling stays one piece
  for (const b of bits) out.push(...(b[0] === '"' ? speak(b.slice(1, -1)) : aside(b)));
  return out;
}

// Returns { parts, nodes, looks, routes }. The scene stops between the parts, so the player can walk around.
// pause: the numbers of the items the game waits before. Without it, it waits after the first text when there is something to examine.
// marks: { 'the first words of a line': mark }. The line carries that mark, for the camera or something that happens.
export function compile(id, scene, who, pause, marks = {}) {
  const nodes = {}, looks = scene.items.filter(i => i.t === 'look'), items = scene.items.filter(i => i.t !== 'look' && i.t !== 'goto'), routes = scene.items.find(i => i.t === 'goto').r.map(r => ({ if: conditions(r.when), to: r.to }));
  const firstLook = scene.items.findIndex(i => i.t === 'look'), stops = pause || (firstLook < 0 ? [] : [firstLook]);
  let n = 0; const add = node => { const key = `${id}_${++n}`; nodes[key] = node; const at = Object.keys(marks).find(m => node.text?.startsWith(m)); if (at) node.mark = marks[at]; return key; };
  // Every item becomes a chain that ends in next, so the chapter is built from its end to its beginning.
  const chain = (ps, next) => ps.flatMap(p => lines(p, who)).reduceRight((to, l) => add({ ...l, next: to }), next);
  const node = (item, next) => {
    if (item.t === 'text') return chain(item.p, next);
    if (item.t === 'vary') return add({ branch: item.alts.map(a => ({ if: conditions(a.when), next: chain(a.p, next) })), next });
    if (item.t === 'count') { const { ui } = item, end = r => ({ set: r.sets, note: plain(r.memory), next }); return add({ who: 'story', well: end(item.well), badly: end(item.badly), count: { ...item, clap: true, start: ui.start, good: plain(ui.good), slow: plain(ui.late), fast: plain(ui.early), goal: ui.goal, press: ui.press, beats: item.beats.map(b => ({ at: b.at, ...lines(b.text, who)[0] })) } }); }
    const quiet = item.opts.find(o => /say nothing/.test(o.label)), answer = o => ({ text: plain(o.label), if: conditions(o.when), set: o.sets, note: plain(o.memory), next: chain(o.p, next) });
    return add({ who: 'story', text: item.title, timed: item.secs > 0, choices: item.opts.filter(o => o !== quiet).map(answer), silence: quiet && answer(quiet) });
  };
  const groups = [[]]; scene.items.forEach((item, i) => { if (stops.includes(i)) groups.push([]); if (items.includes(item)) groups.at(-1).push(item); });
  const parts = groups.map(g => g.reduceRight((next, item) => node(item, next), null));
  return { nodes, parts, looks: looks.map(l => ({ name: l.name, part: stops.filter(i => i <= scene.items.indexOf(l)).length, say: lines(l.text, who).map(x => (x.who === 'story' ? x.text : `${x.name}: “${x.text}”`)) })), routes };
}
