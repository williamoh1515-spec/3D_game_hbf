// Everything the story remembers, as plain data that can be saved and printed.
const VERSION = 1;
const fresh = () => ({ version: VERSION, evening: 1, flags: {}, words: [], items: [] });
let state = fresh();
const listeners = new Set();
const changed = what => listeners.forEach(f => f(what));

export const getState = () => state;
export const onChange = f => listeners.add(f);
export const setFlag = (name, value = true) => { state.flags[name] = value; changed({ flag: name }); };
export const learnWord = id => { if (!state.words.includes(id)) { state.words.push(id); changed({ word: id }); } };
export const giveItem = id => { if (!state.items.includes(id)) { state.items.push(id); changed({ item: id }); } };
export const takeItem = id => { state.items = state.items.filter(i => i !== id); changed({ lost: id }); };
export const setEvening = n => { state.evening = n; changed({ evening: n }); };
export const resetState = () => { state = fresh(); changed({ reset: true }); };
// An old or broken save is refused instead of crashing the game.
export const loadState = saved => {
  if (saved?.version !== VERSION) return false;
  state = { ...fresh(), ...saved }; changed({ reset: true }); return true;
};
