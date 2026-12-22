// Numbers to tune. Change a value, reload the page, see the difference.
export const config = {
  walkSpeed: 2.6,          // meters per second
  runSpeed: 5.2,
  reach: 2.2,              // how close you must be to use something, in meters
  cameraDistance: 3.6,
  cameraHeight: 1.45,
  mouseSpeed: 0.005,
  maxFrame: 0.1,           // longest step in seconds, so a frozen tab never throws the player around
  choicePace: { normal: 1, slow: 2.5, off: Infinity }, // multiplies every timer in data/dialogue.js
  walkers: 8,              // people crossing the square
};
