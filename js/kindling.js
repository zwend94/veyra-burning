// The Kindling storyline, "After the Lid" (docs/LIVING_RPG.md): four jobs, each with more than one way
// through, and an ending that stays. Opens to Kindling members after chapter four. missions.js hands in
// its step factories. State is G.flags.arc.kin: { at: missions done, pick: {}, end, heard }.
import { G } from './core.js';
import * as F from './factions.js';
import * as Rel from './relations.js';
import * as R from './rpg.js';
import * as Checks from './checks.js';
import { grant, spend } from './commerce.js';
import { CODEX, unlock } from './journal.js';
import { spots, visit } from './factionlife.js';

export const TITLES = ['Quiet Exit', 'The Commander\'s Arithmetic', 'The Runner', 'After the Lid'];
const GIVER = [['tamsin'], ['varro'], ['tamsin'], ['tamsin', 'varro']];
export const ENDS = ['council', 'command', 'accord'];
const BRIBE = 300;

// a damaged record (a number or text where a table belongs) reads and writes as a fresh one
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
export const progress = () => {
  const k = plain(G.flags.arc?.kin) ? G.flags.arc.kin : {};
  return { at: Number.isInteger(k.at) ? Math.max(0, Math.min(4, k.at)) : 0, end: ENDS.includes(k.end) ? k.end : null, pick: plain(k.pick) ? k.pick : {}, heard: !!k.heard };
};
const write = () => {
  if (!plain(G.flags.arc)) G.flags.arc = {};
  const a = G.flags.arc; if (!plain(a.kin)) a.kin = { at: 0 }; if (!plain(a.kin.pick)) a.kin.pick = {};
  return a.kin;
};
export const isOpen = () => F.rankOf('kindling') > 0 && (G.story || 0) >= 4;

// ---------------------------------------------------------------- what stays afterwards
const END_REWARD = {
  council: { credits: 1500, items: [['medkit', 4], ['repair_kit', 2]] },
  command: { credits: 1500, items: [['missile_pod', 3], ['targeter_mod', 1]] },
  accord: { credits: 1500, items: [['clean_papers', 2], ['founding_coin', 1]] },
};
const EPILOGUE = {
  council: ['The council of cells', 'The Kindling answer to a table of dock clerks, growers and pilots who argue until the soup is cold. It is slow. Tamsin says slow is the point.'],
  command: ['The command', 'Commander Varro speaks for the Kindling. Things happen the day they are decided. Who decides them is not a question anybody has time for.'],
  accord: ['The accord', 'Cells keep the city and the carrier keeps the sky, with the stallholders of the market as witnesses. Nobody got all they wanted. All three signed.'],
};
for (const [k, [title, text]] of Object.entries(EPILOGUE)) CODEX[`arc_${k}`] = { id: `arc_${k}`, cat: 'factions', title, text };

const GREET = {
  council: { tamsin: 'Meetings. You did this to me. Sit down, there is soup.', varro: 'The council wishes to know why I need missiles. In writing. I blame you, fondly.', deke: 'I now fill in a form to leave the hangar. A form.' },
  command: { tamsin: 'Orders came down this morning. Short ones. I am getting used to them, which I dislike.', varro: 'Pilot. You gave me the whole of it. I intend to deserve that.', deke: 'Skipper runs the lot now. Never been so well supplied or so tired.' },
  accord: { tamsin: 'Still standing, all of it. I did not think we could. Do not tell her I said so.', varro: 'I have a sky and she has a city, and we take tea. It is unnerving.', deke: 'Two bosses, one Accord, and they both like you. Watch yourself.', ngozi: 'Witness to the Accord. The market has framed it and put a price on the frame.' },
};
const STREET = {
  council: ['The cells vote on everything now. My stair has a delegate. My stair.', 'Council says the soup stays. I voted for the soup.'],
  command: ['The Commander says the lifts run on time now. They do. Nobody asks what else does.', 'Amber patrols on the walkways. Polite ones. So far.'],
  accord: ['City to the cells, sky to the carrier. My mother says it will last a year. She said that last year.', 'They say you were in the room when the Accord was made. Was there food?'],
};
const CARGO_TALK = { burn: 'Keelside was waiting on pump parts that never came. Somebody burned the hauler, they say.', take: 'Somebody flew Keelside its pump parts in past the guns. Water on the fourth stair again.' };

