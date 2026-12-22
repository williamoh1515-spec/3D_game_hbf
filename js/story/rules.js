// Pure functions: they read the state and answer, and never change anything.
// A condition is plain data: { flag: 'x', is: true }, { word: 'x' }, { item: 'x' } or { evening: 2 }.
// Add not: true to turn one around. A list means that all of them must hold.
export function holds(cond, s) {
  if (!cond) return true;
  if (Array.isArray(cond)) return cond.every(c => holds(c, s));
  const yes = cond.flag ? ('is' in cond ? s.flags[cond.flag] === cond.is : !!s.flags[cond.flag])
    : cond.word ? s.words.includes(cond.word)
    : cond.item ? s.items.includes(cond.item)
    : s.evening === cond.evening;
  return cond.not ? !yes : yes;
}
// The first entry whose condition holds. Put the special cases first, the default last.
export const first = (list, s) => list?.find(e => holds(e.if, s));
export const openChoices = (node, s) => node.choices.filter(c => holds(c.if, s)).slice(0, 4);
