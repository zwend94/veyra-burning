// The City Beneath, chapter 1: "Names on the Wall". The opening chapter of the underground campaign
// (docs/UNDERGROUND_CAMPAIGN.md). Reuses the Silt, the Footings and the Undercroft; adds one survivor,
// Dannet Rove, found at the end rather than placed in the world (he is a captive, not a resident).
// Built from the step helpers missions.js passes in, like siltlife.js and deepslife.js; reaches the engine
// only through G.api. State lives in G.flags.ug (a table, listed in TABLES in js/saves.js) plus three plain
// boolean flags the merchant screen reads (G.flags.ug_kindling, ug_syndicate, ug_floor).
import { G, V3 } from './core.js';
import { LOOKS } from './people.js';
import { CODEX } from './journal.js';
import { audio } from './audio.js';
import * as R from './rpg.js';

export const UG_NAMES = { dannet: 'Dannet Rove' };
Object.assign(LOOKS, {
  dannet: { ...LOOKS.grist, species: 'human', skin: 0xb08a6a, hair: 0x3a2e24, coat: 0x4a4038, coat2: 0xffa63a, height: 1.7, build: .95 },
});
CODEX.dannet = { id: 'dannet', cat: 'people', title: 'Dannet Rove', text: 'A lamp fitter who went quiet for nine days and came back not remembering where. Something still hums in him.' };

// Dialogue for each lead: a plain, no-branch exchange (speaker, line, reply), as siltlife.js's drowned-tag job uses.
const ASK = {
  tallant: [['Odo Tallant', 'Three satchels, violet stamps, no names filled in. Whoever took them did not want the ledger to help you.', 'Who files the stamps?'],
    ['Odo Tallant', 'The Quiet Works. Dominion letterhead, the kind that never explains itself. I have kept the stub pages, if that helps.', 'It helps.']],
  dessa: [['Dessa Korl', 'The lamps went out on the nights people went missing. Not before, not after. Whoever did it needed the dark for something.', 'For what?'],
    ['Dessa Korl', 'I do not ask. I relight. But the dark always pointed south west, out past the pump shed, to Ratchet ground.', 'That is a start.']],
  lusk: [['Corvina Lusk', 'Information costs. This is cheap, as information goes: the Ratchets are paid in Dominion scrip to hold somebody there. Alive, or they would not still be holding them.', 'Paid by whom?'],
    ['Corvina Lusk', 'Scrip does not carry a name. It carries a seal. Go and look at it yourself.', 'I will.']],
};

