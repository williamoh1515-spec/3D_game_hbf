// Things you can examine and use. at: [x, height, z].
// look and use are lists: the first entry whose condition holds is shown.
// Effects: set (flags), learn (a word), give / take (items), start (a conversation), cue (something in the world).
const E2 = { evening: 2 }, was = kalle => [E2, { flag: 'kalle', is: kalle }];

export const objects = [
  { id: 'door', name: 'Station doors', at: [0, 1.7, 13.4], look: [{ if: { word: 'ausgang' }, say: 'Ausgang. The way out. From this side it is the way in.' }, { say: ['Ausgang. Every sign in the hall said it, so I followed the word until I felt air.', 'It means exit. My first German word, and it is a door.'], learn: 'ausgang' }] },
  { id: 'pillar', name: 'Red pillar', at: [4.6, 1.7, 0.6], look: [{ if: { word: 'notruf' }, say: 'Notruf, 112. Not, need. Ruf, call. A need that calls.' }, { say: ['Notruf. One, one, two. Under it, small print: say where you are, and what happened.', 'Hauptbahnhof. Ein Mensch. Hilfe. I say it quietly, three times, like a song.'], learn: 'notruf' }] },
  { id: 'map', name: 'City map', at: [-3.4, 1.8, 3.4], look: [{ if: { word: 'stadtplan' }, say: 'You are here. The red dot is so sure of itself.' }, { say: ['Stadtplan. A plan of the city. All lines meet in one red dot, and the dot says: you are here.', 'Good. One of us knows.'], learn: 'stadtplan' }],
    use: [{ if: E2, label: 'Choose where to go', cue: 'openMap' }] },
  { id: 'bottle', name: 'Empty bottle', at: [2.2, 0.75, -8.8], if: { flag: 'bottleTaken', not: true }, look: [{ say: 'An empty bottle, standing up very straight. Someone left it here on purpose.' }], use: [{ label: 'Take it', give: 'bottle', set: { bottleTaken: true }, say: 'It might be worth something. Things here often are, if you know the word.' }] },
  { id: 'ball', name: 'Football', follow: 'ball', at: [8.3, 0.5, -6.6], look: [{ say: 'Teal dots, half flat. The same ball as at home. Exactly the same.' }], use: [{ label: 'Kick it', cue: 'kickBall' }] },
  { id: 'guitar', name: 'Guitar', at: [-10.2, 1.1, -4.1], look: [{ if: was('police'), say: 'She left it behind. Nobody leaves a guitar behind unless they had to run.' }, { say: 'Four strings left out of six. Somebody has tuned the rest around the gap.' }], use: [{ label: 'Play a little', cue: 'strum' }] },
  { id: 'cart', name: 'Shopping cart', at: [-16.3, 1.3, -1.2], look: [{ say: 'A whole home on four wheels. Everything in it is folded.' }] },
  { id: 'flowers', name: 'Flowers', at: [-14.6, 1, 7.6], look: [{ say: 'Orange, pink, yellow, in the middle of all this concrete. My mother would ask the price and then not buy them.' }] },
  { id: 'plinth', name: 'Empty pedestal', at: [-12.6, 1.6, -4], if: { flag: 'kalle', is: 'back', not: true }, look: [{ say: 'The statue is gone. The people on the steps stayed.' }] },
  { id: 'crate', name: 'Orange crate', at: [-11.9, 0.7, -3.9], if: was('call'), look: [{ say: ['A crate that was not here yesterday. Someone has written NEU on it.', 'New. It takes me a moment. It is my chair.'], learn: 'neu', set: { sawTrace: true } }] },
  { id: 'tape', name: 'Barrier tape', at: [-10.4, 1.2, -2.2], if: was('police'), look: [{ say: ['Red and white tape around nothing. Blankets, a parasol, no people.', 'I asked for help, and help came with a broom.'], set: { sawTrace: true } }] },
  { id: 'candles', name: 'Candles', at: [-14.6, 0.9, -3.3], if: was('back'), look: [{ say: ['Twenty-two candles. I count them twice, in my own language.', 'I was four steps away. I counted those too.'], set: { sawTrace: true } }] },
];

export const words = {
  ausgang: ['Ausgang', 'exit'], notruf: ['Notruf', 'emergency call'], stadtplan: ['Stadtplan', 'city map'], pfand: ['Pfand', 'bottle deposit'],
  wache: ['Wache', 'police station'], zusammen: ['Zusammen', 'together'], neu: ['Neu', 'new'],
};
export const items = { bottle: 'Empty bottle', tea: 'Hot tea' };

// The line in the corner. The first one that holds is shown.
export const goals = [
  { if: [E2, { flag: 'sawTrace', not: true }], text: 'The next evening. Go and see what happened to the steps on the left.' },
  { if: [E2, { flag: 'monaLater', not: true }], text: 'Find Mona.' },
  { if: E2, text: 'Go to the city map when you are ready to move on.' },
  { if: { flag: 'metSomeone', not: true }, text: 'You have just arrived. Look around the square and talk to people.' },
  { text: 'Look around, or talk to the woman in the red coat under the patched parasol.' },
];
export const places = [['Reeperbahn', 'Neon, music, and a night that never closes.'], ['Landungsbrücken', 'The harbor. Ships that go home for other people.'], ['Speicherstadt', 'Red brick, dark water, a thousand locked doors.'], ['Steindamm', 'Ten languages on one street. One of them is yours.']];
