// Things the story can make happen in the world. Dialogue and objects call them by name.
import { wait } from '../core/clock.js';
import { setPart, setPlace, getState } from '../core/state.js';

export function makeCues({ W, night, spirit, station, actors, sound, ui, applyPart, arrive, board }) {
  const { cast, you } = actors;
  const put = (p, x, z, face, pose = 'stand') => { p.root.visible = true; p.path = null; p.speed = 0; p.beat = 0; p.root.position.set(x, 0, z); p.root.rotation.y = p.face = face; p.pose = pose; };
  // Runs to a spot, then takes a pose there.
  const charge = (p, x, z, face, pose, speed = 4) => p.goTo(x, z, speed).then(() => { p.root.rotation.y = p.face = face; p.pose = pose; });
  const fans = () => { cast.crew1.root.visible = false; put(cast.hothead, -7.6, -9.2, 0); put(cast.fan2, -5.6, -9.2, 0); put(cast.fan3, -10.4, -9.1, 0); };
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
    async crewAsks() { put(you, -7.4, -5.3, Math.PI - 0.46); you.lookAt = null; put(cast.crew1, -7.4, -9, 0); if (night.gap < 0.4) night.setGap(0.4); await charge(cast.crew1, -6.6, -6.9, -0.46, 'stand', 3); },
    async horn() { sound.siren(); sound.low(); await wait(0.8); },
    async crewCalms() {
      const { crew1, crew2, crew3 } = cast; if (night.gap < 0.9) night.setGap(0.9); put(you, -7.4, -5.3, Math.PI); put(cast.hothead, -7.6, -9.2, 0); put(cast.fan2, -6.2, -9.2, 0); put(cast.fan3, -11.2, -9.1, 0); put(crew2, -9.2, -9.4, 0); put(crew3, -9.7, -9.4, 0);
      charge(cast.hothead, -7.4, -8, 0, 'stand', 3); charge(cast.fan2, -6.1, -8.2, -0.3, 'stand', 3); charge(cast.fan3, -11.3, -8, 0.3, 'stand', 3); charge(crew1, -7.6, -6.6, Math.PI, 'stand', 3); charge(crew2, -8.6, -7.2, Math.PI, 'stand', 3); charge(crew3, -10.4, -7.2, Math.PI, 'stand', 3); await wait(1.2);
    },
    fansHoldBack() { const h = cast.hothead; h.root.rotation.y = h.face = Math.PI; h.pose = 'hold'; },
    async fansBlock() { fans(); charge(cast.hothead, -7.4, -7.7, 0, 'shove'); charge(cast.fan2, -4.9, -7.2, -1.57, 'punch'); charge(cast.fan3, -11.7, -6.3, 1.57, 'punch'); sound.thud(); await wait(0.9); },
    async fansAttack() { fans(); put(you, -7.4, -5.9, Math.PI); sound.mood('crisis'); charge(cast.hothead, -7.4, -7.6, 0, 'stand'); charge(cast.fan2, -6, -6.9, -0.95, 'stand'); charge(cast.fan3, -8.8, -6.9, 0.95, 'stand'); await wait(1); },
    async swing() { charge(cast.hothead, -7.4, -6.75, 0, 'punch', 3); charge(cast.fan2, -6.35, -6.4, -1.1, 'shove', 3); charge(cast.fan3, -8.45, -6.4, 1.1, 'shove', 3); you.pose = 'guard'; sound.thud(); await wait(0.4); },
    async cover() { you.pose = 'guard'; sound.thud(); await wait(0.25); sound.thud(); },
    async pushBack() { you.pose = 'shove'; sound.thud(); await cast.hothead.goTo(-7.4, -7.3, 3); cast.hothead.root.rotation.y = 0; },
    async knockDown() { put(you, -7.4, -5.1, Math.PI, 'ground'); sound.thud(); sound.low(); await wait(0.4); },
    async crewFights() {
      const { crew1, crew2, crew3 } = cast; put(crew1, -8.9, -9, 0); put(crew2, -9.4, -9.6, 0); put(crew3, -9.9, -9, 0); if (night.gap < 0.9) night.setGap(0.9); sound.thud();
      charge(cast.hothead, -7.4, -7.7, 0, 'punch', 3); charge(cast.fan2, -4.9, -7.2, -1.57, 'shove', 3); charge(cast.fan3, -11.7, -6.3, 1.57, 'punch', 5);
      charge(crew1, -7.4, -6.7, Math.PI, 'shove', 5); charge(crew2, -5.85, -7.2, 1.57, 'shove', 5); charge(crew3, -10.75, -6.3, -1.57, 'guard', 5); await wait(1.1);
    },
    async lastBreath() { night.breathed = true; sound.low(); await wait(0.6); },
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
    async spiritGoesHome() { spirit.fly(true); sound.spirit(); await wait(0.8); },
    async spiritFlies() { spirit.fly(); sound.spirit(); await wait(0.8); },
    // Elster comes after you. When you two have talked, the train leaves.
    reachTrain() { if (getState().flags.boarded !== 'yes') put(cast.elster, 2.3, -33.2, Math.PI - 0.5); board(); },
  };
}
