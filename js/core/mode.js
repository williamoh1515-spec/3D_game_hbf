// The one answer to "what is the player doing now?": title, explore, dialogue, paused or end.
let mode = 'title', before = 'explore';
const listeners = new Set();
export const getMode = () => mode;
export const onMode = f => listeners.add(f);
export const setMode = next => { mode = next; listeners.forEach(f => f(mode)); };
export const togglePause = () => {
  if (mode === 'paused') setMode(before);
  else if (mode === 'explore' || mode === 'dialogue') { before = mode; setMode('paused'); }
};
