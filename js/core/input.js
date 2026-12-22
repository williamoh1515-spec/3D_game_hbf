// Keyboard, mouse and touch, turned into a few simple values.
// Keys are read by position, so WASD, ZQSD and the arrow keys all work.
export const input = { x: 0, y: 0, run: false, lookX: 0, lookY: 0 };
const held = new Set(), stick = { x: 0, y: 0 }, actions = {};
export const onAction = (name, f) => { actions[name] = f; };
export const act = (name, value) => actions[name]?.(value);

const KEYS = { KeyE: 'use', Enter: 'use', Space: 'use', KeyR: 'look', Escape: 'pause', KeyP: 'pause' };
const refresh = () => {
  const on = (...k) => k.some(c => held.has(c)) ? 1 : 0;
  input.x = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft') || stick.x;
  input.y = on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown') || stick.y;
  input.run = held.has('ShiftLeft') || held.has('ShiftRight') || Math.hypot(stick.x, stick.y) > 0.95;
};
export function startInput(view, stickEl) {
  addEventListener('keydown', e => {
    if (e.target.matches?.('select, input') || e.ctrlKey || e.metaKey) return;
    const button = e.target.closest?.('button') && (e.code === 'Enter' || e.code === 'Space');
    if (/^(Arrow|Space)/.test(e.code) && !button) e.preventDefault();
    held.add(e.code); refresh();
    if (e.repeat || button) return;
    if (KEYS[e.code]) act(KEYS[e.code]);
    const n = /^(?:Digit|Numpad)([1-4])$/.exec(e.code); if (n) act('choose', +n[1] - 1);
  });
  addEventListener('keyup', e => { held.delete(e.code); refresh(); });
  addEventListener('blur', () => { held.clear(); refresh(); });
  let drag = null, still = false;
  view.addEventListener('pointerdown', e => { drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 }; view.setPointerCapture(e.pointerId); });
  view.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    input.lookX += e.clientX - drag.x; input.lookY += e.clientY - drag.y; drag.moved += Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y);
    drag.x = e.clientX; drag.y = e.clientY;
  });
  const end = e => { if (drag?.id === e.pointerId) { still = drag.moved < 14; drag = null; } };
  view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);
  // A tap counts on click, the last event of a touch. Earlier, the text could grow under the thumb and catch the same touch again.
  view.addEventListener('click', () => { if (still) act('tap'); still = false; });
  const knob = stickEl.firstElementChild; let sid = null;
  const move = e => { const r = stickEl.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; stick.x = x; stick.y = -y; knob.style.transform = `translate(${x * 32}px,${y * 32}px)`; refresh(); };
  stickEl.addEventListener('pointerdown', e => { sid = e.pointerId; stickEl.setPointerCapture(sid); move(e); });
  stickEl.addEventListener('pointermove', e => e.pointerId === sid && move(e));
  for (const n of ['pointerup', 'pointercancel']) stickEl.addEventListener(n, () => { sid = null; stick.x = stick.y = 0; knob.style.transform = ''; refresh(); });
}
