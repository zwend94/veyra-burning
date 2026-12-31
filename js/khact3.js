// The third local act: the Forgotten Reach. No cross-planet quest, power,
// faction membership or prologue state is required. Evidence is not an
// explanation of the Hush. Every state transition writes the Format-2 slot.
import { G, V3 } from './core.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { note } from './journal.js';
import * as R from './rpg.js';
import { grant } from './commerce.js';
import { LOOKS, makePerson, animatePerson } from './people.js';
import { roots } from './world.js';
import { REACH, REACH_SITES as Q } from './khreach-data.js';
import { SITES, height } from './khland.js';
import './kharuun-catalog.js';

const MARKS = ['arch','plate','vault'], SAMPLES=['sample1','sample2','sample3'];
const LINES = {
  arch: 'The arch has three worn cuts. They ring in order from a small low note to a high note. Its underside is older than the bolts around it.',
  plate: 'The metal bears no rust, even where a survey nail scratched the surface. Its newer sample label says “water apparatus”; the label itself does not say why.',
  vault: 'The face of this relief has no mouth, but two large ears. No pipe enters its chamber. There is no evidence that the old work moved water.',
};
const CHOICES = {
  local: ['Leave the records with the field keepers and their witnesses', 'The record stays with Reach’s keepers. They can refuse a later survey. The Wells must ask them before extending a water claim.', 'traders', 12, 4],
  shared: ['Lend a redacted record to both settlements', 'Both Ashwater and the Wells receive the same account, with the names of the witnesses held by the Reach. The loan can be withdrawn.', 'traders', 7, 2],
  meter: ['File an anonymous copy with the licensed survey office', 'The survey office can publish its comparison, but the original stays in the Reach. Locals will ask whether a permit can be revoked in practice.', 'dominion', 9, -3],
};
const LAMP_PLANS = {
  drivers: ['Let the road crews borrow the spare witness strips', 'Perr will keep the strips at the market for drivers to borrow and return. Maera has agreed to postpone the next ridge reading if the case comes back empty.', 4],
  keepers: ['Keep the strips at the Reach for the next storm', 'Maera will keep the spare strips for the next ridge reading. Perr will post the last readings by the market so drivers can decide whether to wait.', 2],
};

