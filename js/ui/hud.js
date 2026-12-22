// Everything drawn over the 3D view: thoughts, dialogue, choices, prompts, words and menus.
import { act } from '../core/input.js';
import { wait, exactTime } from '../core/clock.js';
import { config } from '../config.js';
import { onBeat, timing } from '../story/rhythm.js';
import { holds } from '../story/rules.js';
import { words, recap } from '../data/objects.js';

const $ = id => document.getElementById(id), show = (e, on) => e.classList.toggle('on', on), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
let thinking = 0, onward = null, pending = null, massage = null;

export const ui = {
  async think(lines) {
    const mine = ++thinking; for (const line of [lines].flat()) { $('thought').textContent = line; show($('thought'), true); await wait(1.8 + line.length * 0.055); if (mine !== thinking) return; } show($('thought'), false);
  },
  // Somebody calls out to you while you walk
  call(name, text) { this.think(`${name}: “${text}”`); },
  hush() { thinking++; show($('thought'), false); },
  note(text) { const n = el('p', 'note', text); $('notes').append(n); wait(4.5).then(() => n.remove()); },
  goal(text) { if ($('goal').textContent !== text) { $('goal').textContent = text; } },
  bag(state) { $('words').hidden = !!state.scene; $('bag').replaceChildren(...state.words.map(w => { const s = el('span', 'word'); s.append(el('b', '', words[w][0]), ' ' + words[w][1]); return s; })); $('count').textContent = `${state.words.length} of ${Object.keys(words).length} words`; },
  say(name, text) { ui.line(name, text); show($('more'), true); return new Promise(done => { onward = done; }); },
  // The cardiac massage. Resolves with the share of presses that were on the beat, from 0 to 1.
  count(spec, onPress) { // tolerance, need and goal: from the scene, or from config for the massage
    $('pulse').style.setProperty('--beat', 60 / spec.bpm + 's'); $('number').textContent = '0'; $('hint').textContent = spec.start; $('timing').textContent = ''; $('press').className = 'on'; show($('more'), false); $('pulse').focus({ preventScroll: true });
    return new Promise(done => { massage = { spec, onPress, at: [], done }; });
  },
  press() {
    const m = massage; if (!m) return false; const { spec, at } = m, { bpm, tolerance = config.massageTolerance, need = config.massageNeed } = spec, gap = exactTime() - at.at(-1); at.push(exactTime()); const n = at.length;
    if (n > 1) {
      const good = onBeat(gap, bpm, tolerance), score = timing(at, bpm, tolerance);
      $('hint').textContent = good ? spec.good : gap > 60 / bpm ? spec.slow : spec.fast; $('press').className = good ? 'on good' : 'on off'; $('timing').textContent = `On the beat: ${Math.floor(score * 100)}%. ${spec.goal ? spec.goal.replace('{n}', need * 100) : `Milo needs ${need * 100}%.`}`;
    }
    $('number').textContent = n; m.onPress(spec.beats.find(b => b.at === n)); if (n >= spec.to) { massage = null; wait(2.2).then(() => { show($('press'), false); m.done(timing(at, bpm, tolerance)); }); } return true;
  },
  line(name, text) { $('name').textContent = name; $('line').textContent = text; show($('talk'), true); show($('more'), false); },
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
  // The last page of the journey: what the people you met remember
  ending(state) { $('recap').replaceChildren(...(state.remembered.length ? state.remembered : recap.filter(r => holds(r.if, state)).map(r => r.text)).map(t => el('li', '', t))); },
  offerSave(on) { $('goon').hidden = !on; },
};
