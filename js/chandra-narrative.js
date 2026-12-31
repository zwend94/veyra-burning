// Chandra-only authored quest content. Shared interaction, cinematic, rewards,
// and format-2 flags remain the integration boundary; no new engine state.
const Q = {
  academy: {
    title:'The Empty Margin', min:4, sites:['university','academy','academyArchive','academyGarden','university'],
    reward:280, xp:65, options:[
      ['Investigate the Listening Margin','accept','“A student of mine has a complaint I cannot mark,” Neris says. “Their school teaches that doubt belongs in public. Last week it took a disputed fragment out of public view. Go and ask them how both can be true.”'],
      ['Hear the school’s account','hear','“We write down what was heard before anyone says what it meant,” the duty teacher says. “Half of us call that empty margin a silence someone chose. Half call it water damage. Nobody can show either. Read both copies.”'],
      ['Compare both transcriptions','compare','Both copies stop at the same missing line. One note in the margin says “withheld”, the other says “lost”, and neither is signed or dated. Nothing here says anything about the Hush. Take both readings out to the garden.'],
      ['Record the competing interpretations','reflect','Pinned by the bench: “I saw the page before it went. Please do not use my name.” You can publish how a thing was studied without publishing who saw it. Take that back to Neris.'],
      ['Publish annotated disagreement','annotate','“Print both, leave the names off,” Neris says, “and let strangers argue. Some scholars will never lend us a page again.”'],
      ['Protect the fragment; publish the method','safeguard','“Hold the fragment, print the method and set a date to look again,” Neris says. “Lenders come back. The public has to take our word until then.”'],
    ],
    endings:{
      annotate:['The two readings', 'Neris Aven','The annotations stand side by side, with a space for a reader to object. I wanted an answer. Instead we have a better question.',10,3],
      safeguard:['The borrowed page','Neris Aven','I have entered the review date. Custody is an obligation, not a claim to the truth. Let us leave a blank where the record ends.',3,10],
    },
  },
  culture:{
    title:'A Seat at the Shore', min:7, sites:['lakecrest','culture','embassy','lakecrest'],
    reward:320, xp:70, options:[
      ['Hear the exhibition dispute','accept','“We want the watershed studies to travel,” Sallin says. “Six communities lent copies, and each thinks another will hog the wall. No government owns the originals, which is the trouble. Come and see the hall.”'],
      ['Inspect the loan terms','inspect','On the oldest case the lender’s name is printed larger than the title. A card underneath proposes one shared exhibition. Another, pinned over it, proposes loans that rotate and pay the people who keep them. Pel may know what the lenders can live with.'],
      ['Ask the envoy for reciprocal terms','consult','“Either way a lender can take their copy home,” Pel says. “I made sure. One shared show costs the hosts money. Turns cost the visitors months. Tell Sallin which bill you would send.”'],
      ['Recommend a shared exhibition','shared','“One hall, every name in the same size, and Lakecrest pays the difference,” Sallin says.'],
      ['Recommend rotating local loans','rotate','“Each town hosts in turn and keeps its own purse,” Sallin says. “People will wait longer to see it.”'],
    ],
    endings:{
      shared:['The common hall','Sallin Tor','Each lender kept its copies and a seat on the committee. I hope the people who rarely visit our shore will see their study displayed.',10,3],
      rotate:['The returning collection','Sallin Tor','We have named the next host and the date. The exhibition does not belong to whichever town has the largest hall.',3,10],
    },
  },
  hearing: {
    title:'A Chair for the Night Shift', min:9, sites:['market','ministry','civic'],
    reward:180, xp:45, options:[
      ['Ask why the chair is empty','accept','Rill slides the hearing notice under a cup. “The porters load before dawn and sell till dusk. A hearing at noon is open on paper. Nobody I know can leave a counter, and an empty chair looks like a yes. Ask accounts what a second sitting costs.”'],
      ['Inspect the public hearing budget','inspect','Senn shows you two pencilled lines. “An evening sitting with an interpreter, or a clerk who collects signed statements and reads them out at noon. One this season, not both. Either way anyone may still object. Take the figures to Ren.”'],
      ['Fund an evening sitting','evening','“A second sitting after the market shuts,” Ren says. “They speak for themselves. My desk gets fewer hours for everyone else’s petitions.”'],
      ['Fund recorded testimony','record','“The clerk goes to the market and reads them in, word for word, with a right of reply,” Ren says. “Anyone who cannot write must find help first.”'],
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
