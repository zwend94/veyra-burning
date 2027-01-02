// Life in the Footings: three named folk, one of them a vendor, and two jobs. Built from the step helpers missions.js passes in, like siltlife.js.
import { G, V3 } from './core.js';
import { LOOKS } from './people.js';
import { LINES } from './lines.js';
import { cleanGolfRecord } from './mini-golf.js';
import { CODEX } from './journal.js';

export const FOOT_NAMES = { mabry: 'Mabry Fitch', dessa: 'Dessa Korl', corm: 'Old Corm', braxton: 'Braxton' };
Object.assign(LOOKS, {
  braxton: { ...LOOKS.marsh, species: 'human', skin: 0xa97d5e, hair: 0x392d20, coat: 0x31584f, coat2: 0xdaab6c, height: 1.78, build: 1.06 },
  mabry: { ...LOOKS.grist, species: 'horned', skin: 0xa8705a, coat: 0x5a2e28, coat2: 0xe8c890, vest: 0x2e241c, beard: false, height: 1.74, build: 1.15 },
  dessa: { ...LOOKS.marsh, species: 'human', skin: 0x8a5a40, hair: 0x1a1410, coat: 0x2f3a34, coat2: 0xffa63a, hat: 'goggles', height: 1.72, build: 0.95 },
  corm: { ...LOOKS.pim, species: 'crested', skin: 0x8d9a86, bone: 0xd8cbb0, coat: 0x3a302a, coat2: 0x3fd0c8, height: 1.66, build: 0.9 },
});
Object.assign(LINES, {
  footings: ['There is a sky. My cousin went up and saw it. Says it is overrated.', 'Count your steps past Ratchet ground. Then count your fingers.', 'The pillar hums at night. Somebody upstairs is having a bath.', 'If the lift stops halfway, do not sing. It encourages it.', 'Everything that drips here has been through someone else first.'],
});
for (const [cat, id, title, text] of [
  ['places', 'footings', 'The Footings', 'Streets on the floor of the city, round the foot of the Sump\'s pillar. Lifts run down from the Sump, the Silt and the Undercroft.'],
  ['people', 'mabry', 'Mabry Fitch', 'Sells hot bowls and whatever else fell far enough to reach the stall.'],
  ['people', 'dessa', 'Dessa Korl', 'Keeps the street lamps lit, against the wishes of people who do their work in the dark.'],
  ['people', 'corm', 'Old Corm', 'Ran the water pumps until the Ratchets walked off with the parts that made them pump.'],
]) CODEX[id] = { id, cat, title, text };

const NPC = {
  braxton: ['Braxton', 'Mini golf proprietor', 'footings', 'Nine holes out of salvaged rails. The only thing down here you can putt without a permit.', 'The Kindling can wait a round. You look like you need a break.', 'The rails are straight. Everything else down here is negotiable.', 'Take a round. We have put a bit of daylight on the last hole.'],
  mabry: ['Mabry Fitch', 'Stallholder', 'footings', 'New face. Eat first, ask after. It is cheaper that way round.', 'Amber pilot. Down here we call that a warm colour and say no more.', 'Dominion does not come this far down. They send forms. The forms get damp.', 'Trade is up. People are coming down to look at us. Charge them, I say.'],
  dessa: ['Dessa Korl', 'Lamplighter', 'footings', 'Watch the gutter. It is deeper than it looks and it looks deep.', 'You fly for the Kindling? I light for whoever walks. Same trade, smaller.', 'Lamps out on three streets this week. Not an accident.', 'They say it is daylight upstairs for everyone now. I will keep the lamps on, in case.'],
  corm: ['Old Corm', 'Pump keeper', 'footings', 'Do not drink it. I have not finished apologising for it.', 'A rebel, is it? Can a rebel carry a pump head? That is the test I have.', 'The water goes down to the floor and there is no further. So it stays.', 'Clean water and no patrols. I have had to find new things to complain of.'],
};
// Pump recovery is repeatable. There is no dedicated saved completion flag;
// do not infer that a pump was repaired from unrelated reputation or campaign state.
const waterContext = () => G.flags.won
  ? 'The relay war is over, but a family downstairs still needs water in the morning. I keep a repair queue for the fittings people bring back.'
  : 'The Dominion counts permits upstairs while families down here queue for water. The Ratchets take advantage of the shortage. A pump keeper has to account for the fittings, not the flags.';
const DEEDS = { foot_lamps: [2, ['traders', 3]], foot_pump: [3, ['traders', 2], ['syndicate', -3]] };

