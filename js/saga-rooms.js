// The Council of Empty Rooms: the first book on Corrin Rael's shelf (docs/GALACTIC_SAGA.md). An old account, played where it is read:
// the pilot walks it as Edris Sann, sent to burn the only copy of what a friend wrote. Corrin meets the pilot at both ends of it.
export default K => {
  const { at, speak, person, doc, thing, weigh, gather, quiet, fight, hold, duel, reachZone, fork, fits } = K, away = () => fits({ away: true });
  const CORRIN = 0x5f6b7a, HAIM = 0x6f7d5a, DEMA = 0x8a4f3a;
  const iva = (i, run) => person('Iva Rael', at('city', 'tacet', i), 'mirel', 0x3f6f73, run); // she has the book while Corrin is away
  const corrin = (i, run) => person('Corrin Rael', at('city', 'tacet', i), 'tobin', CORRIN, run);

  const T = {
    corrin: [
      ['Corrin Rael', 'So you are the pilot who went out for the New Hope. I am Corrin, and I keep lamps. Please do not get up. No, I see you are already standing, and that is the first thing I shall have to forgive you for. I have been reading all night.', 'What are you reading?', { not: { done: 'lanterns' } }],
      ['Corrin Rael', 'You brought the section home nose to tail, and my sister talks about it as if she had thought of it herself. Sit down, please. I have been reading all night, and I want to argue with somebody who is still breathing.', 'What are you reading?', { done: 'lanterns' }],
      ['Corrin Rael', 'Five old books, all about people who had to decide something for everybody else. I collect them, the way some people collect knives. This is the first of them, and it is about a fire.', [['Why do you want to know how they decided?', 'Because a lamp keeper decides for everybody, every night, and nobody ever taught me how. They taught me wicks.', 'That is a fair answer.'], ['Did any of them decide well?', 'That is what the margins are for. I keep changing my mind in ink.', 'Then I will read the ink.']]],
      ['Corrin Rael', 'Read it the way I do. Stand where they stood, say what they said, and see how long you can keep hold of your own opinion. The halls are gone now. But the city built over them kept the floor plan, so you can walk it in the dark.', 'Whose part am I reading?'],
      ['Corrin Rael', 'Edris Sann. The Schools sent Edris to burn a book, and the one who wrote it was the only friend Edris had. I do not think the Schools made that an oversight.', 'Where does it start?']],
    ivaOpen: [
      ['Iva Rael', 'He is not here. The book is.', 'I can come back another day.'],
      ['Iva Rael', 'No. Somebody should read them. I look at the handwriting, and that is as far as I get.', [['Shall I read it aloud?', 'No. Just read it. I will do the lamps.', 'All right.'], ['Did he mean me to have it?', 'He put your name on a slip. Before. It is in the front.', 'I will be careful with it.']]],
      ['In the margin', 'Five old books, all about people who had to decide something for everybody else. I collect them, the way some people collect knives. To whoever has this next: stand where they stood, say what they said, and see how long you can keep hold of your own opinion.', 'Whose part am I reading?'],
      ['Iva Rael', 'Edris Sann. They sent Edris to burn a friend’s book. He read me that page over supper. More than once.', 'Where does it start?']],
    ivaBack: [
      ['Iva Rael', 'You have ash on your coat.', 'It comes with the story.'],
      ['Iva Rael', 'He wrote a note for each way it can end. Find yours.', 'I am looking.'],
      ['In the margin', 'If you burnt it: one friend against the peace of nine halls. It comes out, as a sum. I did not like how pleased I was when it came out. If you are reading this, please try not to be pleased.', 'I am not.', { ending: 'burnt' }],
      ['In the margin', 'If you taught it aloud: two hundred and twelve in eleven years. I lie awake over whoever knocked in the twelfth. My sister says that I could get up and open the door.', 'She would.', { ending: 'spoken' }],
      ['In the margin', 'If you printed it: then you have just decided for everybody who will ever meet a bad reader. Someone had to. I have crossed that out and written it in again three times.', 'It is written in.', { ending: 'printed' }],
      ['Iva Rael', 'He argues with books. Aloud. The lamps get trimmed late.', 'You miss it.'],
      ['Iva Rael', 'There are more on the shelf. Read them. I want somebody else to know how he sounded when he was only asking.', 'I will read them.']],
    account: [
      ['The account', 'In the second year of the ninth hall, Sorrel Haim wrote the practice down. It took one winter and forty sheets. Until then it had been handed from one person to the next, always sitting down, always in the same room.', 'Read on.'],
      ['The account', 'By summer there were pupils in the lower town who had never once met a teacher, and who could do in a season what had taken us ten years. The halls met, and were pleased for a while, and then they were not.', 'Read on.'],
      ['The account', 'It was resolved to recall the Page and burn it. Edris Sann was asked to carry the summons, because the doors would open to Edris when they would not open to anyone else.', 'Turn the leaf.'],
      ['In the margin', 'They picked the friend. Was that cruel, or was it the only kind way to do it? Ask someone who has had to knock on a door they know.', 'Take the summons.']],
    halls: [
      ['Keeper Oru, the first hall', [['Keeper Oru', 'A summons, for Haim. Edris, I ate at the same table as the two of you for six years, and one of you was always giving the other one’s bread away.', 'It is only a summons.'], ['Keeper Oru', 'It is always only a summons, and we will come. Tell them the first hall will come, and that it will sit at the back, where it always sits.', 'I will tell them.']], 'oriel', 0x6a5a48],
      ['Keeper Lissel, the second hall', [['Keeper Lissel', 'Good. Last week a boy was carried in to me on a door. He learnt from the Page. He can put a stone through a wall now, and he did not hear his mother asking him to stop.', [['Was he unkind before?', 'No. That is what frightens me. He is not unkind now. He says sorry very nicely.', 'I will carry that too.'], ['Is that the Page’s doing?', 'I have ninety pupils, and I have never once had to ask that. Make of it what you like. I have stopped trying.', 'I am trying to.']]]], 'ilse', 0x54687a],
      ['Keeper Amm, the third hall', [['Keeper Amm', 'No.', 'You have not heard it yet.'], ['Keeper Amm', 'You turn away nine hundred a year from this step, Edris, and I have to look at their boots while you do it. Haim turned away nobody. This door is shut now. You may tell them which side of it I was standing on.', 'It would help if you came.'], ['Keeper Amm', 'It would help if you did not. Go carefully. There are people on this street who can read, and who will remember your face.', 'Step back from the door.']], 'cassius', 0x7a4a3a]],
    dema: [
      ['Dema Pry', 'You are Haim’s Edris, then. I thought you would be taller. I am in the Page, you know, though not under my own name. The third exercise is about how I hold a cup.', 'Who taught you?'],
      ['Dema Pry', 'Forty sheets of paper. I learnt them behind a dye works in eleven weeks, and I have never once been wrong about what the person in front of me is going to do next.', [['And what they are feeling?', 'Is that in it? I must have a bad copy.', 'Perhaps we all do.'], ['What am I going to do?', 'Walk down to the cellar where the copies are made, and stand there with a lamp in your hand for longer than you meant to.', 'You are good at this.']]],
      ['Dema Pry', 'I will not stop you going down. I will be there when you come up again. I would like you to see how it is done, all of it, from the bottom.', 'I expect I will.']],
    cellar: [
      ['The press bed', [['The press', 'The type is still set for sheet nine. Somebody has corrected Haim’s spelling, with respect.', 'Look along the lines.']]],
      ['The drying lines', [['The sheets', 'Sixty copies of sheet fourteen, hung like washing. How to stay in a room after you have been hurt in it. It is so plainly put that you find you have sat down.', 'Get up.']]],
      ['The subscribers’ list', [['The list', 'Two hundred and twelve names. Miners, a midwife, somebody’s aunt, a whole fire crew. Beside each one, in a careful hand: could not wait ten years.', 'Close the list.'], ['In the margin', 'Two hundred and twelve, against ninety a year. I did the sum twice. I do not like how easily it comes out.', 'Look at the lamp in your hand.']]]],
    lusk: [
      ['Anner Lusk, copyist', 'You are allowed to burn it, I am told. I was warned that somebody would come, and that I was to be civil about it. There is one more bundle in the wall, and nobody would have thought to mention it to you.', 'Why mention it?'],
      ['Anner Lusk, copyist', 'Because Haim says that a thing you have to hide is halfway to becoming the thing they say it is. So. There it is. I will hold the lamp for you, if your hand is tired.', 'My hand is not tired.']],
    choice: ['Anner Lusk, copyist', 'So. What will you do with the bundle in the wall?', [
      ['burn', 'Burn the bundle', 'It is what you were sent for', [['Anner Lusk, copyist', 'It goes up very well. We used good paper. You did not read a line of it first. I will not tell Haim that part, if you do not.', 'Tell Haim.'], ['In the margin', 'Obedient, and quick, and it cost Edris everything. I used to admire this page more than I do.', 'Climb the stairs.']]],
      ['read', 'Sit down and read it', 'You will be here until morning', [['Anner Lusk, copyist', 'You move your lips. Haim said you would do that. There is soup, if you get as far as sheet thirty.', 'I got as far as thirty.'], ['Edris Sann', 'Nothing in it is false. That is what I will have to tell them. Every line of it is true, and something is missing, and I cannot find the place where it should be.', 'Climb the stairs.']]]]],
    missing: [
      ['Dema Pry', 'You let me up. I knew you would put the point down. I did not know why, and I still do not, and it has never troubled me until this very minute.', 'Sit by me.'],
      ['Dema Pry', 'I am sitting. Is this an exercise, or are you going to tell me what it is for?', [['It is the only one that is not in the Page', 'We are not doing anything at all.', 'No. How long does it take?'], ['It takes about ten years', 'What does?', 'This.']]],
      ['Edris Sann', 'The Page gives you the movements. It leaves out the years of sitting beside somebody who is getting it wrong, because Haim did not think those were part of the practice. Those were where the rest of us learnt to hear each other.', 'So that is what is missing.'],
      ['Dema Pry', 'Then it is not dangerous because it is false. It is dangerous because it works. Somebody ought to say so to Haim, and it ought to be someone Haim will let in.', 'I know who.']],
    haim: [
      ['Sorrel Haim', 'I counted the days. You are four late. I had a speech prepared, and then on the second day I weeded, and now I have a very tidy garden and no speech at all.', 'I have a summons.'],
      ['Sorrel Haim', 'Of course you have. Nine halls, and ninety pupils a year, Edris. There are thousands out there who need it tonight. And we would keep it for whoever could spare ten years to sit with us.', [['I met Dema', 'Then you have seen the best of it. She was going to jump off a dye works.', 'I have seen the rest of it as well.'], ['I met a boy who did not hear his mother', 'I know about the boy. I write to him. He writes back beautifully, and he has never once asked how I am.', 'That is what I came to say.']]],
      ['Sorrel Haim', 'You burnt the bundle. I can smell it on your sleeve. I am not angry with you. I should like to be, for the company of it.', 'I had to bring them something.', { cellar: 'burn' }],
      ['Sorrel Haim', 'You read it. I can see it on your face. Thirty sheets of agreement and then a frown. What is wrong with it? Nobody will tell me anything. They only ever bring fire.', 'You left out the sitting.', { cellar: 'read' }],
      ['Sorrel Haim', 'The sitting? I thought that was only how we passed the time.', 'So did I.']],
    last: ['Sorrel Haim', 'This is the last copy, and I have not hidden another. I will do what you say, because it is you, and that is a terrible reason to do anything. So. What becomes of it?', [
      ['burnt', 'Burn it, and hold the halls together', 'Thousands go untaught', [['Sorrel Haim', 'There. It is a small fire for forty sheets. The halls will keep one table now, and I shall not be sitting at it. Do not write to me. I would answer you.', 'Then I will not write.'], ['The account', 'The Schools held for another three hundred years. Haim went down the south road, and nobody the Schools ever sent was told which house.', 'Close the book.']]],
      ['spoken', 'Teach it aloud, one person at a time', 'It takes years, and it reaches a few', [['Sorrel Haim', 'A page that has to be sat with. You always did want to make everything take longer. Very well. You will teach the first bench and I will teach the second, and we shall see whose pupils are kinder to the cook.', 'Mine.'], ['The account', 'It took eleven years to teach two hundred and twelve. Edris Sann kept the list, and was made to learn every name.', 'Close the book.']]],
      ['printed', 'Print it, with the sitting written in', 'Anyone may have it, and some will only read the quick part', [['Sorrel Haim', 'Forty sheets, and a forty-first. “Now find somebody and stay in the room.” They will skip that one, Edris.', 'Some of them will.'], ['The account', 'Both the best and the worst listeners of the next age learnt from the long copy. It is not recorded that either of them skipped the last sheet. It is recorded that one of them lied about it.', 'Close the book.']]]]],
    back: [
      ['Corrin Rael', 'Well? You have ash all down your coat. It suits the story, I suppose.', 'You could have warned me.'],
      ['Corrin Rael', 'You burnt it. So did Edris, in the copy I like best. One friend against the peace of nine halls. It comes out, doesn’t it? As a sum, I mean.', [['It came out. I would not do it again', 'No. Nobody ever says they would do it again. I wonder if that is how you can tell it was right.', 'Or that it was not.'], ['Haim offered. I did not take it from anyone', 'That is a real difference. I am going to write that down. You do not mind being a margin note?', 'Spell it properly.']], { ending: 'burnt' }],
      ['Corrin Rael', 'Two hundred and twelve in eleven years. And the ones who came to the door in the twelfth year? I am not scoring points, believe me. I lie awake over the ones who were turned away in the twelfth.', [['You ask them to wait, and you mean it', 'Asking. That is what Iva would say. She thinks there is always time to ask.', 'And you?'], ['You lie awake. That is the job', 'Is it? I hoped there was a version where you slept.', 'Tell me if you find it.']], { ending: 'spoken' }],
      ['Corrin Rael', 'You printed it. You trusted them with the last sheet. I wish I had been there. I would have argued with you the whole way, and I would have carried the paper for you.', [['And what would you have argued?', 'That you had just decided for everybody who will ever meet a bad reader. And that someone had to.', 'Somebody usually says that.'], ['You would have liked Haim', 'I would have liked to be Haim. That is a different thing, and I am watching it.', 'Good. Keep watching it.']], { ending: 'printed' }],
      ['Corrin Rael', 'There are four more on the shelf, when you have an evening. Each of them is about somebody who was willing. I should like to know what you make of that word by the end of them.', 'So should I.']],
  };

  const halls = [0, 2, 4];
  return {
    script: T,
    offer: [
      ['Keeper Ilse', 'He comes in after the last bell and reads until the lamps want trimming, and then he trims them, though I never asked him to. He asked me whether the book could be lent to you.', 'Who is he?', { away: false }],
      ['Keeper Ilse', 'He used to come in after the last bell and read until the lamps wanted trimming. The book is still here, with a slip in the front that has your name on it. His sister looks in, to see that it is kept dry.', 'Who is he?', { away: true }],
      ['Keeper Ilse', 'A Rael, from the outer lamps. He writes in the margins, and I ought to mind it. Go through and sit down. It is a quiet house, and somebody is making it quieter by worrying.', 'I will go through.']],
    chapters: [
      () => [
        gather('Meet the reader at the Tacet House, and read the account of the nine halls', 'city', [away() ? iva(0, T.ivaOpen) : corrin(0, T.corrin), doc('The account of the nine halls', at('city', 'tacet', 1), T.account)]),
        gather('As Edris Sann: carry the summons to three halls', 'city', T.halls.map(([name, pages, look, coat], i) => person(name, at('city', 'collegium', halls[i]), look, coat, pages))),
        fight('See off the readers who followed you from the third hall', { zone: 'city', at: at('city', 'collegium', 4), label: 'Outside the third hall', foes: [['baton', 2, 'Reader of the Page'], ['thug', 1, 'Reader of the Page']],
          radio: ['Reader of the Page', 'Sheet twenty. Nobody has to be sent. Go home, Edris Sann, and sleep.'], radioWon: ['Edris Sann', 'They moved as one person. Not one of them looked back to see whether the others were all right.'] }),
        quiet('Stand in the Sounding Hall until you can hear who is in it', { zone: 'city', at: at('city', 'tacet', 2), label: 'The Sounding Hall', foot: true, secs: 6, pages: [['The Sounding Hall', 'The room carries everything. Your own breath, and the lamps, and one other person by the far wall, who is breathing exactly in time with you and has not noticed.', 'Turn round.']] }),
        gather('Speak to the listener by the far wall', 'city', [person('Dema Pry', at('city', 'tacet', 3), 'jinx', DEMA, T.dema)]),
      ],
      () => [
        gather('Go down to the copyists’ cellar and see what is made there', 'city', T.cellar.map(([label, pages], i) => doc(label, at('city', 'deeps', i), pages))),
        gather('Speak to the copyist about the bundle in the wall', 'city', [person('Anner Lusk', at('city', 'deeps', 3), 'wenna', 0x5a4a58, weigh(T.lusk, 'cellar', T.choice))]),
        hold('Hold the lower sluice so the cloister does not flood', { zone: 'city', at: at('city', 'stillwater', 0), label: 'The lower sluice', secs: 35, r: 14,
          radio: ['Keeper Amm', 'The other halls have shut the upper gate on us. If the lower one goes, the water has nowhere to go but into the beds.'],
          waves: [[4, [['baton', 2, 'Hall warden']]], [18, [['baton', 1, 'Hall warden'], ['thug', 2, 'Hall warden']], ['Hall warden', 'Stand away from the wheel. We are saving the Schools.']]],
          radioWon: ['Keeper Amm', 'It is holding. I said I would not come to your council. I may come and shout at it instead.'] }),
        duel('Dema Pry is waiting where the stairs come up', { zone: 'city', at: at('city', 'deeps', 4), foe: { name: 'Dema Pry', look: 'duelist', hull: 150, yield: .4 },
          radio: ['Dema Pry', 'This is sheet six. I will do it slowly, so that you can see every movement.'], radioLow: ['Dema Pry', 'Oh. That was not in it.'],
          pages: [['Dema Pry', 'You waited. There was half a second, and you waited to see whether I would stop. Who does that? It is a terrible habit. It worked, though.', 'Give me your hand.']] }),
        gather('Sit beside Dema Pry', 'city', [person('Dema Pry', at('city', 'deeps', 1), 'jinx', DEMA, T.missing)]),
      ],
      () => [
        reachZone('Cross to Elyndra, where Haim kept a garden', 'elyndra'),
        gather('Cross the garden to Sorrel Haim', 'elyndra', [person('Sorrel Haim', at('elyndra', 'silent-basin', 0), 'marsh', HAIM, T.haim)], { extra: [{ name: 'A pupil', at: at('elyndra', 'silent-basin', 3), look: 'pim', coat: 0x7a6a8a, pages: [['A pupil', 'I am not allowed to say which side I am on. I have only been here since the spring. I water things, mostly.', 'Go on watering.']] }] }),
        gather('Take the last copy from the garden wall and decide', 'elyndra', [{ ...thing('Lift the last copy out of the wall', 'The garden wall', at('elyndra', 'silent-basin', 1), weigh([['The last copy', 'Forty sheets, tied with garden string. The top one is addressed. “For Edris, who will say I have left something out.”', 'Untie it.']], 'ending', T.last)) }], { extra: [{ name: 'Sorrel Haim', at: at('elyndra', 'silent-basin', 0), look: 'marsh', coat: HAIM }] }),
        fork(() => (away() ? gather('Take the book back to Iva at the Tacet House', 'city', [iva(0, T.ivaBack)]) : gather('Take the book back to Corrin at the Tacet House', 'city', [corrin(0, T.back)]))),
      ],
    ],
    endings: { burnt: 'Forty sheets, burnt', spoken: 'One person at a time', printed: 'The forty-first sheet' },
    log: [
      'Met Corrin Rael at the Tacet House. He keeps lamps, reads all night, and is collecting people who had to decide something for everybody.',
      [['Read the copyists’ cellar as Edris Sann, and burnt the bundle in the wall without looking at it.', { cellar: 'burn' }], ['Read the copyists’ cellar as Edris Sann, and read the bundle through. Nothing in it is false, and something is missing.', { cellar: 'read' }]],
      [['Gave the book back. In this reading Haim’s last copy was burnt, and the halls kept one table.', { ending: 'burnt' }], ['Gave the book back. In this reading it was taught aloud, two hundred and twelve people in eleven years.', { ending: 'spoken' }], ['Gave the book back. In this reading it was printed, with one more sheet. Corrin says he would have carried the paper.', { ending: 'printed' }]]],
    greets: { ilse: [['He gave the book back with your name in the margin, spelt properly. I checked it against the register.', { away: false }], ['His sister has put the book back on the shelf herself. She did not want it dusted.']] },
  };
};
