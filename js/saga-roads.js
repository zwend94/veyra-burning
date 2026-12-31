// The Long Road Has Two Sides: the fourth book on Corrin Rael's shelf (docs/GALACTIC_SAGA.md). Two carrier logs from the first war for the
// road between the worlds. The pilot flies one week as Shale Orrin, flies it again as Nessa Lort, and then stands where the two accounts meet.
export default K => {
  const { at, sky, speak, person, doc, thing, weigh, gather, flyTo, course, escort, tail, quiet, hold, dogfight, fork, picked, fits } = K;
  const CORRIN = 0x5f6b7a, IVA = 0x3f6f73, SHALE = 0x2f4560, NESSA = 0x8a5a3a, IVEL = 0x5a2f34, AUD = 0x3a3f58, AMBE = 0x6a5a3a, JUBAL = 0x4f5f58;
  const gone = () => fits({ away: true });
  const orrin = (name, place, i, look, coat, run) => person(name, at('space', place, i), look, coat, run);
  const stood = (name, place, i, look, coat) => ({ name, at: at('space', place, i), look, coat });

  const T = {
    corrin: [
      ['Corrin Rael', 'Two logs, one table. Brannik says they have been stuck together with beer for longer than either of us has been alive. I peeled them. Very carefully. I lost the corner of one date.', 'What happened in them?'],
      ['Corrin Rael', 'The old charter recognizes one road between the worlds, and two rivals claim the right to secure it. The Orrin Line fielded carriers; the Free Ports armed their civilian tugs. Both governments date their authority to the massacre at Tolling Gap.', 'And which did?'],
      ['Corrin Rael', 'I have the figure. One hundred and forty-eight dead, at four-forty on the fourth day. Both logs agree on it to the man. Start on the Orrin deck. You will be Shale Orrin, who leads her mother’s strike wing.', 'Who were the hundred and forty-eight?'],
      ['Corrin Rael', 'Who? I expect it is in an appendix. I did not get to the appendix.', 'Get to it.'],
      ['Corrin Rael', 'After the lane you did not just thank me. You answered. I used to go back to what you said most nights. Lately I have stopped needing to.', 'I will tell you anyway.', { 'lanterns.corrin': 'answered' }],
      ['Corrin Rael', 'You thanked me, once. I find I open these books now as if they were going to thank me too. Do tell me if I start doing it aloud.', 'You just did.', { 'lanterns.corrin': 'thanked' }]],
    away: [
      ['Iva Rael', 'He is not coming. I have the book. Sit.', 'Did he mark it?'],
      ['Iva Rael', 'In pencil. Figures, mostly. Read it from the page. Start on the Orrin side. You are Shale Orrin. Her mother commands the fleet.', 'Will you stay?'],
      ['Iva Rael', 'I will trim. Read.', 'Reading.']],
    line: [
      ['Log of the Orrin Line', 'Fourth day of the war. Strike wing, lead Shale Orrin. Magazines full. The wing is proud to report that no member of it has slept, and two have been told off for reporting it.', 'Turn the page.'],
      ['In the margin', 'Thirty-one days before the Gap the Line’s directors printed a schedule of tolls for this road. I have checked the two dates three times. I have not checked the names on the schedule. I expect there are some.', 'Keep the dates.']],
    ivel: [
      ['Castor Ivel', 'Wing lead. At ease. Forty-one strikes under your mother’s colours and tomorrow I’ll fly the forty-second. Before you give the order, you should know what I think of the directors who paid for it.', 'Say it.'],
      ['Castor Ivel', 'They ratified a toll charter a month before the first salvo. They are protecting a monopoly under our flag. I will answer for what I do in the wing. The directors will answer for the orders they issued in comfortable rooms.', [['Then why fly it?', 'Because the Ports killed a hundred and forty-eight people at the Gap, and someone has to answer them with clean hands. Better mine than a clerk’s.', 'Are you sure of that?'], ['You could take this to the Commodore', 'I have. She agreed with every word, and then she asked how many sorties I could give her by dawn.', 'How many did you say?']]],
      ['Castor Ivel', 'The Commodore keeps these crews on half rations because they trust her, not the directors. Keep your doubts off the command channel until you have proof. Then do not be afraid to say them where she can hear.', 'In the dark.']],
    aud: [
      ['Commodore Aud Orrin', 'Wing lead, not daughter, while you wear that flight badge. Unlit contact on Tolling approach, headed towards the Ports’ tender screen. Command has designated it a military supply vessel.', 'What is on it?'],
      ['Commodore Aud Orrin', 'Stores for the crews that hold the road. They can sustain their fleet for another month if we let the convoy pass. Whoever secures this road writes the charter for five worlds, Shale. I will not abandon the Gap’s dead for a promise of peace.', 'Understood.']],
    raftSeen: [
      ['Wingman', 'Raft in sight, lead. No running lights, no answer on the open call. I have a heat bloom aft that could be a stove or a kettle or a man. Your word.', 'Hold.'],
      ['Castor Ivel', 'No transponder, no flag. Regulations permit a strike. That does not absolve the officer who names the target. The wing is watching you, Orrin.', 'I hear you.']],
    raft: ['Shale Orrin', 'Do we burn it?', [
      ['burnt', 'Burn it', 'A raft that runs dark in a war lane is feeding the guns, and hesitating gets your own people mined', [
        ['Wingman', 'Burning. One suit off her, port side, tumbling. One arm moving. The other is not.', 'Leave him.'],
        ['Castor Ivel', 'Fire ceased. Confirm the target before we report. You did not enjoy that order. The day you do, hand me your badge.', 'You can have it now.'],
        ['In the margin', 'One raft, one man injured, some forty tonnes. The log gives the tonnage to the kilo. I keep reading the kilo.', 'Look for the man.']]],
      ['spared', 'Let it pass', 'Nobody has read what is on it, and a dark raft has not fired on anyone', [
        ['Wingman', 'Letting her go. There is someone at the port window of that thing holding up a tin of something. I think he is offering it.', 'Wave.'],
        ['Castor Ivel', 'Log that you refused the strike. If that raft carried mines, our crews will accuse you when they hit one. I will sign the report with you, but I cannot remove that cost.', 'I will carry it.'],
        ['In the margin', 'No tonnage recorded, because nothing was destroyed. It is odd how little of a mercy gets written down. I would have liked a figure.', 'There is a man.']]]]],
    tugs: [
      ['Wingman', 'Lead, the raft drew us onto the Gap. Three tugs off the debris, no formation, no flag. They are throwing mines off their towing rails.', 'Break.'],
      ['Castor Ivel', 'Tugs. They are fighting us with tugs. Do not laugh at them, Orrin, or you will be dead and laughing.', 'Engaging.']],
    barge: [
      ['The hospital barge', 'Adrift since the Gap. Thirty-one holes. The bunks are made up. Somebody has turned every blanket down at one corner, ready, and nobody has lain in them since.', 'Look at the holes.'],
      ['The hospital barge', 'Seventeen holes went in from the Line’s bearing. Fourteen from the Ports’. Both fleets have issued a statement that the other one shelled it.', 'Both of them did.'],
      ['In the margin', 'Seventeen and fourteen. Thirty-one. The same number as the days. I know that means nothing. I wrote it down before I knew it meant nothing.', 'Leave it.'],
      ['Castor Ivel', 'They will tell you it is a Line lie, or a port lie. Look with your own eyes, Orrin. If we shot a hospital barge, I want the name of the man who did it, even if the man is me.', 'So do I.']],
    lort: [
      ['Harbourmaster Ambe Lort', 'Captain Lort. Eat, then give me your dispatch. These boats belong to a federation of free harbours, not a line admiral. We cannot afford to imitate the admirals.', 'Tell me.'],
      ['Harbourmaster Ambe Lort', 'Ilo Benn has one hand now. The raft was bread, fever stock and two weeks of crew lists. He says the pilot who burnt it had a very neat formation.', 'The dead men’s lists too.', { raft: 'burnt' }],
      ['Harbourmaster Ambe Lort', 'Ilo Benn brought it in. Bread, fever stock, two weeks of crew lists. He says the Line wing flew past and one of them waved. He does not know what to do with that.', 'Nor do I.', { raft: 'spared' }],
      ['Harbourmaster Ambe Lort', 'Whoever controls the charter can name the price of bread in every free port. I will not sign the Line’s charter. Forty-one of those dead at the Gap were ours. I am responsible to their families too.', 'And the rest?']],
    nessa: [
      ['The tug log', 'Fourth day. Tug swarm under Nessa Lort. Three boats, no flag. We are not an attack. We are the screen for the barge while she takes off the wounded. If the Line wing turns toward her, we make them look at us instead.', 'Turn the page.'],
      ['The tug log', 'Ambush, their log will call it. It was three women and a boy standing in front of a bed.', 'Read on.'],
      ['In the margin', 'So the wing was never being hunted. That changes the figure for the engagement entirely. I shall have to redo it. I am glad it goes down.', 'It changes the people.']],
    crew: [
      ['Wen Abbot', 'Gunner, port side. You want me to do the mines? I will do the mines. Ask me at the Gap whether I will do anything else there.', 'Why at the Gap?'],
      ['Wen Abbot', 'Ask me at the Gap.', 'I will.']],
    boatSeen: [
      ['Jubal Teck', 'You have been behind me since the third marker, Lort. I could hear you not making a noise. That is a tug trick.', 'You sell fixes.'],
      ['Jubal Teck', 'Fixes, tides, mail, once a goat. Dorcas Hume skippered this boat. She gave the Line their positions and she gave you yours, same voice, same hour, for two years. Nobody minded. She had a good clock.', 'Had?']],
    teck: [
      ['Jubal Teck', 'The crystal cracked. Ran ninety seconds slow and looked perfectly well doing it. At four thirty-eight she gave the Line a fix for your column, and gave you one for theirs. Both ninety seconds old.', 'What was at that fix?'],
      ['Jubal Teck', 'Where the column was ninety seconds ago. Where the civilian boats had just come up. Families. Washing strung on the rails. Both fleets fired at the number.', 'And she knew?'],
      ['Jubal Teck', 'When she heard the count. She drank for a year and then she did not wake. There are two children. I will not swear to anything I did not see, and I will not have her name called.', [['The dead have names too', 'Do you think I do not know? I ferried some of them. I know what the little one had in her pocket.', 'Then help me.'], ['Her name stays with me', 'You cannot promise that. Nobody who carries a thing that big can.', 'I can try.']]],
      ['Jubal Teck', 'Two gunners saw it. One in each fleet. They saw the washing through the sight after the second salvo. Ask Abbot. Ask the Line’s man, Piet Harrow. They have known for two years.', 'Ask them together.']],
    camera: [
      ['The gun camera', 'Nessa’s own reel from the fourth day. The Orrin broadside coming out of the dark, and behind it, very small, the line of washing.', 'Run it again.'],
      ['Shale Orrin', 'Make a copy for each command. I will present ours with the door shut, so they can watch it without the directors. Then I will request an open finding. That is our fleet in the reel.', 'It is your mother’s.'],
      ['Shale Orrin', 'Yes. It is.', 'Take the reel.'],
      ['In the margin', 'Ninety seconds. It is not a long time to be wrong for. I am sorry about her clock. I have checked mine.', 'Check her name.']],
    abbot: [
      ['Wen Abbot', 'You want it said in a room, with him in it. I have rehearsed it to a bulkhead for two years. The bulkhead is very supportive.', 'Say it to him.'],
      ['Wen Abbot', 'I saw a sheet. A child’s nightdress on a line. I had my thumb on the second salvo and I fired it anyway, because the number said enemy.', 'Now you, Harrow.']],
    harrow: [
      ['Piet Harrow', 'Sir. Ma’am. I fired the Line’s third. Commodore’s daughter, I will say this once to you and then I would like to be shot, if it is all the same. I knew after the first.', 'Nobody is shooting anyone.'],
      ['Piet Harrow', 'Does she know that? Her mother. Castor Ivel. Half of us fly because of the Gap. If you take it from them, what do they fly for?', 'Something true.']],
    station: [
      ['Commodore Aud Orrin', 'Wing lead Orrin brings a Free Ports witness into my command conference. We have a preliminary charter on the table, and neither delegation has ordered a ceasefire. Present your evidence.', 'We all saw the clock.'],
      ['Harbourmaster Ambe Lort', 'A ninety-second error is not a declaration of war. Forty-one of my people died, and my government has lived on the accusation ever since. What am I to say at the next session?', 'There is us.'],
      ['Castor Ivel', 'I wanted the Ports to answer for it. I wanted my own directors to answer for the tolls. One of those is still true, and I will see it answered if it costs me my rank.', 'Both are true.'],
      ['Castor Ivel', 'No. I was right about the counting room and wrong about the Gap, and I was very loud about the Gap.', 'You were.'],
      ['In the margin', 'The proof runs to eleven pages. The figures are on page two, if anyone is tired.', 'Read all eleven.']],
    choice: ['Shale Orrin', 'Two proofs, two crews. What happens to it?', [
      ['published', 'Read it aloud on the open channel, all of it', 'If it is not said now, the next fleet short of a grievance will pick this one up again', [
        ['Nessa Lort', '“Tolling Gap. Four-forty. A pilot boat’s clock ran slow.” I am reading it to every ship that can hear. I am leaving her name in. God help me.', 'Read the dead.'],
        ['Commodore Aud Orrin', 'Then I must tell six hundred crews what their government will not. We had a legal dispute over the charter, and we turned it into a war on a false accusation. I will have to face them myself.', 'Then tell them the truth.'],
        ['Jubal Teck', 'The pilot families are leaving the road tonight. Two of them are hers. I hope you are satisfied with your accuracy.', 'I am not satisfied.']]],
      ['traded', 'Trade the proof for open passage', 'Peace now is worth more than who was right, and two people have suffered enough', [
        ['Harbourmaster Ambe Lort', 'Open water for every hull, no toll on bread, and the logs stay shut in two safes. I will sign. I will hate it. Where is the pen?', 'Here.'],
        ['Commodore Aud Orrin', 'Each of us keeps the story she walked in with. My people will say the Ports started it. Yours will say we did. And the road will carry bread.', 'Both will.'],
        ['Shale Orrin', 'My mother’s command is not cleared. It is only left alone. I used to think those were the same thing.', 'Sign anyway.']]]]],
    after: [
      ['Wen Abbot', 'They are calling me the woman who sent us to kill them. I had a bunk in this crew for six years. It has been moved into the corridor.', 'Are you sorry you spoke?', { ending: 'published' }],
      ['Wen Abbot', 'No. Ask me again in the corridor.', 'I will.', { ending: 'published' }],
      ['Piet Harrow', 'Bread is moving. Nobody knows what I did except the four of us. I thought that would be a relief. It is very quiet inside it.', 'Who can you tell?', { ending: 'traded' }],
      ['Piet Harrow', 'Abbot. We meet at the Gap on the fourth. We do not say much. We count to ninety.', 'Keep doing that.', { ending: 'traded' }],
      ['Nessa Lort', 'There is a marker at the Gap now. It names a time and a bad fix. Under it somebody has written the names of the dead by hand, and the paint is still wet.', 'All of them?', { ending: 'published' }],
      ['Nessa Lort', 'A hundred and forty-seven. One family will not have him written. That is theirs.', 'Leave it blank.', { ending: 'published' }],
      ['Nessa Lort', 'There is a marker at the Gap. It names nobody. I went out with a brush and I have the port dead in my pocket, all forty-one. I am going to paint them under it when nobody is flying.', 'I will hold the lamp.', { ending: 'traded' }],
      ['Nessa Lort', 'You burnt the bread. I have not forgotten. I am saying it so that neither of us makes me forget.', 'Do not.', { raft: 'burnt' }],
      ['Nessa Lort', 'You let the bread through. Ilo is still telling people about the wave. It is the only good thing he has from that week.', 'Tell him it was meant.', { raft: 'spared' }]],
    back: [
      ['Corrin Rael', 'There you are. I read it to the end this time. The appendix too. One hundred and forty-eight names. I counted them, and then I found I had only counted them.', 'Read one.'],
      ['Corrin Rael', 'Perrin Ode, ferryman, fifty-two. There. I am not sure it did anything. I am trying to make it do something.', 'Stay with it.'],
      ['Corrin Rael', 'Ninety seconds. I keep doing the sum of what she could have known. Nothing, is the answer. A person can be wholly careful and wholly wrong. I find that almost restful.', [['It is not restful', 'No. I suppose it is not. It excuses everybody, and I liked that too quickly.', 'Watch that.'], ['She did not ask anyone', 'She did not know there was anything to ask. Though I do notice two other people knew, and waited two years to be asked.', 'Somebody asked.']]],
      ['Corrin Rael', 'You printed the whole of it, the pilot’s name and all. I would have left her out. I would have decided for her children what they could bear. You did not.', 'They will decide.', { ending: 'published' }],
      ['Corrin Rael', 'You shut it in two safes. That is very like a sum. Six hundred crews at peace against one true sentence. I would have signed it, and I am pleased you did, and I distrust how pleased.', 'Keep distrusting it.', { ending: 'traded' }],
      ['Corrin Rael', 'You welded Sceld’s gate. Now you have published a thing and could not weld it shut again. I wonder whether you prefer it one way or the other.', 'Depends who is behind it.', { 'fleet.ending': 'welded' }],
      ['Corrin Rael', 'You left Sceld’s gate open, and people walked out and did not say thank you. This one will be like that, either way.', 'Probably.', { 'fleet.ending': 'open' }],
      ['Corrin Rael', 'You once had a clerk’s account read where everyone could hear it. You have form.', 'So do you.', { 'cv.witness': 'public' }],
      ['Corrin Rael', 'You once put a thing away where only a few could reach it. I thought it was sensible at the time.', 'Do you now?', { 'cv.witness': 'hidden' }],
      ['Corrin Rael', 'Haim hid forty sheets and you chose what became of them. These two logs hid each other under a beer stain. Rather a good hiding place.', 'Until Brannik.', { done: 'rooms' }],
      ['Corrin Rael', 'Nel Orad wrote names on a wall. Nessa paints them at the Gap. The wall keeps turning up, have you noticed?', 'I have.', { done: 'shift' }],
      ['Corrin Rael', 'I am home and rested and I read this in one sitting. I did not once get up. Iva says that is new, and I said it was comfortable, and she did not answer.', 'Get up.', { done: 'company' }]],
    awayBack: [
      ['Iva Rael', 'Finished.', 'Both sides.'],
      ['Iva Rael', 'He wrote figures down every page. At the back there is a name. Perrin Ode. Ferryman.', 'And the rest?'],
      ['Iva Rael', 'Not yet. He started.', 'I will read the others.', { not: { done: 'lamps' } }],
      ['Iva Rael', 'No. He started. I am doing the rest. In pencil, so it matches.', 'I will read the others.', { done: 'lamps' }],
      ['Iva Rael', 'You printed it. He would have argued.', 'Would you?', { ending: 'published' }],
      ['Iva Rael', 'You put it in a safe. He would have liked that.', 'Do you?', { ending: 'traded' }],
      ['Iva Rael', 'Ask the families. Nobody did.', 'I will ask.']],
  };

  const startScene = () => (gone()
    ? gather('Sit with Iva at Halden and open the two carrier logs', 'city', [person('Iva Rael', at('city', 'halden', 0), 'mirel', IVA, T.away), doc('The Orrin Line log', at('city', 'halden', 1), T.line)])
    : gather('Meet Corrin at Halden and open the two carrier logs', 'city', [person('Corrin Rael', at('city', 'halden', 0), 'tobin', CORRIN, T.corrin), doc('The Orrin Line log', at('city', 'halden', 1), T.line)]));

  return {
    script: T,
    offer: [
      ['Brannik', 'Two carrier logs, one war, glued together with what I hope is beer. A lamp keeper left a slip in them. It says read both before you pick one. I have read neither. I pick lager.', 'Who flew them?'],
      ['Brannik', 'A commodore’s daughter on a carrier and a harbourmaster’s girl on a tug. Each of them thinks she is the one telling it straight. Sit anywhere that is not sticky.', 'Open them.']],
    chapters: [
      () => [
        fork(startScene),
        gather('As Shale Orrin: take your orders from the Commodore and hear Castor Ivel', 'space', [orrin('Commodore Aud Orrin', 'tallow-transfer', 0, 'varro', AUD, T.aud), orrin('Castor Ivel', 'tallow-transfer', 1, 'cassius', IVEL, T.ivel)]),
        flyTo('Close on the dark supply raft on the Tolling approach', 'space', sky('space', 1), { label: 'The raft', r: 240, hold: 3, radio: ['Wingman', 'Wing on your mark, lead. She is running dark.'], pages: weigh(T.raftSeen, 'raft', T.raft) }),
        dogfight('Break the three tugs that come out of the debris at Tolling Gap', { zone: 'space', at: sky('space', 1, 500, 0, 300), label: 'The Gap', foes: [['mule', 3, 'Port tug']], radio: T.tugs[0].slice(0, 2), radioWon: T.tugs[1].slice(0, 2), skill: .22 }),
        gather('Board the drifting hospital barge off Cinder Dock and count what hit it', 'space', [thing('Walk the ward and look at the holes', 'The hospital barge', at('space', 'cinder', 0), T.barge)], { extra: [stood('Castor Ivel', 'cinder', 2, 'cassius', IVEL)] }),
      ],
      () => [
        gather('As Nessa Lort: eat with the Harbourmaster and read the tug log', 'space', [orrin('Harbourmaster Ambe Lort', 'patience', 0, 'brisk', AMBE, T.lort), doc('The tug log', at('space', 'patience', 1), T.nessa), orrin('Wen Abbot', 'patience', 3, 'tamsin', NESSA, T.crew)]),
        escort('Screen the hospital barge out of the Gap while the Orrin wing turns on her', { zone: 'space', from: sky('space', 0), to: sky('space', 1), speed: 28, ship: { type: 'barge', name: 'Barge Good Intent', hull: 1500, shield: 350 }, label: 'Barge Good Intent',
          waves: [[.2, [['wasp', 2, 'Orrin strike']], ['Orrin wing lead', 'Unflagged tugs ahead. They are covering something. Go through them.']], [.55, [['wasp', 2, 'Orrin strike'], ['lancet', 1, 'Orrin second']], ['Wen Abbot', 'That is the neat formation again. They think we are the fight.']]],
          radio: { start: ['Nessa Lort', 'Tugs, stay between her and them. Make yourselves look dangerous. Sound like a lot of people.'], hurt: ['Barge Good Intent', 'I have forty in bunks and one surgeon, and the surgeon is asking you to hurry.'], won: ['Barge Good Intent', 'We are clear. Tell whoever was flying those that they missed the beds.'] } }),
        quiet('Kill your engines in the Gap wreckage and let the Orrin formation pass', { zone: 'kharuun-orbit', at: sky('kharuun-orbit', 0), label: 'The wreck field', secs: 8, radio: ['Nessa Lort', 'Lights out. Engines out. Do not breathe on the trim. Numbers can’t find what does not move.'] }),
        tail('Follow the pilot boat Wagtail through the Gap without being heard', { zone: 'kharuun-orbit', name: 'Pilot boat Wagtail', path: [sky('kharuun-orbit', 0), sky('kharuun-orbit', 1)], speed: 34,
          radio: ['Wen Abbot', 'That boat read us our position at four thirty-eight that day. Stay behind it.'], radioWon: ['Jubal Teck', 'All right. You have followed me to where I live. Come aboard at Patience and ask.'] }),
        gather('Hear Jubal Teck at Patience, then show Shale your gun camera', 'space', [orrin('Jubal Teck', 'patience', 2, 'hob', JUBAL, next => speak(T.boatSeen, () => speak(T.teck, next))), thing('Run the reel', 'The gun camera', at('space', 'patience', 4), T.camera)], { extra: [stood('Shale Orrin', 'patience', 0, 'jinx', SHALE)] }),
      ],
      () => [
        quiet('Hold your boat still between the two flagships until both stop tracking it', { zone: 'space', at: sky('space', 2), label: 'Between the flagships', secs: 10, radio: ['Shale Orrin', 'Both fleets have guns run out. Do what Lort taught us. Nothing that moves, nothing that fires.'] }),
        gather('At the Last Station: bring the two gunners to one table and settle the proof', 'space', [orrin('Wen Abbot', 'crown-ledger', 0, 'tamsin', NESSA, T.abbot), orrin('Piet Harrow', 'crown-ledger', 1, 'pim', SHALE, T.harrow), orrin('Nessa Lort', 'crown-ledger', 2, 'ngozi', NESSA, weigh(T.station, 'ending', T.choice))],
          { extra: [stood('Commodore Aud Orrin', 'crown-ledger', 3, 'varro', AUD), stood('Harbourmaster Ambe Lort', 'crown-ledger', 4, 'brisk', AMBE)] }),
        fork(() => hold(picked('ending') === 'published' ? 'Hold the signal room while the proof is read out to both fleets' : 'Hold the signal room while both commanders sign', { zone: 'space', at: at('space', 'crown-ledger', 0), label: 'The signal room', secs: 35, r: 14,
          radio: picked('ending') === 'published' ? ['Nessa Lort', 'I am starting at the first name. Keep them off the door. Some of them would rather keep their reason.'] : ['Shale Orrin', 'Pens are out. There are men outside who would sooner have a war than a locked safe.'],
          waves: [[6, [['baton', 2, 'Hothead']]], [20, [['baton', 1, 'Hothead'], ['thug', 2, 'Port hothead']], ['Castor Ivel', 'My own people. Stand down. That is an order I am entitled to give and will not give twice.']]],
          radioWon: picked('ending') === 'published' ? ['Nessa Lort', 'That is the last name. It is very quiet on both fleets.'] : ['Commodore Aud Orrin', 'Signed. Both. Nobody is pleased. Put it in the safe.'] })),
        fork(() => gather('A month on: hear the two gunners, then take both logs home to Halden', 'city', [person('Wen Abbot', at('city', 'halden', 2), 'tamsin', NESSA, T.after),
          gone() ? person('Iva Rael', at('city', 'halden', 1), 'mirel', IVA, T.awayBack) : person('Corrin Rael', at('city', 'halden', 1), 'tobin', CORRIN, T.back)])),
      ],
    ],
    endings: { published: 'The clock was read to both fleets', traded: 'The road opened and the logs were shut' },
    log: [
      [['Flew the war as Shale Orrin for Corrin Rael, and burnt the dark raft on the Tolling approach.', { raft: 'burnt' }], ['Flew the war as Shale Orrin for Corrin Rael, and let the dark raft pass.', { raft: 'spared' }]],
      'Flew the same week as Nessa Lort. The ambush was a screen for a hospital barge, and a pilot boat’s slow clock had given both fleets the same bad fix.',
      [['Had the whole proof of Tolling Gap read to both fleets. The pilot families left the road.', { ending: 'published' }], ['Traded the proof of Tolling Gap for open passage. Each fleet kept its story.', { ending: 'traded' }]]],
    greets: {
      brannik: [['I hung a bit of rope between the two logs so you can’t lose one. It is the closest they have ever been on purpose.']],
      odessa: [['Brannik says you read both sides of something. Come and teach the harbour committee. They only ever read the one with their name on it.']],
    },
    bonds: {},
  };
};
