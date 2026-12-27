// Narrative and mission additions to the existing Act I. Content uses the
// production mission factories, shared registration and RPG APIs.
import { G, V3 } from './core.js';
import { campaignTools } from './veyra-campaign-tools.js';
import * as R from './rpg.js';
import * as Rel from './relations.js';
import { note, unlock } from './journal.js';
import { revisedAct1, act1NeedsBlade } from './act1-state.js';

Rel.registerContact('tollo', 'Tollo', 'Veyra');

const state = () => G.flags.act1;
const lesson = choice => {
  if (state().mentor) return false;
  const id = choice === 'listen' ? 'well' : 'push', before = R.rpgState().points;
  // Exactly one grounded starter lesson: existing Learn handles the rank and
  // all prerequisites. At maximum rank the lesson remains an unspent point.
  R.rpgState().points++;
  const learned = R.learn(id).ok;
  state().mentor = choice;
  Rel.nudge('tollo', choice === 'listen' ? 12 : 8, 'act1:mentor');
  R.lean(choice === 'listen' ? 4 : -4, 'Listener lesson');
  note(learned ? `Tollo taught ${R.skill(id).name}. The lesson asked how, not who was right.` : 'Tollo left one point for the next lesson.');
  G.api.save();
  return { learned, id, remaining: R.rpgState().points, before };
};

export function createAct1(H) {
  const { step, stages, choose, converse, toast, npcMark } = H;
  const tools = campaignTools({ step, kill:H.kill, choose, converse, toast, uiOpen:H.uiOpen });
  const bowl = tools.at('canopy', 'awakeningBowl');
  const byBowl = tools.at('canopy', 'awakeningStand');
  function awaken() {
    return tools.use('Listen at the Glasshouse water bowl', byBowl, 'Linger and listen', s => {
      if (state().awake) { s.done = true; return; }
      converse([
        ['Marsh', 'Before you go, put your ear near the water. The rain clock stopped when your crate arrived. It ought to be ringing.', 'I hear something beneath it.'],
        ['Marsh', 'My mother used to say the quiet was heavier at the bottom. I never heard it myself. Do not force the answer.', 'Let the sound finish.'],
      ], () => {
        state().awake = 1; G.flags.hush = 1;
        if (G.player) G.player.focus = G.player.focusMax;
        unlock('hush'); note('At the Glasshouse bowl, the noise fell away. What answered remains unknown.');
        toast('The Hush has found you.', 'good');
        if(G.api.touch?.()) toast('Open More, then tap Push while facing the bowl.', 'info');
        G.api.radio('Marsh', 'Face the brass tongue on the rim. Ask it to move, and keep your feet where they are.');
        s.done = true;
      });
    }, { done: () => state().awake === 1 });
  }
  function firstPush() {
    const k = tools.resonance('Face the bowl’s brass tongue and Push with the Hush', bowl, 'push', state, 'firstPush', 'The brass tongue rings. Nothing else in the garden moved.');
    const tick = k.tick;
    k.tick = dt => {
      const before = state().firstPush, done = tick(dt);
      if (done && !before) G.api.radio('Marsh', 'There. You did not ask me to believe it. You let me hear it. Find the old grate at the Sump when you can.');
      return done;
    };
    return k;
  }
  function bladeGate() {
    const k = step('Follow Tollo’s calling and recover the first stillblade', {
      cp:true, marker: H.callingMarker,
      tick: () => !act1NeedsBlade(G.flags),
    });
    Object.defineProperty(k,'text',{get:()=>H.callingText() || 'Follow Tollo’s calling and recover the first stillblade'});
    k.tag = 'act1-blade-gate';
    return k;
  }
  function mentor() {
    return step('Hear the lesson Tollo left with Commander Varro', {
      cp:true, talk:'varro', marker:()=>npcMark('varro','Tollo’s lesson'),
      tick:()=>!!state().mentor,
      onTalk(s) {
        if(state().mentor){s.done=true;return;}
        choose('Tollo · recorded at the grate','A first discipline',
          'Varro agreed to play this before you went back into the sky. People keep asking me which way of attending is the right way. Patience buys room. Immediacy can close a door before someone falls through it. Both send a bill. Which lesson will you practise first?',
          [
            { t:'Listen until the other thing finishes', note:'Deep Breath · Calm tempo', f:()=>{const r=lesson('listen'); if(r){toast(r.learned?'Learned Deep Breath':'One skill point received','good');s.done=true;}} },
            { t:'Act while there is time to act', note:'Push · Fury tempo', f:()=>{const r=lesson('act');if(r){toast(r.learned?'Learned Push':'One skill point received','good');s.done=true;}} },
            { t:'Not yet' },
          ]);
      }
    });
  }
  function wrap(chapter, list) {
    if (!revisedAct1(G.flags)) return list;
    const out = list.slice(), nest = (index, key, extra) => {
      out[index] = stages([out[index], ...extra], key, { state });
    };
    if(chapter===0) nest(3,'awakeningStep',[awaken(),firstPush()]);
    if(chapter===1) nest(3,'bladeStep',[bladeGate()]);
    if(chapter===2) nest(2,'mentorStep',[mentor()]);
    return out;
  }
  return { wrap };
}
