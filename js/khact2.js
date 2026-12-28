// Verdant Wells and Act 2 of The Thirsting World, "The Price of Water". Three people, one merchant and one errand with a
// choice in it. State lives in G.flags.kharuun.act2, so a save remembers it; everything spawned here is cleaned up on leave().
// Act 1 ("The Dry Line", khstory.js) hands over through `hooks`: Hadda starts this act and closes it.
import { G, V3 } from './core.js';
import { makePerson, animatePerson, LOOKS } from './people.js';
import { registerMerchant } from './merchants.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { bump, note } from './journal.js';
import * as R from './rpg.js';
import { SITES, WELLS } from './khland.js';
import { roots } from './world.js';

const LOOK = {
  ondrea: { skin: 0x8a5a3a, hair: 0xd8d0c0, hairStyle: 2, coat: 0x3f6a60, coat2: 0xe6dcc4, trousers: 0x40372e, scarf: 0xdca43a, height: 1.68, build: .92 },
  pike: { skin: 0xb07a50, hair: 0x2a2018, hairStyle: 3, coat: 0x6a5a3a, coat2: 0x8aa05a, trousers: 0x3a3226, hat: 'goggles', glove: 0x4a3a2a, height: 1.82, build: 1.05, pouches: true },
  sera: { skin: 0xc79468, hair: 0x2a2018, hairStyle: 1, coat: 0x35507a, coat2: 0xefe4c8, trousers: 0x33281e, scarf: 0xb9663e, height: 1.64, build: .9 },
};
const later = f => () => { f?.(); };
const leave = { t: 'Leave' };
const choose = (name, sub, text, opts) => ui.choose({ name, sub, text, opts });
const say = (t, k = 'info') => t && ui.toast(t, k);

registerMerchant({ id: 'sera', who: 'sera', name: 'Quillon & Daughters', spec: 'food', place: 'wells', zone: 'kharuun', world: 'kharuun', faction: 'traders', mul: 1.0, purse: 600,
  buys: ['food', 'drink', 'medical'], stock: [['sunfruit', 8], ['steam_bun', 6], ['bitterleaf', 5], ['culvert_tea', 6], ['coag_spray', 3], ['glass_candy', 4]] });

function npc(id, x, z, yaw) {
  const g = makePerson(LOOKS[id] || LOOK[id] || LOOKS.rebel); g.position.set(x, 0, z); g.rotation.y = yaw; roots.kharuun.add(g);
  return { id, group: g, pos: V3(x, 0, z), yaw, a: {} };
}
const flags = () => { const F = G.flags.kharuun ||= { step: 0 }; return F.act2 ||= { step: 0 }; };

