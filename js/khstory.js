// Ashwater's people and its one job: "The Dry Line". Talk, trade and a short chain of errands that gets the water
// flowing again. State lives in G.flags.kharuun so a save remembers it; everything spawned here is cleaned up on leave().
import { G, V3 } from './core.js';
import { missionCueOption } from './mission-cues.js';
import { makePerson, animatePerson, LOOKS } from './people.js';
import { compactAshwaterContact } from './kh-cast-render.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { bump, note } from './journal.js';
import * as R from './rpg.js';
import { SITES } from './khland.js';
import { roots } from './world.js';
import { claimGround } from './vehicle-state.js';
import './kharuun-catalog.js';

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

function npc(id, pos, yaw) {
  const g = makePerson(LOOKS[id] || LOOK[id] || LOOKS.rebel); g.position.copy(pos); g.rotation.y = yaw;
  return { id, group: g, pos: pos.clone(), yaw, a: {}, releaseRender: compactAshwaterContact(g) };
}

// ---------------------------------------------------------------- the mission, "The Dry Line"
function missionText(step) {
  return [
    null,
    'Speak to Juno Karsh at Ashwater\'s gate; arrange transport to the feed line.',
    'Take the Dustrunner to the Broken Back. Recover access to Ashwater\'s flow coupling.',
    'Go to the Condenser Mast. Decide how Ashwater\'s diverted water is recorded.',
    'Return to Warden Hadda Roun at the Ashwater well with your decision.',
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
    G.credits += 600; audio.sfx('win'); R.addXp(R.XP.job, 'job'); note('The feed pipe at Ashwater runs again. '+(F.choice==='cut'?'The Dominion meter was removed openly; longer-term terms remain unsettled.':'The allocation remains concealed in the Dominion ledger; longer-term terms remain unsettled.')); bump('time', 0);
    say(R.stand('traders', 6), 'good'); G.api.save();
  }
  function startWreckFight() {
    const pts = [[SITES.wreck.x - 3, SITES.wreck.z + 14], [SITES.wreck.x + 4, SITES.wreck.z + 17], [SITES.wreck.x - 9, SITES.wreck.z + 20]].map(([x, z]) => ({ x, y: 0, z: z + 1 }));
    const ents = G.api.spawnTroops('thug', 'pirate', pts, { alert: true });
    for (const e of ents) e.khTag = 'wreck'; spawned.push(...ents);
  }
  function meterChoice() {
    choose('Condenser Mast', '', 'The meter claims the whole district\'s water on the Dominion ledger. Remove it openly and the authorities will know the allocation has changed; conceal the allocation and Ashwater can fill its cistern, but its public record stays false. Hadda has left this decision to you.', [
      { t: 'Cut it loose', note: 'Public refusal; authorities will know', f: later(() => {
        const pts = [[SITES.mast.x + 10, SITES.mast.z + 6], [SITES.mast.x + 4, SITES.mast.z + 10]].map(([x, z]) => ({ x, y: 0, z }));
        const ents = G.api.spawnTroops('trooper', 'dominion', pts, { alert: true }); for (const e of ents) { e.khTag = 'mast'; e.angry = true; } spawned.push(...ents);
        G.api.addHeat?.(0); F.choice = 'cut'; say('The allocation is no longer reported by the Dominion meter. Its removal is public.', 'bad');
      }) },
      { t: 'Rig it to read dry', note: 'Concealed allocation; false public record', f: later(() => { F.choice = 'rigged'; say('The ledger will still report Ashwater dry. Keep the distinction between that record and the water itself.', 'good'); audio.sfx('pickup'); }) },
    ]);
  }
  function explainWater() {
    choose('Warden Hadda Roun', 'Well-keeper', 'The well is a shared cistern, not a spring. Our problem is access to the feed line today; the Wells may still have a legitimate claim on future deliveries. All I ask of you is to distinguish the immediate shortage from the question of who should keep the water account.', [{t:'Return to Hadda',f:talkHadda},leave]);
  }
  function talkHadda() {
    if (F.step >= 5) { const h = hooks.hadda?.(); return choose('Warden Hadda Roun', 'Well-keeper', (F.choice==='cut'?'The removed meter is public; we owe a public account. ':'The old ledger still says dry; we need honest terms. ')+(h?.text || 'The cistern is filling. That gives us time to settle where next season\'s water comes from.'), [...(h?.opts || []), ...missionCueOption('hadda',G), leave]); }
    if (F.step === 4) {
      choose('Warden Hadda Roun', 'Well-keeper', F.choice === 'cut' ? 'You removed the meter openly. People can see the water is ours to use today. An official will ask why the accounting stopped, and I will answer for the town. That was the risk you chose; nobody should mistake it for a permanent water right.' : 'You kept the allocation out of the public ledger. The cistern fills while its paperwork says dry. That buys us time, but I cannot ask another settlement to trust a reading I know is false. Next season we need terms we can acknowledge.', [
        { t: 'For the trouble', f: later(() => { F.step = 5; reward(); G.api.metricMission?.('complete','kharuun-main-1'); }) },
      ]); return;
    }
    if (F.step === 0) { const slotFlags=G.flags; choose('Warden Hadda Roun', 'Well-keeper', 'The cistern has not risen past a third in two years. When a hauler\'s family comes to the well, I count their cups against tomorrow\'s deliveries. Somewhere beyond the gate the feed line is losing water. I can keep the old equipment running, but I cannot leave the well. Will you look for the missing water?', [
      { t: 'What do you need?', f: later(() => {
        if (slotFlags !== G.flags || G.flags.kharuun !== F || F.step !== 0 || G.zone !== 'kharuun' || G.mode !== 'foot' || G.prologueActive || !G.player?.alive || hadda.group.parent !== roots.kharuun) return;
        const pos = G.api.playerPos(); if (!pos || pos.distanceTo(hadda.pos) > 4.2) return;
        F.step = 1; G.api.metricMission?.('start','kharuun-main-1'); G.api.save(); choose('Warden Hadda Roun', 'Well-keeper', 'Juno has a Dustrunner behind Ashwater\'s gate. She knows the Broken Back coupling. Ask her for transport, and bring a true account of what happens to our feed line.', [leave]); }) },
      {t:'Why is water scarce?',f:explainWater},leave]); return; }
    choose('Warden Hadda Roun', 'Well-keeper', 'The cistern has not changed yet. Juno will help you reach the Broken Back; later I will need your account of the mast, not a guess about who owns all the water.', [leave]);
  }
  function talkJuno() {
    // Add the yard services without altering the established story lines.
    const yard = () => [...(hooks.juno?.() || []), leave];
    if (F.step === 1) { choose('Juno Karsh', 'Skiff mechanic', 'Hadda sent you? Then the well is worse than I thought. The Broken Back coupling is older than the wreck. I can lend you what I have built. Bring back a reading worth the load, not promises about a whole new water system.', [
      { t: 'She said you had something faster than legs', f: later(() => { F.step = 2; F.rover = true; claimGround(G.flags, 'kharuun', 'dustrunner', 'rover'); say('Juno waves a wrench at the dusty shape under a tarp.', 'good'); say('A Dustrunner is yours. Mind the ridgeline past the wreck, it eats axles.', 'good'); G.api.save(); }) },
      ...yard()]); return; }
    if (F.step >= 2 && F.step < 3) return choose('Juno Karsh', 'Skiff mechanic', 'The Broken Back is your first stop; the feed coupling needs to be accessible before Hadda can understand the meter farther along.', yard());
    if (F.step === 3) return choose('Juno Karsh', 'Skiff mechanic', 'The coupling is clear. At the mast you will see how the Dominion tracks our district\'s feed line. Think about who will have to defend the account when you come back.', yard());
    if (F.step >= 4) return choose('Juno Karsh', 'Skiff mechanic', 'Runs well, does it? Built the undercarriage from shuttle parts. Hadda still needs a water arrangement that lasts longer than my old Dustrunner.', yard());
    choose('Juno Karsh', 'Skiff mechanic', 'Half of Ashwater\'s machines are held together with the other half. Mine included.', yard());
  }
  function talkNim() {
    choose('Nim Tarry', 'Tarry\'s Counter', G.credits > 0 ? 'Prices are fair out here, because the alternative is nobody buying anything ever again.' : 'Credits thin on the ground? They usually are, this far from Veyra.', [
      { t: 'Browse wares', f: later(() => G.api.shop('nim')) },
      { t: 'How is business?', f: later(() => say(F.step >= 5 ? 'Better now the cistern is filling. Families can spend on repairs again instead of saving every credit for the next water shipment.' : 'Slow. A customer chooses between repairing a skiff and keeping water for the trip. Until the cistern fills, I cannot plan my own next delivery.')) },
      leave]);
  }
  hadda.f = talkHadda; juno.f = talkJuno; nim.f = talkNim;

  return {
    cast,
    handles: cast.map(n => {
      const [name, role] = n === hadda ? ['Warden Hadda Roun', 'Water warden']
        : n === juno ? ['Juno Karsh', 'Skiff mechanic'] : ['Nim Tarry', 'Merchant'];
      return G.api.interact({ zone: 'kharuun', pos: n.pos, r: 3.3, label: 'Talk to ' + name,
        f: n.f, mapNpc: { id: n.id, name, role } });
    }),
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
