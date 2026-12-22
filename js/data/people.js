// Who is on the square in chapter 1. Copy a block to add somebody.
// spots: where they are. The first one whose condition holds is used, so people can move during the story.
//   at: [x, z] in meters. face: direction in radians (0 looks at the station, 3.14 at the street).
//   pose: stand, sit, doze, ground, kneel, press, lie, cheer, punch, shove, guard or hold. frozen: they do not move while the clock stands still.
// talk: the first conversation (in dialogue.js) whose condition holds.
const MIDNIGHT = { part: 2 }, scream = { flag: 'scream' }, CALM = [MIDNIGHT, { flag: 'crew', is: 'calm' }], SAVED = { flag: 'saved', is: 'yes' };

export const hero = { skin: '#a8714c', hair: '#2a2033', style: 'curls', coat: '#eeb03c', legs: '#3d5488', shoes: '#f7f1ea', pack: '#1f8a8a' };

export const people = [
  { id: 'petersen', name: 'Frau Petersen', body: { skin: '#ecc3aa', hair: '#f1ecf4', style: 'bun', coat: '#b98a2e', legs: '#5a4a6e', shoes: '#33233a', skirt: true },
    spots: [{ at: [-11, 9.25], face: Math.PI, pose: 'stand' }], reach: 3.4, talk: [{ if: MIDNIGHT, start: 'fp_midnight' }, { if: scream, start: 'fp_again' }, { start: 'fp_1' }] },
  { id: 'elster', name: 'Elster', body: { skin: '#d9a184', hair: '#4a4560', style: 'long', coat: '#25223c', skirt: true, legs: '#2f2a48', shoes: '#1f1c30', button: true, brow: 0.22 },
    spots: [{ if: MIDNIGHT, at: [-10.6, 0.3], face: 1.2, pose: 'stand' }, { if: scream, at: [-10.6, 0.35], face: 1.4, pose: 'crouch' }, { hidden: true }],
    talk: [{ if: { flag: 'boarded' }, start: 'tr_5' }, { if: [{ flag: 'goodbye' }, SAVED], start: 'el_home' }, { if: { flag: 'goodbye' }, start: 'el_gone' }, { if: MIDNIGHT, start: 'el_midnight' }, { start: 'el_1' }] },
  { id: 'milo', name: 'Milo', body: { skin: '#e0b8a4', hair: '#8a5a34', style: 'curls', coat: '#6f8fc4', legs: '#4a4a68', shoes: '#d8d0dc' },
    spots: [{ if: MIDNIGHT, at: [-7.7, 0.6], face: Math.PI / 2, pose: 'lie', frozen: true }, { if: scream, at: [-7.7, 0.6], face: Math.PI / 2, pose: 'lie' }, { hidden: true }] },
  { id: 'sommer', name: 'Sommer', body: { skin: '#d9a687', hair: '#cfc6d4', style: 'short', beard: '#cfc6d4', coat: '#8a6242', legs: '#5a5268', shoes: '#33293a', cap: '#5b6f5a' },
    spots: [{ if: MIDNIGHT, at: [-6.2, -0.7], face: -0.6, pose: 'stand' }, { at: [6.6, 9.4], face: Math.PI + 0.3, pose: 'ground' }], talk: [{ if: [MIDNIGHT, { flag: 'cpr', is: 'yes' }], start: 'so_midnight_yes' }, { if: MIDNIGHT, start: 'so_midnight_no' }, { start: 'so_1' }] },
  { id: 'kalle', name: 'Kalle', body: { skin: '#f0bfa2', hair: '#c8763a', style: 'short', beard: '#c8763a', coat: '#f4ede4', legs: '#39456e', shoes: '#2d2740', scarf: '#d3263c' },
    spots: [{ if: [MIDNIGHT, { flag: 'wall', is: 'opened' }], at: [-9.9, -7.6], face: 0.2, pose: 'ground' }, { if: MIDNIGHT, at: [-9.4, -8.7], face: 0, pose: 'cheer', frozen: true }, { at: [-9.4, -8.7], face: 0, pose: 'cheer' }],
    talk: [{ if: [MIDNIGHT, { flag: 'wall', is: 'opened' }], start: 'ka_midnight' }, { if: MIDNIGHT, start: 'ka_frozen' }, { start: 'ka_1' }] },
  { id: 'derya', name: 'Derya Aksoy', body: { skin: '#c98f6c', hair: '#2c2335', style: 'bun', coat: '#c9303a', legs: '#2b3354', shoes: '#1a1c33', stripes: '#f5ea6a' },
    spots: [{ if: MIDNIGHT, at: [-8.7, -0.15], face: 0, pose: 'crouch', frozen: true }, { hidden: true }], talk: [{ if: [{ flag: 'goodbye' }, { ...SAVED, not: true }], start: 'de_gone' }, { start: 'de_frozen' }] },
  // The fight at the red wall. They come out of the crowd and the ambulance, and stop in the middle of it at seven past.
  { id: 'hothead', name: 'An angry fan', body: { skin: '#e9b094', hair: '#4a2f2a', style: 'short', coat: '#b01f35', legs: '#2f3358', shoes: '#f4ede4', scarf: '#f4ede4', brow: -0.45 },
    spots: [{ if: CALM, at: [-7.4, -8], face: Math.PI, pose: 'hold', frozen: true }, { if: MIDNIGHT, at: [-7.4, -7.7], face: 0, pose: 'punch', frozen: true }, { hidden: true }], talk: [{ if: CALM, start: 'ho_calm' }, { start: 'ho_frozen' }] },
  { id: 'fan2', name: 'A fan', body: { skin: '#c98f6c', hair: '#2a2033', style: 'bald', beard: '#2a2033', coat: '#f4ede4', legs: '#39456e', shoes: '#2d2740', scarf: '#d3263c', brow: -0.4 },
    spots: [{ if: CALM, at: [-6.1, -8.2], face: -0.3, pose: 'stand', frozen: true }, { if: MIDNIGHT, at: [-4.9, -7.2], face: -Math.PI / 2, pose: 'shove', frozen: true }, { hidden: true }] },
  { id: 'fan3', name: 'A fan', body: { skin: '#f0c4aa', hair: '#d9a24e', style: 'short', coat: '#d3263c', legs: '#4a5a8a', shoes: '#2d2740', scarf: '#f4ede4', brow: -0.4 },
    spots: [{ if: CALM, at: [-11.3, -8], face: 0.3, pose: 'stand', frozen: true }, { if: MIDNIGHT, at: [-11.7, -6.3], face: Math.PI / 2, pose: 'punch', frozen: true }, { hidden: true }] },
  { id: 'crew1', name: 'A firefighter', body: { skin: '#d9a184', hair: '#6b4030', style: 'short', coat: '#2b3354', legs: '#2b3354', shoes: '#1a1c33', stripes: '#f5ea6a', cap: '#efe9c8' },
    spots: [{ if: CALM, at: [-7.6, -6.6], face: Math.PI, pose: 'stand', frozen: true }, { if: MIDNIGHT, at: [-7.4, -6.7], face: Math.PI, pose: 'shove', frozen: true }, { hidden: true }], talk: [{ if: CALM, start: 'cr_calm' }, { start: 'cr_frozen' }] },
  { id: 'crew2', name: 'A firefighter', body: { skin: '#8d5b40', hair: '#2a2033', style: 'short', coat: '#2b3354', legs: '#2b3354', shoes: '#1a1c33', stripes: '#f5ea6a', cap: '#efe9c8' },
    spots: [{ if: CALM, at: [-8.6, -7.2], face: Math.PI, pose: 'stand', frozen: true }, { if: MIDNIGHT, at: [-5.85, -7.2], face: Math.PI / 2, pose: 'shove', frozen: true }, { hidden: true }] },
  { id: 'crew3', name: 'A firefighter', body: { skin: '#f0c4aa', hair: '#c8763a', style: 'bun', coat: '#2b3354', legs: '#2b3354', shoes: '#1a1c33', stripes: '#f5ea6a', cap: '#efe9c8' },
    spots: [{ if: CALM, at: [-10.4, -7.2], face: Math.PI, pose: 'stand', frozen: true }, { if: MIDNIGHT, at: [-10.75, -6.3], face: -Math.PI / 2, pose: 'guard', frozen: true }, { hidden: true }] },
  { id: 'jonas', name: 'Jonas Brandt', body: { skin: '#e2ae92', hair: '#9a8f9e', style: 'short', coat: '#27437f', legs: '#1f2c54', shoes: '#1a1c33', cap: '#1d3468', badge: true },
    spots: [{ if: MIDNIGHT, hidden: true }, { at: [20.6, 1.4], face: -Math.PI / 2, pose: 'stand' }], talk: [{ start: 'jo_1' }] },
  { id: 'juno', name: 'A woman with a drum', body: { skin: '#8d5b40', hair: '#8f56c4', style: 'bob', coat: '#2f8f9a', legs: '#2f3358', shoes: '#e4572e' },
    spots: [{ if: MIDNIGHT, at: [-11.6, -3.4], face: 0.7, pose: 'cheer' }, { at: [-11.3, -2.5], face: 0.7, pose: 'sit' }], talk: [{ if: MIDNIGHT, start: 'ju_midnight' }, { start: 'ju_1' }] },
  { id: 'preacher', name: 'The bin preacher', body: { skin: '#e8bda0', hair: '#efe9ef', style: 'bald', beard: '#efe9ef', coat: '#5f4a7a', skirt: true, legs: '#4a4a66', shoes: '#332a3c' },
    spots: [{ if: MIDNIGHT, at: [-14.2, -2.4], face: 0.6, pose: 'cheer' }, { at: [-13.5, -2.6], face: 0.3, pose: 'sit' }], talk: [{ if: MIDNIGHT, start: 'pr_midnight' }, { start: 'pr_1' }] },
];

// People who only cross the square: lanes of [x, z] points they walk up and down.
export const lanes = [[[-19, 6], [20, 6]], [[20, 6.7], [-13, 6.7]], [[-1, 11], [-1, -7.6]], [[16.4, 10], [16.4, -9]], [[2.4, 11.1], [15.4, 11.1]], [[1.4, -7.4], [1.4, 11]], [[14, -9], [14, 2]]];
