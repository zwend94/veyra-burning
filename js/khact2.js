// Verdant Wells and Act 2 of The Thirsting World, "The Price of Water". Three people, one merchant and one errand with a
// choice in it. State lives in G.flags.kharuun.act2, so a save remembers it; everything spawned here is cleaned up on leave().
// Act 1 ("The Dry Line", khstory.js) hands over through `hooks`: Hadda starts this act and closes it.
import { G, V3 } from './core.js';
import { makePerson, animatePerson, LOOKS } from './people.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { bump, note } from './journal.js';
import * as R from './rpg.js';
import { SITES, WELLS } from './khland.js';
import { roots } from './world.js';
import './kharuun-catalog.js';

const LOOK = {
  ondrea: { skin: 0x8a5a3a, hair: 0xd8d0c0, hairStyle: 2, coat: 0x3f6a60, coat2: 0xe6dcc4, trousers: 0x40372e, scarf: 0xdca43a, height: 1.68, build: .92 },
  pike: { skin: 0xb07a50, hair: 0x2a2018, hairStyle: 3, coat: 0x6a5a3a, coat2: 0x8aa05a, trousers: 0x3a3226, hat: 'goggles', glove: 0x4a3a2a, height: 1.82, build: 1.05, pouches: true },
  sera: { skin: 0xc79468, hair: 0x2a2018, hairStyle: 1, coat: 0x35507a, coat2: 0xefe4c8, trousers: 0x33281e, scarf: 0xb9663e, height: 1.64, build: .9 },
};
const later = f => () => { f?.(); };
const leave = { t: 'Leave' };
const choose = (name, sub, text, opts) => ui.choose({ name, sub, text, opts });
const say = (t, k = 'info') => t && ui.toast(t, k);

function npc(id, x, z, yaw) {
  const g = makePerson(LOOKS[id] || LOOK[id] || LOOKS.rebel); g.position.set(x, 0, z); g.rotation.y = yaw; roots.kharuun.add(g);
  return { id, group: g, pos: V3(x, 0, z), yaw, a: {} };
}
const flags = () => { const F = G.flags.kharuun ||= { step: 0 }; return F.act2 ||= { step: 0 }; };

function missionText(step) {
  return [
    null,
    'Follow the east road to Verdant Wells. Speak to Ondrea Vael at the Reckoning about Ashwater\'s supply.',
    'Speak to Pike Hollin at the north-side sluice; investigate the missing canal water.',
    'Go to the north weir. Decide whether the Cinder Line leaves or shares a daily allotment.',
    'Return to Ondrea Vael at the Reckoning; present the settlement at the weir.',
    'Bring the Wells\' supply terms to Hadda Roun at the Ashwater well.',
  ][step] || null;
}

