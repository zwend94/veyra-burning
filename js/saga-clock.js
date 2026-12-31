// Book VIII: a journey undertaken after the Lane crisis, not a return of the dead.
// A parent and his ward test Corrin's interpretation of what happened, rather than merely repeating it.
// The lane that survived VII determines how Perr can establish an honest fix.
// Offsets are relative to the same surveyed, open-sky mark near Tallow Transfer.
// No extra chapter, save field or reward is created for a reading.
export function clockPassagePlan(ending) {
  if (ending === 'out') return { kind: 'course', title: 'Chart three independent marks through the dark passage', label: 'Dark passage mark',
    marks: [[-650, 0, -450], [-325, 0, -225], [0, 0, 0]],
    radio: ['Perr Voss', 'No Rael lamp is accepted now. Three independent chart fixes instead. I will read each bearing back to you, Sor.'] };
  if (ending === 'false') return { kind: 'quiet', title: 'Hold position and verify the false-light warning', label: 'Warning-line verification', r: 220, secs: 6,
    radio: ['Perr Voss', 'The warning is a bearing, not a route. Hold still while we compare it with the receiver clock. We are not following another false light.'] };
  return { kind: 'fly', title: 'Follow the first heading to Tallow Transfer', label: 'First corridor signal', r: 260, hold: 3,
    ...(ending === 'lit' ? { radio: ['Perr Voss', 'The line still carries a Rael light. We can take its bearing, but I want a separate clock before we trust it.'] } : {}) };
}

