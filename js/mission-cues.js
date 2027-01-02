// Earned optional narrative moments. This module does not advance a mission,
// alter the world or infer undocumented information. Only existing saved
// milestones open an invitation; cinematic infrastructure owns presentation.
import { operationStage } from './orbital-ledger.js';
import { guides, openKinds } from './convergence-state.js';
const done = (s, n) => Number.isInteger(s.story) && s.story >= n && s.story <= 15 && (n < 8 || s.flags?.won === true || s.flags?.won === 1);
const ug = (s, n) => Number.isInteger(s.flags?.ug?.ch) && s.flags.ug.ch >= n && s.flags.ug.ch <= 12;
const oneOf = (x, values) => values.includes(x);
const vc = s => s.flags?.veyraCampaign;
const va = s => s.flags?.arc?.valech;
const kh = s => s.flags?.kharuun;
const act = (s,n) => done(s,n) && vc(s)?.started === 1;
const row = (id, zone, npc, title, gate, lines, scenic = false) => ({ id, zone, npc: Array.isArray(npc) ? npc : [npc], title, gate, lines, scenic });
const v = (id,npc,title,n,lines,scenic=false) => ({
  ...row('veyra.act1.'+id, npc==='varro'||npc==='deke'?'space':'city', npc,title,s=>done(s,n),lines,scenic),
  allowReplay: true,
});
const a = (id,npc,title,n,gate,lines,scenic=false) => row('veyra.'+id,'city',npc,title,s=>act(s,n)&&gate(s),lines,scenic);
const u = (id,npc,title,n,gate,lines) => row('veyra.ug.'+id,'city',npc,title,s=>ug(s,n)&&gate(s),lines);
const c = (speaker, line) => ({ who:speaker,line });
const no = () => true;
const PATIENCE_BRIEFING = 'veyra.act1.02.patience-briefing';
function patienceBriefingEligible(s) {
  if(s.story!==2 || (s.joined!==true&&s.joined!==1) || s.mode!=='foot' || s.api?.dockedAt?.()!=='patience')return false;
  const me=s.api?.playerPos?.(),varro=s.api?.npcPos?.('varro');
  return !!me&&!!varro&&[me.x,me.y,me.z,varro.x,varro.y,varro.z].every(Number.isFinite)&&Math.hypot(me.x-varro.x,me.y-varro.y,me.z-varro.z)<=5;
}
const CUES = [
  v('00.arrival','marsh','A garden delivered',1,[c('Canopy Gardens','The cargo reached the person named on the slip. From the beds above the city, the terraces below look impossibly close.'),c('Marsh','Somebody can sign that forty sprouts arrived. Whether the lamps stay on long enough for them to grow is another question.')],true),
  v('01.booth','tamsin','An ordinary booth',2,[c('Broken Compass','One table, an order of water, six empty chairs. The afternoon has become a political matter without the furniture changing.'),c('Tamsin','We will need people who can keep ordinary places open. A symbol cannot cook dinner.')]),
  v('02.patience','varro','The ship that came back',3,[c('Long Patience','A carrier’s long shadow reaches the curve of the city. Fuel lines and berth lights keep it a place where people can return.'),c('Varro','The difficult part of a flight order is accounting for the ship that does not return. I would rather have a short list tonight.')],true),
  // Pre-acceptance briefing is separate from the earned after-report recap above.
  row(PATIENCE_BRIEFING,'space','varro','The first operational briefing',patienceBriefingEligible,[
    c('Long Patience · Flight deck','The berths are working places, not parade grounds. The crew prepares the carrier for people still waiting below Veyra’s landing lights.'),
    c('Commander Varro','Three haulers are due from the lower city. Before we speak about what the Dominion has done, make room for the people who have to live with it.'),
    c('Commander Varro','When you decide to fly, Deke will tell you what the next crews need. Until then, look around. A pilot who comes back with the passengers has done the job.')
  ],true),
  v('03.convoy','deke','A receiving signature',4,[c('Long Patience','Surviving refugee haulers have returned. The flight deck is no longer just a place for aircraft.'),c('Deke','The ship came back. So did some people with nowhere else to be. Let us count the latter before the former.')],true),
  v('04.relays','varro','After the signals',5,[c('Long Patience','Three relay dishes have fallen silent. The carrier’s berth reports and the city’s needs are still open questions.'),c('Varro','We can count the dishes; Deke is still counting the people. The Meridian remains above Veyra. The next evidence is on the Court terminal, not another flight report.')],true),
  v('05.cargo','moth','One copy',6,[c('The Sump','A copy of the Court access codes has reached Moth. The records behind the locked doors are still unknown.'),c('Moth','These keys tell us which doors may open, not what the Dominion did behind them. A key is not testimony. Bring back what you actually find, not what you expect to find.')]),
  v('06.departure','varro','A long way home',7,[c('Long Patience','The lights marking the old return lane are still burning. A crew walks its deck with a list of the people due back.'),c('Varro','The best report says the crew is home. All the other columns can wait a moment.')],true),
  v('07.aftermath','varro','The sky and the ground',8,[c('Long Patience','No iron shadow over the city. Below it, ladders and windows are still small points of light.'),c('Varro','We have the sky. The pumps below it do not run on a speech. Tomorrow someone will ask what we intend to do about that.')],true),
  row('veyra.act1.valech','city','odessa','The unsigned receipt',s=>done(s,1)&&va(s)?.receipt===1,[c('Workshop dispatch','Dispatch entered. Receipt remains open.'),c('Odessa','A dispatcher can sign that something left a pad. They ought to wait for the other half before calling it a delivery.')]),
  a('calling.noise','vane','What the noise hides',9,s=>oneOf(s.flags?.hushQ,[1,2])&&oneOf(s.flags?.hush,[1,true])&&oneOf(s.flags?.blade,[1,true]),[c('A remembered place','Three echoes were heard at the Hollow. The stillblade was taken. A keeper at the Sump had asked to be heard.'),c('Vane','Keep what you actually heard separate from what you thought it meant.')]),
  a('calling.rooms','vane','Three quiet rooms',9,s=>s.flags?.hushQ===2&&s.flags?.keepsakes===3&&oneOf(s.flags?.hush,[1,true])&&oneOf(s.flags?.blade,[1,true]),[c('A remembered return','A reed whistle, a counting cord, a lamp key. Three ordinary keepsakes returned to the person who asked for them.'),c('Vane','Their owners mattered before their instruments did.')]),
  a('act2.buoy','vane','The keeper’s lamp',9,no,[c('Tether Spire','The lamp marks a safe return. It has been kept for longer than its keeper has held the post.'),c('Vane','A lamp has a rule. A teacher ought to have one too. If you are frightened of the rule, say so.')],true),
  a('act2.hollow','vane','An answering hall',10,s=>vc(s)?.hollow===1,[c('Vane','The Hollow and the long drain answer each other. Hearing them is not the same thing as knowing what sent the answer.'),c('Vane','Leave one space on the page for what we cannot say.')]),
  a('act2.receipt','hale','The second signature',10,s=>va(s)?.contact===1,[c('Relief allocation hearing','Valech compared a receiving crew’s tally with two entries at the upper desks. The marks were the same. The delivery was not two deliveries.'),c('Inspector Hale','An exception can be perfectly filed and still require a witness. No names on the public board without permission.')],true),
  a('act2.stillwater','hessel','The limits of a note',11,s=>vc(s)?.stillwater===1,[c('Hessel','A note was matched to a pressure room. A match does not supply a motive.'),c('Hessel','An observer has recorded the resemblance. No conclusion about the first maker was requested or obtained.')]),
  a('act2.counterweight','vane','Who hears the lesson',12,s=>vc(s)?.keystone===1&&oneOf(vc(s)?.disposition,['teach','keep']),[c('Vane','The second keystone is cut. A method is only half of a lesson.'),c('Vane','We can decide who is allowed to hear a thing without pretending that we know everything about it.')]),
  a('act3.truth','vane','The room that was not asked',13,s=>vc(s)?.truth===1,[c('Vane','I told you what the order did, and who was not asked. That is our account, not an answer to the Hush.'),c('Vane','When they next open a public room, stand where the people who must live with the decision can see you.')]),
  a('act3.flags','hale','A place to complain',14,no,[c('Sovereign Court','The streets can be approached without the same old posts. The allocation desk is still there.'),c('Inspector Hale','A public door is not a public decision. Somebody will have to sit on both sides of it.')],true),
  u('names','vessa','Names on a wall',1,s=>oneOf(s.flags?.ug?.holder,['kindling','syndicate','floor']),[c('The Silt','A name was restored to the tally. A page has been placed in somebody’s custody.'),c('Vessa','The missing are people first. Never read the number without remembering that.')]),
  u('drain','lusk','Two accounts',2,no,[c('Culvert Cross','The stamps match. The accounts were kept on different tables.'),c('Lusk','Both tables would like to be believed. Neither can sell the whole fact.')]),
  u('ledger','tallant','A line for a witness',3,s=>oneOf(s.flags?.ug?.witness,['sprat','records']),[c('Tally house','The lamp logs and pump readings are filed beside the missing names.'),c('Odo Tallant','The empty space at the end of a line is not permission to write somebody else’s name in it.')]),
  u('parley','lusk','A temporary agreement',4,s=>oneOf(s.flags?.ug?.parley,['floor','syndicate','kindling']),[c('Corvina Lusk','A promise to keep a passage open is not a deed to the passage.'),c('Corvina Lusk','I should charge for the distinction. Today it is on the house.')]),
  u('annex','dessa','An intake record',5,s=>oneOf(s.flags?.ug?.evidence,['schedule','subjects','staff']),[c('Dessa','A file came out of the Annex. Do not pass it around the lift if the people in it have not chosen that.'),c('The lift crew','Light from the landing reaches the empty space between two lamp cages.')]),
  u('venn','lusk','The other column',6,s=>oneOf(s.flags?.ug?.venn,['release','detain']),[c('Corvina Lusk','An archive can hold a signature and miss the collection of reasons a person signed.'),c('Corvina Lusk','If the hearing asks only whether the signature is real, ask them to turn over the page.')]),
  u('hearing','hessel','The permitted hearing',7,s=>oneOf(s.flags?.ug?.hearing,['share','seal','sell']),[c('Hessel','The account was translated. The translation does not establish what the Hush is.'),c('Hessel','The record of who may hear it is a distinct record.')]),
  u('pillar','dessa','A watch, not a title',8,s=>oneOf(s.flags?.ug?.pillar,['floor','kindling','syndicate']),[c('Dessa','Somebody is watching the feed. That is not ownership of the feed.'),c('Dessa','I have left the lamp log on the desk. The next shift can compare it.')]),
  u('vote','vessa','Public words, private lives',9,s=>oneOf(s.flags?.ug?.dannet,['named','protected']),[c('The tally house','A hearing can be public without putting every household on a board.'),c('Vessa','The next person who has something to say must still be able to come to that room.')]),
  u('lift','dessa','The last cage',10,s=>oneOf(s.flags?.ug?.lift,['hold','isolate','yield']),[c('Dessa','One crew crossed. The next will need a lamp, a mechanic and terms that somebody will honor.'),c('Dessa','Do not confuse a completed rescue with the last repair there will ever be.')]),
];
const mainOutcomes = {
  charter:['The Open Charter','The carrier is still the strongest thing in the sky. Its work has a name in the charter and a public condition beside that name.'],
  council:['Every Name Counted','A Floor seat has entered the charter. The people waiting at the lifts have a place to challenge the order of the list.'],
  continuity:['The Water Keeps Running','Allocation continues under outside scrutiny. Tonight’s service is real; tomorrow’s public audit remains work.'],
};
for (const [id,[title,line]] of Object.entries(mainOutcomes)) CUES.push(a('act3.mandate.'+id,['tamsin','hale'],title,15,s=>vc(s)?.ending===id,[c('The public count',line),c('The city','A new term does not erase a previous decision. The public doors will open again tomorrow.')],true));
const custody = {
  witness:['The receiving copy','Each witness keeps a copy. Claims can be argued case by case, and the desks must wait.'],
  public:['The public total','The totals and signatures may be compared. The household names stay off the board.'],
  meter:['The first audit','The Meter holds the record temporarily. The public question is whether its audit returns on time.'],
  declined:['The next sitting','The witnesses take their papers away. An empty seat is left for the next sitting.'],
};
for(const [id,[title,line]] of Object.entries(custody)) CUES.push(a('act3.receipt.'+id,'hale',title,15,s=>va(s)?.custody===id&&oneOf(vc(s)?.ending,Object.keys(mainOutcomes)),[c('The public count',line),c('Valech’s testimony','A signature made on my behalf is not an exception I can sign for the room. The case must retain its terms.')],true));
const undergroundOutcomes = {
  bell:['The Bell','The damper is gone. People below the lifts have a new waterline to contend with. Their names have not stopped mattering.'],
  treaty:['The Quiet Treaty','The Floor has a public seat. The chamber remains sealed and Hessel’s existing record stays where it belongs.'],
  floor:['The Floor Stands','The long supply lift closes on local terms. Other routes and people remain, and the price of a crossing is a public question.'],
};
for(const [id,[title,line]] of Object.entries(undergroundOutcomes)) CUES.push(u('ending.'+id,['vessa','dessa'],title,12,s=>s.flags?.ug?.ending===id,[c('Floor and Sky',line),c('Vessa','The next person who disagrees can come to the tally house. I have left the space for their name.')]));
const personal = {
  tamsin:['The berth','Tamsin','The berth’s records belong to the lives they describe. I have other work if you wish to help.'],
  deke:['The empty roll','Deke','Thank you for bringing the roll back. Someone should say the names at the kitchen table, where people will hear them.'],
  moth:['A confidence','Moth','You brought the evidence back. I know what a name can cost. Keep the terms we agreed.'],
  vane:['Three cuts','Vane','A remembered piece of stone is not a complete account. I am grateful you returned the cuts.'],
};
for(const [id,[title,who,line]] of Object.entries(personal)) CUES.push(row('veyra.companion.'+id,id==='deke'?'space':'city',id,title,s=>done(s,9)&&vc(s)?.started===1&&oneOf(vc(s)?.companions?.[id],['kept','released','apart']),[c(who,line)]));
CUES.push(row('veyra.companion.sprat','city','sprat','The witness page',s=>ug(s,3)&&s.flags?.ug?.witness==='sprat'&&oneOf(s.flags?.ug?.spratWitness,['kept','released']),[c('Sprat','That page has my name on it. I would like to keep deciding where it goes. Thank you.')]));
const k = (id,title,gate,line) => row('kharuun.'+id,'kharuun','hadda',title,gate,[c('Ashwater',line),c('Hadda Roun','The terms have been entered. We still have to make them work when the next water reading is taken.')],true);
for(const [id,line] of Object.entries({cut:'The feed runs, with the meter removed. Ashwater has taken responsibility for an answer when someone comes asking.',rigged:'The feed runs although the old gauge still reads dry. Hadda must keep a separate truthful reading.'})) CUES.push(k('act1.receipt.'+id,'A different reading',s=>kh(s)?.step===5&&kh(s)?.choice===id,line));
for(const [id,line] of Object.entries({deal:'The Wells and Ashwater have agreed terms, and Redscar keeps a bucket a day. A witnessed loan is not a sale.',fight:'The canal runs again. The dispute with Redscar was settled this time, but the next dry season will ask the same question.'})) CUES.push(k('act2.weir.'+id,'The price of water',s=>kh(s)?.step===5&&kh(s)?.act2?.step===6&&kh(s)?.act2?.choice===id,line));
for(const [id,line] of Object.entries({local:'The Reach’s field keepers hold the original record and may refuse an extension. The observations cannot identify its builders.',shared:'The settlements receive a redacted account on loan. The witnesses’ names and the original stay in the Reach.',meter:'A licensed office receives an anonymous comparison. The original stays with the Reach; revocation remains a local question.'})) CUES.push(k('act3.custody.'+id,'A claim corrected',s=>kh(s)?.step===5&&kh(s)?.act2?.step===6&&kh(s)?.act3?.step===6&&kh(s)?.act3?.choice===id,line));