const pos = p => V3(p.x,height(p.x,p.z),p.z);
const leave = {t:'Leave'};
const talk = (name,sub,text,opts) => ui.choose({name,sub,text,opts:[...opts,leave]});
const record = () => G.flags.kharuun?.act3;
export function createAct3() {
  const cast=[],handles=[];
  function npc(id,name,q,color,look) {
    const g=makePerson({...LOOKS[look],coat:color,coat2:0xc5a992});g.position.copy(pos(q));g.rotation.y=0;roots.kharuun.add(g);
    g.visible=false;const n={id,name,group:g,pos:pos(q)};cast.push(n);return n;
  }
  const keeper=npc('keep','Maera Kett',Q.keeper,0x757e69,'ngozi'),
    survey=npc('survey','Surveyor Tev Dain',Q.surveyor,0x5e6166,'deke'),
    market=npc('market','Perr Tann',Q.market,0x97654c,'cobb');
  const ready=()=>G.flags.kharuun?.step===5&&G.flags.kharuun?.act2?.step===6;
  const step=()=>record()?.step||0;
  const state=()=>G.flags.kharuun.act3;
  function advance(n){state().step=n;G.api.save();}
  function onSpot(q){return G.zone==='kharuun'&&G.mode==='foot'&&G.api.playerPos().distanceTo(pos(q))<4.6&&!G.prologueActive;}
  function handle(q,label,f,visible=()=>true){
    const h=G.api.interact({zone:visible()?'kharuun':'',pos:pos(q),r:3.5,footOnly:true,label,f:()=>{if(visible()&&onSpot(q))f();}});
    handles.push({h,visible}); return h;
  }
  function keeperTalk() {
    if (!ready()||!step())return talk(keeper.name,'Wind Ledger keeper','The wells have had two lean years. Speak to Hadda before you bring a new claim here.',[]);
    if(step()===1)return talk(keeper.name,'Forgotten Reach','When the survey office drew a spring on its map, our households received another demand to surrender water. We have never observed a spring beneath these stones. Tev has a licence and our own witness record must stand beside it. Read the arch, the plate and the relief for yourself; tell him what you find, not what I tell you to believe.',[
      {t:'I will examine the three stones',f:()=>advance(2)}]);
    if(step()===2)return talk(keeper.name,'Forgotten Reach','The arch, metal plate and relief each tell us something we can check. Keep those findings separate: the old shapes cannot authorize anyone to claim our water.',[]);
    if(step()===3)return talk(keeper.name,'Forgotten Reach','Take all three notes to Tev. His employer expects a named spring in the ledger; I want him to have evidence strong enough to correct his own claim.',[]);
    if(step()===4)return custody();
    if(step()===5)return talk(keeper.name,'Forgotten Reach',CHOICES[state().choice][1],[]);
    const A=state();
    if(A.field===4){
      if(A.lampPlan==='asked')return talk(keeper.name,'The spare strips','Perr has the spare witness strips in his shop. Ask him what a driver needs before the next storm.',[]);
      if(LAMP_PLANS[A.lampPlan])return talk(keeper.name,'The spare strips',LAMP_PLANS[A.lampPlan][1],[]);
      return talk(keeper.name,'Wind Ledger',CHOICES[A.choice][1]+' We have one case of spare witness strips. The drivers need a reading on the road; we need a comparison here when the next storm settles.',[
        {t:'Discuss the spare strips with Perr',f:()=>{if(step()!==6||state().field!==4||state().lampPlan||!onSpot(Q.keeper))return;state().lampPlan='asked';G.api.save();}}]);
    }
    if(!A.field)return talk(keeper.name,'Wind Ledger',(CHOICES[A.choice]?.[1]||'The earlier account is entered.')+' Three of our sample lamps are out for a dust reading. I need their tags, not the stones around them. Bring back the readings from the west bench, market edge and south ridge.',[{t:'Take the field survey',f:()=>{if(!state().field){state().field=1;G.api.save();}}}]);
    if(A.field===3)return talk(keeper.name,'Wind Ledger','All three lamp readings are accounted for. The next driver can check the weather record, and I can add it to our old comparison without pretending the next storm will be the same.',[{t:'File the field survey',f:()=>{if(state().field!==3)return; if(grant({credits:180,items:[['repair_kit',1]]},'reach_field_survey').ok){state().field=4;R.addXp(R.XP.job,'job');note('Returned all three field readings to the Reach keepers.');G.api.save();}}}]);
    return talk(keeper.name,'Wind Ledger','The journal points to the next reading. Copy the tags as they stand so we can compare the three sites rather than guess at the whole road.',[]);
  }
  function evidence(k,i) {
    if(step()!==2)return;
    const A=state(), bit=1<<i;if(A.evidence&bit)return;
    talk('Field observation','Forgotten Reach',LINES[k]+(G.flags.hush?' The cut recalls something you heard on Veyra. It offers no further explanation.':''),[
      {t:'Record the observation',f:()=>{if(step()!==2||(state().evidence&bit))return;state().evidence=(state().evidence|0)|bit;note(LINES[k]);if(state().evidence===7)advance(3);else G.api.save();}}]);
  }
  function surveyTalk() {
    if(step()!==3)return talk(survey.name,'Licensed survey',step()>=4?'I have withdrawn the claim that the ruin is a spring. My employer will want a reproducible record; I will not sign a second claim built on an unverified name.':'My office paid for a survey to check the Wells’ spring claim. A licence lets me examine the site; it does not make the claim true. Three independent observations could justify correcting my report.',[]);
    const reply=t=>talk(survey.name,'Licensed survey',t,[]);
    talk(survey.name,'Reconcile three observations','The form calls this a spring. My signature would turn that label into a fee that the Reach might pay for years. You read the arch, the plate and the chamber. What can I honestly certify?',[
      {t:'An old structure with no confirmed water source',f:()=>{if(step()!==3)return;note('The survey’s water claim is unsubstantiated. The ruin’s origin and function remain unknown.');advance(4);}},
      {t:'An ancient source of water',f:()=>reply('We have no witnessed flow or confirmed water source. A sample label is not proof. Keep the observations and reconsider the claim.')},
      {t:'Evidence of a known builder',f:()=>reply('None of the three observations authenticates a builder. Our next report must describe the evidence without inventing an author.')},
    ]);
  }
  function custody() {
    talk(keeper.name,'The field register','Tev will correct the survey. That is our relief today, but his office will want a copy tomorrow. The witnesses can retain the original locally, loan a revocable account to both neighbors, or let the licensed survey publish an anonymous comparison. Decide who may hold the record; no option establishes who built the arch.',Object.entries(CHOICES).map(([id,[title,line,standing,delta,align]])=>({t:title,note:id==='local'?'Local keepers retain refusal':id==='shared'?'Revocable equal copies; original stays local':'Anonymous licensed comparison; original stays local',f:()=>{
      if(step()!==4)return;state().choice=id;R.addStanding(standing,delta);R.lean(align,'reach');note(line);advance(5);
    }})));
  }
  function sample(i) {
    if(step()!==6||state().field!==1)return;
    const bit=1<<i;if(state().samples&bit)return;
    talk('Field lamp','Dust reading','A plain glass witness strip. Its mark is weather, not a message.',[{t:'Copy the lamp reading',f:()=>{
      if(state().field!==1||(state().samples&bit))return;state().samples=(state().samples|0)|bit;
      if(state().samples===7)state().field=3;G.api.save();
    }}]);
  }
  handle(Q.keeper,'Talk to Maera Kett',keeperTalk);
  handle(Q.surveyor,'Talk to Surveyor Tev Dain',surveyTalk);
  function marketTalk(){
    const browse={t:'Browse wares',f:()=>G.api.shop('reach_market')};
    const A=record();
    if(step()!==6||A.field!==4)return talk(market.name,'Wind Ledger','I sell water filters and ordinary supplies, not the stone. A witness record belongs in the ledger, not on a merchant\'s ownership list.',[browse]);
    if(LAMP_PLANS[A.lampPlan])return talk(market.name,'Wind Ledger',LAMP_PLANS[A.lampPlan][1],[browse]);
    if(A.lampPlan!=='asked')return talk(market.name,'Wind Ledger','I sell water filters and ordinary supplies, not the stone. A witness record belongs in the ledger, not on a merchant\'s ownership list.',[browse]);
    const weir=G.flags.kharuun.act2.choice==='deal'?'The Redscar bucket bargain keeps more people on the road now.':'The canal is clear, but the Redscar drivers still need to know when the road is passable.';
    return talk(market.name,'The spare strips',weir+' One case is all we have until a hauler comes. A borrowed strip helps the next driver; keeping the case here lets Maera compare a fresh storm with her old reading. Neither choice moves a water claim.',[
      ...Object.entries(LAMP_PLANS).map(([id,[title,line,standing]])=>({t:title,f:()=>{
        if(step()!==6||state().field!==4||state().lampPlan!=='asked'||!onSpot(Q.market))return;
        state().lampPlan=id;R.addStanding('traders',standing);note(line);G.api.save();
      }})),browse]);
  }
  handle(Q.market,'Talk to Perr Tann',marketTalk);
  MARKS.forEach((k,i)=>handle(Q[k],['Examine the ringing arch','Examine the metal plate','Examine the listening relief'][i],()=>evidence(k,i),()=>step()===2&&!((record()?.evidence|0)&1<<i)));
  SAMPLES.forEach((k,i)=>handle(Q[k],['Read the west sample lamp','Read the market sample lamp','Read the south sample lamp'][i],()=>sample(i),()=>step()===6&&record()?.field===1&&!((record()?.samples|0)&1<<i)));
  function objective(){
    const A=record(), n=step(); if(!ready())return null;
    const text = n===1?'Follow the north spur to Forgotten Reach; meet Maera Kett at the Wind Ledger':n===2?'Examine all three ruin observations: the ringing arch, metal plate and listening relief':n===3?'Bring all three observations to Surveyor Tev Dain and test the spring claim':n===4?'Return to Maera Kett; decide who may hold the corrected survey record':n===5?'Report the chosen record custody to Warden Hadda at Ashwater':n===6&&A.field===1?'Read the three field lamps':n===6&&A.field===3?'Return the readings to Maera Kett':n===6&&A.field===4&&A.lampPlan==='asked'?'Discuss the spare strips with Perr Tann':null;
    return text?{title:n<=5?'What the Reach Remembers':A.lampPlan==='asked'?'The Spare Strips':'Wind Ledger Field Survey',text,sub:n===2?((A.evidence||0).toString(2).replace(/0/g,'').length)+' of 3':n===6&&A.field===1?((A.samples||0).toString(2).replace(/0/g,'').length)+' of 3':undefined}:null;
  }
  function marker(){
    const A=record(),n=step();if(!objective())return null;
    if(n===2||n===6&&A.field===1){const set=n===2?MARKS:SAMPLES, mask=n===2?A.evidence:A.samples,k=set.find((_,i)=>!((mask|0)&1<<i));return k?{pos:pos(Q[k]),label: n===2?'Ruin observation':'Field lamp'}:null;}
    const spare=n===6&&A.lampPlan==='asked',q=spare?Q.market:n===3?Q.surveyor:n===5?SITES.warden:Q.keeper;return {pos:pos(q),label:spare?'Perr Tann':n===3?'Surveyor Tev Dain':n===5?'Warden Hadda Roun':'Maera Kett'};
  }
  return {
    hadda() {
      if(!ready())return null;
      if(!step())return {text:'We have terms for the canal now, but a new survey permit arrived with a spring claim in its margin. It could burden the Reach with another water claim on the strength of a label. Take the north spur from the east road and ask Maera what her community has actually witnessed.',opts:[{t:'Investigate the Forgotten Reach',f:()=>{if(step())return;G.flags.kharuun.act3={step:1};G.api.metricMission?.('start','kharuun-main-3');G.api.save();}}]};
      if(step()===5)return {text:CHOICES[state().choice][1],opts:[{t:'Close the Reach account',f:()=>{if(step()!==5)return;if(grant({credits:620},'kharuun_reach_act3').ok){state().step=6;G.api.metricMission?.('complete','kharuun-main-3');R.addXp(R.XP.job,'job');note('The Forgotten Reach’s water claim was corrected; its origins remain unresolved. '+CHOICES[state().choice][1]);audio.sfx('win');G.api.save();}}}]};
      return {text:step()>=6?'The Reach’s account is entered. '+(CHOICES[state().choice]?.[1]||'The saved custody is not specified.')+' Nobody has earned the right to tell the stones what they are.'+(state().lampPlan==='drivers'?' Perr lends his spare strips now; our returning drivers have one less reason to guess at the weather.':state().lampPlan==='keepers'?' Maera kept the strips for the next storm. We read the last comparison at Perr’s market before sending a driver.':''):'Ask Maera for the missing page at the Forgotten Reach.',opts:[]};
    },
    objective,marker,
    update(dt) { for(const {h,visible} of handles)h.zone=visible()?'kharuun':''; const p=G.api.playerPos(),near=Math.hypot(p.x-REACH.x,p.z-REACH.z)<180;for(const n of cast){n.group.visible=near;if(near)animatePerson(n.group,{},dt);}},
    dispose() {for(const {h} of handles)h.remove();for(const n of cast){if(n.group.userData.cloth)n.group.userData.j.hips.children[0].geometry.dispose();n.group.removeFromParent();}},
  };
}
