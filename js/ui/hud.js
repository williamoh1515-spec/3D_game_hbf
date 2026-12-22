// Everything drawn over the 3D view: thoughts, dialogue, choices, prompts, words and menus.
import { act } from '../core/input.js';
import { wait } from '../core/clock.js';
import { words, items, places } from '../data/objects.js';

const $ = id => document.getElementById(id), show = (e, on) => e.classList.toggle('on', on), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
let thinking = 0, onward = null, pending = null;

export const ui = {
  async think(lines) {
    const mine = ++thinking; for (const line of [lines].flat()) { $('thought').textContent = line; show($('thought'), true); await wait(1.8 + line.length * 0.055); if (mine !== thinking) return; } show($('thought'), false);
  },
  hush() { thinking++; show($('thought'), false); },
  note(text) { const n = el('p', 'note', text); $('notes').append(n); wait(4.5).then(() => n.remove()); },
  goal(text) { if ($('goal').textContent !== text) { $('goal').textContent = text; } },
  bag(state) { $('bag').replaceChildren(...state.items.map(i => el('span', 'item', items[i])), ...state.words.map(w => { const s = el('span', 'word'); s.append(el('b', '', words[w][0]), ' ' + words[w][1]); return s; })); $('count').textContent = `${state.words.length} of ${Object.keys(words).length} words`; },
  say(name, text) { $('name').textContent = name; $('line').textContent = text; show($('talk'), true); show($('more'), true); return new Promise(done => { onward = done; }); },
  quiet() { show($('talk'), false); $('choices').replaceChildren(); show($('timer'), false); },
  // Returns the number of the answer, or -1 when time runs out. The time bar is drawn by tickTimer.
  choose(options, seconds, urgent) {
    show($('more'), false); $('choices').className = urgent ? 'urgent' : '';
    return new Promise(done => { const finish = i => { if (!pending || i >= options.length) return; pending = null; $('choices').replaceChildren(); show($('timer'), false); done(i); }; pending = { left: seconds, total: seconds, finish };
      $('choices').replaceChildren(...options.map((o, i) => { const b = el('button'); b.append(el('i', '', String(i + 1)), o.text); b.addEventListener('click', () => finish(i)); return b; })); show($('timer'), Number.isFinite(seconds)); });
  },
  tickTimer(dt) { if (!pending || !Number.isFinite(pending.total)) return; pending.left -= dt; $('timer').firstElementChild.style.transform = `scaleX(${Math.max(0, pending.left / pending.total)})`; if (pending.left <= 0) pending.finish(-1); },
  pick(i) { pending?.finish(i); },
  next() { if (pending || !onward) return false; const f = onward; onward = null; f(); return true; },
  prompt(target) { // target: { name, x, y, look, use }
    const p = $('prompt'); show(p, !!target); if (!target) { p.dataset.id = ''; return; }
    p.style.transform = `translate(${Math.round(Math.max(110, Math.min(innerWidth - 110, target.x)))}px,${Math.round(Math.max(90, Math.min(innerHeight - 170, target.y)))}px) translate(-50%,-100%)`;
    const id = target.name + target.look + target.use; if (p.dataset.id === id) return; p.dataset.id = id; const kids = [el('strong', '', target.name)];
    for (const [key, name, label] of [['E', 'use', target.use], ['R', 'look', target.look]]) if (label) { const b = el('button'); b.append(el('kbd', '', key), label); b.addEventListener('click', () => act(name)); kids.push(b); } p.replaceChildren(...kids);
  },
  dots(list) { const d = $('dots'); while (d.children.length < list.length) d.append(el('i')); [...d.children].forEach((e, i) => { const p = list[i]; e.style.opacity = p ? p.a : 0; if (p) e.style.transform = `translate(${p.x}px,${p.y}px)`; }); },
  async fade(on, title = '', sub = '') { if (on) $('fade').replaceChildren(el('h2', '', title), el('p', '', sub)); show($('fade'), on); await wait(1.3); },
  screen(mode) { document.body.dataset.mode = mode; },
  ending(state) {
    const f = state.flags, list = [
      { call: 'You called 112. Kalle is alive, and there is an orange crate with your name for now.', police: 'You ran for the police. Kalle is alive, and the court has lost its corner.', back: 'You stepped back. Nobody will tell you how Kalle is.' }[f.kalle],
      { mona: 'Your tea went to Mona.', tadeusz: 'Your tea went to Tadeusz.' }[f.teaTo] || 'Nobody got your tea.', `You know ${state.words.length} of ${Object.keys(words).length} words.`];
    $('recap').replaceChildren(...list.map(t => el('li', '', t))); $('places').replaceChildren(...places.map(([n, t]) => { const li = el('li'); li.append(el('b', '', n), el('span', '', t)); return li; }));
  },
};
