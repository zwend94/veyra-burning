// Book IX: what remains of the old order, and whether an heir owes anyone the work of rebuilding it.
// Every arrival is bounded to one group. Existing route and battle mechanics are used, not parallel fleet simulation.
import { finished, bookState } from './saga-state.js';

// Sor's completed Book VIII choice changes the existing workshop encounter.
// The record is read once when the chapter is constructed; no new save state.
export function clockWorkshopRelief(flags) {
  if (!finished(flags, 'clock')) return null;
  switch (bookState(flags, 'clock').picks.ending) {
    case 'stayed': return { secondCount:1, radio:['Quienna Vos','Sor copied the arrivals ledger. Our lookout turned one collector away before the second group reached the market. Clear the entrance.'] };
    case 'home': return { ally:'Perr’s harbour watch', radio:['Quienna Vos','Perr asked the adult harbour watch to volunteer while Sor stays with the drawings. They are here to keep this entrance open.'] };
    default: return null;
  }
}
export default K => {
  const { at, sky, speak, person, doc, weigh, decide, talkCity, gather, flyTo, reachZone, quiet, dogfight, escort, hold, fork, picked, fits } = K;
  const stell = (p,t) => person('Stell Orr',p,'ngozi',0x645b79,t);
  const iva = (p,t) => person('Iva Rael',p,'mirel',0x3f6f73,t);
  const quienna = (p,t) => person('Quienna Vos',p,'trader',0x718c81,t);
  const ockry = (p,t) => person('Corvo Ockry',p,'marsh',0x6e5f48,t);
  const canopy = i => at('city','canopy',i);
  const meridian = i => at('space','meridian',i);
  const patience = i => at('space','patience',i);
  const anchorage = i => at('city','anchorage',i);
  const cross = i => at('city','cross',i);
  const market = i => at('chandra','chandra-lantern-market',i);
  const T = {
    ngozi: [
      ['','Nine years after the Convergence. The city and pilot retain their playable appearance; the corridor has given Stell a lifetime of her own.'],
      ['Ngozi','The Five have lost their emergency fleet to a new league of toll captains. Some harbours recognize the league; others have barred their inspectors. In the middle of it all, eleven genuine lenses from a lamp that had one. Four have my receipt stamp, which she stole from an apple crate. Get my stamp back.'],
      ['Stell Orr','I bought it from a man who said it was genuine. You have to respect the supply chain.'],
      ['Ngozi','You bought it from my apple crate.'],
      ['Stell Orr','That explains the apples.'],
    ],
    scam: [
      ['Quienna Vos','I paid for a lens to take back to my harbour. It does not bend light far enough to show the channel.'],
      ['Stell Orr','Genuine reproduction. If you read the small type.'],
      ['Quienna Vos','The small type says “guaranteed genuine”.'],
      ['Stell Orr','That is an unfortunate choice of small type.'],
      ['Stell Orr','You know me. You have the ribbon. Please do not do the thing where everybody tells me I have his eyes.'],
    ],
    con: ['Quienna Vos','Are you two going to tell me who sold me this before I hire someone to collect?',[
      ['named','Tell Quienna who Stell is and what she sold','The claim is put on record',[['Stell Orr','Fine. Stell Orr, seller of bad lenses and exceptionally good excuses. The money is still mine until somebody shows me a properly lit harbour.'],['Quienna Vos','Then you can show me one. Bring the real thing and I will call that a refund.']]],
      ['covered','Cover the purchase while Stell replaces it','Quienna receives a direct promise',[['Stell Orr','You paid for that? That was a truly terrible investment. I am apparently going to have to make it a good one.'],['Quienna Vos','No interest. I want a light, not a debt that goes round and round.']]],
    ]],
    contract: [
      ['Quienna Vos','Three boats went up the wrong channel this week. Nobody died, but one lost its winter cargo. Ockry offers his own route if we sign all our slips to him. His league has a provisional claim to the Five’s navigation authority. Your name, Stell, could make the claim look legitimate.'],
      ['Stell Orr','There it is. Everyone wants my name on a thing before they ask what I do.'],
      ['Stell Orr','Then give me a day and a piece of glass.'],
      ['Quienna Vos','The lens alone does nothing. I know of a tower. Your aunt has the key. A retired navigator has the chart. Neither wants to see you.'],
      ['Stell Orr','That is a lovely job. I would like a deposit for every person who hates me.'],
    ],
    pursuit: [['Stell Orr','Those collectors have come to find my address. Do not give them my address. I have three, and two are wrong.']],
    lane: [
      ['Corvo Ockry','The Five could not agree who owned the fleet after your father died. Our league bought the motion in three ports and the contracts in two. I sell safe passage: published prices, paid crews, lights that work. I can make your name the public face of the new charter, Stell.'],
      ['Stell Orr','If your charter is so good, why do you need a dead man’s daughter to sign it?'],
      ['Stell Orr','What happens to somebody who has not got the price?'],
      ['Corvo Ockry','We do not close the harbour. We stop advertising a safe passage to it.'],
      ['Stell Orr','You turn the light off. That is a very expensive way of saying it.'],
    ],
    audit: [
      ['Berth clerk','These are the records. Maintenance costs more than the old volunteer tenders could supply. Ockry pays the wages, including mine.'],
      ['Stell Orr','And this page? Harbour slips reassigned after default. The crews are employed, the harbours are owned.'],
      ['Berth clerk','The contracts are legal. The routes are safe. I cannot make either fact cancel the other.'],
    ],
    toll: ['Corvo Ockry','The old school council wants you to reclaim the lamps as hereditary keeper. I want you to sponsor our unified lanes. If you reject both, you still need equipment. I can put you on the books today.',[
      ['dealt','Take his equipment lease on published terms','The lease helps, but the harbour retains a decision',[['Corvo Ockry','I want the inspection record, not a monument. You will find my tools better than my manners.'],['Stell Orr','Write in bright ink that the tower remains unlocked while we work.']]],
      ['defied','Refuse exclusive control and obtain parts separately','The harbour keeps its bargaining power',[['Corvo Ockry','Your old man tried to run everything without a price. It still cost people. I hope you count that.'],['Stell Orr','I intend to count every bolt, not every person as a bolt.']]],
    ]],
    key: [
      ['Iva Rael','The lock is cold. That is the good thing about it. I turned it with both hands the day your father failed to come back. The old council sent me a warrant naming you successor. I sent it back. The Five have no right to put a child into that office.'],
      ['Iva Rael','The lane is not steering by his lamps any longer. Do not tell me you mean to restore that.',null,{'lamps.ending':'out'}],
      ['Iva Rael','The light survived and people kept seeing his name on it. I would like them to stop mistaking a name for a person.',null,{'lamps.ending':['lit','false']}],
      ['Stell Orr','I do not want his job. I want a way into a tower, one lens, and maybe to be allowed to leave when I am done.'],
      ['Iva Rael','The door may open. You do not inherit the right to close it.'],
    ],
    lens: [
      ['Perr Voss','The lens from Earshot is split through the middle. A replacement needs the old curvature. I kept the broken piece because no two of those lenses were alike.'],
      ['Stell Orr','So you have the genuine article. I have eleven offers if you are interested.'],
      ['Perr Voss','You can keep the twelve together as a lesson on advertising. Here are the dimensions.'],
      ['Sor Pell','I stayed for a season. I wrote everything down. I am here because Perr asked if I wanted to come.',null,{'clock.ending':'stayed'}],
      ['Sor Pell','We went home together. I kept the drawings and Mum’s letter. You can see the drawings if you promise not to sell them.',null,{'clock.ending':'home'}],
    ],
    chart: [
      ['Navigator','I marked the safe channel on this paper after the wreck. The old council wants a secret route for its own vessels. Ockry wants to buy it. I was tired and nearly signed both.'],
      ['Stell Orr','I cannot pay him what he offered you. But I can make the chart public.'],
      ['Navigator','Put a copy on every boat. Do not tell them the water will always behave just because the paper is good.'],
    ],
    build: [['Stell Orr','Key, lens, chart. Now we can work. The people who brought these are not my crew unless they decide to be. That should save us an argument later.']],
    arrivals: [
      ['Alis Denn','Lantern Section answering. The section remembers who went out for us when the false lamps were still working. We have brought spare regulators.'],
      ['Mera Pacht','We found the right ones after checking the serial numbers twice. Perr will insist on a third, so we brought his glasses.'],
      ['Harr’s recorded recommendation','A person at every lamp. Let each one say their name.'],
      ['Perr Voss','She did not live to see it. This is her recommendation, not her voice on a live channel.'],
    ],
    secondWave: [
      ['Runa Selv','The class brought ordinary blankets. No lessons unless somebody asks.'],
      ['Iva Rael','I heard what happened at your last class. You finished it with everybody’s feet on their own decks, did you not?'],
      ['Tavri Elt','My survey crew is holding position. The safest crossing is often made slower, and we can wait.'],
      ['Oma Dell','We have soup, and you can eat it on your own if you like.',null,{'company.ending':'given'}],
      ['Elais Torne','There is still a custom aboard, and I have not agreed to it again. Today I brought the letters I was asked for.',null,{'company.ending':'taught'}],
      ['Nem Rell','We had the thaw vote. I voted for the open post. I still go to supper with them.',null,{'company.ending':'voted'}],
      ['Quienna Vos','The harbour is ready. We have the chart on every registered crew’s board.'],
    ],
    ending: ['Quienna Vos','Both blocs have gathered outside the harbour. The old council will recognize a keeper if we name one; Ockry’s league offers a service charter; our crews have drawn up a harbour constitution. None commands this tower yet. Once the lamp is warm, who keeps it?',[
      ['kept','Stell tends it until she chooses a successor','A keeper with a finite duty',[['Stell Orr','One season. I can train the next tender. And somebody is going to pay me for the work, because apparently I have bills.'],['Iva Rael','A season, in writing. No eternal office. Good.']]],
      ['harbour','The harbour elects its own roster','The shared charter is published',[['Quienna Vos','Each crew holds a copy of the chart. We will publish our costs and names. I will put my own name in the first roster.'],['Stell Orr','Excellent. You have just inherited a pile of receipts.']]],
      ['ockry','Contract Ockry under an open-channel charter','A limited paid service, not ownership',[['Corvo Ockry','Annual maintenance paid by the harbour, no per-hull toll, the chart public. I can make that work.'],['Stell Orr','Then you can make money by keeping a light on instead of threatening to turn it off.']]],
    ]],
    final: [
      ['Iva Rael','The lens is warm. The new charter names a keeper the council can recognize, but it expires. They cannot appoint an heir without consent.',null,{ending:'kept'}],
      ['Iva Rael','The crews adopted their own charter, and the council has agreed to recognize it. The league must negotiate with the harbour in the open.',null,{ending:'harbour'}],
      ['Iva Rael','The league signed away the exclusive slips. Their charter is now a service contract, not a new throne.',null,{ending:'ockry'}],
      ['Stell Orr','I will keep the ribbon. I can be his daughter without being his office.'],
      ['Sor Pell','Mum wanted a person at every lamp. I can read her letter here now without wanting anybody to bring her back.'],
      ['Quienna Vos','The next boat has asked to enter. Tell them the bearing, the tide, and that there is a light at both ends.'],
      ['Stell Orr','Then ask where they want to go.'],
    ],
  };
  return {
    offer:[['Ngozi','Nine years after the Convergence, the corridor has brought a young woman to my market. She is selling too many genuine lenses.','Go to the Canopy']],
    chapters:[
      () => [
        talkCity('ngozi','Find out who is selling false Rael lenses',T.ngozi),
        gather('Meet Stell and the customer who bought a counterfeit','city',[stell(canopy(0),T.scam)]),
        gather('Resolve the claim with Quienna before accepting the job','city',[quienna(canopy(1),weigh([], 'con', T.con))]),
        gather('Read the harbour’s actual service request','city',[quienna(canopy(2),T.contract)]),
        dogfight('Defend the harbour courier from collectors following Stell',{zone:'space',at:sky('space',2),label:'Harbour courier',guard:{type:'shuttle',name:'Harbour courier',hull:1000,shield:250},foes:[['scrapper',2,'Collector']],radio:T.pursuit[0]}),
        gather('Meet the lane inspector at Meridian','space',[quienna(meridian(0),[['Quienna Vos','The courier arrived. Here are two receipts and a name. Corvo Ockry. He wants us to sign for the whole route.']])]),
      ],
      () => [
        gather('Hear Ockry’s proposal in person','space',[ockry(meridian(1),T.lane)]),
        gather('Inspect the actual maintenance and default records','space',[person('Berth clerk',meridian(2),'ames',0x637267,T.audit)]),
        gather('Negotiate the equipment agreement with Ockry','space',[ockry(meridian(3),weigh([], 'ockry', T.toll))]),
        fork(() => picked('ockry')==='dealt'
          ? escort('Escort the leased equipment shuttle to the transfer',{zone:'space',from:sky('space',1),to:sky('space',1,1400,60,500),speed:30,ship:{type:'shuttle',name:'Ockry equipment service',hull:1200,shield:250},waves:[[.4,[['scrapper',2,'Salvor']],['Stell Orr','The lease does not cover losing the tools.']]]})
          : escort('Escort a communal parts boat to the transfer',{zone:'space',from:sky('space',1),to:sky('space',1,1400,60,500),speed:30,ship:{type:'shuttle',name:'Harbour parts cooperative',hull:1200,shield:250},waves:[[.4,[['scrapper',2,'Salvor']],['Stell Orr','That is every part we could get. Keep them safe.']]]})),
        gather('Collect the receipt and the correct tool manifest at Patience','space',[stell(patience(1),[['Stell Orr','All tools accounted for. I have never been so relieved to see an invoice.']])]),
        gather('Determine who holds the tower key','space',[quienna(patience(2),[['Quienna Vos','Iva keeps a slip in Anchorage. Do not just turn up waving your father’s name about.']])]),
      ],
      () => [
        gather('Ask Iva for permission to enter her tower','city',[iva(anchorage(0),T.key)]),
        gather('Find Perr and the old lens dimensions','city',[person('Perr Voss',cross(0),'rusk',0x4a6078,T.lens)]),
        gather('Ask the retired navigator for the chart','city',[person('Navigator',cross(1),'tobin',0x798177,T.chart)]),
        gather('Reconcile the key, lens and chart with Stell','city',[stell(cross(2),T.build)]),
        flyTo('Send the new harbour’s open channel chart through Chandra orbit','chandra-orbit',sky('chandra-orbit',2),{r:260,hold:3,label:'Open chart beacon',pages:[['Quienna Vos','Every crew has the route. We need the lamp visible before night traffic starts.']]}),
        reachZone('Land at the Lantern Market harbour approach','chandra'),
      ],
      () => {
        const relief = clockWorkshopRelief(K.G?.flags);
        return [
        gather('Receive the first group of volunteers and regulators','chandra',[person('Alis Denn',market(0),'hale',0x6a7c92,T.arrivals)]),
        hold('Protect the workshop while the new lamp warms',{zone:'chandra',at:market(1),label:'Lamp workshop',secs:60,allies:[['marksman',1],...(relief?.ally ? [['marksman',1,relief.ally]] : [])],radio:relief?.ally ? relief.radio : undefined,waves:[[15,[['baton',2]],['Stell Orr','They can have any of my counterfeit lenses. Not the working one.']],[39,[['hookman',relief?.secondCount ?? 2]],relief?.secondCount ? relief.radio : ['Quienna Vos','Second group approaching the market. Clear the entrance.']]]}),
        gather('Receive the second wave of volunteers and harbour supplies','chandra',[person('Runa Selv',market(2),'mirel',0x6a8883,T.secondWave)]),
        quiet('Let the tested lens settle before setting the channel',{zone:'chandra',foot:true,at:market(3),label:'New lamp inspection',secs:8,r:7,pages:[['Stell Orr','Temperature stable. One genuine lens. I am never going to live that down.']]}),
        gather('Choose how the harbour will govern the lamp','chandra',[quienna(market(0),weigh([], 'ending', T.ending))]),
        escort('Guide the first civilian boat down the published safe line',{zone:'chandra-orbit',from:sky('chandra-orbit',2),to:sky('chandra-orbit',2,1400,70,300),speed:30,ship:{type:'shuttle',name:'First harbour crossing',hull:1200,shield:300},radio:{start:['Quienna Vos','The channel is published. Follow the new mark.']}}),
        gather('Return to the harbour and stand in the new light','chandra',[stell(market(0),T.final)]),
      ]; },
    ],
    endings:{kept:'A keeper for a season',harbour:'The harbour keeps its own lamp',ockry:'An open charter'},
    log:[
      [['Quienna hired Stell after the claim was put on record.',{con:'named'}],['Quienna accepted a replacement guarantee, and Stell undertook the job.',{con:'covered'}]],
      [['Ockry leased equipment without taking the tower.',{ockry:'dealt'}],['The harbour obtained its own parts without an exclusive lease.',{ockry:'defied'}]],
      'Iva released the key, Perr supplied the lens dimensions, and the navigator made the safe chart public.',
      [['Stell agreed to keep the lamp for one season and train a successor.',{ending:'kept'}],['The harbour owns the roster, costs and chart in public.',{ending:'harbour'}],['Ockry accepted an open-channel service charter without per-hull tolls.',{ending:'ockry'}]],
    ],
    greets:{ngozi:[['She bought a receipt stamp. Properly! I have framed the receipt.',{done:'heirs'}]],brannik:[['The harbour’s chart is on my wall. I am not charging to look at it.',{done:'heirs'}]]},
    bonds:{con:{named:[['sg-quienna',10]],covered:[['sg-stell',10]]},ockry:{dealt:[['sg-ockry',10]],defied:[['sg-quienna',8]]},ending:{kept:[['sg-stell',20]],harbour:[['sg-quienna',20]],ockry:[['sg-ockry',15]]}},
  };
};