// Existing faction decisions are separate from the planet's final mandate.
const kin=s=>s.flags?.arc?.kin;
const kinAt=(s,n)=>Number.isInteger(kin(s)?.at)&&kin(s).at>=n&&kin(s).at<=4;
CUES.push(row('veyra.kindling.quiet-exit','city','tamsin','A quiet exit',s=>kinAt(s,1)&&oneOf(kin(s)?.pick?.quiet,['talk','pay','fight']),[c('Tamsin','The Orrins are out. A rescue is finished when the people are somewhere they choose to stay, not when the collector closes the page.')]));
CUES.push(row('veyra.kindling.arithmetic','space','varro','The commander’s arithmetic',s=>kinAt(s,2)&&oneOf(kin(s)?.pick?.cargo,['burn','take']),[c('Varro','The hauler was counted. Keelside will ask what was delivered. That is a different question, and I still owe it an answer.')],true));
CUES.push(row('veyra.kindling.runner','city','tamsin','Someone’s right to leave',s=>kinAt(s,3)&&oneOf(kin(s)?.pick?.runner,['varro','tamsin','turn']),[c('Tamsin','A person is not a collection of useful facts. We have settled what happens next; remember there is a life on the other end of that settlement.')]));
for(const [id,line] of Object.entries({council:'The cells hold a council and keep hearing the people who must climb the ladders.',command:'Varro’s office speaks for the Kindling, and a crew that can act promptly still needs someone to question its reports.',accord:'The cells keep the city and the carrier keeps the sky. The market witnessed the agreement.'}))CUES.push(row('veyra.kindling.end.'+id,'city','tamsin','After the Lid',s=>kinAt(s,4)&&kin(s)?.end===id,[c('Kindling’s own settlement',line),c('Carnivorous’s reflection','This determines the movement’s own voice, not the government of Veyra.')],true));
CUES.push(row('veyra.companion.three-names','city','tamsin','Three names returned',s=>oneOf(s.flags?.arc?.names?.end,['stayed','stepped'])&&oneOf(s.flags?.arc?.names?.told,['all','part','none']),[c('Carnivorous’s reflection','Three names mattered to Tamsin before they mattered to the cause. What she heard and what she chooses afterward remain hers.')]));
CUES.push(row('veyra.journey.buoy','city','odessa','A light for the long way',s=>s.flags?.trip?.done===1,[c('Halden Terrace','The guide light has been restored. It marks the way home in the dark.'),c('Odessa','A light that works is a small thing. Tell that to the person arriving in the rain.')],true));
for(const [id,npc,title,values,line] of [
  ['heist','lusk','The assessor’s ledgers',['burned','sold'],'The ledgers changed who can claim a debt. The market feels the choice.'],
  ['rescue','ferrin','Below the waterline',['den','seed'],'The pump crew is safe. A different part of the city is paying for the choice of where the water went.'],
  ['investigation','marsh','Thin medicine',['exposed','covered'],'One person signed the clinic receipt. The next patient will still have to trust what comes out of the crate.'],
  ['escort','ngozi','The grain run',['market','hungry'],'The grain made it down from the gardens. A delivery is not complete until somebody has eaten.'],
  ['rivalry','jinx','Beaten to it',['humbled','partner','spared'],'A race has a time and a winner. It also has two people who will meet again on the same lane.'],
]) CUES.push(row('veyra.job.'+id,'city',npc,title,s=>oneOf(s.flags?.quests?.[id],values),[c('Carnivorous’s reflection',line)]));

