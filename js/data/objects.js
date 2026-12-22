// Things you can examine and use. at: [x, height, z].
// look and use are lists: the first entry whose condition holds is shown.
// Effects: set (flags), learn (a word), start (a conversation), cue (something in the world).
const MIDNIGHT = { part: 2 }, scream = { flag: 'scream' };

export const objects = [
  { id: 'sign', name: 'Yellow sign', at: [-5.6, 2.1, 9.2], look: [{ if: { word: 'platz' }, say: 'Platz. Space. Get out of the way. Useful.' }, { say: ['RETTUNGSWEG. PLATZ MACHEN! A drawing of a crowd splitting in two to let a vehicle through.', 'Platz. Space. Get out of the way. I copy it into my notebook. Useful.'], learn: 'platz' }] },
  { id: 'door', name: 'Station doors', at: [0, 1.7, 13.4], look: [{ if: MIDNIGHT, say: 'Behind the glass, everything has stopped. Only his light is moving.' }, { if: { word: 'ausgang' }, say: 'Ausgang. The way out. From this side it is the way in.' }, { say: 'Ausgang. Every sign in the hall said it, so I followed the word until I felt air.', learn: 'ausgang' }],
    use: [{ if: [MIDNIGHT, { flag: 'track15' }], label: 'Follow him inside', set: { inside: true }, cue: 'goInside' }] },
  { id: 'pillar', name: 'Red pillar', at: [4.6, 1.7, 0.6], look: [{ if: { word: 'notruf' }, say: 'Notruf, 112. Not, need. Ruf, call. A need that calls.' }, { say: 'Notruf. One, one, two. Under it, small print: say where you are, and what happened.', learn: 'notruf' }] },
  { id: 'map', name: 'City map', at: [-3.4, 1.8, 3.4], look: [{ say: ['You are here. It says so, with a red dot.', 'I put my finger on it. First time today I’ve been sure of anything.'], learn: 'stadtplan' }] },
  { id: 'cup', name: 'Paper cup', at: [6, 0.4, 8.8], look: [{ say: 'Eleven cents and a button. I haven’t given him anything yet.' }] },
  { id: 'violin', name: 'Violin case', follow: 'violin', at: [-10.55, 0.4, -0.35], if: [scream, { part: 2, not: true }], look: [{ say: 'Black and scuffed, tied shut with a red scarf. She has let go of it to hold his hand.' }] },
  { id: 'guitar', name: 'Guitar', at: [-10.2, 1.1, -4.1], look: [{ say: 'Four strings left out of six. Somebody has tuned the rest around the gap.' }], use: [{ label: 'Play a little', cue: 'strum' }] },
  { id: 'ball', name: 'Football', follow: 'ball', at: [8.3, 0.5, -6.6], look: [{ say: 'Half flat. The same ball as at home. Exactly the same.' }], use: [{ if: { part: 1 }, label: 'Kick it', cue: 'kickBall' }] },
  { id: 'rain', name: 'Frozen rain', at: [-4.6, 1.5, -2.6], if: MIDNIGHT, look: [{ say: 'I can move the drops with a finger. I push three together. They become one, and stay there.' }] },
  { id: 'breath', name: 'Milo’s white breath', at: [-9.45, 0.9, 0.9], if: [MIDNIGHT, { flag: 'track15', not: true }], look: [{ say: 'It is shaped a little like a bird. I walk around it very carefully.' }] },

  // Inside the station
  { id: 'exit', place: 'station', name: 'Doors to the square', at: [0, 6.3, 47.3], look: [{ say: 'Outside, the rain is still hanging where we left it.' }], use: [{ label: 'Go back out', cue: 'goOutside' }] },
  { id: 'coffee', place: 'station', name: 'Falling coffee', at: [1.15, 1.1, 7.3], look: [{ say: 'It left her hand and never landed. Every drop has the whole hall in it, upside down.' }] },
  { id: 'clock14', place: 'station', name: 'Hall clock', at: [0, 2.4, 0.5], look: [{ say: 'Seven past. The second hand is trembling, like someone holding their breath.' }] },
  { id: 'train14', place: 'station', name: 'Train on track 14', at: [4.4, 1.5, -2.5], look: [{ say: 'It never finished arriving. In the window, a man is stopped in the middle of a yawn.' }] },
  { id: 'flowers15', place: 'station', name: 'White flowers', at: [3.9, 0.5, -25], if: { flag: 'fifteen' }, look: [{ say: 'They lean very slightly towards the train.' }] },
  { id: 'edge', place: 'station', name: 'Edge of the platform', at: [-4.2, 1, -30.5], if: { flag: 'fifteen' }, look: [{ say: 'There should be a track here. There are lights instead, a long way down.' }] },
  { id: 'door15', place: 'station', name: 'The lit door', at: [4.6, 1.7, -35.4], if: { flag: 'goodbye' }, look: [{ say: 'Marseille. Tema. Marseille. Tema. My reflection is sitting inside already. The seat across from it is empty.' }], use: [{ label: 'Step closer', cue: 'reachTrain' }] },
];

export const words = { platz: ['Platz', 'space, make way'], ausgang: ['Ausgang', 'exit'], notruf: ['Notruf', 'emergency call'], stadtplan: ['Stadtplan', 'city map'], wache: ['Wache', 'police station'] };

// The line in the corner. The first one that holds is shown.
export const goals = [
  { if: [{ flag: 'goodbye' }, { flag: 'saved', is: 'yes' }], text: 'Milo is on his way back to his breath. The lit door of the train is open.' },
  { if: { flag: 'goodbye' }, text: 'Milo is gone. The lit door of the train is open. Elster is still outside.' },
  { if: { flag: 'fifteen' }, text: 'There is a platform where there was a wall. Follow Milo.' },
  { if: { place: 'station' }, text: 'Follow Milo’s spirit through the hall. He won’t wait.' },
  { if: [MIDNIGHT, { flag: 'track15' }], text: 'Follow Milo’s spirit. He won’t wait. His lights stay on the ground.' },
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
  { if: { flag: 'fifteen' }, text: 'You followed Milo’s spirit through a wall.' },
  { if: [{ flag: 'wall', is: 'alone' }, { flag: 'crew', is: 'calm', not: true }], text: 'Nobody made room. The firefighters had to fight their way in.' },
  { if: { flag: 'fight', is: 'ducked' }, text: 'Three fans went for you. You covered your head.' },
  { if: { flag: 'fight', is: 'pushed' }, text: 'Three fans went for you. You pushed back.' },
  { if: { flag: 'fight', is: 'shouted' }, text: 'Three fans went for you. You told them to look at the boy.' },
  { if: { flag: 'fight', is: 'hit' }, text: 'Three fans went for you. You didn’t move in time.' },
  { if: { flag: 'crew', is: 'calm' }, text: 'You led the firefighters to the boy, and nobody had to fight.' },
  { if: { flag: 'crew', is: 'siren' }, text: 'You asked for the siren. The siren started the fight.' },
  { if: { flag: 'crew', is: 'blamed' }, text: 'You shouted at the firefighters. The fight started there.' },
  { if: { flag: 'crew', is: 'silent' }, text: 'You didn’t tell the firefighters where to go. The fight started there.' },
  { if: { flag: 'saved', is: 'yes' }, text: 'You kept the beat. Milo lives because of it.' },
  { if: [{ flag: 'goodbye' }, { flag: 'saved', is: 'no' }], text: 'You lost the beat of the massage.' },
  { if: [{ flag: 'goodbye' }, { flag: 'saved', is: 'yes', not: true }], text: 'Milo died at seven past midnight. He was twenty. You were with him.' },
];
