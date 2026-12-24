// "A Light for the Long Way": one errand from a shopfront on Halden, up past the Tether Spire and into orbit, and home again.
// Built from the step helpers missions.js passes in, like aloftjobs.js. Unlike other side work it is kept in the save
// (G.flags.trip = { at: checkpoint step, done }), survives death, and leaves the buoy it mends burning in orbit for good.
import { G, V3, Kit } from './core.js';
import { roots, addProvider } from './world.js';
import { flash } from './fx.js';
import * as R from './rpg.js';

export const BUOY = V3(1000, -600, 400), LAMP = 'beacon_lamp';
const ADVANCE = 350, HOLD = 3, REACH = 120;

// ---------------------------------------------------------------- the buoy
let buoy = null;
function build() {
  const K = new Kit(), f = { flat: true }; buoy = { lit: 0 };
  K.cyl(0, 0, 0, 3, 5, 14, 0x6a6460, { ...f, seg: 10 }).cyl(0, -9, 0, 1.2, 3, 5, 0x3e3a38, { ...f, seg: 8 }).cyl(0, 8, 0, 4.4, 4.4, 1, 0x3e3a38, { ...f, seg: 12 });
  for (const s of [-1, 1]) { K.box(s * 10, 1, 0, 12, .3, 6, 0x28364a, f); K.box(s * 10, 1.2, 0, 12, .1, .4, 0xc9b896, f); K.box(s * 2.6, 11, 0, .4, 5, .4, 0x8a8278, f); }
  K.box(0, 13.8, 0, 6, .5, 1.4, 0x8a8278, f); K.cyl(0, 2, 0, 4.6, 4.8, 1.4, 0xb4532a, { ...f, seg: 10 });
  const L = new Kit(); L.sph(0, 11, 0, 2.1, 2.1, 2.1, 0xffb347, { glow: 3 }); L.cyl(0, 8.7, 0, 3.4, 3.4, .3, 0xffb347, { glow: 2, seg: 12 });
  buoy.body = K.build(); buoy.lamp = L.build({ cast: false });
  for (const g of [buoy.body, buoy.lamp]) { g.position.copy(BUOY); roots.space.add(g); }
  addProvider('space', (x, z, r, out) => { if (Math.abs(x - BUOY.x) < 6 + r && Math.abs(z - BUOY.z) < 6 + r) out.push(box); });
}
const box = { x0: BUOY.x - 5, x1: BUOY.x + 5, y0: BUOY.y - 11, y1: BUOY.y + 14, z0: BUOY.z - 5, z1: BUOY.z + 5 };
export const lit = () => !!G.flags.trip?.done || G.flags.trip?.lit === 1;
export function updateJourney() {
  if (G.zone !== 'space') return; if (!buoy) build();
  const near = G.player.pos.distanceTo(BUOY) < 5000; buoy.body.visible = near; buoy.lamp.visible = near && lit();
  if (buoy.lamp.visible) buoy.lamp.scale.setScalar(1 + .04 * Math.sin(G.time * 2)).setY(1);
}