// A two-world comparison is a player's optional reflection after both local
// proceedings, not an imported government decision or a Convergence stage.
// Even a sealed or deferred receipt contributes no private contents.
const compared = s => act(s,15)&&oneOf(vc(s)?.ending,Object.keys(mainOutcomes))&&va(s)?.contact===1&&oneOf(va(s)?.custody,Object.keys(custody))&&kh(s)?.step===5&&oneOf(kh(s)?.choice,['cut','rigged'])&&kh(s)?.act2?.step===6&&oneOf(kh(s)?.act2?.choice,['fight','deal'])&&kh(s)?.act3?.step===6&&oneOf(kh(s)?.act3?.choice,['local','shared','meter']);
CUES.push(row('galactic.compare.kharuun.receipts','kharuun','hadda','A receipt is not a right',compared,[c('Carnivorous’s comparison','Veyra asked who may retain a receipt. Kharuun asked what the record actually permits. A signed receipt said what was accepted; it did not grant title to the water.'),c('Hadda Roun','If a keeper lends a record, the well is still here. Bring that distinction to the next ordinary clerk.')],true));
CUES.push(row('galactic.compare.veyra.transit','city','hale','A return that carries no claim',s=>compared(s)&&operationStage(s.flags,'kharuun-orbit','reach-transit-copy')===4,[c('Carnivorous’s comparison','A Kharuun transit desk recorded a closed return under its existing custody term. Neither the household names nor the original archaeological record are required here.'),c('Inspector Hale','An entry can be valid in two offices, and the right it describes can remain in just one. I shall write that as a condition, not an exception.')],true));

