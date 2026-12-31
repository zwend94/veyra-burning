// Chandra-only authored quest content. Shared interaction, cinematic, rewards,
// and format-2 flags remain the integration boundary; no new engine state.
const Q = {
  academy: {
    title:'The Empty Margin', min:4, sites:['university','academy','academyArchive','academyGarden','university'],
    reward:280, xp:65, options:[
      ['Investigate the Listening Margin','accept','Neris has a student’s complaint: the School of the Listening Margin teaches that uncertainty deserves a public place, yet a disputed fragment has been withdrawn from its archive. Ask how those two things can be true.'],
      ['Hear the school’s account','hear','The school records a listener’s observation before anyone assigns a meaning to it. One account calls the empty margin a deliberate silence; another calls it damage to the record. Neither is established. Compare the archived transcriptions.'],
      ['Compare both transcriptions','compare','Two copies of a fragment end at the same missing line. Their annotations disagree about the reason. Neither copy establishes the source or purpose of the Hush. Take both readings to the garden.'],
      ['Record the competing interpretations','reflect','A garden notice carries a student’s request for anonymity. Publication of a scholarly method does not require exposing its witness. Return to Neris with a way to hold the disagreement.'],
      ['Publish annotated disagreement','annotate','Keep the disagreement public, with witness names omitted. Readers can challenge both interpretations, but some scholars may refuse to lend future material.'],
      ['Protect the fragment; publish the method','safeguard','Keep the disputed fragment in restricted custody, with a public method, review date and anonymised account. Scholars may lend again, but the public must rely on the review.'],
    ],
    endings:{
      annotate:['The two readings', 'Neris Aven','The annotations stand side by side, with a space for a reader to object. I wanted an answer. Instead we have a better question.',10,3],
      safeguard:['The borrowed page','Neris Aven','I have entered the review date. Custody is an obligation, not a claim to the truth. Let us leave a blank where the record ends.',3,10],
    },
  },
  culture:{
    title:'A Seat at the Shore', min:7, sites:['lakecrest','culture','embassy','lakecrest'],
    reward:320, xp:70, options:[
      ['Hear the exhibition dispute','accept','Sallin wants a travelling exhibition of Chandra’s watershed studies. Visiting communities contributed copies but disagree over who should be allowed to display them. No government has title to the originals. Visit the Lakecrest cultural hall.'],
      ['Inspect the loan terms','inspect','The oldest display has the name of its lending community printed larger than the exhibit title. Two successors have different expectations: a shared exhibition gives broad access; a rotating loan funds local custodians.'],
      ['Ask the envoy for reciprocal terms','consult','Pel confirms both proposals let lenders withdraw their own copies. A shared publication costs the hosts money; a rotating loan costs visitors time. Return to Sallin and settle your recommendation.'],
      ['Recommend a shared exhibition','shared','Publish anonymised studies jointly and share admission support. The hosts cover the additional cost.'],
      ['Recommend rotating local loans','rotate','Retain local scheduling and budgets, preserve withdrawal rights, and publish the rotation calendar. Access will take longer.'],
    ],
    endings:{
      shared:['The common hall','Sallin Tor','Each lender kept its copies and a seat on the committee. I hope the people who rarely visit our shore will see their study displayed.',10,3],
      rotate:['The returning collection','Sallin Tor','We have named the next host and the date. The exhibition does not belong to whichever town has the largest hall.',3,10],
    },
  },
  hearing: {
    title:'A Chair for the Night Shift', min:9, sites:['market','ministry','civic'],
    reward:180, xp:45, options:[
      ['Ask why the chair is empty','accept','Rill slides the public hearing notice under a ceramic cup. “The porters load the lake barges before dawn. A hearing at noon is open on paper, but none of my neighbours can leave their counters. The empty chair looks like consent.” Ask the accounts office what a second sitting would cost.'],
      ['Inspect the public hearing budget','inspect','Senn points to two pencilled allocations. There is enough for either one staffed evening sitting with an interpreter, or a clerk to collect and read signed statements at the existing hearing. Not both this season. Neither option can exclude an objection. Bring the figures to Ren at the public witness desk.'],
      ['Fund an evening sitting','evening','Keep the ordinary hearing and staff a second one after the market closes. Workers can speak in person, but the witness desk has fewer hours to process routine petitions.'],
      ['Fund recorded testimony','record','Let the clerk collect statements at the market and read them verbatim into the public docket. Preserve a right to reply, but workers who cannot write or use the clerk must still arrange assistance.'],
    ],
    endings:{
      evening:['The late chair','Ren Sova','The lamp over the witness desk will stay lit after the market closes. We gave the night shift a seat, not a promise that everyone will agree with them.',4,8],
      record:['The chair in the record','Ren Sova','The first statement arrived with a chipped cup and a name spoken aloud. I will read it into the minutes exactly as it was given. Attendance is not the only way to be heard.',8,4],
    },
  },
};
const valid = (q,r) => r && Number.isInteger(r.at) && r.at>=0 && r.at<=q.sites.length && (r.at===q.sites.length ? Object.hasOwn(q.endings,r.choice) : r.choice===undefined);
const local = f => {
  if(!f.immersion||typeof f.immersion!=='object'||Array.isArray(f.immersion))f.immersion={};
  return f.immersion;
};
const enabled=(q,sites)=>q.sites.every(s=>Array.isArray(sites[s]));
const info=(f,id)=>{const q=Q[id],r=local(f)[id];return valid(q,r)?r:{at:0};};
const nextOptions=(q,at)=>at===q.sites.length-1?q.options.slice(-2):[q.options[at]];
export function narrativeOffers(f,site,sites){
  const out=[];
  for(const [id,q] of Object.entries(Q)){
    const r=info(f,id);
    if(!enabled(q,sites)||f.step<q.min||r.at===q.sites.length||q.sites[r.at]!==site)continue;
    for(const [title,action,line] of nextOptions(q,r.at))out.push({id,at:r.at,title,action,line});
  }
  return out;
}
export function narrativeAdvance(f,site,sites,id,at,action){
  const match=narrativeOffers(f,site,sites).find(o=>o.id===id&&o.at===at&&o.action===action);
  if(!match)return null;
  const q=Q[id],r={at:at+1};
  if(r.at===q.sites.length){
    r.choice=action;const [title,who,line,civic,trust]=q.endings[action];
    local(f)[id]=r;f.civic=Math.min(100,f.civic+civic);f.trust=Math.min(100,f.trust+trust);
    return {done:true,reward:q.reward,xp:q.xp,title:q.title,line,choice:action};
  }
  local(f)[id]=r;
  return {done:false,title:q.title,line:match.line};
}
export function narrativeObjective(f,sites){
  for(const [id,q] of Object.entries(Q)){
    const r=info(f,id);
    if(enabled(q,sites)&&r.at>0&&r.at<q.sites.length)return {title:q.title,text:nextOptions(q,r.at).map(o=>o[0]).join(' / '),site:q.sites[r.at]};
  }
  return null;
}
const beat=(who,line)=>({who,line});
export function narrativeCues(f,site){
  const cues=[];
  const add=(id,title,lines)=>cues.push({id:'chandra.'+id,zone:'chandra',title,intro:'An earned story moment',beats:lines.map((b,i)=>({...b,action:i===lines.length-1?'Return to gameplay':'Continue'}))});
  if(site==='university'&&f.step>=4){
    if(f.response==='publish')add('public-receipt.publish','Two copies',[beat('Neris Aven','I marked the signature, not its author. A public ledger is valuable because a stranger can disagree with it.'),beat('Mara Vei','Leave space for the vendor’s answer. We are repairing a procedure, not writing a verdict in advance.')]);
    if(f.response==='mediate')add('public-receipt.mediate','An open deadline',[beat('Neris Aven','A private meeting can earn an answer. An open deadline is the receipt that makes it accountable.'),beat('Mara Vei','I will put the next hearing on the board, even if every seat stays empty.')]);
  }
  if(site==='assembly'&&f.step>=7){
    if(f.reform==='review')add('common-table.review','The other desk',[beat('Mara Vei','We have proposed a second desk with its own authority. That desk will need somebody to ask it questions too.')]);
    if(f.reform==='sunset')add('common-table.sunset','The date in ink',[beat('Mara Vei','The calendar will outlast this session. A sunset term matters only if someone is present when the last day arrives.')]);
    if(f.step===9&&['review','sunset'].includes(f.reform))add('open-ledger.'+f.reform,'The room after the vote',[beat('Ren Sova','I left today’s objections beside the result. Tomorrow the residents can still read both.'),beat('Mara Vei','The vote sets the terms. The next delivery will tell us whether we kept them.')]);
  }
  if(site==='assembly'&&f.delivery?.at===4){
    const scene={
      restore:['Under inspection',[beat('Oda Penhall','Serial number. Louder. Their people can hear you from there, and so can mine.'),beat('Mara Vei','Write that the second delivery was made in daylight.')]],
      commons:['Tuesday rota',[beat('Pel Orrun','I have the Tuesday shift. Nobody warned me about the smell.'),beat('Mara Vei','The Assembly gave something away. I am going to sit here and see whether I miss it.')]],
      recover:['The buckets',[beat('Essa Fenn','Lowest mark in nine years. The money is back and the water is not.'),beat('Mara Vei','Then put them on the same page, so nobody can read one without the other.')]],
      accept:['Two-thirds',[beat('Essa Fenn','Two-thirds. I will write it every morning until somebody is embarrassed.'),beat('Mara Vei','Somebody is. Keep writing.')]],
    }[f.delivery.outcome];
    if(scene)add('next-delivery.'+f.delivery.outcome,scene[0],scene[1]);
  }
  for(const [id,q] of Object.entries(Q)){
    const r=info(f,id);
    if(site===q.sites.at(-1)&&r.at===q.sites.length){const [title,who,line]=q.endings[r.choice];add(id+'.'+r.choice,title,[beat(who,line)]);}
  }
  return cues.reverse();
}
export function narrativeAftermath(f,site){
  const a=info(f,'academy'),c=info(f,'culture'),h=info(f,'hearing');let text='';
  if(['university','academy','academyArchive','academyGarden','orchard'].includes(site)&&a.choice)text+=a.choice==='annotate'?' The school has posted the two annotated readings; the disputed margin is still open.':' The fragment is under review; the public method is available and the margin remains unresolved.';
  if(['culture','lakecrest','embassy'].includes(site)&&c.choice)text+=c.choice==='shared'?' The shared exhibition now has a lenders’ committee.':' The loan calendar now names each host and its requested return date.';
  if(h.choice&&site==='market')text+=h.choice==='evening'?' Rill has pinned a second hearing notice beside the prices. The porters can close their counters first.':' Rill keeps a blank testimony form beside the till; the clerk will collect the signed statements.';
  if(h.choice&&site==='ministry')text+=h.choice==='evening'?' The evening interpreter is on the public payroll; the ordinary petition queue has a longer wait.':' The accounts office funds a testimony clerk; the next review will report which voices the service still missed.';
  if(h.choice&&site==='civic')text+=h.choice==='evening'?' Ren has entered two sittings on the public calendar, with objections accepted at either.':' Ren reads the signed statements into the same docket as in-person objections.';
  return text;
}
