// Things the story can make happen in the world. Dialogue and objects call them by name.
import { wait } from '../core/clock.js';
import { setPart, setPlace, getState } from '../core/state.js';

export function makeCues({ W, night, spirit, station, actors, sound, ui, applyPart, arrive, endGame }) {
  const { cast, you } = actors;
  const put = (p, x, z, face, pose = 'stand') => { p.root.visible = true; p.path = null; p.speed = 0; p.beat = 0; p.root.position.set(x, 0, z); p.root.rotation.y = p.face = face; p.pose = pose; };
  const beside = () => put(you, -7.5, 1.9, -2.3);
  return {
    async scream() { sound.scream(); actors.place(getState(), ['elster', 'milo']); await wait(0.7); },
    async runToPolice() { sound.thud(); put(you, 21.45, 2.9, 1.5); put(cast.jonas, 20.5, 1.5, 0.5); await wait(0.3); },
    async sommerPresses() { put(cast.sommer, -8.95, 1.08, Math.PI, 'press'); cast.sommer.beat = 110; beside(); await wait(0.4); },
    async kneel() { put(you, -8.95, 1.08, Math.PI, 'press'); put(cast.sommer, -9.75, 1.5, 2.75, 'crouch'); sound.mood('crisis'); sound.low(); await wait(0.5); },
    async ambulance() { const a = W.ambulance; a.userData.siren = W.engine.userData.siren = true; sound.siren(); for (let i = 0; i <= 40; i++) { a.position.x = 30 - (30 - night.GAP - 0.4) * (1 - (1 - i / 40) ** 2); await wait(0.05); } },
    async goToKalle() { put(you, -8.35, -7.7, -2.3); await wait(0.3); },
    async openWall() { night.setGap(1.9); cast.kalle.goTo(-11.6, -8.3, 2).then(() => { cast.kalle.face = 0.9; }); await wait(1.2); },
    async pushWall() { put(you, night.GAP, -7.4, Math.PI); night.setGap(0.9); you.goTo(night.GAP, -9.4, 1.2); sound.thud(); await wait(1); },
    async deryaArrives() {
      const d = cast.derya; put(d, night.GAP, -8.6, 0); beside(); put(cast.sommer, -9.75, 1.5, 2.75, 'crouch');
      d.goTo(-9.3, -3, 6.5).then(() => d.goTo(-8.7, -0.15, 5)).then(() => { d.pose = 'crouch'; d.face = 0; d.root.rotation.y = 0; }); await wait(1.8);
    },
    async clockStops() { sound.hold(); W.setTime(0, 7); await wait(0.6); },
    async miracle() { setPart(2); applyPart(); put(you, -9, 2.1, -2.4); await wait(0.8); },
    kickBall() { const b = W.ball.position, p = you.root.position, d = Math.hypot(b.x - p.x, b.z - p.z) || 1; W.ballV.set((b.x - p.x) / d * 7.5, 3, (b.z - p.z) / d * 7.5); sound.thud(); },
    strum() { sound.strum(); },
    async spiritRises() { night.risen = true; put(you, -8.2, 2.2, -2.7); spirit.rise(-9.45, 1.35); sound.spirit(); await wait(1.1); },
    async goInside() { await ui.fade(true); setPlace('station'); applyPart(); arrive('station'); await wait(0.3); await ui.fade(false); },
    async goOutside() { await ui.fade(true); setPlace('square'); applyPart(); arrive('doors'); await wait(0.3); await ui.fade(false); },
    atWall() { put(you, 1.3, -13.6, Math.PI); you.lookAt = null; },
    async openTrack15() { station().openWall(); sound.spirit(); sound.low(); await wait(1.4); },
    async spiritFlies() { spirit.fly(); sound.spirit(); await wait(0.8); },
    reachTrain() { endGame(); },
  };
}
