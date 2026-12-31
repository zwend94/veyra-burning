// Shift of Borrowed Names: the second book on Corrin Rael's shelf (docs/GALACTIC_SAGA.md). A night book from under the Foundry, played where
// it happened: the pilot stands in as the fourth relief hand, listed only as Forty-Two. Corrin meets the pilot at both ends of it.
export default K => {
  const { at, speak, person, doc, thing, weigh, gather, ask, quiet, fight, hold, dash, fork, fits } = K, away = () => fits({ away: true });
  const CORRIN = 0x5f6b7a, NEL = 0x4a5560, SERA = 0x8a5a3a, NINE = 0x3f4a3a;
  const nel = (place, i, run) => person('Nel Orad', at('city', place, i), 'hob', NEL, run);
  const sera = (place, i, run) => person('Sera Vargo', at('city', place, i), 'tamsin', SERA, run);
  const nine = (place, i, run) => person('Nineteen', at('city', place, i), 'grist', NINE, run);

  const iva = (zone, place, i, run) => person('Iva Rael', at(zone, place, i), 'mirel', 0x3f6f73, run); // she has the book while Corrin is away

  const T = {
    ivaOpen: [
      ['Iva Rael', 'He is not here. He left it open at a page.', 'Which page?'],
      ['In the margin', 'Page nine is a sum. The deck controller worked it on the back of a shift slip while the water came up. I have checked it. Read the rest first, so that you hate it properly.', 'Who do I read it as?'],
      ['Iva Rael', 'The one with no name. He looked for it. He was at it for weeks.', [['Did he find it?', 'No. He was sorry about that. Properly sorry. He wrote it down.', 'Show me.'], ['Do you want to come down with me?', 'No. I would shout at them. Go on.', 'I will tell you how it ends.']]],
      ['In the margin', 'The fourth hand, hired by the night. Three of them have names, because somebody went looking. The fourth is a number, and the number is Forty-Two. Go down and be it.', 'Where does it start?']],
    ivaBack: [
      ['Iva Rael', 'Sit. You look half drowned.', 'About half.'],
      ['In the margin', 'Forty thousand, one in a hundred and fifty, two hundred and sixty-six. I did it three ways, and it comes out. The sum is right. It is the columns that are wrong: nine weeks of thirst in one, nine minutes of water in the other, set down as if they were the same coin.', 'He saw that.'],
      ['Iva Rael', 'He saw it. He sees most things. Turn over.', 'There is another.'],
      ['In the margin', 'Since the lane. I did it with a tender and three aboard, and I had forty seconds. I did not put those in columns at all.', 'No.'],
      ['Iva Rael', 'You stayed on the door. Did you tell anyone you were going to?', 'They could see me.', { ending: 'stay' }],
      ['Iva Rael', 'Some did not get through. You know what they were called?', 'Somebody chalked it on the wall.', { ending: 'wedge' }],
      ['Iva Rael', 'You named a man. You did not ask him.', 'No. I did not.', { ending: 'chosen' }],
      ['In the margin', 'A slip, tucked into the back: somebody has to be willing to do the sum. The ink is old. Under it, in newer ink: I would not write this again today.', 'Newer than what?'],
      ['Iva Rael', 'I do not know. I keep trying to work out which day he wrote the second one.', 'Leave it in.']],
    corrin: [
      ['Corrin Rael', 'There you are. Sit on the crate, it is the dry one. Cobb keeps this under his counter and he wants it back, so no rings from your cup.', 'What is page nine?'],
      ['Corrin Rael', 'You read the nine halls with me. Those people had a whole winter to be wrong in. These had about an hour.', 'An hour for what?', { done: 'rooms' }],
      ['Corrin Rael', 'I do not read the shelf in order. I read whatever will not let me sleep. This one has been at me since before the New Hope.', 'An hour for what?', { not: { done: 'rooms' } }],
      ['Corrin Rael', 'Since the lane I have been reading it over again. I put out one lamp for a ship full of people, and I keep looking here for somebody who did the sum slower than I did.', 'And did they?', { done: 'lanterns' }],
      ['Corrin Rael', 'Page nine is a sum. The deck controller worked it on the back of a shift slip while the water came up. I have checked it. I wanted you to read the rest first, so that you hate it properly.', 'Who do I read it as?'],
      ['Corrin Rael', 'The fourth hand. Hired by the night. Three of them have names, because somebody went looking. The fourth is a number, and the number is Forty-Two. Go down and be it.', 'Where does it start?']],
    nine: [
      ['The night book', 'Order thirty-three, night shift. Relief hands engaged at the gate: four. Six, Nineteen, Thirty, Forty-Two. Issued: one pry bar each, for crates. Management went up at the second bell.', 'Read on.'],
      ['In the margin', 'They did not write down the names of the people they hired to carry things. I have put in the three I could find. I am sorry about the fourth. I did look.', 'Take the pry bar.']],
    hatch: [['The dormitory hatch', 'The bar goes into the seam of the hatch. It was issued for crates and it bends like a thing issued for crates. The third time you lean on it, something in the frame gives.', 'Haul it open.']],
    nel: [
      ['Nel Orad', 'Forty-Two? Still breathing? Good. I’m Six. On my count, not the shift clock. When I say hold, hold, even if your next boot is in the air.', 'What are we counting?'],
      ['Nel Orad', 'Us. Four in, four out. That’s what a relief hand signs for. Anything after four, we carry out ourselves.', [['Who is everyone?', 'Two hundred off shift behind automated flood doors. Water gets into the sensor, the door dog goes down. Brilliant piece of engineering if you’re a sack of grain.', 'Then we open them.'], ['Why are the mains failing?', 'Ask me on a dry night.', 'I will.']]],
      ['Nel Orad', 'New standing order. Hear someone behind a door, keep it open. The office can countermand me; it cannot countermand that voice. Same goes if I lose my nerve.', 'Understood.']],
    listen: [['The lower gallery', 'The water is at your knees and noisy. You stop. It stops slapping. Under it, from the far bulkhead: three taps, a gap, three taps. Then from further along, somebody who cannot keep time at all.', 'Tap back.'],
      ['Nel Orad', 'That’s your instrument down here. Water beats on steel; a person answers. Door Nine has the most answers. Remember that when the desk starts talking about cargo counts.', 'Door Nine.']],
    lockers: [
      ['Locker twenty-six', [['The locker', 'A tag on a loop of wire: O. MADDOCK, valve hand. Inside, a tin cup, a child’s drawing of a pump with a face, and a ring of keys that opens half the gallery.', 'Take the keys and the tag.']]],
      ['Locker twenty-seven', [['The locker', 'L. ARRANT. Boots, very large, dry. A note to himself: ask about the ladder rung. Nobody asked about the ladder rung.', 'Leave the boots.'], ['In the margin', 'Maddock and Arrant were on the day shift. Both went down to close a sluice. It is in another book. I did not enjoy finding it.', 'Close the locker.']]]],
    nineteen: [
      ['Nineteen', 'Arrant’s tag. Keep his boots; I’ve got my own. The wardens log names, not numbers. Arrant can open a door. Nineteen is temporary labour they can order upstairs.', 'So I am Maddock.'],
      ['Nineteen', 'You’re Maddock. Hear the name, answer. Hear Forty-Two, that’s crew only. Make the desk believe it.', 'I will practise.']],
    tube: ['The speaking tube', 'Sull is waiting at the other end. What do you tell the controller?', [
      ['lied', 'Say the pumps are already under', 'Then there is nothing left to save but people', [
        ['Deputy Controller’s tube', '“Under.” A long breath. “All four? Then I have nothing to decide, Maddock. Do as you like with your doors.” The tube is quiet after that for a very long time.', 'Hang it up.'],
        ['In the margin', 'It was a kind lie and I would have told it. I notice that I did not have to ask anyone before deciding that.', 'Hang it up.'],
        ['Nel Orad', 'You held your cover. Good. Wardens stand down until somebody checks the pumps. Six minutes? Five? We move before their desk catches up.', 'How long?'],
        ['Nel Orad', 'As long as a tired man’s walk to the gallery. That’s our margin, no more. On your feet.', 'Moving.']]],
      ['told', 'Say the pumps are running, and who is behind Door Nine', 'Sull should decide knowing what is there', [
        ['Deck Controller Sull', 'Thank you. That is the first true figure anyone has given me since the second bell. Two hundred. Write this down, Maddock, because I want you to have it and not only be angry at me.', 'Go on.'],
        ['Deck Controller Sull', 'Those pumps water forty thousand people upstairs. Open Door Nine and two of them drown. Nine weeks on half water. In the dry year half water took one in a hundred and fifty. That is two hundred and sixty-six, mostly infants and the old. You have two hundred. I did the sum. Did you?', 'I am doing it.'],
        ['In the margin', 'The figure is a true one. I looked up the dry year. Please do not let anybody tell you that Sull made it up, or that only a cruel person could carry it down a tube.', 'Carry it.'],
        ['Nel Orad', 'Do that sum on the move, Forty-Two. The wardens know the stair now.', 'Walking.']]]]],
    sull: [
      ['Deck Controller Sull', 'Gallery, this is Deck Controller Sull. I have a tag reading Maddock on Door Nine. Maddock, report the state of my pumps. I am asking kindly and I am asking once.', 'This is Maddock.']],
    plate: [
      ['The maker’s plate', 'Inside the door housing, under a finger of grease: a fitting drawing, pasted flat. FLOOD DOOR, PUMP PROTECTION. LOCK AND RELEASE: PUMP SIDE. Behind the door the drawing shows racks, and the words: STORES. NO PERSONS.', 'Read the date.'],
      ['The maker’s plate', 'The drawing is fifty years old. The dormitories are twenty. Somebody put beds in the stores to save the workers a long walk home, and nobody thought about the handle.', 'That is the answer.'],
      ['In the margin', 'Nobody was wicked here. A man with a drawing board wanted to keep the water off some flour. I find that harder than a villain, and I have been sitting with it.', 'Look at the handle.'],
      ['Sera Vargo', 'So nobody decided to lock them in. It was decided about crates, and then the crates moved out.', 'And we moved in.']],
    core: [
      ['Sera Vargo', 'Thirty reporting. I’ve got their recovery chit: four boxes ticked. Pump-three core is on it. Costs more than the four of us put together since the Sovereign Act.', 'Leave it.'],
      ['Sera Vargo', 'The office fed me when I was a child. Three kitchen hands stood watch on that. If I come back empty, those are the people they’ll question. Not the director who signed the list.', [['Take it up and use it', 'It is the size of a small stove and twice as heavy. All right. It can ride on the landing until we need the weight.', 'On the landing.'], ['Nobody upstairs can tick two hundred people', 'No. There is no box for them. I looked.', 'Carry it anyway.']]],
      ['Sera Vargo', 'Lock is ours to hold, Six. First hand on that wheel decides whether we save sleepers or pump housings. We are not leaving it to their shift inspector.', 'Then it is us.']],
    sleeper: [
      ['The dormitory list', 'Pinned inside the stair door: berths, one to two hundred and four. Four crossed through, moved to days. Against most of them a trade and no name at all. Sweeper. Sweeper. Hose. Sweeper. Kettle.', 'Count them.'],
      ['Sera Vargo', 'Two hundred. It is the same number he has. It is a very different thing to read it off a door.', 'Keep the list.']],
    queue: [
      ['Nel Orad', 'First hundred climbing. Near enough. One old man brought his kettle and asked if he was authorised to leave. Told him the crew authorised him.', 'And the rest?'],
      ['Nel Orad', 'Behind Door Nine. It has a spring on it now that the water is high. It will not stay open. Somebody has to keep it open while they come through, and the somebody is at the bottom when it goes.', 'How long?'],
      ['Sera Vargo', 'Sull’s slip was on the gallery desk: two hundred and sixty-six. I did it again on the stair. The arithmetic is right. But theirs is nine weeks of thirst, and someone can carry water up to them. Nobody can carry air down to ours.', 'Keep saying that.'],
      ['Nel Orad', 'You told the truth on the tube, so Sull knows exactly which stair to send the wardens to. I would have told it too, I think. Brace.', 'Bracing.', { tube: 'told' }],
      ['Nel Orad', 'Sull has walked down to the gallery and found dry pumps. It will be the wardens in a minute. Your lie bought us the first hundred. Well spent.', 'What about the rest?', { tube: 'lied' }]],
    door: [
      ['Nel Orad', 'Listen first. No. Stop. There. Three taps, gap, three taps. That is the far end of the dormitory, the last of them, still coming.', 'I hear them.'],
      ['Nel Orad', 'Door needs a back or a core until the last one clears. Four in, four out was the promise. I’m not ordering one of you to break it.', 'What are we choosing from?']],
    choice: ['Nel Orad', 'Whose number stays on the door?', [
      ['stay', 'Mine. I stay on the door', 'Your crew has a future and your back is the strongest', [
        ['Nel Orad', 'Forty-Two. That is not an order, understood? You volunteered. I’d have argued if you’d given me time. I know which number I’ve got to answer for.', 'Get them through.'],
        ['Sera Vargo', 'I will count them under your arms. One. Two. Do not look down the line, look at the ceiling. There is a damp patch shaped like a boot. Look at that.', 'Looking.']]],
      ['wedge', 'Wedge it with the pump core', 'A machine can be asked to do what you would ask of a friend', [
        ['Sera Vargo', 'That is the box. Everything on the list in one box. All right. All right. Put it there, the flange against the jamb, and do not let me watch.', 'Turn round, then.'],
        ['Nel Orad', 'It takes the weight. I can hear it not liking it. Move them, move them, it is not a friend, it is a pump.', 'Moving.']]],
      ['chosen', 'Name the one who holds it longest', 'Somebody has to, and asking for volunteers gets you the youngest', [
        ['Forty-Two', 'Nineteen. You have the shoulders. You are on the door.', 'Say it again if he asks.'],
        ['Nineteen', 'Nobody has named me for anything since I was on a school register. Right. Arrant on the door. Get them through, and if one of them stops to thank me, push him.', 'I will push him.'],
        ['Sera Vargo', 'You did not ask us. It was very fast. I have never seen anything decided that fast in the allocation office, and I have seen them decide a lot.', 'There was no time.']]]]],
    wall: [
      ['The deck wall', 'Somebody has chalked a list at the head of the stair, under the old flood gauge. Six, Nel Orad. Thirty, Sera Vargo. Nineteen. Forty-Two. The dry ones are adding to it while you watch.', 'Read the rest.'],
      ['Nel Orad', 'All of them out. Every one on my count. You came up the pump shaft an hour after us with your arm the wrong way, saying numbers. You will not lift a crate again. They will not let you try.', 'Is that bad?', { ending: 'stay' }],
      ['Sera Vargo', 'I held your place in the queue in case you came. A woman asked why I was holding a place for nobody. I told her his name was Maddock. I did not know what else to tell her.', 'Forty-Two will do.', { ending: 'stay' }],
      ['Nel Orad', 'It held for a hundred and ninety-seven. Then the core split. Three at the back. I had the hand of one of them and I did not have it after.', 'Say their names.', { ending: 'wedge' }],
      ['Sera Vargo', 'The office has charged me with destruction of equipment. Eight years of wages. I read it twice. It does not mention the three. Do you know what? I would tick the box again.', 'Which box?', { ending: 'wedge' }],
      ['Nel Orad', 'All of them out. Not Nineteen. The door came down on the last count and he was on the wrong side of it, where you put him.', 'He did not argue.', { ending: 'chosen' }],
      ['Nel Orad', 'No. He did not. I keep wanting him to have argued. I would have known then whether it was yours or his.', 'It was mine.', { ending: 'chosen' }],
      ['Sera Vargo', 'Why did the mains fail? Somebody will want that in writing.', 'Ask on a dry night.'],
      ['Nel Orad', 'Nobody on this stair knows. I have asked twice. Write your names on the wall instead. Borrowed ones are allowed.', 'Chalk it up.']],
    back: [
      ['Corrin Rael', 'You smell of that place. I mean it kindly. I have had the slip out all the while you were down there.', 'Sull’s sum.'],
      ['Corrin Rael', 'Forty thousand, one in a hundred and fifty, two hundred and sixty-six. I did it three ways. It comes out. I hate that it comes out. Sull has nine weeks in one column and nine minutes in the other, and has set them down as if they were the same coin.', [['So the sum is wrong', 'No. The sum is right. It is the columns that are wrong. I wish that were easier to say to somebody holding a slip.', 'Say it anyway.'], ['So would you have shut the door?', 'I have been asking myself that since page nine. I would have wanted to hear them tapping first, and I am afraid of how long I would have listened.', 'Keep being afraid of it.']]],
      ['Corrin Rael', 'I did it with a tender and three aboard, and I had forty seconds. I did not put those in columns at all.', 'You told me.', { 'lanterns.corrin': 'answered' }],
      ['Corrin Rael', 'You thanked me once, after the lane. I have wondered whether you would thank Sull if the sum had come out the other way up. You need not answer.', 'I will think.', { 'lanterns.corrin': 'thanked' }],
      ['Corrin Rael', 'You stayed on the door. You did not ask who else would. I suppose that is one way of asking nobody and costing nobody but yourself.', 'It cost an arm.', { ending: 'stay' }],
      ['Corrin Rael', 'You used the pump. Three people, against two hundred and sixty-six who may only have been thirsty. I should like to know which of the two numbers you believe.', 'The one I heard tapping.', { ending: 'wedge' }],
      ['Corrin Rael', 'You named him. That was Sull’s way, only with a better heart and at closer range. I am not scolding you. I was rather relieved somebody could.', 'Do not be relieved.', { ending: 'chosen' }],
      ['Corrin Rael', 'In the nine halls you burnt the sure way, so that nobody could use it on anybody. Down here you were sure, and gave one man a door. You are not very consistent, are you? I find it a comfort.', 'So do I.', { 'rooms.ending': 'burnt', ending: 'chosen' }],
      ['Corrin Rael', 'You taught Haim’s Page one person at a time, and you read this page the same way, a face at a time. Iva would approve. Do not let her know I said so.', 'Your secret.', { 'rooms.ending': 'spoken' }],
      ['Corrin Rael', 'You printed Haim’s forty-first sheet. This one they printed nothing about. Somebody had to chalk it on a wall.', 'Walls keep.', { 'rooms.ending': 'printed' }],
      ['Corrin Rael', 'You once put a clerk’s account on the record where everybody could read it. A wall does that too.', 'It does.', { 'cv.witness': 'public' }],
      ['Corrin Rael', 'There is a slip in the back in my own hand. It says: somebody has to be willing to do the sum. I wrote it the first time through. I am leaving it in. I would not write it again today.', 'Leave the date on it.']],
  };

  return {
    script: T,
    offer: [
      ['Cobb', 'Found it in a wall when I was bracing a floor. Night book, from before they took the lamps down. Mould on half the pages and the other half is a list of who got paid.', 'And the lamp keeper?'],
      ['Cobb', 'He read it at my counter until I threw him out to close. Came back with a pencil. Says you should read page nine, and to read it standing where it happened. I say wear boots.', 'I will wear boots.']],
    chapters: [
      () => [
        gather('Meet the reader in Keelside and open the night book at page nine', 'city', [away() ? iva('city', 'keelside', 0, T.ivaOpen) : person('Corrin Rael', at('city', 'keelside', 0), 'tobin', CORRIN, T.corrin), doc('The night book', at('city', 'keelside', 1), T.nine)]),
        gather('As Forty-Two: force the dormitory hatch, then report to Six', 'city', [thing('Lean the pry bar into the hatch', 'The dormitory hatch', at('city', 'sumpward', 0), T.hatch), nel('sumpward', 1, T.nel)]),
        quiet('Stand still in the flooded gallery and find where the tapping comes from', { zone: 'city', at: at('city', 'stillwater', 2), label: 'The lower gallery', foot: true, secs: 7, pages: T.listen }),
        gather('Take keys and a tag from the lockers, and learn your new name from Nineteen', 'city', [...T.lockers.map(([l, p], i) => thing(`Open ${l.toLowerCase()}`, l, at('city', 'deeps', i), p)), nine('deeps', 3, T.nineteen)]),
        fight('Answer to Maddock, then get past the wardens who check the tag too closely', { zone: 'city', at: at('city', 'deeps', 4), label: 'The warden post', foes: [['baton', 2, 'Deck warden'], ['thug', 1, 'Deck warden']],
          radio: ['Deck warden', 'Maddock? Maddock is on days. Who are you, then? Hold that bar where I can see it.'], radioWon: ['Nel Orad', 'Keys, tag, and nobody cracked a head open. Sull will be on the tube. Somebody talk to the man.'] }),
      ],
      () => [
        ask('Answer Deck Controller Sull on the speaking tube', weigh(T.sull, 'tube', T.tube)),
        gather('Open the door housing for Sera, and read what the flood door was made for', 'city', [thing('Lift the grease off the plate', 'The maker’s plate', at('city', 'silt', 0), T.plate), sera('silt', 2, T.core)]),
        dash('Run the count up the gallery before the water reaches the stair', { zone: 'city', from: at('city', 'sumpward', 0), to: at('city', 'sumpward', 2), secs: 12, foot: true, label: 'The stair foot', start: 'Where the count starts',
          radio: ['Nel Orad', 'Twelve. Eleven. Do not stop to look at the water, it looks the same as it did.'], radioWon: ['Nel Orad', 'On the count. Get your breath. Here come the sleepers.'] }),
        hold('Hold the stair foot while two hundred people climb a stair built for thirty', { zone: 'city', at: at('city', 'cross', 0), label: 'The stair', secs: 40, r: 14,
          radio: ['Nineteen', 'They are coming in their nightclothes. One of them has a kettle. Keep the wardens off the bottom step or nobody gets to the top one.'],
          waves: [[5, [['baton', 2, 'Deck warden']], ['Deck warden', 'Controller’s order. This stair is for equipment recovery only.']], [20, [['baton', 1, 'Deck warden'], ['thug', 2, 'Deck warden']], ['Deck warden', 'Door Nine closes at the next gauge mark. That is not mine to choose.']]],
          radioWon: ['Nineteen', 'They are on the stair and the wardens are sat down. One of them is asking which way is up.'] }),
        gather('Count heads with Nel and Sera at the top of the stair', 'city', [doc('The dormitory list', at('city', 'cross', 2), T.sleeper), nel('cross', 1, T.queue)], { extra: [{ name: 'A sleeper', at: at('city', 'cross', 3), look: 'pim', coat: 0x7a6a5a, pages: [['A sleeper', 'I am on days. I was only on nights to cover. My wife will not believe this and I am going to make her.', 'Go on up.']] }] }),
      ],
      () => [
        gather('Listen at Door Nine with Nel, and decide whose number stays on it', 'city', [nel('footings', 0, weigh(T.door, 'ending', T.choice))], { extra: [{ name: 'Sera Vargo', at: at('city', 'footings', 4), look: 'tamsin', coat: SERA }] }),
        hold('Keep the landing clear while the last of the dormitory passes the door', { zone: 'city', at: at('city', 'footings', 4), label: 'Door Nine', secs: 45, r: 14,
          radio: ['Nel Orad', 'Here they come. I am counting. Sull’s people are coming too, they want it shut.'],
          waves: [[6, [['baton', 2, 'Deck warden']]], [22, [['baton', 2, 'Deck warden'], ['thug', 1, 'Deck warden']], ['Deck Controller Sull', 'Shut it. I am sorry. I am not asking anyone to like it. Shut it.']]],
          radioWon: ['Nel Orad', 'That is the last one I can hear. Door is coming down. Get up the stair.'] }),
        gather('Read the names on the wall at the head of the stair', 'city', [thing('Read the chalk under the flood gauge', 'The deck wall', at('city', 'sumpward', 3), T.wall)], { extra: [{ name: 'Nel Orad', at: at('city', 'sumpward', 1), look: 'hob', coat: NEL }, { name: 'Sera Vargo', at: at('city', 'sumpward', 4), look: 'tamsin', coat: SERA }] }),
        fork(() => (away() ? gather('Take the night book out to Iva at the lamps of Cinder Dock', 'space', [iva('space', 'cinder', 1, T.ivaBack)]) : gather('Take the night book out to Corrin at the lamps of Cinder Dock', 'space', [person('Corrin Rael', at('space', 'cinder', 1), 'tobin', CORRIN, T.back)]))),
      ],
    ],
    endings: { stay: 'Forty-Two stayed on the door', wedge: 'The pump core held the door', chosen: 'Nineteen was named for the door' },
    log: [
      'Read page nine for Corrin Rael, and went below the Foundry as Forty-Two, a relief hand, wearing a dead valve hand’s tag.',
      [['Told Deck Controller Sull the pumps were under. Read the maker’s plate: the doors lock from the pump side because they were built to guard stores, before anyone slept behind them.', { tube: 'lied' }], ['Told Sull the truth about Door Nine, and was given the sum: two hundred and sixty-six against two hundred. The doors lock from the pump side because they were built to guard stores.', { tube: 'told' }]],
      [['Stayed on Door Nine until the dormitory was out. Came up the pump shaft an hour later with a ruined arm.', { ending: 'stay' }], ['Wedged Door Nine with the pump core. A hundred and ninety-seven came through. Sera Vargo was charged for the pump.', { ending: 'wedge' }], ['Named Nineteen for Door Nine. The dormitory came through. Nineteen did not.', { ending: 'chosen' }]]],
    greets: {
      cobb: [['Put it back where I found it, and put your name in the front. A wall should know who has been at it.']],
      ames: [['Cobb tells me you went down to Door Nine in your stockinged feet, or near it. I have a cabin of dry socks. I do not ask why.']],
    },
    bonds: {},
  };
};