// Ordinary dispatch accounts are independent of surface campaigns. Only an
// actual settled orbital ledger stage enables their local desk scene.
for(const [zone,id,title,who,line] of [
  ['space','loose-ledger','What came back','Patience dispatch','The ledger is back in the carrier. The entries can be checked by the people who actually handled the load.'],
  ['kharuun-orbit','water-manifest','A canister, once counted','Dry Measure','A serial was entered twice. The returned manifest is a beginning of a correction, not ownership of somebody else’s water.'],
  ['kharuun-orbit','counterweight-manifest','The next loading window','Copper Ledger','The ore receipt is back. One shipment can be counted without rewriting the accounts at Dry Measure.'],
  ['kharuun-orbit','three-witnesses','Two clocks, one account','Nessa Venn · Sundial Works','Two ordinary clocks were read and their witnesses returned. A receipt is useful precisely because someone can compare it.'],
]) CUES.push(row(`${zone==='space'?'veyra':'kharuun'}.orbit.${id}`,zone,'orbit:'+id,title,s=>operationStage(s.flags,zone,id)===4,[c(who,line),c('The dispatch counter','The next crew can read what was settled. No new right on the surface follows from this return.')]));

// Quiet Isle has a local, earned epilogue, not an enacted royal reception.
const receptionEarned = (s,choice) => {
  const h=s.flags?.habes, q=h?.civic, m=q?.mediation, r=q?.reception;
  return h?.step===7&&h?.evidence===15&&oneOf(h?.choice,['audit','joint','crown'])&&
    m?.stage===4&&m?.papers===7&&oneOf(m?.resolution,['ledger','pool','defer'])&&
    oneOf(q?.liaison,['guide','independent'])&&r?.accepted===true&&r?.heard===3&&r?.choice===choice;
};
CUES.push(row('habes.reception.open','habes','habes-dara','The empty chair',s=>receptionEarned(s,'open'),[
  c('Dara Vos','I have seen the gallery after the guests leave. There are always unused chairs. I want this next invitation to reach the people who set them out.'),
  c('Dara Vos','The houses must keep their promises when the doors open. Leaving a chair free is not the same as giving someone a voice.'),
  c('Carnivorous’s reflection','A public invitation is a beginning. The people who receive it will decide what it becomes.')
],true));
CUES.push(row('habes.reception.separate','habes','habes-dara','Two invitations',s=>receptionEarned(s,'separate'),[
  c('Dara Vos','I would fold two copies of each invitation. One for the house that sends it, one for the person who has to answer.'),
  c('Dara Vos','Each house must answer for its own guests now. I will be watching for the names neither list includes.'),
  c('Carnivorous’s reflection','A boundary can make responsibility visible. It can also make an empty chair easier to overlook.')
],true));

