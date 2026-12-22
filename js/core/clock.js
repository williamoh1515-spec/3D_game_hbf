// Game time. It stops while the game is paused, and every timer in the game uses it.
let now = 0, waiting = [];
export const time = () => now;
export const advance = dt => { now += dt; const due = waiting.filter(w => w.at <= now); waiting = waiting.filter(w => w.at > now); due.forEach(w => w.done()); };
export const wait = seconds => new Promise(done => waiting.push({ at: now + seconds, done }));
