// Where Milo's spirit walks in each place. He goes from stop to stop and never waits for you.
// at: [x, z] in meters. say: what he calls out as he passes, the first line whose condition holds.
// start: a conversation that begins when you catch up with him here.
// done: once this holds, he starts after this stop when you come back.
const is = (flag, value) => ({ flag, is: value });

export const paths = {
  square: [
    { at: [-5.2, 3.6], say: [{ if: is('milo', 'froze'), text: 'You stood there. It’s all right. I was standing there too, a bit higher up.' }, { if: is('cpr', 'yes'), text: 'Somebody was counting. I heard thirty, and thirty again. I held on to that.' }, { text: 'The old man was counting. You went to get somebody. I saw all of it from above.' }] },
    { at: [-0.6, 7.4], say: [{ text: 'Elster thinks nobody can follow me in there. I sleep in this station.' }] },
    { at: [0, 13.6], done: { flag: 'inside' }, say: [{ text: 'Doors are easy tonight.' }] },
  ],
  station: [
    { at: [0.4, 40.5] },
    { at: [1.6, 34], say: [{ text: 'Don’t bump into them. They’re all in the middle of something.' }] },
    { at: [-0.4, 27] },
    { at: [0, 23] }, // the top of the stairs
    { at: [0, 13.4] }, // and the bottom
    { at: [0.2, 8.5] },
    { at: [-1.2, 6] },
    { at: [-1.2, 1.2], say: [{ text: 'Eleven, twelve, thirteen, fourteen. This is where everybody stops counting.' }] },
    { at: [0.95, -2.5] },
    { at: [0.8, -8], say: [{ if: is('milo', 'police'), text: 'You ran to the police for me. I’ve been running the other way for four years.' }, { text: 'I came here with one bag too. It was a blue one.' }] },
    { at: [0, -14], start: 'mi_wall', done: { flag: 'fifteen' } },
    { at: [-0.6, -23], say: [{ text: 'See the flowers? That’s the safety line. Somebody here has manners.' }] },
    { at: [1, -29.5] },
    { at: [3, -34.2], start: 'mi_train', done: { flag: 'goodbye' } },
  ],
};