// The revised Act I route carries bounded earned memories into the sandbox
// and later hearings. A legacy save cannot infer any of these decisions.
const first=s=>s.flags?.act1?.route===1?s.flags.act1:null;
const recalled=s=>done(s,8)&&first(s)?.aftermath===1&&first(s)?.malekEncounter===1;
for(const [id,line] of Object.entries({
  custody:'The two original fragments are still here. We can lend a copy only with the keepers’ permission. You did not ask me to discard the second account.',
  shared:'The copied readings have reached independent scholars. They still disagree. Thank you for not asking us to make them agree before lending them.',
}))CUES.push(row('veyra.revised.sanctuary.'+id,'city','ilse','Two honest readings',s=>recalled(s)&&first(s)?.sanctuary===id&&first(s)?.sanctuaryPush===1&&first(s)?.sanctuaryPull===1,[c('Keeper Ilse',line),c('Keeper Ilse','An observation can travel without becoming a verdict.')],true));
for(const [id,line] of Object.entries({
  sealed:'The sealed pages remain with the keepers. The decision did not make the witness names public.',
  witnesses:'Those named received a redacted account. One has already asked not to be quoted. They have that right.',
  erased:'The entry is gone. I know what had to be removed, but I cannot promise the next witness will trust us with another name.',
}))CUES.push(row('veyra.revised.witness.'+id,'city','moth','The witness copy',s=>recalled(s)&&first(s)?.evidence===id,[c('Moth',line),c('Moth','The archive belongs to the people who spoke. No new order changes that.')]));
for(const [id,line] of Object.entries({
  refuse:'You refused the lord’s private invitation. That does not decide who gets to write the next public rule.',
  question:'You asked who could audit the Measure. That is not an answer, but it is a question a public desk ought to be willing to hear.',
  delay:'You left his offer unanswered. You owe this hearing no private oath either.',
}))CUES.push(row('veyra.revised.measure.'+id,'city','hale','An answer at a public desk',s=>recalled(s)&&act(s,10)&&va(s)?.contact===1&&first(s)?.malek===id,[c('Inspector Hale',line),c('Inspector Hale','Valech’s comparison established only that two entries were not two deliveries. Nothing here settles the old Hush questions.')],true));
CUES.push(row('galactic.compare.kharuun.tacet','kharuun','hadda','Different observations',s=>recalled(s)&&kh(s)?.step===5&&oneOf(first(s)?.sanctuary,['custody','shared'])&&first(s)?.sanctuaryPull===1&&first(s)?.sanctuaryPush===1,[
  c('Carnivorous’s comparison','At Tacet House, two honest observers heard different things in one ordinary rainstorm. The records survived without becoming a single official memory.'),
  c('Hadda Roun','A bucket has to reach a real person. Two readings can disagree while we keep the water flowing. I will keep both columns open.')
]));