export function createFoot(H) {
  const { step, kill, worth, posOf, converse } = H;
  const spot = k => { const s = G.api.place('footings')?.spots?.[k]; return s ? V3(s.x, s.y, s.z) : posOf('footings'); };
  const npcOf = id => { const p = G.api.npcPos(id); return p ? V3(p.x, p.y, p.z) : posOf('footings'); };
  const mark = (pos, label) => ({ zone: 'city', pos, label });
  const use = (text, at, label, tag, f) => step(text, {
    marker: () => mark(at(), tag),
    start: (s, b) => { const h = b.interact({ zone: 'city', pos: at(), label, r: 3.4, f: () => { if (s.done) return; h.remove(); s.done = true; f?.(); } }); },
  });
  const ring = (at, n) => Array.from({ length: n }, (_, i) => V3(at.x + Math.cos(i * 6.283 / n) * 5, at.y, at.z + Math.sin(i * 6.283 / n) * 5));
  const fight = (text, key, looks, label) => kill(text, { hot: true, zone: 'city', range: 90, at: () => spot(key), label, spawn: b => b.troops(looks, 'pirate', ring(spot(key), looks.length), { mix: true }) });

  const JOBS = {
    foot_lamps() {
      return { title: 'Lights out', reward: worth(180, 900), desc: 'Somebody is pulling the fuses on Dessa\'s lamps. Put three back, and be ready for whoever objects.',
        steps: () => [
          use('Fit a fuse at the lamp by the square', () => spot('lamp1'), 'Fit the fuse', 'Dead lamp'),
          use('Fit a fuse on the south street', () => spot('lamp2'), 'Fit the fuse', 'Dead lamp'),
          use('Fit the last fuse on the west street', () => spot('lamp3'), 'Fit the fuse', 'Dead lamp', () => G.api.radio('Dessa', 'Lit. And there they are. Lamps bring moths.')),
          fight('See off the fuse thieves', 'lamp3', ['thug', 'baton', 'thug'], 'Ratchets')] };
    },
    foot_pump() {
      return { title: 'The pump head', reward: worth(260, 1100), desc: 'The Ratchets took the head off Corm\'s water pump. It is in their yard, south west. Recover the actual fitting so Corm can put the water supply back into service.',
        steps: () => [
          fight('Clear the Ratchet yard', 'den', ['thug', 'thug', 'baton', 'marksman'], 'Ratchet yard'),
          use('Take the pump head from behind the shack', () => spot('pump'), 'Lift the pump head', 'Pump head'),
          use('Carry it back to Corm', () => npcOf('corm'), 'Hand over the pump head', 'Old Corm', () => converse([['Old Corm', 'That is the missing head. I can check the seal and put it back on the pump. You have brought me a part, not a promise, and that matters down here.', 'Who gets the water?'], ['Old Corm', 'The queues get it first: the kitchen, the clinic, the people carrying buckets upstairs. No one ought to buy their place in the line. Thank you for bringing the fitting home.', 'Glad to help.']]))] };
    },
  };
  function services(id, fee, work) {
    switch (id) {
      case 'braxton': { const best=cleanGolfRecord(G.flags.braxtonGolf).best; return [
        { t:'Play nine holes', note:'Free round · no stakes', off:G.api.busy()||G.heat>=1, f:()=>import('./mini-golf-ui.js').then(m=>m.openGolf()) },
        { t:'Rules', f:()=>converse([['Braxton','Aim at the flag, hold Putt for power and release. Rails bounce, rough slows, drains add a stroke. Ten strokes max per hole. You can leave whenever you like.','Got it.']]) },
        { t:'Personal best', note:best===null?'No completed round':best+' strokes', f:()=>converse([['Braxton',best===null?'No score on my board yet. Let us fix that.':`Your best is ${best} strokes. Fancy another go?`,'Thanks.']]) }
      ]; }
      case 'mabry': return [fee('A hot bowl', 12, 'Restores some health', () => G.api.heal(45))];
      case 'dessa': return [work('Why are the lamps out?', 'foot_lamps', 'Fuses. Pulled, not blown.')];
      case 'corm': return [work('What happened to the water?', 'foot_pump', waterContext()), { t: 'How do the water queues work?', f: () => converse([['Old Corm', waterContext(), 'And the pump?'], ['Old Corm', 'I check the seals before I let anything into the public supply. The kitchen and the clinic cannot run on speeches. When a fitting is missing, somebody has to bring it home.', 'Understood.']]) }];
      default: return null;
    }
  }
  return { npc: NPC, names: { footings: 'the Footings' }, deeds: DEEDS, jobs: JOBS, services };
}
