// Plays a conversation from data/dialogue.js: line, choice, effect, next line.
import { getState, setFlag, learnWord } from '../core/state.js';
import { first, openChoices } from './rules.js';

export function applyEffects(e) {
  for (const [k, v] of Object.entries(e.set || {})) setFlag(k, v);
  if (e.learn) learnWord(e.learn);
}
// stage shows things: say(node), choose(choices, node), cue(name), shot(node), count(spec), which answers true when it went well
export async function runDialogue(id, nodes, stage) {
  while (id) {
    const node = nodes[id];
    if (!node) { console.warn(`Dialogue line "${id}" is missing`); await stage.say({ who: 'you', text: `[${id}]` }); return; }
    applyEffects(node);
    stage.shot(node);
    if (node.cue) { await stage.cue(node.cue); stage.shot(node); }
    if (node.count) { const result = await stage.count(node.count) ? node.well : node.badly; applyEffects(result); if (result.note) stage.note(result.note); id = result.next; continue; }
    if (node.text) await stage.say(node);
    if (node.choices) {
      const options = openChoices(node, getState());
      const picked = await stage.choose(options, node);
      const result = options[picked] || node.silence;
      applyEffects(result);
      if (result.note) stage.note(result.note);
      id = result.next;
    } else id = first(node.branch, getState())?.next || node.next;
  }
}
