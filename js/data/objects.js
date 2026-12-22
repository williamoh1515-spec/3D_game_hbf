// Things you can examine and use. at: [x, height, z].
// look and use are lists: the first entry whose condition holds is shown.
// Effects: set (flags), learn (a word), start (a conversation), cue (something in the world).
const MIDNIGHT = { part: 2 }, scream = { flag: 'scream' };

export const objects = [
  { id: 'sign', name: 'Yellow sign', at: [-5.6, 2.1, 9.2], look: [{ if: { word: 'platz' }, say: 'Platz. Space. Get out of the way. Useful.' }, { say: ['RETTUNGSWEG. PLATZ MACHEN! A drawing of a crowd splitting in two to let a vehicle through.', 'Platz. Space. Get out of the way. I copy it into my notebook. Useful.'], learn: 'platz' }] },
  { id: 'door', name: 'Station doors', at: [0, 1.7, 13.4], look: [{ if: MIDNIGHT, say: 'Behind the glass, one light is moving. Somebody is washing the clock.' }, { if: { word: 'ausgang' }, say: 'Ausgang. The way out. From this side it is the way in.' }, { say: 'Ausgang. Every sign in the hall said it, so I followed the word until I felt air.', learn: 'ausgang' }],
    use: [{ if: [MIDNIGHT, { flag: 'track15' }], label: 'Go inside', cue: 'goInside' }] },
  { id: 'pillar', name: 'Red pillar', at: [4.6, 1.7, 0.6], look: [{ if: { word: 'notruf' }, say: 'Notruf, 112. Not, need. Ruf, call. A need that calls.' }, { say: 'Notruf. One, one, two. Under it, small print: say where you are, and what happened.', learn: 'notruf' }] },
  { id: 'map', name: 'City map', at: [-3.4, 1.8, 3.4], look: [{ say: ['You are here. It says so, with a red dot.', 'I put my finger on it. First time today I’ve been sure of anything.'], learn: 'stadtplan' }] },
  { id: 'cup', name: 'Paper cup', at: [6, 0.4, 8.8], look: [{ say: 'Eleven cents and a button. I haven’t given him anything yet.' }] },
  { id: 'violin', name: 'Violin case', follow: 'violin', at: [-10.55, 0.4, -0.35], if: [scream, { part: 2, not: true }], look: [{ say: 'Black and scuffed, tied shut with a red scarf. She has let go of it to hold his hand.' }] },
  { id: 'guitar', name: 'Guitar', at: [-10.2, 1.1, -4.1], look: [{ say: 'Four strings left out of six. Somebody has tuned the rest around the gap.' }], use: [{ label: 'Play a little', cue: 'strum' }] },
  { id: 'ball', name: 'Football', follow: 'ball', at: [8.3, 0.5, -6.6], look: [{ say: 'Half flat. The same ball as at home. Exactly the same.' }], use: [{ if: { part: 1 }, label: 'Kick it', cue: 'kickBall' }] },
  { id: 'rain', name: 'Frozen rain', at: [-4.6, 1.5, -2.6], if: MIDNIGHT, look: [{ say: 'I can move the drops with a finger. I push three together. They become one, and stay there.' }] },
  { id: 'breath', name: 'Milo’s white breath', at: [-9.45, 0.9, 0.9], if: MIDNIGHT, look: [{ say: 'It is shaped a little like a bird. I walk around it very carefully.' }] },
];

export const words = { platz: ['Platz', 'space, make way'], ausgang: ['Ausgang', 'exit'], notruf: ['Notruf', 'emergency call'], stadtplan: ['Stadtplan', 'city map'], wache: ['Wache', 'police station'] };

// The line in the corner. The first one that holds is shown.
export const goals = [
  { if: [MIDNIGHT, { flag: 'track15' }], text: 'It is 00:07 everywhere. Look around, then go through the station doors.' },
  { if: MIDNIGHT, text: 'It is 00:07, and it stays 00:07. Talk to Elster.' },
  { if: scream, text: 'Somebody is screaming a name, between the two bicycles. Go to her.' },
  { text: 'Your first night. One kiosk still has a lamp burning, on the left. Go and ask.' },
];

// What the end page says you did. Every line whose condition holds is shown.
export const recap = [
  { if: { flag: 'milo', is: 'called' }, text: 'You used your last two percent of battery on Milo.' },
  { if: { flag: 'milo', is: 'police' }, text: 'You ran towards the police, and brought them to the square.' },
  { if: { flag: 'milo', is: 'stayed' }, text: 'You put your hands on him when nobody else would.' },
  { if: { flag: 'milo', is: 'froze' }, text: 'You watched. Elster remembers that.' },
  { if: { flag: 'cpr', is: 'yes' }, text: 'You counted until thirty, and then again.' },
  { if: { flag: 'cpr', is: 'no' }, text: 'Sommer’s arms had to last.' },
  { if: { flag: 'wall', is: 'opened' }, text: 'The red wall opened, and Kalle woke up at seven past.' },
  { if: { flag: 'wall', is: 'pushed' }, text: 'You made a gap with your own face.' },
  { if: { flag: 'wall', is: 'alone' }, text: 'Derya went in alone.' },
];
