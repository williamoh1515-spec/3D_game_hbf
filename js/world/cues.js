// Things the story can make happen in the world. Dialogue and objects call them by name.
import { wait } from '../core/clock.js';
import { setEvening, getState } from '../core/state.js';

export function makeCues({ W, actors, sound, ui, applyEvening, endGame }) {
  const { cast, you } = actors;
  return {
    async kalleFalls() { const k = cast.kalle; k.pose = 'lie'; k.root.position.set(-14.1, 0, -2.75); k.root.rotation.y = Math.PI / 2; W.setMood('crisis'); sound.mood('crisis'); sound.low(); await wait(0.9); },
    async helpArrives() {
      const a = W.ambulance, b = cast.brandt; a.userData.siren = W.engine.userData.siren = true; sound.siren();
      you.root.position.set(-13, 0, -1.9); you.pose = 'stand'; you.root.rotation.y = -2.4;
      b.root.position.set(-9.6, 0, -9); b.pose = 'kneel'; b.goTo(-13.9, -2.05, 4.4).then(() => { b.face = b.root.rotation.y = -2.2; });
      for (let i = 0; i <= 45; i++) { a.position.x = 26 - 33 * (1 - (1 - i / 45) ** 2); await wait(0.05); }
    },
    async policeCome() { const y = cast.yildiz; you.root.position.set(17, 0, 0); you.root.rotation.y = 1.5; await wait(0.8); y.root.position.set(-9, 0, 0); y.goTo(-13, -2, 4.6).then(() => { y.face = y.root.rotation.y = -1.8; }); you.root.position.set(-4.6, 0, 1.6); you.goTo(-12, -1.6, 4.6).then(() => { you.root.rotation.y = -2.2; }); },
    async fanRuns() { const o = cast.olli; you.root.position.set(-9.2, 0, 1.2); you.root.rotation.y = -2.2; o.root.position.set(-6, 0, 0.5); o.pose = 'kneel'; o.goTo(-13.9, -2, 5).then(() => { o.face = o.root.rotation.y = -2.2; }); await wait(1.2); },
    async nextEvening() {
      await ui.fade(true, 'The next evening', { call: 'You slept on a bench with your shoes under your head.', police: 'You slept four streets away.', back: 'You did not sleep.' }[getState().flags.kalle]);
      await wait(3); setEvening(2); applyEvening(); await wait(0.4); await ui.fade(false);
    },
    kickBall() { const b = W.ball.position, p = you.root.position, d = Math.hypot(b.x - p.x, b.z - p.z) || 1; W.ballV.set((b.x - p.x) / d * 7.5, 3, (b.z - p.z) / d * 7.5); sound.thud(); },
    strum() { sound.strum(); },
    openMap() { endGame(); },
  };
}
