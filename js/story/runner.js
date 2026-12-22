// Plays a conversation from data/dialogue.js: line, choice, effect, next line.
import { getState, setFlag, learnWord, giveItem, takeItem } from '../core/state.js';
import { first, openChoices } from './rules.js';

export function applyEffects(e) {
  for (const [k, v] of Object.entries(e.set || {})) setFlag(k, v);
  if (e.learn) learnWord(e.learn);
  if (e.take) takeItem(e.take);
  if (e.give) giveItem(e.give);
}
// stage shows things: say(node), choose(choices, seconds), cue(name), shot(node)
export async function runDialogue(id, nodes, stage) {
  while (id) {
    const node = nodes[id];
    if (!node) { console.warn(`Dialogue line "${id}" is missing`); await stage.say({ who: 'you', text: `[${id}]` }); return; }
    applyEffects(node);
    stage.shot(node);
    if (node.cue) await stage.cue(node.cue);
    if (node.text) await stage.say(node);
    if (node.choices) {
      const options = openChoices(node, getState());
      const picked = await stage.choose(options, node.seconds);
      const result = options[picked] || node.silence;
      applyEffects(result);
      if (result.note) stage.note(result.note);
      id = result.next;
    } else id = first(node.branch, getState())?.next || node.next;
  }
}