// ---------------------------------------------------------------- the errand
export const open = () => G.story >= 1 && !G.flags.trip;
export function createJourney(H) {
  const { step, talk, kill, flying, off, npcMark, toast, banner } = H, trip = () => (G.flags.trip ||= {});
  const inSpace = s => { const t = s.tick; s.tick = dt => { if (G.zone !== 'space') { s.d.hold = 0; return false; } return t(dt); }; return s; };
  const journey = () => {
    const j = { title: 'A Light for the Long Way', keep: true, reward: 1100, desc: 'A guide buoy over the city has gone dark. Odessa has the parts list, Vane has the lamp, and you have the ship.' };
    j.begin = () => { if (G.flags.tripPaid) return; G.flags.tripPaid = 1; G.credits += ADVANCE; toast(`Odessa advances you ${ADVANCE} credits`); };
    j.steps = () => {
      const shop = step('Buy a field repair kit from Odessa', { cp: true, marker: () => npcMark('odessa'), tick: () => R.itemCount('repair_kit') > 0, sub: () => 'Buy and sell gear, then Buy supplies' });
      const fit = step('Look over your ship at the hangar terminal', { cp: true, marker: () => { const t = G.api.terminalAt('halden'); return t ? { zone: 'city', pos: t, label: 'Hangar terminal' } : npcMark('odessa'); },
        start: s => { s.d.n = G.hangarSeen || 0; }, tick: s => (G.hangarSeen || 0) > s.d.n && !G.frozen, sub: () => 'Paint it, fit modules or switch ships, then close the hangar' });
      const lamp = talk('vane', 'Fly up to the Tether Spire, set down and find Vane', [
        ['Vane', 'You are Odessa\'s pilot. You parked straight. She said you would not.', 'She says that about everyone.'],
        ['Vane', 'The buoy over the city went out nine nights ago. Two barges have missed the Spire in the dark since. One of them missed it by less than I enjoy.', 'And the Dominion?'],
        ['Vane', 'Sent a form. Here is the lamp: hold it by the frame, not the glass, and do not let it hear you swear. Straight up from here, then follow the marker.', 'Straight up. No swearing.']], { cp: true });
      { const end = lamp.end; lamp.end = () => { if (lamp.done) R.addItem(LAMP); end(); }; }
      const climb = step('Climb out of the air and into orbit', { cp: true, marker: () => ({ zone: 'space', pos: BUOY.clone(), label: 'Dark buoy' }), tick: () => G.zone === 'space', sub: () => (flying() ? `${Math.max(0, Math.round((G.api.playerPos().y + 900) / 100) / 10)} of 6.1 km` : 'Board your ship and point it at the sky') });
      const fight = inSpace(kill('Drive the scrappers off the dark buoy', { cp: true, hot: true, zone: 'space', range: 1500, at: () => BUOY.clone(), label: 'Dark buoy', spawn: b => {
        G.api.radio('Scrapper', 'Finders keepers, flyboy. This one is not even switched on.'); return b.ships('scrapper', 'pirate', 3, off(BUOY, 160, 60, -160), { spread: 90, skill: .25 }); } }));
      const hang = inSpace(step('Hold close to the buoy while the lamp goes in', { cp: true, marker: () => ({ zone: 'space', pos: BUOY.clone(), label: 'Dark buoy' }),
        tick: (s, b, dt) => {
          s.d.hold = flying() && G.api.playerPos().distanceTo(BUOY) < REACH ? (s.d.hold || 0) + dt : Math.max(0, (s.d.hold || 0) - dt); if (s.d.hold < HOLD) return false;
          R.takeItem(LAMP); trip().lit = 1; flash(off(BUOY, 0, 11, 0), 60, 0xffb347, 1.2, true); G.api.radio('Vane', 'I can see it from here. So can everyone. Oh, that is a good light.'); return true;
        }, sub: s => `Within ${REACH} m. Slow down. ${Math.min(100, Math.round((s.d.hold || 0) / HOLD * 100))}%` }));
      const home = talk('odessa', 'Go home to Halden and tell Odessa it is lit', [
        ['Odessa', 'I saw it come on. I was under a skimmer, and I still saw it come on.', 'You are welcome.'],
        ['Odessa', 'My sister flew the night barges. Before. She used to say a dark buoy was the city forgetting to say goodnight.', 'It will not forget now.'],
        ['Odessa', 'No. It will not. Here. That is your pay, and that is not oil on my face, so do not mention it.', 'I would not dare.']], { cp: true });
      return [shop, fit, lamp, climb, fight, hang, home];
    };
    j.win = () => { G.flags.trip = { done: 1 }; banner('The buoy is burning', 'Look for it whenever you leave the city'); };
    j.drop = () => { R.takeItem(LAMP); delete G.flags.trip; };
    return j;
  };
  return { jobs: { journey }, deeds: { journey: [5, ['traders', 6], ['kindling', 3]] } };
}
