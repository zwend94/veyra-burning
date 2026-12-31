// Narrative and mission additions to the existing Act I. Content uses the
// production mission factories, shared registration and RPG APIs.
import { G, V3 } from './core.js';
import { campaignTools } from './veyra-campaign-tools.js';
import * as R from './rpg.js';
import * as Rel from './relations.js';
import { note, unlock } from './journal.js';
import { revisedAct1, act1NeedsBlade } from './act1-state.js';
import { ACT1_DUELISTS } from './act1-canon.js';
import { mountMalek, malekFilm, MALEK_CUE, MALEK_LINES } from './act1-projection.js';
import { audio } from './audio.js';

Rel.registerContact('tollo', 'Tollo', 'Veyra');
Rel.registerContact('ilse', 'Keeper Ilse', 'Veyra');

const state = () => G.flags.act1;
// Saved choices already own their mechanical consequences. Later scenes use
// those same records, so a resumed apprentice hears the same account as before.
const mentorRecall = () => ({
  listen: 'Tollo told Varro you chose to wait for an answer. Here you can practise patience without pretending that waiting is always harmless.',
  act: 'Tollo told Varro you chose to act before the moment passed. Here you can practise urgency without mistaking certainty for permission.',
}[state()?.mentor] || 'Tollo has taught people to attend in different ways. Here, neither way excuses you from noticing what happens next.');
const archiveRecall = () => ({
  custody: 'You left the two Tacet readings with their keeper. I respect that, but a file about a person is not the same as a file about rain.',
  shared: 'You let independent scholars compare the Tacet readings. These pages name living witnesses, not anonymous observations. Sharing them has a different cost.',
}[state()?.sanctuary] || 'The Tacet records describe observations; these pages name living people. Their consent matters.');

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
          'I asked Varro to carry this recording because his crew will need you before I see you again. A patient hand can leave someone waiting for help. A hurried hand can decide for someone who never consented. Neither discipline makes you righteous. Which will you practise first?',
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
          s.d.second=true; foe.act1Phase=2; Object.assign(foe.duel,def.second); foe.duel.open=Math.max(foe.duel.open||0,1.5);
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
    return dockDuel('examiner','patience','guardAct1Examiner','hunter',
      'By the Vow of the Measure, those haulers were impounded. You delivered people without receipts. Lord Malek wants the record corrected.',
      'Examiner Renn fell. The refugee manifests are still with Deke. A private Dominion order calls itself the Vow of the Measure.');
  }
  function sanctuary() {
    const training=tools.at('tacet','act1Training'), bowl=tools.at('tacet','act1Bowl'), archive=tools.at('tacet','act1Archive');
    const entry=tools.at('tacet','act1TrainingEntry'), exit=tools.at('tacet','act1TrainingExit'), archiveEntry=tools.at('tacet','act1ArchiveEntry');
    const insideCourt=()=>G.api.playerPos().z>(entry()?.z??0)-6;
    const local=()=>G.zone==='city'&&G.api.onFoot()&&G.api.place('tacet')?.pos.distanceTo(G.api.playerPos())<150;
    // Dynamic actual doorway hints: direct pointing at the far post sent the
    // ordinary walker into a sealed-wall segment. Keep cast targets fixed.
    const guide=(k,condition,way,label)=>{
      const marker=k.marker; k.marker=()=>local()&&condition()&&way()?{zone:'city',pos:way(),label}:marker();return k;
    };
    const inRoom=(k,pred,verb,key)=>{
      const tick=k.tick;k.tick=dt=>{if(state()[key])return true;if(!local()||!pred()){k.d.cd=G.player?.[verb+'Cd']||0;return false;}return tick(dt);};
      return k;
    };
    const push=inRoom(guide(tools.resonance('Sound a Tacet training post with Push',training,'push',state,'sanctuaryPush','One post rings. The next does not. The archive preserves failed observations too.'),
      ()=>!insideCourt(),entry,'Enter the training court'),insideCourt,'push','sanctuaryPush');
    const pull=inRoom(guide(tools.resonance('Face the sounding bowl and call its loose tone with Pull',bowl,'pull',state,'sanctuaryPull','A low note travels across the bowl. The two observations disagree; neither explains the Hush.'),
      insideCourt,exit,'Return through the training door'),()=>!insideCourt(),'pull','sanctuaryPull');
    const choice=guide(tools.decide('Decide how the Tacet fragment should be kept',archive,'Keeper Ilse',
       'There are two records of the same ordinary rainstorm, preserved by two Listeners. One heard a note; the other heard nothing. Keep both in our custody, or offer both readings to travelling scholars? Neither is a verdict.',
       state,'sanctuary',()=>[
        {id:'custody',label:'Keep both readings in Tacet custody',note:'Protect the quiet archive',effect:()=>{Rel.nudge('ilse',12,'act1:sanctuary');R.lean(3,'Tacet custody');G.api.save();},line:'Both records remain in the care of Tacet House.'},
        {id:'shared',label:'Share both readings with independent scholars',note:'Protect disagreement',effect:()=>{Rel.nudge('ilse',8,'act1:sanctuary');R.lean(4,'Open inquiry');G.api.save();},line:'Both accounts are available for study, without declaring either true.'}
       ]),()=>G.api.playerPos().x<(archiveEntry()?.x??0)-4,archiveEntry,'Enter the archive wing');
    return [
      step('Speak with Keeper Ilse in Tacet House',{cp:true,talk:'ilse',marker:()=>npcMark('ilse','Keeper Ilse'),onTalk:s=>converse([['Keeper Ilse',mentorRecall(),'What happened here?'],['Keeper Ilse','Malek once studied how to leave a question unanswered. Now his Vow demands that our archive record the same answer in every hand. The threatened pages are ordinary testimony, not proof of what the Hush is. Read ours before the audit.','I will hear both accounts.']],()=>{s.done=true;})}),
      push,pull,choice,
    ];
  }
  function forbidden() {
    return step('Decide what becomes of the Court supplemental pages',{cp:true,talk:'moth',marker:()=>npcMark('moth','A second ledger'),tick:()=>!!state().evidence,
      onTalk(s){
        const decide=(choice,delta,trust,skillId,description)=>{
          if(state().evidence)return;
          state().evidence=choice; Rel.nudge('moth',trust,'act1:forbidden'); R.lean(delta,'Custody of forbidden pages');
          if(choice==='sealed')R.stand('syndicate',3);else if(choice==='witnesses')R.stand('kindling',2);else R.stand('syndicate',-2);
          R.rpgState().points++;const learned=R.learn(skillId).ok;
          note(description);toast(learned?'Study unlocked '+R.skill(skillId).name:'One skill point earned. Study the lesson when its prerequisites are met.','good');
          s.done=true;G.api.save();
        };
        choose('Moth','A second ledger',archiveRecall()+' The access codes came with a private list. The Vow calls these people unapproved observations. Their testimony matters, but the names could endanger them. We can seal the pages, give those named a redacted copy, or erase their entries while retaining the method. I need you to decide whose confidence you are asking me to keep.',
          [
            {t:'Seal the private pages',note:'Study Long Second',f:()=>decide('sealed',3,8,'slow','Moth seals the private pages. The evidence stays in protected custody.')},
            {t:'Give the witnesses control of a redacted copy',note:'Study Mend',f:()=>decide('witnesses',6,12,'mend','The witnesses receive the redacted account and decide what can be shared.')},
            {t:'Erase the entry and retain the forbidden method',note:'Study Crush',f:()=>decide('erased',-6,-4,'crush','The entry is erased; Moth does not trust the surviving copy of the method.')},
            {t:'Not yet'}
          ]);
      }});
  }
  function apprentice(){
    return dockDuel('apprentice','meridian','guardAct1Apprentice','apprentice',
     'Renn waited for a receipt. I will not wait. The Vow does not admit an unanswered question.',
     'Fen was overcome aboard the Meridian. The Vow’s apprentice feared uncertainty more than defeat.');
  }
  function malek() {
    const pl=()=>G.api.place('patience'), relay=()=>pl()?.spots?.briefAct1MalekRelay, projection=()=>pl()?.spots?.briefAct1MalekProjection;
    const near=r=>G.zone==='space'&&G.api.onFoot()&&G.api.dockedAt()==='patience'&&relay()&&G.api.playerPos().distanceTo(relay())<r;
    const decide=s=>{
      if(state().malek||!near(9)||H.uiOpen())return;
      const reply=(choice,delta,trust,text)=>{
        if(state().malek)return;
        state().malek=choice;state().malekEncounter=1;R.lean(delta,'Malek’s offer');Rel.nudge('tollo',trust,'act1:malek');
        if(choice!=='delay')R.stand('kindling',choice==='refuse'?4:2);
        note(text);G.api.radio('Varro',choice==='refuse'?'Good. We still have our own work.':choice==='question'?'A good question. An answer will have to wait until we get back.':'An open door can be a dangerous promise. Keep your own counsel.');
        s.done=true;G.api.save();
      };
      choose('Lord Malek','The invitation','Varro can grant you an audience. I can grant you a seat where the allotments are decided. Tell me which you would rather have when another district runs short. I require no answer about the Hush; I am asking whose authority you will accept.',
        [
          {t:'No seat is worth the right to silence someone',note:'Refuse · Calm',f:()=>reply('refuse',6,8,'Refused Malek’s private offer. The Meridian battle remains ahead.')},
          {t:'Who gets to audit the Measure itself?',note:'Question the institution',f:()=>reply('question',3,4,'Questioned the Vow’s claim to be its own authority.')},
          {t:'I will not give you an answer today',note:'Defer · independent',f:()=>reply('delay',0,0,'Left Malek’s invitation unanswered. No oath was sworn.')},
          {t:'Leave transmission open'},
        ]);
    };
    return step('Answer the Dominion transmission at the briefing table',{
      cp:true,marker:()=>({zone:'space',pos:(G.api.dockedAt()==='patience'&&relay())||pl()?.pos||G.api.playerPos(),label:'Private transmission'}),
      tick(s,b,dt){
        if(state().malek)return true;
        if(!near(30)){if(s.d.handle){b.clear();s.d.handle=null;s.d.actor=null;}return false;}
        s.d.actor?.update(dt);
        if(s.d.handle||H.uiOpen())return false;
        s.d.actor=b.mount(mountMalek(projection()));
        const film=G.api.cinematic;
        if(film?.register&&projection())film.register(malekFilm(projection()));
        s.d.handle=b.interact({zone:'space',pos:relay(),label:'Answer private transmission',r:4,footOnly:true,f(){
          if(!near(4.5)||H.uiOpen()||state().malek)return;
          if(film?.seen?.(MALEK_CUE)||s.d.heard){decide(s);return;}
          audio.sfx('malekNotice',{vol:.62});
          if(film?.play?.(MALEK_CUE,{onComplete:({reason})=>{if(reason==='completed'||reason==='skipped'){s.d.heard=true;toast('Answer the transmission when ready.','info');}}}))return;
          // Presentation unavailable is not a progression blocker; the same
          // original scripted dialogue plays before the choice.
          converse(MALEK_LINES,()=>{s.d.heard=true;toast('Answer the transmission when ready.','info');});
        }});
        return false;
      },
    });
  }
  function aftermath() {
    return step('Report Malek’s invitation to Varro',{cp:true,talk:'varro',marker:()=>npcMark('varro','The next day'),tick:()=>!!state().aftermath,
      onTalk(s){
        const replies={refuse:'You refused him. Tomorrow someone here will ask whether we are willing to do the same when power is ours.',question:'You asked who audits the Measure. Let that question travel with you.',delay:'You gave him no promise. He will ask again. Decide what would have to change before your answer does.'};
        const evidence={
          sealed:'Moth has kept the witness pages sealed. The people are protected for now; anyone challenging the count must find evidence without naming them.',
          witnesses:'The witnesses hold a redacted account at their own discretion. If we ask for testimony, they decide what they disclose.',
          erased:'Moth says the entry vanished. We may have spared people a list, but someone who was wronged has also lost a record.',
        };
        const training={
          listen:'Remember Tollo’s patience. Leaving a question open is not the same as leaving a person unaided.',
          act:'Remember Tollo’s urgency. Acting in time is not permission to decide everybody’s future.',
        };
        converse([['Varro',replies[state().malek]||'The communication ended, not the argument.','What happens to the records?'],['Varro',evidence[state().evidence]||'No one owns the whole account.','What do we do now?'],['Varro',training[state().mentor]||'We can act without claiming we know everything.','We still have work.']],()=>{
          state().aftermath=1;note('The Meridian fell; Malek’s offer and the witness decision remain part of your record.');s.done=true;
        });
      }});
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
    if(chapter===5) nest(2,'forbiddenStep',[forbidden()]);
    if(chapter===6) nest(2,'apprenticeStep',[apprentice()]);
    if(chapter===7) {nest(0,'malekStep',[malek()]);nest(3,'aftermathStep',[aftermath()]);}
    return out;
  }
  return { wrap };
}
