// Ashwater's people and its one job: "The Dry Line". Talk, trade and a short chain of errands that gets the water
// flowing again. State lives in G.flags.kharuun so a save remembers it; everything spawned here is cleaned up on leave().
import { G, V3 } from './core.js';
import { missionCueOption } from './mission-cues.js';
import { makePerson, animatePerson, LOOKS } from './people.js';
import { compactAshwaterContact } from './kh-cast-render.js';
import { registerMerchant } from './merchants.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { bump, note } from './journal.js';
import * as R from './rpg.js';
import { SITES } from './khland.js';
import { roots } from './world.js';
import { claimGround } from './vehicle-state.js';

const LOOK = {
  hadda: { skin: 0x9a6a46, hair: 0xcfc3ad, hairStyle: 2, coat: 0x8a5a36, coat2: 0xb59a78, trousers: 0x4a3d30, scarf: 0xc4562a, height: 1.7, build: .95, pouches: true },
  juno: { species: 'horned', skin: 0x7a5a42, coat: 0x5c5248, coat2: 0x2f2b28, trousers: 0x3a362e, hat: 'goggles', glove: 0x3a2a22, height: 1.78, build: 1.1 },
  nim: { skin: 0xc48a5c, hair: 0x2a2018, hairStyle: 3, coat: 0x4a3024, coat2: 0xd9a441, trousers: 0x33281e, scarf: 0x2f6a68, height: 1.66, build: .9 },
};
const later = f => () => { f?.(); };
const leave = { t: 'Leave' };
const choose = (name, sub, text, opts) => ui.choose({ name, sub, text, opts });
const say = (t, k = 'info') => t && ui.toast(t, k);

function flags() { return G.flags.kharuun ||= { step: 0 }; }

// Registered once, when this module first loads, like every other merchant in merchants.js.
registerMerchant({ id: 'nim', who: 'nim', name: "Tarry's Counter", spec: 'general', place: 'ashwater', zone: 'kharuun', world: 'kharuun', faction: 'traders', mul: 1.05, purse: 400,
  buys: ['utility', 'material'], stock: [['culvert_tea', 6], ['medkit', 3], ['cool_gel', 4], ['boost_charge', 2], ['repair_kit', 3], ['dust_goggles', 1], ['work_coat', 1], ['scrap', 10]] });

function npc(id, pos, yaw) {
  const g = makePerson(LOOKS[id] || LOOK[id] || LOOKS.rebel); g.position.copy(pos); g.rotation.y = yaw;
  return { id, group: g, pos: pos.clone(), yaw, a: {}, releaseRender: compactAshwaterContact(g) };
}

// ---------------------------------------------------------------- the mission, "The Dry Line"
function missionText(step) {
  return [
    null,
    'Talk to Juno Karsh, by the gate, about getting around.',
    'Drive to the Broken Back and clear the scavengers off the flow coupling.',
    'Drive to the Condenser Mast and deal with the Dominion meter.',
    'Report back to Warden Hadda Roun at the well.',
  ][step] || null;
}

