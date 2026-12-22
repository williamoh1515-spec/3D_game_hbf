// Game time. It stops while the game is paused, and every timer in the game uses it.
let now = 0, waiting = [], stamp = 0;
export const time = () => now;
// The time of a key press, also between two pictures. The massage is judged with it.
export const exactTime = () => now + Math.min(0.1, (performance.now() - stamp) / 1000);
export const advance = dt => { now += dt; stamp = performance.now(); const due = waiting.filter(w => w.at <= now); waiting = waiting.filter(w => w.at > now); due.forEach(w => w.done()); };
export const wait = seconds => new Promise(done => waiting.push({ at: now + seconds, done }));
