// Pure functions: they read the state and answer, and never change anything.
// A condition is plain data: { flag: 'x', is: true }, { flag: 'x', is: ['a', 'b'] } (one of them), { word: 'x' }, { part: 2 } or { place: 'station' }.
// Add not: true to turn one around. A list means that all of them must hold.
export function holds(cond, s) {
  if (!cond) return true;
  if (Array.isArray(cond)) return cond.every(c => holds(c, s));
  const yes = cond.flag ? ('is' in cond ? [cond.is].flat().includes(s.flags[cond.flag]) : !!s.flags[cond.flag])
    : cond.word ? s.words.includes(cond.word)
    : cond.place ? s.place === cond.place
    : s.part === cond.part;
  return cond.not ? !yes : yes;
}
// The first entry whose condition holds. Put the special cases first, the default last.
export const first = (list, s) => list?.find(e => holds(e.if, s));
export const openChoices = (node, s) => node.choices.filter(c => holds(c.if, s)).slice(0, 4);
