// Who is on the square. Copy a block to add somebody.
// at: [x, z] in meters. face: direction in radians (0 looks to the street-side camera, 3.14 the other way).
// spots: the first one whose condition holds is used, so people can move between evenings.
// talk: the first conversation (in dialogue.js) whose condition holds.
const E2 = { evening: 2 }, call = [E2, { flag: 'kalle', is: 'call' }], police = [E2, { flag: 'kalle', is: 'police' }], back = [E2, { flag: 'kalle', is: 'back' }];

export const hero = { skin: '#a8714c', hair: '#2a2033', style: 'curls', coat: '#eeb03c', legs: '#3d5488', shoes: '#f7f1ea', pack: '#1f8a8a' };

export const people = [
  { id: 'mona', name: 'Mona', body: { skin: '#e0ab8c', hair: '#d9d2e6', style: 'long', coat: '#c8324f', skirt: true, legs: '#4b3a6c', shoes: '#3a2b4a', scarf: '#f7c14a', brow: 0.2 },
    spots: [{ if: police, at: [-6.4, 6.2], face: 0.5, pose: 'stand' }, { at: [-11.3, -2.5], face: 0.75, pose: 'sit' }],
    talk: [{ if: call, start: 'later_call' }, { if: police, start: 'later_police' }, { if: back, start: 'later_back' }, { start: 'mona_1' }] },
  { id: 'kalle', name: 'Kalle', body: { skin: '#dba58e', hair: '#b0673e', style: 'short', beard: '#b0673e', coat: '#4f7f58', legs: '#5a5470', shoes: '#4a3a48', cap: '#3d5a86' },
    spots: [{ if: call, at: [-14, -3.55], y: 0.02, face: 0.5, pose: 'sit' }, { if: E2, hidden: true }, { at: [-15.4, -3.5], y: 0.02, face: 0.35, pose: 'doze' }],
    talk: [{ if: E2, start: 'later_kalle' }, { start: 'kalle_1' }] },
  { id: 'juno', name: 'Juno', body: { skin: '#8d5b40', hair: '#8f56c4', style: 'bob', coat: '#2f8f9a', legs: '#2f3358', shoes: '#e4572e' },
    spots: [{ if: police, hidden: true }, { at: [-9.1, -3.7], face: 0.7, pose: 'stand' }], talk: [{ if: call, start: 'juno_call' }, { if: E2, start: 'juno_back' }, { start: 'juno_1' }] },
  { id: 'emil', name: 'Emil', body: { skin: '#e8bda0', hair: '#efe9ef', style: 'bald', beard: '#efe9ef', coat: '#8a6a4a', legs: '#4a4a66', shoes: '#332a3c' },
    spots: [{ if: police, hidden: true }, { if: back, at: [-10.6, -0.4], face: -2.3, pose: 'stand' }, { at: [-13.5, -2.6], face: 0.3, pose: 'sit' }], talk: [{ if: E2, start: 'emil_2' }, { start: 'emil_1' }] },
  { id: 'derya', name: 'Derya', body: { skin: '#c98f6c', hair: '#33233a', style: 'bun', coat: '#ef7f6b', legs: '#33233a', shoes: '#33233a', apron: '#fff1dd' },
    spots: [{ at: [-11, 9.25], face: Math.PI, pose: 'stand' }], reach: 3.4, talk: [{ if: { item: 'bottle' }, start: 'derya_bottle' }, { if: E2, start: 'derya_2' }, { start: 'derya_1' }] },
  { id: 'tadeusz', name: 'Tadeusz', body: { skin: '#e3b296', hair: '#8b8298', style: 'short', beard: '#a59cb0', coat: '#5c6a9c', legs: '#6b5a50', shoes: '#4a3a40', cap: '#7c3f58' },
    spots: [{ at: [8.4, 11.6], face: Math.PI + 0.4, pose: 'ground' }], talk: [{ if: E2, start: 'tadeusz_2' }, { if: { item: 'tea' }, start: 'tadeusz_tea' }, { start: 'tadeusz_1' }] },
  { id: 'yildiz', name: 'Officer Yıldız', body: { skin: '#cf9670', hair: '#2c2335', style: 'bun', coat: '#27437f', legs: '#1f2c54', shoes: '#1a1c33', cap: '#1d3468', badge: true },
    spots: [{ at: [20.4, 1.2], face: -Math.PI / 2, pose: 'stand' }], talk: [{ if: police, start: 'yildiz_police' }, { if: E2, start: 'yildiz_2' }, { start: 'yildiz_1' }] },
  { id: 'brandt', name: 'Brandt', body: { skin: '#e2ae92', hair: '#d99a4e', style: 'short', coat: '#2b3354', legs: '#2b3354', shoes: '#1a1c33', stripes: '#f5ea6a', helmet: '#f2efe2' },
    spots: [{ at: [9, -14.3], face: 0.1, pose: 'stand' }], talk: [{ if: call, start: 'brandt_call' }, { if: E2, start: 'brandt_2' }, { start: 'brandt_1' }] },
  { id: 'olli', name: 'Olli', body: { skin: '#edbd9f', hair: '#e2b04e', style: 'short', coat: '#f7f3ea', legs: '#3a4a78', shoes: '#e9e2f0', scarf: '#1f9a96', fan: true },
    spots: [{ if: back, at: [-7.6, -4.4], face: -1.2, pose: 'stand' }, { at: [10.2, -6.2], face: 0.2, pose: 'stand' }], talk: [{ if: back, start: 'olli_back' }, { if: E2, start: 'olli_2' }, { start: 'olli_1' }] },
  { id: 'fan2', name: 'A fan', body: { skin: '#a66d4b', hair: '#2a2033', style: 'curls', coat: '#1f9a96', legs: '#2f3358', shoes: '#fff', scarf: '#f7f3ea', fan: true }, spots: [{ at: [12.2, -7.3], face: -0.9, pose: 'cheer' }] },
  { id: 'fan3', name: 'A fan', body: { skin: '#f0c4aa', hair: '#a8483a', style: 'long', coat: '#1f9a96', legs: '#4a5a8a', shoes: '#e4572e', scarf: '#f7f3ea', fan: true }, spots: [{ at: [11.1, -8.8], face: 0.1, pose: 'cheer' }] },
];

// People who only cross the square: lanes of [x, z] points they walk up and down.
export const lanes = [[[-20.5, 6.4], [20, 6.4]], [[20, 7], [-20.5, 7]], [[-1, 11], [-1, -13.6]], [[-21, -13.6], [21, -13.6]], [[16.4, 10], [16.4, -9]], [[21, -13], [-21, -13]], [[-0.4, -13.6], [-0.4, 11]], [[3, 11], [15.4, 8.2]]];
