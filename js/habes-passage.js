// Marrowlight issues one bonded civilian dispatch per UTC day. The relay
// stamp comes from an existing ambient shuttle while it holds for transfer.
import {G,V3} from './core.js';
import {dayKey} from './contracts.js';
import {grant} from './commerce.js';
import {note,CODEX,unlock} from './journal.js';
import {addXp} from './rpg.js';
import {nudge,registerContact,value} from './relations.js';
import {ui} from './ui.js';
import {HORBIT} from './habes-data.js';

const TITLE='Open Passage Dispatch';
const CONTACT='habes-ellin';
const CODEX_ID='habes-bonded-passage';
const JOBS=[
  {role:'Lamp provisions',port:'Threadneedle Light',packet:'a bonded list of lamp oil and lens seals',reward:210,
    greeting:'Brae has the cases already. The open register needs the bonded inventory so the keepers can claim them without a house guarantor.'},
  {role:'Public passenger roll',port:'The Amber Sill',packet:'a public roll of passengers for the next gallery audience',reward:180,
    greeting:'Aulren and Tessivar inspect the same roll. Copies travel under the quay seal so neither household can substitute its own list.'},
];
registerContact(CONTACT,'Ellin Varo','Habes');
CODEX[CODEX_ID]={id:CODEX_ID,cat:'places',title:'Bonded passage',text:'A public witness boards under the quay seal. Marrowlight records the relay, the receiving station countersigns, and the witness brings the signed copy back. A house patron cannot change the copy in transit.'};
const bounded=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
function read(flags=G.flags) {
  const q=flags.habesPassage;
  return {day:bounded(q?.day,1000000)?q.day:-1,stage:bounded(q?.day,1000000)&&bounded(q?.stage,4)?q.stage:0,
    delivered:bounded(q?.delivered,9999)?q.delivered:0};
}

export function createHabesPassage({origin,holding,destinations,isDock}) {
  let handles=[],relay=null,shuttle=null,revision=0;
  const current=()=>read();
  const job=q=>JOBS[q.day%JOBS.length];
  const eligible=(q,today)=>q.stage===0?today>=q.day:q.stage===4&&today>q.day;
  function write(q,stage) {
    G.flags.habesPassage={...q,stage};
    revision++;
    G.api.save();
  }
  function board() {
    if(!isDock(origin.pos,origin.id))return;
    const flags=G.flags,rev=revision,q=current(),today=dayKey(),ready=eligible(q,today);
    const offer=ready?JOBS[today%JOBS.length]:job(q);
    const guard=()=>G.flags===flags&&revision===rev&&handles.length&&isDock(origin.pos,origin.id);
    const opts=[];
    let text;
    if(ready){
      text=`${offer.greeting} Meet the garden shuttle at Public Transfer Hold, carry its sealed packet to ${offer.port}, then return here for ${offer.reward} credits.`;
      opts.push({t:`Accept: ${offer.role}`,f:()=>{
        if(!guard()||dayKey()!==today||!eligible(current(),today))return;
        write({...q,day:today},1);
      }});
    }else if(q.stage===4){
      text='Today’s countersigned receipt is on file. The next route is posted tomorrow.';
    }else {
      text=['','The shuttle is waiting at Public Transfer Hold. Slow beside it and hail the pilot.',
        `Take the sealed packet to the arrival receiving desk at ${offer.port}.`,
        'The receiving desk countersigned the copy. I can settle it here.'][q.stage];
      if(q.stage===3)opts.push({t:'File the signed receipt',f:()=>{
        if(!guard()||current().stage!==3||!grant({credits:offer.reward}).ok)return;
        addXp(45,TITLE);nudge(CONTACT,6,`passage-${q.day%JOBS.length}`);
        note(`Settled the ${offer.role.toLowerCase()} dispatch to ${offer.port}.`);unlock(CODEX_ID);
        write({day:Math.max(q.day,dayKey()),delivered:Math.min(9999,q.delivered+1)},4);
        ui.banner('Passage receipt filed',`+${offer.reward} credits`);
      }});
      opts.push({t:'Withdraw dispatch',f:()=>{if(guard()&&current().stage===q.stage)write(q,0);}});
    }
    if(q.delivered)text+=` ${q.delivered} countersigned ${q.delivered===1?'receipt':'receipts'} on your public record.`;
    if(value(CONTACT)>=10)text+=' I can vouch for your copies at either desk.';
    ui.choose({name:'Ellin Varo',sub:TITLE,text,opts:[...opts,{t:'Leave'}]});
  }
  function receive(index) {
    const q=current(),desk=destinations[index],offer=JOBS[index];
    if(!isDock(desk.pos,desk.id))return;
    if(q.stage!==2||job(q)!==offer)return G.api.radio(offer.port,'The arrival desk countersigns sealed dispatches from Marrowlight. Its public board posts the route.');
    write(q,3);
    ui.banner('Packet countersigned','Return to the Marrowlight passage board');
  }
  function hail() {
    const q=current(),v=G.veh;
    if(!relay||relay.zone!==HORBIT||q.stage!==1||G.zone!==HORBIT||G.mode!=='fly'||G.prologueActive||
      !G.player?.alive||!shuttle?.alive||!G.ents.includes(shuttle)||v?.zone!==HORBIT||!v.D.space||
      G.skip||G.crossing||v.pos.distanceToSquared(shuttle.pos)>=95**2)return;
    if(v.vel.lengthSq()>48**2)return G.api.radio('Garden shuttle','Bring your speed down to 48 m/s before transferring.');
    write(q,2);
    G.api.radio('Garden shuttle',`Quay seal confirmed. You have ${job(q).packet}. The receiving desk will countersign.`);
    relay.zone='';
  }
  function load() {
    if(handles.length)return;
    handles=[G.api.interact({zone:HORBIT,footOnly:true,pos:origin.pos,r:3.2,label:'Ask about Open Passage Dispatch',f:board}),
      ...destinations.map((d,index)=>G.api.interact({zone:HORBIT,footOnly:true,pos:d.pos,r:3.2,label:'Civilian dispatch receiving desk',f:()=>receive(index)}))];
    relay=G.api.interact({zone:'',pos:holding.clone(),r:95,label:'Hail the garden shuttle for transfer',f:hail});
    handles.push(relay);
  }
  function update(ship) {
    shuttle=ship;
    if(!relay)return;
    const active=current().stage===1&&ship?.alive&&G.ents.includes(ship)&&G.mode==='fly';
    relay.zone=active?HORBIT:'';
    if(active)relay.pos.copy(ship.pos);
  }
  function marker() {
    const q=current();
    if(!handles.length||q.stage<1||q.stage>3)return null;
    const pos=q.stage===1?holding:q.stage===2?destinations[q.day%JOBS.length].pos:origin.pos;
    return {zone:HORBIT,kind:'job',title:TITLE,pos,label:['','Meet the garden shuttle','Deliver the sealed packet','File the signed receipt'][q.stage]};
  }
  return {load,update,marker,awaiting:()=>current().stage===1,
    unload(){for(const h of handles)h.remove();handles=[];relay=shuttle=null;revision++;},
    refresh(){update(null);revision++;},
    chart(){return {id:'habes-public-transfer-hold',name:'Public Transfer Hold',p:holding,x:holding.x,y:holding.y,z:holding.z,
      layer:'orbit',kind:'place',ship:true,arrival:holding.clone().add(V3(0,0,530)),skipRadius:260,
      blurb:'A marked transfer point for the garden shuttle. Enquire at Marrowlight’s public passage board.'};},
  };
}