function missionText(step) {
  return [
    null,
    'Ride east to Verdant Wells and speak to Steward Ondrea Vael at the Reckoning.',
    'Ask Pike Hollin, at the sluice, about the north canal.',
    'Go to the weir at the end of the north canal and settle it.',
    'Report back to Steward Ondrea Vael at the Reckoning.',
    'Take the Wells\' terms back to Warden Hadda Roun in Ashwater.',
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
    choose('The north weir', '', 'Someone has bolted a pipe to the weir and run a hose to a tanker. Rust-red cloth hangs from a pole: the Cinder Line, out of Redscar. They have seen you. They have not decided what to do about it.', [
      { t: 'Drive them off', note: 'A fight, and the canal is yours again', f: later(() => { A.choice = 'fight'; startTapFight(); say('They reach for their guns. So do you.', 'bad'); }) },
      { t: 'Strike a bargain', note: 'A bucket a day for them, quiet for everyone else', f: later(() => {
        choose('Dael Rook', 'Cinder Line', 'Their foreman talks to you with his hand nowhere near his gun. "Redscar has no springs. Ondrea knows what that costs. A bucket a day, from the weir, and the canal stays whole. Take that to her, and tell her it is the cheap version."', [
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
    if (A.step === 1) return choose(n, s, 'So Hadda sends a driver to ask what water costs. Good. Nobody asks. Every spring in the Reach drains into my channels, and every other town drinks from my ledger. The price is the one thing here I can move, and I move it with care. Today someone is moving it for me.', [
      { t: 'Someone?', f: later(() => choose(n, s, 'The north canal runs dry before it reaches the weir. A pipe, a tanker, hands that do not pay. Pike Hollin keeps the sluice and knows more than I do. Find out who, and settle it, and I will talk terms for your Warden.', [
        { t: 'I will look into it', f: later(() => { A.step = 2; say('Pike Hollin keeps the sluice on the north side of the square.', 'good'); G.api.save(); }) }, leave])) },
      leave]);
    if (A.step === 2 || A.step === 3) return choose(n, s, 'The canal is losing a bucket in four, and the other three are not enough. Pike will tell you where.', [leave]);
    if (A.step === 4) {
      const fight = A.choice === 'fight';
      return choose(n, s, fight ? 'You went in with guns and came back with the weir. It will cost me a favour, now, whenever Redscar next needs a spring. Still. The canal runs, and the Wells owe you.' : 'A bucket a day. You bargained away water I will have to find elsewhere, and kept the weir whole. It is not what I would have chosen. It is not nothing.', [
        { t: 'And Ashwater?', f: later(() => { A.step = 5; reward(); choose(n, s, 'Tell Hadda this: the Wells will sell her cistern its water at a fair price, and Ashwater may keep the pipe the Dominion did not take. Whoever drinks first, I will count.', [{ t: 'I will tell her', f: later(() => say('Hadda is waiting at the well in Ashwater.', 'good')) }]); }) },
      ]);
    }
    choose(n, s, A.step >= 6 ? 'The Wells and Ashwater have a ledger between them now. That is more than most towns can say.' : 'Hadda will want those terms in your own words.', [leave]);
  }
  function talkPike() {
    const n = 'Pike Hollin', s = 'Sluice-keeper';
    if (A.step === 2) return choose(n, s, 'The canal runs north from here, seven hundred and some paces, to the weir. That is where it thins. Cinder Line, out of Redscar. They hang a red rag on the pole so we know who it is. Four of them, a tanker, and a marksman who likes the roof of the weir house.', [
      { t: 'I will go and see', f: later(() => { A.step = 3; say('The weir is at the north end of the canal.', 'good'); G.api.save(); }) }, leave]);
    if (A.step === 3) return choose(n, s, 'Keep to the canal bank and you will not miss it. Mind the marksman.', [leave]);
    if (A.step >= 4) return choose(n, s, A.choice === 'fight' ? 'Canal is running full again. Do not tell the Steward I said I was worried.' : 'There is a bucket on the weir every dawn, and nobody to guard it. I do not know whether to call it peace.', [leave]);
    choose(n, s, 'Open the sluice, shut the sluice, mend the sluice. A quiet job, until it is not.', [leave]);
  }
  function talkSera() {
    choose('Sera Quillon', 'Quillon & Daughters', 'Everything here grew within a day\'s walk, and everything here costs what the water cost. Take your pick.', [
      { t: 'Browse wares', f: later(() => G.api.shop('sera')) },
      { t: 'What is the water worth?', f: later(() => say(A.step >= 5 ? 'Steady, for now. The Steward has been smiling, which makes the rest of us nervous.' : 'More than it was last season, and it will be more next.')) },
      leave]);
  }
  ondrea.f = talkOndrea; pike.f = talkPike; sera.f = talkSera;
  const label = { ondrea: 'Steward Ondrea Vael', pike: 'Pike Hollin', sera: 'Sera Quillon' };

  return {
    cast,
    handles: cast.map(n => G.api.interact({ zone: 'kharuun', pos: n.pos, r: 3.3, label: `Talk to ${label[n.id]}`, f: n.f })),
    // what Hadda adds to her talk once the cistern is filling: begins this act, then closes it
    hadda() {
      if (A.step === 0) return { text: 'The cistern is filling, and it will drink the pipe dry by the season\'s end. The water has to come from somewhere that owns it. East, at Verdant Wells, there is a woman who counts every drop.', opts: [{ t: 'Where do I find her?', f: later(() => { A.step = 1; G.api.metricMission?.('start','kharuun-main-2'); say('The Wells lie east along the road from the gate.', 'good'); G.api.save(); choose('Warden Hadda Roun', 'Well-keeper', 'Ondrea Vael, the Steward. Keep to the road: the Reckoning is the long white house on the south side of the square.', [leave]); }) }] };
      if (A.step === 5) return { text: 'You have the Wells\' answer written on your face. Out with it.', opts: [{ t: 'Give her the terms', f: later(() => {
        A.step = 6; G.api.metricMission?.('complete','kharuun-main-2'); G.credits += 350; audio.sfx('win'); R.addXp(R.XP.job, 'job'); note('Verdant Wells will sell Ashwater its water, and every town in the Reach drinks from one ledger.'); bump('time', 0); G.api.save();
        choose('Warden Hadda Roun', 'Well-keeper', A.choice === 'fight' ? 'A weir cleared by force. Redscar will remember that. Well. Ashwater has water and a name for hiring people who finish what they start.' : 'A bucket a day to the outlaws. I would have paid it too. Ashwater has water. Redscar knows who to ask next.', [{ t: 'Glad to help', f: later(() => say('Act 2 of The Thirsting World is told: the price is set, for now.', 'good')) }]);
      }) }] };
      if (A.step >= 1) return { text: 'Ondrea Vael, at the Reckoning in Verdant Wells. Take the east road and do not argue the price at the gate.', opts: [] };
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