// ---------------------------------------------------------------- the four jobs
export function createKindlingArc(H) {
  const { step, kill, landAt, loseHeat, converse, choose, toast, later, worth, posOf, off, gone, npcMark, makeJob, offerJob, uiOpen } = H;
  const say = pages => converse(pages);
  const rel = (who, n, key) => { const now = Rel.nudge(who, n, key); if (now) toast(`${who === 'tamsin' ? 'Tamsin' : who === 'deke' ? 'Deke' : 'Moth'}: ${Rel.STAGE_NAME[now].toLowerCase()}`, now === 'estranged' ? 'bad' : 'good'); };
  const stand = (f, n) => { const t = R.stand(f, n); if (t) toast(t, n > 0 ? 'good' : 'bad'); };
  const enemy = () => (G.flags.won ? 'pirate' : 'dominion'); // after the Meridian, the holdouts
  const pickOf = k => write().pick[k];

  // a fight that is only there when `when` says so
  const only = (when, k) => { const t = k.tick; k.tick = dt => !when() || t(dt); return k; };
  const squad = (text, at, looks, n, faction, label) => {
    const k = kill(text, { cp: true, zone: 'city', range: 150, at: () => at[0], label,
      spawn: b => b.troops(looks, faction(), Array.from({ length: n }, (_, i) => at[i % at.length])) });
    // the marker stays on somebody still standing, so a straggler can be found
    k.marker = () => ({ zone: 'city', pos: k.d?.foes?.find(e => e.alive)?.pos || at[0], label });
    return k;
  };
  // something in the world the player walks up to and is asked about; done once an answer is given
  const ask = (text, at, label, prompt, key, who, sub, line, options) => step(text, {
    cp: true, marker: () => ({ zone: 'city', pos: at, label }),
    start: (s, b) => {
      delete write().pick[key];
      b.interact({ zone: 'city', pos: at, label: prompt, r: 3, f: () => choose(who, sub, line(), [
        ...options().map(o => ({ t: o.t, note: o.note, off: o.off, f: later(() => { if (o.go && o.go() === false) return; write().pick[key] = o.id; s.done = true; }) })),
        { t: 'Not yet', f: later() }]) });
    },
  });
  const report = (text, who, pages) => step(text, { cp: true, talk: who, marker: () => npcMark(who), onTalk: s => converse(pages(), () => { s.done = true; }) });
  const near = (id, seedR, n) => { const [a] = spots(id, seedR, 1), all = spots(id, () => 0, 80); return all.sort((p, q) => p.distanceTo(a) - q.distanceTo(a)).slice(0, n); };

  const job = (n, title, base, dist, desc, steps, win) => ({ title, reward: worth(base, dist), xp: 220, desc, steps, faction: 'kindling',
    win: () => {
      const k = write(); if (k.at >= n) return; // paid once: a mission already counted changes nothing again
      k.at = n; F.serve('kindling'); win(k); G.api.save();
    } });

  const jobs = {
    fac_kin1(r) {
      const desk = spots('court', r, 1)[0], guards = near('court', r, 4);
      return job(1, TITLES[0], 300, 1200, 'The Orrins, a dock family, go onto the Dominion\'s subject list at the next filing. Stop the filing and bring them down to the Sump.', () => [
        landAt('court', 'Set down at Sovereign Court', { cp: true }),
        ask('Find the filing clerk', desk, 'Filing clerk', 'Speak to the clerk', 'quiet', 'Filing clerk', 'Sovereign Court',
          () => (G.flags.won ? 'The office that asked for this list is gone. The list is not. Somebody still collects it, and I still get paid.' : 'I file what I am handed. Five names, one family, end of day. What do you want.'),
          () => {
            const smooth = R.active('sway') || F.standing('traders') >= 10 || R.hasSpec('hush');
            return [
              { id: 'talk', t: 'Talk them out of filing it', note: smooth ? 'Nobody is hurt, nobody is paid' : 'Needs Sway, Traders 10 or a Hush specialist', off: !smooth },
              { id: 'pay', t: `Pay to lose the page (${BRIBE} cr)`, off: G.credits < BRIBE, go: () => spend(BRIBE) },
              { id: 'fight', t: 'Take the file by force', note: 'The Court will answer', go: () => { G.api.addHeat(1.5); } }];
          }),
        only(() => pickOf('quiet') === 'fight', squad('Get through the Court guards', guards, ['trooper', 'trooper', 'marksman', 'trooper'], 4, enemy, 'Court guards')),
        landAt('sump', 'Fly the family down to the Sump', { cp: true }),
        report('Tell Tamsin they are out', 'tamsin', () => [
          ['Tamsin', { talk: 'No shots, no receipt. You talked a clerk out of paperwork. I did not know that could be done.', pay: 'You paid them. Fine. Money is quieter than anything you carry.', fight: 'The Orrins are alive. So is every story about how loud you were about it.' }[pickOf('quiet')] || 'They are out.', 'Are they all right?'],
          ['Tamsin', 'The little one asked whether the Sump always smells like that. So yes.', 'Good.']]),
      ], k => {
        const how = k.pick.quiet;
        if (how === 'fight') { rel('tamsin', -4, 'kin1'); stand('dominion', -6); } else rel('tamsin', how === 'talk' ? 10 : 6, 'kin1');
        G.api.radio('Varro', 'Tamsin tells me you can do quiet. Come up to the Long Patience. I have something that is not.');
      });
    },

    fac_kin2(r) {
      const a = () => off(posOf('cinder'), 500, 100, 300), seed = r();
      const taken = () => pickOf('cargo') === 'take';
      return job(2, TITLES[1], 700, 2000, 'A hauler leaves Cinder carrying pump parts for Keelside and munitions for the Dominion, in the same hold. Varro wants it stopped.', () => [
        step('Strip the hauler\'s escort, then decide', {
          cp: true, marker: () => ({ zone: 'space', pos: a(), label: 'Munitions hauler' }),
          start: () => { const k = write(); delete k.pick.cargo; delete k.pick.gone; delete k.pick.slip; },
          tick: (s, b) => {
            if (G.zone !== 'space') { s.d = {}; return false; } // leaving is not winning
            if (!s.d.foes) {
              if (G.api.playerPos().distanceTo(a()) > 1200) return false;
              // a hired crew flies it: no lock and no enemy of anybody until somebody decides what it is
              s.d.hauler = b.ships('freighter', 'civil', 1, a(), { name: 'Munitions hauler', passive: true });
              s.d.foes = b.ships('lancet', enemy(), 3, off(a(), 120, 40, 90), { spread: 110 });
            }
            // taken away unbeaten by a trip to Kharuun (its clock stops there): start the fight again
            if ([...s.d.foes, ...s.d.hauler].some(e => e.removed)) { b.clear(); s.d = {}; return false; }
            // shot down before anybody decided: that was the decision
            if (gone(s.d.hauler)) { write().pick.cargo = 'burn'; write().pick.gone = true; G.api.radio('Commander Varro', 'That was the hauler. So it burns. Come home when the sky is clear.'); return true; }
            if (s.d.foes.some(e => e.alive) || uiOpen() || (s.d.asked && s.t - s.d.asked < 4)) return false;
            s.d.asked = s.t; const slip = R.hasSpec('pilot');
            choose('Commander Varro', 'Open channel', 'Escort is down. Burn it where it sits. Or, if you must, bring it in, and you will be slow and they will know.', [
              { t: 'Burn it', note: 'Quick. Keelside goes without its pumps', f: later(() => { write().pick.cargo = 'burn'; s.done = true; }) },
              { t: 'Take it to Keelside', note: slip ? 'You know a lane they do not watch' : 'They will send gunships', f: later(() => { write().pick.cargo = 'take'; write().pick.slip = slip; s.done = true; }) }]);
            return false;
          },
        }),
        only(() => !taken() && !pickOf('gone'), kill('Burn the hauler', { cp: true, zone: 'space', range: 1400, at: a, label: 'Munitions hauler', spawn: b => b.ships('freighter', enemy(), 1, a(), { name: 'Munitions hauler', passive: true }) })),
        only(() => taken() && !pickOf('slip'), kill('Hold off the gunships', { cp: true, zone: 'space', range: 1600, at: a, label: 'Gunships', spawn: b => b.ships('halberd', enemy(), 2, off(a(), -300 - seed * 100, 120, 250), { spread: 130 }) })),
        step('Set the pump parts down at Keelside', { cp: true, marker: () => (taken() ? { zone: 'city', pos: posOf('keelside'), label: 'Keelside' } : null), tick: () => !taken() || G.api.dockedAt() === 'keelside' }),
        report('Report to Varro', 'varro', () => (taken() ? [
          ['Varro', 'You brought them the pumps. And me the crates. And a day of every scanner on this side of the planet.', 'Keelside has water.'],
          ['Varro', 'So it does. Tamsin has already sent me a message with no words in it. Only a soup.', 'That sounds like her.']] : [
          ['Varro', 'Clean. Not one round of that reaches a barrel. That is the arithmetic.', 'And Keelside?'],
          ['Varro', 'Keelside carries buckets for a season. I did not say I liked the sum.', 'No.']])),
      ], k => {
        if (k.pick.cargo === 'take') { rel('tamsin', 8, 'kin2'); stand('traders', 4); stand('dominion', -4); } else { rel('tamsin', -8, 'kin2'); stand('dominion', -6); }
        G.api.radio('Tamsin', 'When you are down. One of my runners has been making friends.');
      });
    },

    fac_kin3(r) {
      const drops = spots('sump', r, 2), watch = near('sump', r, 3), lair = spots('sump', r, 1)[0];
      return job(3, TITLES[2], 450, 1200, 'A cell runner has been selling names to Inspector Hale. Find out who is collecting, and then decide what happens to the runner.', () => [
        landAt('sump', 'Set down in the Sump', { cp: true }),
        visit(step, 'Check the two dead drops', 'Drop', 'Open the drop', drops, { cp: true }),
        squad('Somebody is watching the drop', watch, ['thug', 'thug', 'marksman'], 3, () => 'pirate', 'Watchers'),
        ask('Face the runner', lair, 'The runner', 'Speak to the runner', 'runner', 'The runner', 'A Kindling courier',
          () => 'Hale had my brother\'s file open on his desk. What was I going to do, say no thank you? Go on. Say what you are.',
          () => {
            const turn = R.active('sway') || R.hasSpec('gunhand') || Rel.atLeast('tamsin', 'ally');
            return [
              { id: 'varro', t: 'They go to Varro', note: 'The leak ends. So does the runner\'s life in the city' },
              { id: 'tamsin', t: 'Let Tamsin handle it', note: 'Out of the cells, out of danger' },
              { id: 'turn', t: 'Turn them: Hale hears what we choose', note: turn ? 'A risk that may pay later' : 'Needs Sway, a Gunhand specialist or Tamsin\'s trust', off: !turn }];
          }),
        report('Tell Tamsin what you did', 'tamsin', () => [
          ['Tamsin', { varro: 'The carrier has them. Varro will be correct about it. She is always so correct.', tamsin: 'I put them on a night barge with their brother\'s coat and no names. It is what I would want.', turn: 'So our leak now leaks what we pour into them. If Hale smells it, they die. You know that?' }[pickOf('runner')] || 'It is done.', 'I know.'],
          ['Tamsin', 'One more thing is coming and it is large. Varro and I are not agreed about what happens after it.', 'When are you ever?']]),
      ], k => {
        const how = k.pick.runner;
        rel('tamsin', how === 'varro' ? -6 : how === 'tamsin' ? 8 : 4, 'kin3');
        G.api.radio('Varro', 'We know where the names are kept. See Tamsin, or see me. After tonight somebody has to speak for all of us.');
      });
    },

    fac_kin4(r) {
      const desk = spots('court', r, 1)[0], first = near('court', r, 4), second = near('court', r, 5);
      const turned = () => write().pick.runner === 'turn';
      return job(4, TITLES[3], 900, 1200, G.flags.won ? 'The office is gone and its holdouts still keep the list of names. Take it from them, then settle who speaks for the Kindling.' : 'Raid the liaison office, take the list of Kindling names before it is filed, then settle who speaks for the Kindling.', () => [
        landAt('court', 'Set down at Sovereign Court', { cp: true }),
        squad(turned() ? 'Hale was told the wrong door. Take the thin guard' : 'Break the guard on the records door', first, turned() || R.hasSpec('blade') ? ['trooper', 'trooper', 'bulwark'] : ['bulwark', 'trooper', 'marksman', 'bulwark', 'trooper'], turned() || R.hasSpec('blade') ? 3 : 5, enemy, 'Records guard'),
        step('Pull the names', { cp: true, marker: () => ({ zone: 'city', pos: desk, label: 'Records' }), start: (s, b) => { const h = b.interact({ zone: 'city', pos: desk, label: 'Take the records', r: 3, f: () => { h.remove(); G.api.addHeat(1.5); s.done = true; } }); } }),
        squad('The response has arrived', second, ['trooper', 'marksman', 'trooper', 'wisp'], turned() ? 3 : 5, enemy, 'Response'),
        loseHeat('Get the names clear', { cp: true }),
        step('Settle who speaks for the Kindling: talk to Tamsin', {
          cp: true, talk: 'tamsin', marker: () => npcMark('tamsin'),
          onTalk: s => converse([
            ['Tamsin', 'Every name is in the stove. Varro is on the channel. She wants one voice for the Kindling and she wants it to be hers.', 'And you?'],
            ['Varro', 'A war needs an order given once. A table of twelve gives it twelve times, late.', 'Tamsin?'],
            ['Tamsin', 'A city that only learns to take orders will take them from anyone. They are both listening, pilot. Who speaks?']], () => {
            const trusted = Rel.atLeast('tamsin', 'friend') && (F.rankOf('kindling') >= 3 || F.standing('traders') >= 15);
            choose('Tamsin', 'Who speaks for the Kindling', 'Say it once.', [
              { t: 'A council of the cells', note: 'Tamsin\'s way', f: later(() => { write().pick.end = 'council'; s.done = true; }) },
              { t: 'Commander Varro', note: 'One voice', f: later(() => { write().pick.end = 'command'; s.done = true; }) },
              { t: 'An accord between them', note: trusted ? 'City to the cells, sky to the carrier' : 'Needs Tamsin as a friend, and rank three or Traders 15', off: !trusted, f: later(() => { write().pick.end = 'accord'; s.done = true; }) },
              { t: 'Give me a moment', f: later() }]);
          }),
        }),
      ], k => {
        k.end = ENDS.includes(k.pick.end) ? k.pick.end : 'council';
        rel('tamsin', { council: 12, command: -10, accord: 10 }[k.end], 'kin4');
        rel('deke', k.end === 'council' ? -4 : 10, 'kin4');
        const got = grant(END_REWARD[k.end], 'arc:kin'); if (got.ok && got.got.length) toast(`Received: ${got.got.join(', ')}`, 'good');
        unlock(`arc_${k.end}`);
      });
    },
  };
  const deeds = { fac_kin1: [0, ['kindling', 8]], fac_kin2: [0, ['kindling', 8]], fac_kin3: [0, ['kindling', 8]], fac_kin4: [0, ['kindling', 12]] };

  // menu rows for Tamsin and Varro
  function services(id, busy) {
    const p = progress(); if (!isOpen() || p.end || (id !== 'tamsin' && id !== 'varro')) return [];
    if (id === 'tamsin' && Rel.stage('tamsin') === 'estranged') return [];
    const n = p.at, name = id === 'tamsin' ? 'Tamsin' : 'Commander Varro';
    if (!GIVER[n]) return [];
    if (GIVER[n].includes(id)) return [{ t: TITLES[n], note: `After the Lid: ${n + 1} of 4`, off: busy, f: later(() => offerJob(name, 'After the Lid', '', makeJob(`fac_kin${n + 1}`))) }];
    return [{ t: id === 'tamsin' ? 'What does the Commander want?' : 'What is Tamsin working on?', f: later(() => say([[name, id === 'tamsin' ? 'Ask her. Long Patience. Wipe your boots.' : 'Something small and careful, on Halden. Go and ask.', 'I will.']])) }];
  }
  // once, when the arc opens
  function update(quiet) {
    if (quiet || !isOpen() || progress().heard || progress().at) return;
    write().heard = 1; G.api.radio('Tamsin', 'Come by the booth when you can. I have a family to move, quietly, and not much time.'); G.api.save();
  }
  const greet = npc => GREET[progress().end]?.[npc] || null;
  function talk(place) {
    const p = progress(), out = [];
    if (place === 'keelside' && p.at >= 2 && CARGO_TALK[p.pick.cargo]) out.push(CARGO_TALK[p.pick.cargo]);
    if (p.end) out.push(...STREET[p.end]);
    return out;
  }
  return { jobs, deeds, services, update, greet, talk };
}