export default K => {
  const { at, sky, speak, person, doc, weigh, decide, talkCity, gather, reachZone, flyTo, quiet, dogfight, escort, fork, picked, fits, course } = K;
  const perr = (p, t) => person('Perr Voss', p, 'rusk', 0x4a6078, t);
  const sor = (p, t) => person('Sor Pell', p, 'tobin', 0x6b7460, t);
  const nuri = (p, t) => person('Old Nuri', p, 'ames', 0x776b58, t);
  const stell = (p, t) => person('Stell Orr', p, 'ngozi', 0x716b82, t);
  const tallow = i => at('space', 'tallow-transfer', i);
  const island = i => at('habes', 'quiet-isle', i);
  const archive = i => at('elyndra', 'drowned-archive', i);
  const basin = i => at('elyndra', 'silent-basin', i);
  const glass = i => at('chandra', 'chandra-glasswood', i);
  const T = {
    summons: [
      ['Brannik','The Five sent a summons to every surviving lamp tender. The wardens want every independent school licensed by the same office that gave Corrin his emergency powers. The schools say the office should stand trial first. Neither side has his route.'],
      ['Perr Voss','I have been ordered not to fit a lamp until the inquiry ends. Every family on my berth has a job waiting for me, but an inspector has taken my permit.'],
      ['Perr Voss','The investigators offered to restore my permit if I incriminated the schools. I bargained for the right to leave and bring them evidence. We have one legal passage until the hearing, and then they can impound my boat. Will you take us?'],
      ['Sor Pell','He said I could stay in Halden. I have already packed.'],
      ['Perr Voss','I noticed you packed three sandwiches for a voyage of several days.'],
      ['Sor Pell','Four. One is for Mum if we find her.'],
      ['Perr Voss','We will not find her, Sor. But I have something in this envelope that belongs to you. Let us start where she last wrote the address.'],
      ['Perr Voss','The first light is still working. That does not mean what happened below it was right. We will take one bearing and record our own clock.',null,{'lamps.ending':'lit'}],
      ['Perr Voss','Nobody steers by a Rael light since the lane went dark. I have the keeper’s old chart, but we need three independent fixes before anyone will accept it.',null,{'lamps.ending':'out'}],
      ['Perr Voss','You left a warning in the false line, not a promise that it was safe. The controller will accept a stationary verification of the warning before we enter.',null,{'lamps.ending':'false'}],
    ],
    ingress: [
      ['Perr Voss','That was Tallow Transfer’s first heading. I made those lamps. The receiver should have flashed once every second. What did you count, Sor?'],
      ['Sor Pell','It has flashed six times since we came out of the skip. Your watch says three.'],
      ['Perr Voss','Excellent. My watch has offended somebody. We will submit both counts. I am not going to correct either just because the chart says it is safe.'],
      ['Transfer controller','The inquiry has frozen the tender register. I can accept your recorder trace as a sealed evidence route. Keep the original, and take a signed copy into the clock house.'],
    ],
    clocks: [
      ['House attendant','Welcome. The tender came here eleven years before you. We remember the man: he spent three evenings getting the big clock to keep our time.'],
      ['Perr Voss','Our time? His departure was eleven weeks before his return.'],
      ['House attendant','Then keep both figures. Do not correct either. He had a habit of throwing away the one that hurt.'],
    ],
    letter: [
      ['Sor Pell','You have been carrying that envelope since Brannik. Is it hers?'],
      ['Perr Voss','It is. Her last report stopped halfway through your name. The letter was in the second drawer beneath the drawings you sent.'],
      ['Perr Voss','I chased her in the tug that night. We reached the house too late. You must not think I did not go.',null,{'lamps.harr':'told'}],
      ['Perr Voss','The pilot carried her voice through the dark. I was asleep. She had asked for the night, and the pilot gave it to her.',null,{'lamps.harr':'waited'}],
    ],
    tell: ['Perr Voss','Sor has asked what happened. Do we read the report now, or tell him first?', [
      ['aloud','Read the report together','Sor may hear her own account',[['Sor Pell','She warned every ship and they stopped. He opened the tank after they stopped?'],['Perr Voss','He did. Your mother saved them. He did not know, and he did not ask.'],['Sor Pell','Then tell the Five that part first. Not the part about the tank.']]],
      ['gently','Explain it, then let Sor choose when to read','The letter remains his',[['Perr Voss','She kept a lamp going until every ship was safe. Somebody who should have listened to her opened the tank, and she died.'],['Sor Pell','You can give me the letter now. I will read it when we are back in the boat.']]],
    ]],
    return: [['Perr Voss','You got him through that. The inquiry claims Corrin learned his methods at the schools; the route already contradicts their calendar. The next heading is a house near the old gardens, with one name written beside it. Stell. I do not know any Stell.']],
    arrival: [
      ['Sor Pell','That island looks like it has been waiting for us.'],
      ['Perr Voss','It has been waiting a lot longer than us. Look at the names on the quay. Same paint, new names under it.'],
      ['Perr Voss','Keep the tender in sight. Do not follow a light just because it looks like one we used to know.'],
    ],
    roof: [
      ['Roof keeper','Corrin? The large roof over the cistern is his work. The old one was leaking into the school. He bought the nails himself.'],
      ['Sor Pell','He was here long enough to build a roof?'],
      ['Roof keeper','He did not build it. Twenty of us built it. He was the man holding the ladder.'],
      ['Perr Voss','Then something happened after the roof. I would like the order of things, not your judgment of him.'],
    ],
    ribbon: [
      ['Stell Orr','You have my ribbon. The little button is upside down. I drew the face when I was five.'],
      ['Perr Voss','A man brought it back to my lane. Do you know why?'],
      ['Stell Orr','He promised to come back with a better telescope. Dad does that. He promises things he cannot fit in a boat.'],
      ['Sor Pell','Dad?'],
      ['Stell Orr','Corrin. My mother is buried on the seaward path. He used to take me there on Tuesdays. Did you meet him somewhere?'],
      ['Perr Voss','Yes. He is not coming back. I am sorry. I had not known he had a daughter.'],
      ['Stell Orr','I did not know he had a whole other world. Did he like it there?'],
    ],
    own: [['Sor Pell','I think she should have her ribbon. I have all those drawings. She has one button.'],['Perr Voss','Ask her first. It is a gift she made, not a debt we get to settle.'],['Stell Orr','Keep it until you finish the route. Then bring it to me, and tell me where he went. I will be older than you think.']],
    records: [['House log','Corrin arrived alone. At the ninth winter he began asking the last house to show him a route home. Until then he had not tried.'],['Perr Voss','Eleven years. That makes the roof, the garden and the little girl all possible. It does not make his excuses inevitable.']],
    returnIsland: [['Perr Voss','The log gives a bearing toward the drowned archive. In the city, the inquiry has summoned Runa to testify about pupils she has never met. We send the dates now. They do not get Stell’s name until she agrees.'],
      ['Sor Pell','So the houses get to keep their people, and the inquiry gets its dates. Good.']],
    archiveKeeper: [
      ['Archive custodian','Two inquiry ships came before you. One wanted proof of a forbidden practice, the other wanted us to say nothing dangerous had happened. Both wanted a sentence they could take home. Neither sat through a record.'],
      ['Archive custodian','Corrin paid to sit with the old records. He thought they foretold a catastrophe. I told him they were not forecasts. They were accounts of choices made by people who had not yet learned their cost.'],
      ['Sor Pell','How can they write about a choice that has not happened?'],
      ['Archive custodian','Sometimes you see a storm in the distance and say it will take a boat. All you saw was a storm. Put down your pencil and fetch the boat.'],
      ['Perr Voss','What did Corrin see here?'],
      ['Archive custodian','The lamps gone, the ferries scattering into rock, and forty thousand people aboard them. He thought he had been given an instruction.'],
    ],
    trace: [
      ['Corrin’s flight record','The dark lane is full. Nobody will decide; everybody is waiting for another voice. If I get home the lamps will never be left to a vote again.'],
      ['Sor Pell','I do not like that sentence. It sounds as if he was angry at the people he wanted to save.'],
      ['Perr Voss','He had seen them die in his mind. It felt real. That makes his fear real, not the picture.'],
    ],
    vision: ['Perr Voss','What do you think the vision told him?',[
      ['believed','It warned of a real danger','The risk was worth preparing for',[['Perr Voss','Then preparation was the right answer. Not ownership of every ship and every lamp.'],['Sor Pell','He could have told Mum. She knew those ships.']]],
      ['doubted','It showed what he was ready to do','No image grants authority over other people',[['Perr Voss','I think the same. He saw a way to stop being afraid, and mistook it for an order.'],['Sor Pell','You can be frightened and still ask somebody for help.']]],
    ]],
    returnArchive: [
      ['Perr Voss','The line ended in light. Three hundred and eight not heard. No arithmetic can turn those people into proof the vision was right.',null,{'lamps.ending':'lit'}],
      ['Sor Pell','We used one of his lamps to reach the house. We still counted it for ourselves. I think Mum would have liked that.',null,{'lamps.ending':'lit'}],
      ['Perr Voss','The line ended dark. One hundred and eighteen not heard. Nobody follows a Rael lamp now. That is what a vision made of our lane.',null,{'lamps.ending':'out'}],
      ['Sor Pell','Our three fix records agree even though there was no light. We did not have to give the lane back to him to get here.',null,{'lamps.ending':'out'}],
      ['Perr Voss','The last light held a false line open. There was a place in it wide enough for one man. I cannot make a prediction out of that.',null,{'lamps.ending':'false'}],
      ['Sor Pell','We stopped at the warning instead of chasing it. That is why our record shows what the clocks said, not just what the light told us.',null,{'lamps.ending':'false'}],
      ['Perr Voss','The clerk has offered to close my case if I let them name these visions a criminal weapon. I declined. We have the record of what he actually decided, and I intend to give them that.'],
      ['Sor Pell','Can we go where he wanted to go home?'],
    ],
    lastHouse: [
      ['Old Nuri','I set three places. I can hear a boy asking the clock to go backwards. He may sit with us.'],
      ['Sor Pell','Would I be able to see her at the thaw?'],
      ['Old Nuri','You may live the years when she was still alive. Your father would be younger, and the calendar would not count what you lost. I cannot promise what you will become.'],
      ['Perr Voss','If he goes with you, he leaves the people still waiting in his life. Tell him that before you ask him anything.'],
      ['Old Nuri','Of course. I offer a house, not a resurrection. I have to hear him say that he knows the difference.'],
    ],
    custom: [
      ['Sor Pell','On Undermist they had the letters again. Did it hurt them to read?',null,{'company.ending':'given'}],
      ['Sor Pell','You told me people on the camp sleep and do not need their letters now. What if I want mine anyway?',null,{'company.ending':'taught'}],
      ['Sor Pell','At the thaw they have to say aloud whether they want the custom another year. Could I say no even if everybody else wanted yes?',null,{'company.ending':'voted'}],
      ['Perr Voss','You can. Here too. I would rather you were angry with me tomorrow than content in a house because I asked you to stay there.'],
    ],
    ending: ['Sor Pell','I have her letter. I want to choose what I do with the rest of my life.',[
      ['stayed','Let Sor stay for this season; Perr can visit','A choice, not a lost child',[['Sor Pell','One season. I will write before every thaw. No promises I cannot keep.'],['Perr Voss','Agreed. Here is the receiver. It will work on both clocks.']]],
      ['home','Go home together and keep the house on the chart','Keep grief without surrendering the future',[['Sor Pell','There are other kids in my class who have lost somebody. I still want to see them.'],['Perr Voss','Then I am taking you home. I will not take the letter away.']]],
    ]],
    after: [['Perr Voss','I will send the Five our record. They must answer for the emergency charter, and the schools answer for any harms they actually caused. I will testify to neither more nor less. They have agreed to release the tender permits while the public hearing is held. It is a start.'],['Old Nuri','Tell the next keeper that the door is open both ways. The clocks can disagree without either being broken.']],
  };
  return {
    offer: [['Brannik','Perr and Sor have a chart. The Five are trying to make one lamp keeper answer for another. I think there is a better way to find out.','Take them through the corridor']],
    chapters: [
      () => [
        talkCity('brannik','Hear Perr’s reasons for leaving',T.summons),
        fork(() => {
          const outcome = fits({ done: 'lamps' }) && ['lit','out','false'].find(ending => fits({ 'lamps.ending': ending }));
          const plan = clockPassagePlan(outcome);
          if (plan.kind === 'course') return course(plan.title, 'space', plan.marks.map(offset => sky('space', 4, ...offset)), { label: plan.label, radio: plan.radio });
          if (plan.kind === 'quiet') return quiet(plan.title, { zone: 'space', at: sky('space', 4), label: plan.label, r: plan.r, secs: plan.secs, radio: plan.radio });
          return flyTo(plan.title, 'space', sky('space', 4), { r: plan.r, hold: plan.hold, label: plan.label, radio: plan.radio });
        }),
        gather('Submit the passage record and read the two clocks at the transfer house','space',[perr(tallow(0),[...T.ingress,...T.clocks])]),
        dogfight('Keep the corridor mail boat safe from raiders',{zone:'space',at:sky('space',4,400,0,300),label:'Corridor mail boat',radio:['Perr Voss','The inquiry froze the mail carrier’s protection. Stay with her until the evidence reaches the transfer.'],guard:{type:'shuttle',name:'Clock House post',hull:900,shield:200},foes:[['scrapper',2,'Lane scavenger']]}),
        gather('Give Sor his mother’s letter and decide how to tell him','space',[sor(tallow(1),weigh(T.letter,'tell',T.tell))]),
        gather('Chart the next heading with Perr','space',[perr(tallow(2),T.return)]),
      ],
      () => [
        flyTo('Follow the floating house signal in Habes orbit','habes-orbit',sky('habes-orbit',3),{r:280,hold:3,label:'Floating house signal',pages:T.arrival}),
        reachZone('Land at the island garden','habes'),
        gather('Ask the roof keeper about Corrin’s time at the house','habes',[person('Roof keeper',island(0),'marsh',0x847665,T.roof)]),
        gather('Meet Stell and ask about the ribbon','habes',[stell(island(1),T.ribbon)]),
        gather('Speak to Sor and Stell before reading the house log','habes',[sor(island(2),T.own),doc('Arrival and departure log',island(3),T.records)]),
        gather('Record the archive bearing with Perr','habes',[perr(island(4),T.returnIsland)]),
      ],
      () => [
        escort('Carry the house record past the salvage ships',{zone:'elyndra-orbit',from:sky('elyndra-orbit',1),to:sky('elyndra-orbit',1,1700,50,-300),speed:30,ship:{type:'shuttle',name:'Corridor survey tender',hull:1200,shield:300},waves:[[.35,[['scrapper',2,'Salvor']],['Perr Voss','We are not selling this record. Keep the tender covered.']]]}),
        reachZone('Land at Elyndra to consult the archive','elyndra'),
        gather('Ask the custodian what Corrin was shown','elyndra',[person('Archive custodian',archive(0),'ames',0x617c7a,T.archiveKeeper),doc('Flight record',archive(1),T.trace)]),
        quiet('Listen to the old record without trying to change it',{zone:'elyndra',foot:true,at:basin(2),label:'Record of the crossing',r:7,secs:8,pages:[['Sor Pell','You can listen to a thing without giving it permission to tell you what to do.']]}),
        gather('Tell Perr how you interpret the vision','elyndra',[perr(basin(0),weigh([], 'vision', T.vision))]),
        gather('Compare the vision with the real lamp-line outcome','elyndra',[sor(basin(1),T.returnArchive)]),
      ],
      () => [
        flyTo('Find the last marked passage in Chandra orbit','chandra-orbit',sky('chandra-orbit',0),{r:280,hold:3,label:'Last house passage',pages:[['Sor Pell','I have my letter. It is in my pocket this time.']]}),
        reachZone('Land near Old Nuri’s house','chandra'),
        gather('Hear Old Nuri’s offer and Perr’s objections','chandra',[nuri(glass(0),T.lastHouse),perr(glass(1),T.custom)]),
        gather('Let Sor decide where to live through the next thaw','chandra',[sor(glass(2),weigh([], 'ending', T.ending))]),
        gather('Record both clocks and prepare the report for the Five','chandra',[perr(glass(3),T.after)]),
      ],
    ],
    endings:{stayed:'The two clocks remain open',home:'A letter carried home'},
    log:[
      'Perr and Sor found two clocks at Tallow Transfer. Harr’s final report and her letter belong to Sor.',
      'Eleven weeks at home were eleven years along the corridor. Stell Orr is Corrin’s daughter, and the ribbon was her gift.',
      'The archive records the dark lane he feared. His choices were not commanded by the record.',
      [['Sor chose to remain for a season; Perr keeps the route open.',{ending:'stayed'}],['Sor and Perr are going home with the letter.',{ending:'home'}]],
    ],
    greets:{brannik:[['Perr writes from both clocks, and he still owes me for three glasses.',{ending:'stayed'}],['Sor bought a fourth sandwich. He took it to school.',{ending:'home'}]]},
    bonds:{tell:{aloud:[['sg-sor',10]],gently:[['sg-sor',10]]},vision:{believed:[['sg-perr',4]],doubted:[['sg-perr',8]]},ending:{stayed:[['sg-nuri',8],['sg-sor',10]],home:[['sg-perr',12],['sg-sor',10]]}},
  };
};
