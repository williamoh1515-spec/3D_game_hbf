// Remembers a running game in the browser, so a long stay in Marseille can go on another day.
// Some browsers do not allow it. Then the game works the same, only without the memory.
const KEY = 'la-vie-la-vrai-game';
export function save(state) { try { if (state) localStorage.setItem(KEY, JSON.stringify(state)); else localStorage.removeItem(KEY); } catch { /* not allowed here */ } }
export function saved() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }
