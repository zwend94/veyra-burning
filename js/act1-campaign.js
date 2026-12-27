// Narrative and mission additions to the existing Act I. Content uses the
// production mission factories, shared registration and RPG APIs.
import { G, V3 } from './core.js';
import { campaignTools } from './veyra-campaign-tools.js';
import * as R from './rpg.js';
import * as Rel from './relations.js';
import { note, unlock } from './journal.js';
import { revisedAct1, act1NeedsBlade } from './act1-state.js';
import { ACT1_DUELISTS } from './act1-canon.js';

Rel.registerContact('tollo', 'Tollo', 'Veyra');
Rel.registerContact('ilse', 'Keeper Ilse', 'Veyra');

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
  // Keep an encounter tied to the actual deck, not a nearby exterior
  // coordinates. Despawning, departing or dying never counts as victory.
  function dockDuel(role, place, key, flag, lead, ending) {
    const def = ACT1_DUELISTS[role], target=()=>G.api.place(place)?.spots?.[key];
    const near=r=>G.zone==='space' && G.api.onFoot() && G.api.dockedAt()===place && target() && G.api.playerPos().distanceTo(target())<r;
    const k=step('Face '+def.name, {
      cp:true,hot:true,
      marker:()=>({zone:'space',pos:(G.api.dockedAt()===place && target()) || G.api.place(place)?.pos || G.api.playerPos(),label:def.name}),
      sub:s=>s.d.foe?.alive?(s.d.second?'Second stance · ':'')+Math.ceil(s.d.foe.hull)+' resolve':'',
      tick(s,b) {
        if(state()[flag])return true;
        if(!near(55) || s.d.foe?.removed){if(s.d.foe){b.clear();s.d.foe=null;s.d.second=false;}return false;}
        if(!s.d.foe){if(!near(30))return false; s.d.foe=b.troops('duelist','dominion',[target()],{rank:0,act1Role:role,name:def.name})[0];if(s.d.foe)G.api.radio(def.name,lead);return false;}
        const foe=s.d.foe;
        if(def.second && foe.alive && !s.d.second && foe.hull<=foe.hullMax*.5) {
          s.d.second=true; Object.assign(foe.duel,def.second); foe.duel.open=Math.max(foe.duel.open||0,1.5);
          G.api.radio(def.name,'The Measure has only one answer. I cannot afford to miss it again.');
          toast('Fen changes stance. Open guard, quicker cadence.','info');
        }
        if(foe.alive)return false;
        state()[flag]=1; note(ending); G.api.save(); return true;
      }
    });
    k.fight=true; return k;
  }
  function examiner() {
    return dockDuel('examiner','patience','act1Examiner','hunter',
      'By the Vow of the Measure, those haulers were impounded. You delivered people without receipts. Lord Malek wants the record corrected.',
      'Examiner Renn fell. The refugee manifests are still with Deke. A private Dominion order calls itself the Vow of the Measure.');
  }
  function sanctuary() {
    const training=tools.at('tacet','act1Training'), bowl=tools.at('tacet','act1Bowl'), archive=tools.at('tacet','act1Archive');
    return [
      step('Speak with Keeper Ilse in Tacet House',{cp:true,talk:'ilse',marker:()=>npcMark('ilse','Keeper Ilse'),onTalk:s=>converse([['Keeper Ilse','A seal came here from the lord who now calls himself Malek. He trained once to wait for a sound to finish. Now his order asks that every archive record exactly the same sound. Read ours before it is audited.','I will listen.']],()=>{s.done=true;})}),
      tools.resonance('Sound a Tacet training post with Push',training,'push',state,'sanctuaryPush','One post rings. The next does not. The archive preserves failed observations too.'),
      tools.resonance('Face the sounding bowl and call its loose tone with Pull',bowl,'pull',state,'sanctuaryPull','A low note travels across the bowl. The two observations disagree; neither explains the Hush.'),
      tools.decide('Decide how the Tacet fragment should be kept',archive,'Keeper Ilse',
       'There are two records of the same ordinary rainstorm, preserved by two Listeners. One heard a note; the other heard nothing. Keep both in our custody, or offer both readings to travelling scholars? Neither is a verdict.',
       state,'sanctuary',()=>[
        {id:'custody',label:'Keep both readings in Tacet custody',note:'Protect the quiet archive',effect:()=>{Rel.nudge('ilse',12,'act1:sanctuary');R.lean(3,'Tacet custody');G.api.save();},line:'Both records remain in the care of Tacet House.'},
        {id:'shared',label:'Share both readings with independent scholars',note:'Protect disagreement',effect:()=>{Rel.nudge('ilse',8,'act1:sanctuary');R.lean(4,'Open inquiry');G.api.save();},line:'Both accounts are available for study, without declaring either true.'}
       ]),
    ];
  }
  function wrap(chapter, list) {
    if (!revisedAct1(G.flags)) return list;
    const out = list.slice(), nest = (index, key, extra) => {
      out[index] = stages([out[index], ...extra], key, { state });
    };
    if(chapter===0) nest(3,'awakeningStep',[awaken(),firstPush()]);
    if(chapter===1) nest(3,'bladeStep',[bladeGate()]);
    if(chapter===2) nest(2,'mentorStep',[mentor()]);
    if(chapter===3) nest(2,'hunterStep',[examiner()]);
    if(chapter===4) nest(4,'sanctuaryStep',sanctuary());
    return out;
  }
  return { wrap };
}