// Offered at the existing workshop, before the existing Convergence job.
const ARRIVALS_SCENE = 'veyra.convergence.arrivals';
CUES.push(row(ARRIVALS_SCENE, 'city', 'odessa', 'The blank arrival',
  s => guides(s.flags) && openKinds(s.flags, s.story)[0] === 'cv_arrivals' && s.flags.convergence?.aside?.cv_arrivals == null, [
    { who: 'Halden Terrace', line: 'Flight lights pass the workshop. The dispatch board still has room for another ship.', events: [{ at: .45, cue: 'transitPass' }] },
    { who: 'Odessa', line: 'Look at the arrival column. The clerk has left it blank. I would like to know who was meant to fill it in.', events: [{ at: .18, cue: 'servoShift' }] },
  ], true));

// An optional scene is visible only at a suitable local conversational entry.
// Sort detailed/late beats before older ones; caller displays one at a time
// so an existing merchant or story menu never turns into a new campaign UI.
export function availableMissionCues(npc,state) {
  if (!state || state.prologueActive || !state.flags || typeof npc!=='string') return [];
  return CUES.filter(q=>q.zone===state.zone&&q.npc.includes(npc)&&q.gate(state)).reverse();
}
export const missionCueIds = () => CUES.map(q=>q.id);

function viewAt(api,npc) {
  const me = api.playerPos?.(), speaker = api.npcPos?.(npc) || me;
  if (!me || !speaker || ![me.x,me.y,me.z,speaker.x,speaker.y,speaker.z].every(Number.isFinite)) return undefined;
  // Modest local arc, not a teleport or a far-scene load. The engine rejects
  // blocked/out-of-range authored rails and uses the current live view.
  const p=[me.x+7,me.y+4,me.z+8], t=[me.x+4,me.y+4.4,me.z+10], look=[speaker.x,speaker.y+1.1,speaker.z];
  return {from:p,to:t,look,seconds:4,fov:52};
}
function arrivalShots(api, camera) {
  const me = api.playerPos?.(), speaker = api.npcPos?.('odessa');
  if (!camera || !me || !speaker) return undefined;
  const dx = me.x - speaker.x, dz = me.z - speaker.z, span = Math.hypot(dx, dz);
  if (span < .5 || !Number.isFinite(span)) return undefined;
  const x = dx / span, z = dz / span;
  const frame = (distance, height, side) => [speaker.x + x * distance - z * side, speaker.y + height, speaker.z + z * distance + x * side];
  const close = { from: frame(2.5, 1.68, .38), to: frame(2.25, 1.62, .3),
    look: [speaker.x, speaker.y + 1.54, speaker.z], fov: 40, seconds: 2.6 };
  return [{ at: 0, camera }, { at: 2.55, camera: close }];
}
function patienceViews(api) {
  const me=api.playerPos?.(),speaker=api.npcPos?.('varro');
  if(!me||!speaker)return [];
  const dx=me.x-speaker.x,dz=me.z-speaker.z,span=Math.hypot(dx,dz);
  if(!Number.isFinite(span)||span<.5)return [];
  const x=dx/span,z=dz/span;
  const frame=(distance,height,side)=>[speaker.x+x*distance-z*side,speaker.y+height,speaker.z+z*distance+x*side];
  const close=(d0,d1,h,side,fov)=>({from:frame(d0,h,side),to:frame(d1,h,side*.7),look:[speaker.x,speaker.y+1.35,speaker.z],seconds:3.2,fov});
  // Both live camera rails remain subject to the director's collision/visibility checks.
  return [close(3.3,3.0,1.85,.55,52),close(2.65,2.45,1.65,.28,43)];
}
// Global Veyra jobs are suspended when another local planet owns the zone.
// Do not use their hot flag to exclude a local planet's public completed scene.
const safe = state => state?.mode==='foot' && !state.prologueActive && !(state.heat>0) && state.player?.alive!==false &&
  (!['city','space'].includes(state.zone) || state.api?.busy?.()!==true);
