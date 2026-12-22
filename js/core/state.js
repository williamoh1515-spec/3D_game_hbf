// Everything the story remembers, as plain data that can be saved and printed.
const VERSION = 4;
const fresh = () => ({ version: VERSION, part: 1, place: 'square', flags: {}, words: [], scene: null, remembered: [] }); // scene: where chapter 2 is, null in chapter 1
let state = fresh();
const listeners = new Set();
const changed = what => listeners.forEach(f => f(what));

export const getState = () => state;
export const onChange = f => listeners.add(f);
export const setFlag = (name, value = true) => { state.flags[name] = value; changed({ flag: name }); };
export const learnWord = id => { if (!state.words.includes(id)) { state.words.push(id); changed({ word: id }); } };
export const setPart = n => { state.part = n; changed({ part: n }); };
export const setPlace = name => { state.place = name; changed({ place: name }); };
export const setScene = id => { state.scene = id; changed({ scene: id }); };
export const remember = text => { if (text && !state.remembered.includes(text)) { state.remembered.push(text); changed({ remembered: text }); } };
export const resetState = () => { state = fresh(); changed({ reset: true }); };
// An old or broken save is refused instead of crashing the game.
export const loadState = saved => {
  if (saved?.version !== VERSION) return false;
  state = { ...fresh(), ...saved }; changed({ reset: true }); return true;
};
