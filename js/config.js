// Numbers to tune. Change a value, reload the page, see the difference.
export const config = {
  walkSpeed: 2.6,          // meters per second
  runSpeed: 5.2,
  reach: 2.2,              // how close you must be to use something, in meters
  cameraDistance: 3.6,
  cameraHeight: 1.45,
  mouseSpeed: 0.005,
  maxFrame: 0.1,           // longest step in seconds, so a frozen tab never throws the player around
  choiceSeconds: 20,       // time to answer in a timed choice
  choicePace: { normal: 1, slow: 2.5, off: Infinity }, // the player's setting in the menu, multiplies choiceSeconds
  massageTolerance: 0.07,  // a press is on the beat when it is at most this many seconds early or late
  massageNeed: 0.85,       // Milo lives when at least this share of your presses is on the beat
  spiritSpeed: 3.3,        // Milo's spirit, meters per second. He never waits: faster than your walk, slower than your run
  walkers: 7,              // people crossing the square
};