export function createUnderground(H) {
  const { step, worth, posOf, toast, converse, choose, sway, stands, npcName, banner } = H;
  const st = () => (G.flags.ug ||= { leads: {} });
  const spotOf = (place, k) => { const s = G.api.place(place)?.spots?.[k]; return s ? V3(s.x, s.y, s.z) : posOf(place); };
  const npcOf = id => { const p = G.api.npcPos(id); return p ? V3(p.x, p.y, p.z) : posOf('silt'); };
  const mark = (pos, label) => ({ zone: 'city', pos, label });
  const ring = (c, n) => Array.from({ length: n }, (_, i) => V3(c.x + Math.cos(i * 6.283 / n) * 5, c.y, c.z + Math.sin(i * 6.283 / n) * 5));

  // One of the three leads. Skips itself on a reload if already answered, since the flag that records it
  // is the save (G.flags.ug.leads), not a step checkpoint: see CLAUDE.md's note on jobState and cp.
  const leadStep = id => step('Ask about the missing', {
    marker: () => mark(npcOf(id), npcName(id)),
    start: (s, b) => {
      if (st().leads[id]) { s.done = true; return; }
      s.d.h = b.interact({ zone: 'city', pos: npcOf(id), label: `Talk to ${npcName(id)}`, r: 3.4, f: () => {
        if (s.done) return; audio.sfx('pickup'); converse(ASK[id], () => { st().leads[id] = 1; s.done = true; });
      } });
    },
  });

  // The Ratchet yard: fight, or buy the Ratchets off with two bottles of Mabry's stout (an existing stock
  // line, footlife.js). Either way frees Dannet Rove, found inside and spoken to, not placed in the world.
  const yardStep = () => step('Reach the Ratchet yard and decide how to get Dannet out', {
    marker: () => mark(spotOf('footings', 'den'), 'Ratchet yard'),
    start: (s, b) => {
      if (st().freed) { s.done = true; return; }
      s.d.resolved = null; s.d.go = false;
      s.d.h = b.interact({ zone: 'city', pos: spotOf('footings', 'den'), label: 'Approach the yard', r: 3.4, f: () => {
        if (s.d.go) return;
        const canBribe = R.itemCount('dock_stout') >= 2;
        choose('The Ratchet yard', 'Three of them, one shed door', 'Mabry sells the stout at her stall, if the quiet way appeals. Otherwise there is the loud way.', [
          ...(canBribe ? [{ t: 'Offer them the stout (uses 2)', note: 'Calm', f: () => { R.takeItem('dock_stout', 2); sway(4); s.d.resolved = 'bribe'; s.d.go = true; toast('They take the bottles without counting them twice. The shed door is yours.', 'good'); } }] : []),
          { t: 'Go in loud', note: 'Fury', f: () => { s.d.resolved = 'fight'; s.d.go = true; } },
          { t: 'Not yet' },
        ]);
      } });
    },
    tick: (s, b) => {
      if (!s.d.go) return false;
      if (s.d.h) { s.d.h.remove(); s.d.h = null; }
      if (s.d.resolved === 'fight') {
        if (!s.d.foes) { G.api.radio('Ratchet', 'Company! Shut the gate!'); s.d.foes = b.troops(['thug', 'thug', 'baton'], 'pirate', ring(spotOf('footings', 'den'), 3)); return false; }
        if (!s.d.foes.every(e => !e.alive)) return false;
      }
      if (!st().freed) { st().freed = 1; toast('Dannet Rove, nine days gone, blinks at daylight that is not there.', 'good'); converse([['Dannet Rove', 'Lamps. I counted lamps. There are more lamps than days, or there were.', 'You are safe now.'], ['Dannet Rove', 'They asked what I heard. I told them lamps. It was not lamps. Tell Vessa it was not lamps.', 'I will tell her.']]); }
      return true;
    },
    sub: s => (s.d.resolved === 'fight' && s.d.foes ? `${s.d.foes.filter(e => e.alive).length} left` : ''),
  });

  // The decision: who holds the Registry page. Three factions, three consequences (section 8 of the design doc).
  const decideStep = () => step('Decide what becomes of the Registry page', {
    marker: () => mark(npcOf('vessa'), 'Vessa Crome'),
    start: (s, b) => {
      if (st().holder) { s.done = true; return; }
      s.d.h = b.interact({ zone: 'city', pos: npcOf('vessa'), label: 'Give Vessa your decision', r: 3.4, f: () => {
        if (s.done) return;
        choose('Vessa Crome', 'The Registry page', 'One page, one seal, and three people who would each like to be the one holding it. You are the one holding it now.', [
          { t: 'Give it to the Kindling', note: 'Calm', f: () => { st().holder = 'kindling'; G.flags.ug_kindling = 1; sway(5); stands([['kindling', 8]]); s.done = true; converse([['Vessa Crome', 'Up it goes, then. They will do something with it. Probably something loud.', 'Probably.']]); } },
          { t: 'Sell it to the Syndicate', note: 'Fury', f: () => { st().holder = 'syndicate'; G.flags.ug_syndicate = 1; sway(-4); stands([['syndicate', 8], ['traders', -3]]); s.done = true; converse([['Vessa Crome', 'Lusk will frame it. Tallant will sulk. I will pretend I never saw it.', 'Wise.']]); } },
          { t: 'Keep it on the Floor', f: () => { st().holder = 'floor'; G.flags.ug_floor = 1; stands([['traders', 10]]); s.done = true; converse([['Vessa Crome', 'Good. Let it stay down here, where the people it is about can read it.', 'That is the idea.']]); } },
        ]);
      } });
    },
  });

  const JOBS = {
    ug1() {
      return { title: 'Names on the Wall', reward: worth(260, 2200),
        desc: 'Three satchels on the belt, three names that do not add up, and a wall at the tally house that keeps growing. Somebody down here is going missing, and nobody up top has noticed.',
        steps: () => [leadStep('tallant'), leadStep('dessa'), leadStep('lusk'), yardStep(), decideStep()],
        win: () => { st().ch = 1; st().done = 1; banner('Names on the Wall', { kindling: 'The page has gone up to the Kindling.', syndicate: 'The page is in the Syndicate\'s hands.', floor: 'The page stays on the Floor.' }[st().holder] || ''); } };
    },
  };
  return { npc: {}, names: {}, deeds: { ug1: [0] }, jobs: JOBS, services: () => null, locked: () => false, ids: [] };
}