export function createStory(hooks = {}) {
  const F = flags(), spawned = [];
  let offered = false;   // the meter's question, asked once per visit; not saved, so closing it never loses it
  F.step ??= 0;
  const hadda = npc('hadda', V3(SITES.warden.x, 0, SITES.warden.z), Math.PI * .9);
  const juno = npc('juno', V3(19, 0, -24.4), -1.6);
  const nim = npc('nim', V3(4, 0, 19.3), Math.PI);
  const cast = [hadda, juno, nim];
  for (const n of cast) { n.pos.y = 0; n.group.position.y = 0; roots.kharuun.add(n.group); }

  function reward() {
    G.credits += 600; audio.sfx('win'); R.addXp(R.XP.job, 'job'); note('The feed pipe at Ashwater runs again.'); bump('time', 0);
    say(R.stand('traders', 6), 'good'); G.api.save();
  }
  function startWreckFight() {
    const pts = [[SITES.wreck.x - 3, SITES.wreck.z + 14], [SITES.wreck.x + 4, SITES.wreck.z + 17], [SITES.wreck.x - 9, SITES.wreck.z + 20]].map(([x, z]) => ({ x, y: 0, z: z + 1 }));
    const ents = G.api.spawnTroops('thug', 'pirate', pts, { alert: true });
    for (const e of ents) e.khTag = 'wreck'; spawned.push(...ents);
  }
  function meterChoice() {
    choose('Condenser Mast', '', 'The Dominion meter sits bolted to the feed pipe: cut it loose, or rig the dial to read dry so no one notices the water moving at all.', [
      { t: 'Cut it loose', note: 'The Dominion will know', f: later(() => {
        const pts = [[SITES.mast.x + 10, SITES.mast.z + 6], [SITES.mast.x + 4, SITES.mast.z + 10]].map(([x, z]) => ({ x, y: 0, z }));
        const ents = G.api.spawnTroops('trooper', 'dominion', pts, { alert: true }); for (const e of ents) { e.khTag = 'mast'; e.angry = true; } spawned.push(...ents);
        G.api.addHeat?.(0); F.choice = 'cut'; say('The meter comes away in a shower of sparks. Something will notice.', 'bad');
      }) },
      { t: 'Rig it to read dry', note: 'Quiet, and dishonest', f: later(() => { F.choice = 'rigged'; say('A twist of the dial, and the gauge forgets how to count. Nobody will be the wiser.', 'good'); audio.sfx('pickup'); }) },
    ]);
  }
  function talkHadda() {
    if (F.step >= 5) { const h = hooks.hadda?.(); return choose('Warden Hadda Roun', 'Well-keeper', h?.text || 'The cistern is still filling. Ashwater owes you a debt it cannot pay back in water alone.', [...(h?.opts || []), ...missionCueOption('hadda',G), leave]); }
    if (F.step === 4) {
      choose('Warden Hadda Roun', 'Well-keeper', F.choice === 'cut' ? 'You cut the meter loose. Bold. The Dominion will send someone to ask why their ledger stopped counting. We will be ready, or we will be gone.' : 'You rigged the dial. Careful. The Dominion will go on believing this town is as dry as it looks, and that is exactly how I want them to keep believing it.', [
        { t: 'For the trouble', f: later(() => { F.step = 5; reward(); G.api.metricMission?.('complete','kharuun-main-1'); }) },
      ]); return;
    }
    if (F.step === 0) { const slotFlags=G.flags; choose('Warden Hadda Roun', 'Well-keeper', 'This cistern has not filled past a third in two years. Somewhere out past the gate, our water is being taken, metered, or both. I would go myself, but I am the only one left who remembers where the valves are.', [
      { t: 'What do you need?', f: later(() => {
        if (slotFlags !== G.flags || G.flags.kharuun !== F || F.step !== 0 || G.zone !== 'kharuun' || G.mode !== 'foot' || G.prologueActive || !G.player?.alive || hadda.group.parent !== roots.kharuun) return;
        const pos = G.api.playerPos(); if (!pos || pos.distanceTo(hadda.pos) > 4.2) return;
        F.step = 1; G.api.metricMission?.('start','kharuun-main-1'); G.api.save(); choose('Warden Hadda Roun', 'Well-keeper', 'Legs, mostly, and something faster than legs. Juno keeps a runabout behind the gate. Ask her, and mean it when you thank her.', [leave]); }) },
      leave]); return; }
    choose('Warden Hadda Roun', 'Well-keeper', 'Juno will see you right for the drive. Go on.', [leave]);
  }
  function talkJuno() {
    if (F.step === 1) { choose('Juno Karsh', 'Skiff mechanic', 'Hadda sent you. Good, because walking the Reach gets people killed in ways that are embarrassing to write up.', [
      { t: 'She said you had something faster than legs', f: later(() => { F.step = 2; F.rover = true; claimGround(G.flags, 'kharuun', 'dustrunner', 'rover'); say('Juno waves a wrench at the dusty shape under a tarp.', 'good'); say('A Dustrunner is yours. Mind the ridgeline past the wreck, it eats axles.', 'good'); G.api.save(); }) },
      leave]); return; }
    if (F.step >= 2 && F.step < 3) return choose('Juno Karsh', 'Skiff mechanic', 'That coupling at the Broken Back is older than the wreck itself. If anyone else has their hands on it, get them off.', [leave]);
    if (F.step === 3) return choose('Juno Karsh', 'Skiff mechanic', 'The Condenser Mast meters the whole district off one feed pipe. Whatever you decide up there, decide it quickly.', [leave]);
    if (F.step >= 4) return choose('Juno Karsh', 'Skiff mechanic', 'Runs well, does it? Built it myself, out of a shuttle undercarriage and spite.', [leave]);
    choose('Juno Karsh', 'Skiff mechanic', 'Half of Ashwater\'s machines are held together with the other half. Mine included.', [leave]);
  }
  function talkNim() {
    choose('Nim Tarry', 'Tarry\'s Counter', G.credits > 0 ? 'Prices are fair out here, because the alternative is nobody buying anything ever again.' : 'Credits thin on the ground? They usually are, this far from Veyra.', [
      { t: 'Browse wares', f: later(() => G.api.shop('nim')) },
      { t: 'How is business?', f: later(() => say(F.step >= 5 ? 'Better, now the cistern is filling. People buy more when they are not thinking about thirst.' : 'Slow, and dry. You can guess why.')) },
      leave]);
  }
  hadda.f = talkHadda; juno.f = talkJuno; nim.f = talkNim;

  return {
    cast,
    handles: cast.map(n => G.api.interact({ zone: 'kharuun', pos: n.pos, r: 3.3, label: `Talk to ${n.id === 'hadda' ? 'Warden Hadda Roun' : n.id === 'juno' ? 'Juno Karsh' : 'Nim Tarry'}`, f: n.f })),
    update(dt) {
      const me=G.api.playerPos();for(const n of cast){n.group.visible=!!me&&Math.hypot(n.pos.x-me.x,n.pos.z-me.z)<165;if(n.group.visible)animatePerson(n.group,{talk:performance.now()-(n.lastTalk||0)<2000?1:0},dt);}
      if (F.step === 2) {
        const wreck = spawned.filter(e => e.khTag === 'wreck');
        // removed with hull left (the player died and the zone was cleared) is not a kill: put them back
        if (!wreck.length || wreck.some(e => !e.alive && e.hull > 0)) { G.api.removeEnts(wreck.filter(e => e.alive)); for (const e of wreck) spawned.splice(spawned.indexOf(e), 1); startWreckFight(); }
        else if (wreck.every(e => !e.alive)) { F.step = 3; say('The coupling is clear. The mast is north-west of here.', 'good'); G.api.save(); }
      }
      if (F.step === 3 && !F.choice) { const p = G.api.playerPos(), d = Math.hypot(p.x - SITES.mast.x, p.z - SITES.mast.z); if (d > 24) offered = false; else if (d < 16 && !offered && !ui.isOpen()) { offered = true; meterChoice(); } }
      if (F.step === 3 && F.choice) F.step = 4, G.api.save();
    },
    objective() { const t = missionText(F.step); return t ? { title: 'The Dry Line', text: t } : null; },
    marker() { if (F.step === 1) return { pos: juno.pos, label: 'Juno Karsh' }; if (F.step === 2) return { pos: V3(SITES.wreck.x, 0, SITES.wreck.z), label: 'The Broken Back' }; if (F.step === 3) return { pos: V3(SITES.mast.x, 0, SITES.mast.z), label: 'Condenser Mast' }; if (F.step === 4) return { pos: hadda.pos, label: 'Warden Hadda Roun' }; return null; },
    dispose() { for (const n of cast) { n.releaseRender(); n.group.removeFromParent(); } G.api.removeEnts?.(spawned.filter(e => e.alive)); for (const h of this.handles) h.remove(); },
  };
}