export function createAct2() {
  const A = flags(), spawned = [], tap = SITES.tap;
  let offered = false;   // the weir's question, asked once per visit; not saved, so closing it never loses it
  const C = { x: WELLS.x, z: WELLS.z };
  const ondrea = npc('ondrea', C.x + 2, C.z + 21.6, Math.PI), pike = npc('pike', C.x + 10.6, C.z - 19.2, 0), sera = npc('sera', C.x - 15, C.z - 22.4, 0);
  const cast = [ondrea, pike, sera];

  function startTapFight() {
    const pts = [[-12, -2], [-16, 6], [-9, 8], [-20, 1]].map(([dx, dz]) => ({ x: tap.x + dx, y: 0, z: tap.z + dz }));
    const ents = G.api.spawnTroops(['thug', 'marksman'], 'pirate', pts, { alert: true });
    for (const e of ents) e.khTag = 'tap'; spawned.push(...ents);
  }
  function weirChoice() {
    choose('The north weir', '', 'Dael Rook\'s Cinder Line has claimed part of the weir supply for Redscar. Pike needs a reliable flow, and Redscar needs a lawful share that the Wells can actually supply. Ondrea asked for the canal to be settled; she did not give you ownership of it.', [
      { t: 'Drive them off', note: 'Exclusive Wells supply; Redscar receives nothing', f: later(() => { A.choice = 'fight'; startTapFight(); say('They reach for their guns. So do you.', 'bad'); }) },
      { t: 'Strike a bargain', note: 'Daily Redscar allotment; Wells bears the shortage', f: later(() => {
        choose('Dael Rook', 'Cinder Line', 'My people carry water home in tanks because Redscar has no springs. Buying at the Wells means another debt to feed the same households. A bucket a day from the weir, and we stop taking the canal\'s supply ourselves. Record our names as the people who owe that agreement, not as an unclaimed diversion.', [
          { t: 'Agreed', f: later(() => { A.choice = 'deal'; say('The Cinder Line lifts the pipe from the weir. A bucket a day stays theirs.', 'good'); audio.sfx('pickup'); }) },
          { t: 'Not a drop', f: later(() => { A.choice = 'fight'; startTapFight(); say('They stop smiling.', 'bad'); }) },
        ]);
      }) },
    ]);
  }
  function reward() {
    const fight = A.choice === 'fight';
    G.credits += fight ? 700 : 450; audio.sfx('win'); R.addXp(R.XP.job, 'job'); bump('time', 0);
    say(R.stand('traders', fight ? 5 : 2), 'good'); G.api.save();
  }
  function talkOndrea() {
    const n = 'Steward Ondrea Vael', s = 'The Reckoning';
    if (A.step === 0) return choose(n, s, 'The cistern at Ashwater did not fill itself, and the Wells do not give water, they sell it. If you want to talk about that, send Warden Hadda\'s word first.', [leave]);
    if (A.step === 1) return choose(n, s, 'Hadda needs a supply that survives the season. My office maintains the channels and farms already depend on each promised bucket. Our licensed survey claims more springs than I can prove. Now the north canal is losing water. I need an honest account before I promise Ashwater a price.', [
      { t: 'Someone?', f: later(() => choose(n, s, 'Pike Hollin measures the sluice. Ask him where the north canal runs low and who is drawing water. I will pay for an exclusive Wells supply or a witnessed compromise, then discuss Ashwater\'s terms. Neither settlement will establish that my survey claim is true.', [
        { t: 'I will look into it', f: later(() => { A.step = 2; say('Pike Hollin keeps the sluice on the north side of the square.', 'good'); G.api.save(); }) }, leave])) },
      leave]);
    if (A.step === 2 || A.step === 3) return choose(n, s, 'The canal loses one bucket in four. The remaining supply has already been promised; I need Pike\'s account before I can offer any unused water.', [leave]);
    if (A.step === 4) {
      const fight = A.choice === 'fight';
      return choose(n, s, fight ? 'You returned the weir to exclusive Wells use. I can meet the existing supply commitments, but Redscar still needs water. Your work earns the larger Wells payment. It does not settle Redscar\'s claim or the licensed survey.' : 'You promised Redscar a bucket each day and preserved the canal. I must account for that from the existing supply. Your negotiated settlement earns the smaller Wells payment; the named allotment gives us a promise we can review instead of an unexplained loss.', [
        { t: 'And Ashwater?', f: later(() => { A.step = 5; reward(); choose(n, s, 'Tell Hadda the Wells will supply her cistern at an agreed price. Ashwater keeps access to the existing pipe. I will record the deliveries along with the other commitments; these are terms for water, not a title to every spring.', [{ t: 'I will tell her', f: later(() => say('Hadda is waiting at the well in Ashwater.', 'good')) }]); }) },
      ]);
    }
    choose(n, s, A.step >= 6 ? 'The Wells and Ashwater share an account of agreed deliveries. Each settlement can challenge the account; having a ledger does not prove a disputed spring exists.' : 'Hadda will want those terms in your own words.', [leave]);
  }
  function talkPike() {
    const n = 'Pike Hollin', s = 'Sluice-keeper';
    if (A.step === 2) return choose(n, s, 'The north canal leads to the weir. My measure shows the loss begins there, not at Ashwater. Redscar\'s Cinder Line uses that supply; the Wells and Redscar cannot both count the same bucket as their own. Find the weir and hear the claim.', [
      { t: 'I will go and see', f: later(() => { A.step = 3; say('The weir is at the north end of the canal.', 'good'); G.api.save(); }) }, leave]);
    if (A.step === 3) return choose(n, s, 'The north canal leads to the weir. The missing water is there; a new claim does not create a new supply.', [leave]);
    if (A.step >= 4) return choose(n, s, A.choice === 'fight' ? 'The canal is flowing again, but I still record the same dry days downstream. Redscar will need an account we can both read.' : 'There is a bucket on the weir each dawn for Redscar. I now record it as a known allotment rather than missing water. That lets me plan the rest of the flow.', [leave]);
    choose(n, s, 'Open the sluice, shut the sluice, mend the sluice. A quiet job, until it is not.', [leave]);
  }
  function talkSera() {
    choose('Sera Quillon', 'Quillon & Daughters', 'Everything here grew within a day\'s walk, and everything here costs what the water cost. Take your pick.', [
      { t: 'Browse wares', f: later(() => G.api.shop('sera')) },
      { t: 'What is the water worth?', f: later(() => say(A.step >= 5 ? 'Steady for now. A witnessed delivery lets me plan the next crop. It will take more than one fair season to repay the lost ones.' : 'A farmer is charged for each promised bucket, even if the harvest is poor. I price today\'s grain around what the next planting costs.')) },
      leave]);
  }
  ondrea.f = talkOndrea; pike.f = talkPike; sera.f = talkSera;
  const label = { ondrea: 'Steward Ondrea Vael', pike: 'Pike Hollin', sera: 'Sera Quillon' };

  return {
    cast,
    handles: cast.map(n => G.api.interact({ zone: 'kharuun', pos: n.pos, r: 3.3, label: `Talk to ${label[n.id]}`, f: n.f })),
    // what Hadda adds to her talk once the cistern is filling: begins this act, then closes it
    hadda() {
      if (A.step === 0) return { text: 'The cistern fills today, but by season\'s end we need a continuing supply. The Wells maintain the channels and can offer terms we can recognize. Ondrea Vael keeps their ledger. Bring her answer back before we make another promise.', opts: [{ t: 'Where do I find her?', f: later(() => { A.step = 1; G.api.metricMission?.('start','kharuun-main-2'); say('The Wells lie east along the road from the gate.', 'good'); G.api.save(); choose('Warden Hadda Roun', 'Well-keeper', 'Ondrea Vael, the Steward. Keep to the road: the Reckoning is the long white house on the south side of the square.', [leave]); }) }] };
      if (A.step === 5) return { text: 'You have terms from the Wells. What did you promise in our name, and whose supply will bear the cost?', opts: [{ t: 'Give her the terms', f: later(() => {
        A.step = 6; G.api.metricMission?.('complete','kharuun-main-2'); G.credits += 350; audio.sfx('win'); R.addXp(R.XP.job, 'job'); note('Verdant Wells will supply Ashwater under acknowledged terms; the disputed spring claims remain unresolved.'); bump('time', 0); G.api.save();
        choose('Warden Hadda Roun', 'Well-keeper', A.choice === 'fight' ? 'The weir\'s supply is now reserved to the Wells. Ashwater can pay for deliveries, and Redscar will remember that its request was refused. We cannot call the shortage settled for every settlement.' : 'A daily bucket for Redscar, recorded in the Wells account. I would have accepted that term too. Ashwater has its supply, and Redscar has a named promise it can ask us to review.', [{ t: 'Glad to help', f: later(() => say('Act 2 of The Thirsting World is told: the price is set, for now.', 'good')) }]);
      }) }] };
      if (A.step >= 6) return { text: A.choice==='deal'?'The Wells and Ashwater have their delivery terms; the Redscar allotment is on the account.':'The Wells and Ashwater have their delivery terms; Redscar still has no allotment under our agreement.', opts: [] };
      if (A.step >= 1) return { text: 'Ondrea Vael is at the Reckoning in Verdant Wells. The east road leads there. Bring me the agreed supply terms.', opts: [] };
      return null;
    },
    update(dt) {
      const me=G.api.playerPos();for(const n of cast){n.group.visible=!!me&&Math.hypot(n.pos.x-me.x,n.pos.z-me.z)<165;if(n.group.visible)animatePerson(n.group,{talk:performance.now()-(n.lastTalk||0)<2000?1:0},dt);}
      if (A.step === 3) {
        const p = G.api.playerPos(), d = Math.hypot(p.x - tap.x, p.z - tap.z), fight = spawned.filter(e => e.khTag === 'tap');
        if (!A.choice) { if (d > 40) offered = false; else if (d < 22 && !offered && !ui.isOpen()) { offered = true; weirChoice(); } }
        else if (A.choice === 'deal') { A.step = 4; G.api.save(); }
        else if (A.choice === 'fight') {
          // removed with hull left (the player died and the zone was cleared) is not a kill: put them back
          if (!fight.length || fight.some(e => !e.alive && e.hull > 0)) { G.api.removeEnts(fight.filter(e => e.alive)); for (const e of fight) spawned.splice(spawned.indexOf(e), 1); startTapFight(); }
          else if (fight.every(e => !e.alive)) { A.step = 4; say('The weir is clear. Back to the Reckoning.', 'good'); G.api.save(); }
        }
      }
    },
    objective() { const t = missionText(A.step); return t ? { title: 'The Price of Water', text: t } : null; },
    marker() {
      if (A.step === 1 || A.step === 4) return { pos: ondrea.pos, label: 'Steward Ondrea Vael' };
      if (A.step === 2) return { pos: pike.pos, label: 'Pike Hollin' };
      if (A.step === 3) return { pos: V3(tap.x, 0, tap.z), label: 'The north weir' };
      if (A.step === 5) return { pos: V3(SITES.warden.x, 0, SITES.warden.z), label: 'Warden Hadda Roun' };
      return null;
    },
    dispose() { for (const n of cast) n.group.removeFromParent(); G.api.removeEnts?.(spawned.filter(e => e.alive)); for (const h of this.handles) h.remove(); },
  };
}
