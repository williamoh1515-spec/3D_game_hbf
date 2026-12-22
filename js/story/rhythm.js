// The timing of the cardiac massage. Pure functions, so tests can check them without the game.
// at: the moments of all presses so far, in seconds. A press is on the beat when the pause before it is right.
export const onBeat = (gap, bpm, tolerance) => Math.abs(gap - 60 / bpm) <= tolerance;
// The share of presses on the beat, from 0 to 1.
export function timing(at, bpm, tolerance) {
  const gaps = at.slice(1).map((t, i) => t - at[i]);
  return gaps.length ? gaps.filter(g => onBeat(g, bpm, tolerance)).length / gaps.length : 1;
}