function playCue(cue, api, npc) {
  const cinema = api.cinematic;
  const camera = cue.scenic ? viewAt(api, npc) : undefined;
  const shots = cue.id === ARRIVALS_SCENE ? arrivalShots(api, camera) : undefined;
  const briefing = cue.id === PATIENCE_BRIEFING ? patienceViews(api) : null;
  const beats = cue.lines.map((line, i) => ({
    ...line,
    ...(briefing ? (briefing[Math.min(i, briefing.length - 1)] ? { camera: briefing[Math.min(i, briefing.length - 1)] } : {}) : i === 0 && camera ? (shots ? { shots } : { camera }) : {}),
    ...(i === 1 && shots ? { camera: shots[1].camera } : {}),
    action: i + 1 === cue.lines.length ? 'Return to gameplay' : 'Continue',
  }));
  cinema.register({ id: cue.id, zone: cue.zone, title: cue.title,
    intro: cue.id === ARRIVALS_SCENE ? 'The Convergence' : cue.id === PATIENCE_BRIEFING ? 'Long Patience · Flight deck' : 'An earned story moment', beats });
  cinema.play(cue.id);
}

export function missionCueOption(npc,state,onlyId) {
  const api=state?.api, cinema=api?.cinematic;
  if (!cinema?.register || !cinema?.play || !cinema?.seen || !safe(state)) return [];
  const cue=availableMissionCues(npc,state).find(q=>(!onlyId||q.id===onlyId)&&!cinema.seen(q.id));
  if (!cue) return [];
  return [{t:'View story scene: '+cue.title,note:'Optional cinematic',f:()=>{
    // ui.choose synchronously closes its own stack after the handler returns.
    // Revalidate zone, state, normal foot access and seen flag after that close.
    queueMicrotask(()=>{
      if (!safe(state) || !availableMissionCues(npc,state).some(q=>q.id===cue.id) || cinema.seen(cue.id)) return;
      playCue(cue, api, npc);
    });
  }}];
}

// Reviewing Act I scenes uses the original NPC and seen receipt. A replay
// cannot expose a scene from another save, move the player or re-run a mission.
export function liberationSceneReplayOptions(npc, state) {
  const api = state?.api, cinema = api?.cinematic, flags = state?.flags;
  if (!cinema?.register || !cinema?.play || !cinema?.seen) return [];
  const nearby = () => {
    const player = api.playerPos?.(), speaker = api.npcPos?.(npc);
    return player && speaker && Math.hypot(player.x - speaker.x, player.y - speaker.y, player.z - speaker.z) <= 5;
  };
  const available = () => state.flags === flags && state.api?.cinematic === cinema && safe(state) && nearby()
    ? availableMissionCues(npc, state).filter(cue => cue.allowReplay && cinema.seen(cue.id)).reverse()
    : [];
  return available().map(cue => ({ t: 'Replay: ' + cue.title, f: () => {
    queueMicrotask(() => {
      if (available().includes(cue)) playCue(cue, api, npc);
    });
  } }));
}
