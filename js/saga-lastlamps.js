// The Last Lamps: the third book on Corrin Rael's shelf (docs/GALACTIC_SAGA.md). A night school account from after the halls, played where it
// happened: the pilot walks it as Mera Dunne, who goes looking for anybody else who can hear. Corrin meets the pilot at both ends of it.
export default K => {
  const { at, speak, person, doc, thing, weigh, gather, quiet, fight, hold, dash, tail, fork, picked, sky, reachZone, fits } = K, away = () => fits({ away: true });
  const CORRIN = 0x5f6b7a, SEV = 0x6a5a48, GIL = 0x54585a, NESS = 0x5a6f4a, TAM = 0x7a6a8a, ARLE = 0x8a5a4a, CAUL = 0x3a3244;
  const sev = (place, i, run) => person('Sev Lin', at('city', place, i), 'bar', SEV, run);
  const stood = (name, place, i, look, coat) => ({ name, at: at('city', place, i), look, coat });

  const iva = (place, i, run) => person('Iva Rael', at('city', place, i), 'mirel', 0x3f6f73, run); // she has the book while Corrin is away

  const T = {
    ivaOpen: [
      ['Iva Rael', 'Mind the stair. He always says mind the stair.', 'Is he here?'],
      ['Iva Rael', 'No. His cup is. I have not washed it.', [['Do you want company?', 'I want somebody to read it. That is company.', 'Then I will read.'], ['What was he reading?', 'This one. He read it more than the others. He said it was calming.', 'Calming?']]],
      ['In the margin', 'An account by Mera Dunne, in her own writing, from a few years after they took the lamps down. She had a gift and a flat and nobody to talk to about it. So she went looking. Read it as her. I have marked the pages where I think she was wrong, and I am very sure about them.', 'He sounds very sure.'],
      ['Iva Rael', 'That was new. I should have minded it sooner.', 'Where do I start?'],
      ['Iva Rael', 'With the miner. He does not want to be found.', 'I will find him.']],
    ivaBack: [
      ['Iva Rael', 'Show me the last page.', 'Here, under the lamp.'],
      ['In the margin', 'WILLING, underlined until the paper tore. One of them had to be willing to hold the light. She knew it. She just did not like that she knew it.', 'What do you see in it?'],
      ['Iva Rael', 'He pressed too hard. He does that when nobody has answered him.', 'We can answer him now.'],
      ['Iva Rael', 'Mera asked them first. He did not mark that page.', 'I noticed.', { ending: 'stayed' }],
      ['Iva Rael', 'Nobody had to be bait. Somebody still went back to look.', 'It is hard not to.', { ending: 'rigged' }],
      ['In the margin', 'She fed the widow. I would have shut the door. It would have been the sensible sum. I have been looking at that word, sensible, for an hour.', 'And then he turned the page.', { neighbour: 'fed' }],
      ['In the margin', 'She shut the widow out. I approve, and I wish that I did not approve so easily.', 'So do I.', { neighbour: 'watched' }],
      ['Iva Rael', 'On the inside of the cover he has written, eat something. For whoever came next.', [['Have you eaten?', 'No.', 'Then come on.'], ['That sounds like him', 'It sounds like me. He got it from me.', 'Then come and eat.']]]],
    corrin: [
      ['Corrin Rael', 'Come up, mind the fourth stair. I have been here an hour. Mirel’s sister sat where you are standing and waited for people who were late.', 'What is the book?'],
      ['Corrin Rael', 'An account by Mera Dunne, in her own writing, from a few years after they took the lamps down. She had a gift and a flat and nobody to talk to about it. So she went looking.', 'For whom?'],
      ['Corrin Rael', 'For anyone. A miner who turns his head before the roof comes in. A thief. A boy who hums. I have been through it three times and I find it very calming.', 'Calming?', { 'lanterns.corrin': 'thanked' }],
      ['Corrin Rael', 'I am sleeping well. I ought to mention it, because Iva mentions it. She says a man who has put out a lamp should not sleep this well, and I say I did the sum and it was right.', 'Was it?', { 'lanterns.corrin': 'thanked' }],
      ['Corrin Rael', 'I used to lie awake over Nan Ostler. I still do, on the whole, but it has gone quieter. I find I can put her to one side and finish a page. Is that healing? Iva says ask her in a year.', 'Ask yourself now.', { 'lanterns.corrin': 'answered' }],
      ['Corrin Rael', 'You will like Mera. She never once decided for anybody, and she did not much enjoy it. Read it as her. I have marked the pages where I think she was wrong, and I am very sure about them.', 'You sound very sure.'],
      ['Corrin Rael', 'I am. That is new. Start at the top. The first lamp is a miner and he does not want to be found.', 'I will find him.']],
    account: [
      ['The account', 'I write this because Sev says an account keeps you honest, and Sev is usually right. It is the third winter. I have not said the word aloud in three years. I have been waiting to be answered.', 'Read on.'],
      ['The account', 'Three rumours at the market: a face man at Gannet Cut who steps back before the stone does. A girl who is never where the watch looks. A child behind a tenement wall who hums one note until the neighbours thump.', 'Read on.'],
      ['In the margin', 'She did not ask whether they wanted finding. I would have gone too. I would have gone faster.', 'Turn the leaf.']],
    sev: [
      ['Sev Lin', 'Mera. Before you start. I have two hundred pupils downstairs learning letters and fractions, and a licence with my name on it. What you are bringing home is not on the register.', 'They need somewhere to sit.'],
      ['Sev Lin', 'They need somewhere to sit, and I need the school open next year. Both. I will give you the attic. I will not give anyone a name, and I will not carry buckets for them.', [['Thank you', 'Do not thank me yet. Thank me in the spring, if there is one for us.', 'In the spring.'], ['Are you one of us?', 'No. I can tell when a child is pretending to understand. That is all the hearing I have.', 'It is plenty.']]],
      ['Sev Lin', 'The first of yours is in Gannet Cut and his shift is due in the face. Run, if you want to talk to him while he still has a ceiling.', 'Running.']],
    gil: [
      ['Gil Tarrow', 'Don’t. I saw you coming down the cut like you had a bill for me. I stepped back from a slab once. Once that anybody saw.', 'I am not the watch.'],
      ['Gil Tarrow', 'I know what you are. I turn my head because something in me hears rock think about moving. If I go anywhere with you, who is at the face tomorrow when it does?', [['Nobody will make you choose', 'Somebody will. Somebody always does, just not on the same day.', 'Then choose slowly.'], ['You could teach the others to hear it', 'Teach. I can’t teach a thing I don’t know how I do. I turn my head.', 'Turn it, and let them watch.']]],
      ['Gil Tarrow', 'After my shift. One night. If anyone asks, I am there for the fractions.', 'Fractions it is.']],
    ness: [
      ['Ness Abery', 'You have caught me with a purse in my hand, so say your piece and call them. It is a long walk to the ward and I have done it.', 'Have you eaten?'],
      ['Ness Abery', 'What?', 'Supper. There is soup.'],
      ['Ness Abery', 'You knew I would be here before I knew. That is the thing, isn’t it? I have it too. I always thought it was luck. My mother says luck is what gets people taken.', [['Your mother is not wrong', 'Then why are you doing this?', 'Because alone is worse.'], ['Luck can sit down and eat', 'You talk like somebody who has been lonely too long.', 'Eat first.']]],
      ['Ness Abery', 'Soup. And I keep the purse.', 'Keep the purse.']],
    tam: [['The wall', 'Behind the plaster one note, very steady. You hum the fifth above it. He stops. A long wait. Then he gives you the fifth back, a little flat, to see if you are honest.', 'Hum it again, honestly.'],
      ['Joss', 'You did the low one. Nobody does the low one. My da thinks I am a fault in the pipes.', 'Come and see the pipes.']],
    attic: [
      ['Sev Lin', 'He is eight. He hums in the stairwell. A boy who hums in a stairwell ends a school. I am saying it with him standing here because he should hear it from the person who means it.', 'He is staying.'],
      ['Sev Lin', 'Then he stays. Take him out of that draught.', [['That was quick', 'It was not. I have been doing it since he walked in.', 'I saw.'], ['You said it in front of him', 'Yes. I say things in front of children. They find out anyway.', 'Kindly, though.']]],
      ['The account', 'The next morning the boy was in Sev’s coat, being taught to split kindling. Neither of them would discuss it. We were six: myself, Gil, Ness, Joss, and the Dray sisters who came of their own accord and would not say how they knew.', 'Read on.'],
      ['Gil Tarrow', 'We tried your sitting. Everyone holding still and listening for everyone else. Joss hiccupped, Ness laughed, I heard the roof and there is no roof, there is a floor above us. Are we any good at this?', 'Not yet.']],
    bread: [['The bakery slate', 'Sev’s order, chalked up by the baker: bread and soup for the evening class, nine more portions than it has names. Under it, in another chalk, a neat row of strokes, one a night, for nineteen nights.', 'Who is making the strokes?'],
      ['In the margin', 'Nine loaves. It is such a small, good thing to have written down in chalk. I keep wanting to reach in and wipe it off before anybody else reads it.', 'Look for the other chalk.']],
    market: [['Sev’s list', 'Under the slate, on the back of a fraction sheet, what six people cost a week: barley, oil, two blankets, a boy’s boots, lamp wick. At the foot: paid from the teacher’s wage. Do not tell Mera.', 'Put it back.']],
    arle: [
      ['Widow Arle', 'Evening. Nine more loaves than your class has children. I can count. My husband was in the flood and I have had nothing to do but count since.', 'What do you want with the number?'],
      ['Widow Arle', 'A man from an office asked me to mention anything out of the ordinary. He gave me a ration card with no name on it. I have not decided what is ordinary yet. Have you got soup?', 'Say that again.']],
    choice: ['Sev Lin', 'She counts, and somebody is paying for the counting. What do we do about Widow Arle?', [
      ['fed', 'Feed her with the rest', 'A hungry neighbour with a place at table is less of a stranger', [['Widow Arle', 'You are giving me soup. Knowing what I was asked. Well, then you are stupid or you are decent, and I shall have to find out which. Is it barley?', 'Barley.'], ['Sev Lin', 'She will keep counting. She cannot help it. Now she counts from inside, and knows the names of the people the loaves go to. I do not know if that is safer. It is kinder.', 'It is kinder.']]],
      ['watched', 'Keep her out and watch her', 'Six people’s lives are not a thing to test on a stranger', [['Widow Arle', 'You shut the door on me, very politely. I will remember that it was polite. I was only asking about the soup.', 'Good night.'], ['Sev Lin', 'Ness will sit on the stair and note when she goes out. Now there are two people in this house counting. I did not think I would be glad of a thief.', 'Be glad quietly.']]]]],
    stillness: [['Joss', 'Everyone stop. No, Gil, your knees creak. Ness, you are thinking about the purse. Sev, you are not even one of us and you are the quietest.', 'Keep still.'],
      ['The account', 'It was nine minutes before we could manage one. None of us was a teacher. I will not write that I was. We taught each other by getting it wrong in turns.', 'Read on.'],
      ['The account', 'Gil turns his head before anything heavy moves. Ness knows who is about to look. Joss finds one voice through three walls. I only know when somebody is lonely, and I had taken that for the whole of the gift.', 'Read on.'],
      ['In the margin', 'I would not write “only”. My sister has had that one for years and I have never managed it, and I think it is the difficult one.', 'Close your eyes again.']],
    caul: [
      ['Provost Caul', 'Mera Dunne. Sit where I can see your hands. Before the Quiet Office I studied in the lower hall. I heard you before the sentry did; you have never learnt to pass through a room without announcing yourself.', 'So you were one of us.'],
      ['Provost Caul', 'Yes, before the schools were proscribed. I lost control and brought down a whole floor. I remember the people underneath it every time somebody calls me a traitor.', 'And now you stop others.'],
      ['Provost Caul', 'The Office remembers what I did; it gives me power to detain pupils without a hearing. You think a cupboard is a school. I think another nursery will collapse if one of your pupils learns without restraint. I will wait for you to gather them.', [['How did you find us?', 'I did not search rooms. The bakers register household purchases for the ration office. A school with six unregistered mouths cannot hide as an ordinary night class.', 'The food.'], ['Some of us will not bring anything down', 'Can you tell which frightened pupil will lose control? I could not. That failure is the excuse they gave me for the Office, and now I am the one giving the orders.', 'You could teach us.']]],
      ['Provost Caul', 'I could. Then the Office would call me a teacher again and arrest me with you. Go home, Mera. Your baker’s accounts will be on my table before midnight.', 'Stand up.']],
    night: [
      ['Ness Abery', 'He came to the stall dressed as a buyer. Said Joss could go to a licensed ward, quietly, provided all of us were taken together. Or the Office would chase the boy through the street instead. I knew what he meant.', 'What did you tell him?'],
      ['Ness Abery', 'Thursday. He already knew your door from the bread register. What he needed was the night everybody came. I gave it to him because I thought I was keeping him from taking Joss in the street.', 'It is Thursday.'],
      ['Sev Lin', 'Widow Arle came up the back stair to say there are boots in the next street. She was still holding her bowl.', 'So she came.', { neighbour: 'fed' }],
      ['Sev Lin', 'Ness saw Arle go out at dusk and followed her, and while she watched the widow, a man from the office sat down beside her and bought her a drink. That is how it was done.', 'We watched the wrong door.', { neighbour: 'watched' }],
      ['Gil Tarrow', 'Quiet. My head’s doing the thing it does at the face. Something heavy is coming up those stairs. More than one pair of boots.', 'How long?'],
      ['Sev Lin', 'One decision. The lamp marks this as the ordinary night school. If they see it burning, they will go to the attic before they check our way out.', 'Then decide the lamp.']],
    choice2: ['Sev Lin', 'Everyone can run if one light stays on. Who sees to the lamp?', [
      ['stayed', 'I stay with the lamp', 'You gathered them, so you pay for the gathering', [['Ness Abery', 'No, Mera. I told them Thursday. I stay. You never demanded I repay your supper, so do not pretend you owe me this.', 'Take the boy.'], ['Sev Lin', 'Take them where you can. Do not tell me the new address, do not tell me a contact. If the Office takes me I cannot betray what I never heard.', 'I will not.']]],
      ['rigged', 'Rig the lamp to burn alone and run', 'No one should have to be bait', [['Gil Tarrow', 'A wick, a cup of oil and a length of bread string. It will trim itself for an hour if the draught holds. That is a lamp nobody has to die beside.', 'Then nobody will.'], ['Joss', 'I know a tune that sounds like somebody doing sums. I’ll hum it once by the window and then I’m going.', 'Hum once. Then run.']]]]],
    end: [
      ['Sev’s last page', 'The rooms are a night school again. Fractions on Tuesdays. There is one small lamp in the high window. I trim it and do not say what it is for.', 'What is it for?'],
      ['Sev’s last page', 'I said I do not say.', 'Of course.'],
      ['Sev’s last page', 'You did not come back. I have not looked for you and I will not. Gil sends nothing and Ness sends nothing and I take that as a good sign, because what else is there to take it as?', 'You kept the school.', { ending: 'stayed' }],
      ['Sev’s last page', 'Somebody said a woman was held at the Court and hummed all night until the guards asked to be moved. I did not ask which woman.', 'Do not ask.', { ending: 'stayed' }],
      ['Sev’s last page', 'Gil went back to see that the lamp was burning. He thought the string had caught. It had not. They took him on the stair and the lamp was still alight when they reached it.', 'He did not say a word?', { ending: 'rigged' }],
      ['Sev’s last page', 'He said he had only come for the fractions. They searched the roof and took the books, but found no list of the pupils.', 'He told them that.', { ending: 'rigged' }],
      ['Sev’s last page', 'Ness went with the rest. She does not look at anyone, and Joss makes her hum with him until she does. Nobody sentenced her downstairs. An eight year old has been helping her speak to the rest of them. That is the school we saved.', 'Good.', { ending: 'rigged' }],
      ['Sev’s last page', 'Arle brings the soup on Thursdays. She still counts. She counts us in and out and never once tells anyone the number. I have stopped asking her why.', 'That is something.', { neighbour: 'fed' }],
      ['Sev’s last page', 'Arle moved away. I have been thinking about the night we shut the door on her, and I cannot decide whether it was the right door.', 'Neither can I.', { neighbour: 'watched' }]],
    back: [
      ['Corrin Rael', 'You came all the way out to the Anchorage. Sit. I have the last pages open. Look there, under the lamp. I have underlined a word. Three times.', 'Willing.'],
      ['In the margin', 'WILLING. One of them had to be willing to hold the light. Willing, willing, willing. She knew it. She just did not like that she knew it.', 'Look up at him.'],
      ['Corrin Rael', 'She stayed. You stayed. Nobody asked her and she did not ask them. It was right, and it was quick, and I find I do not feel anything about it except that it was right.', [['Ask them first. That is Iva', 'She did ask. They said no. There was no time to ask again. Why does that not trouble you as much as it troubles me to say it does not trouble me?', 'Because you are too calm.'], ['It should trouble you', 'It should. I can see that it should. I am looking at it the way you look at a lamp you have already trimmed.', 'Trim it again.']], { ending: 'stayed' }],
      ['Corrin Rael', 'You rigged it. No bait, and one man goes back to look at it. That is the trouble with a lamp that burns by itself: somebody always comes to see that it is all right.', [['So should someone have stayed?', 'Someone willing. I think that is what she should have said, and did not, and Gil paid for the not saying.', 'He chose it.'], ['Nobody had to be bait', 'He did not have to be. He went. I keep wanting that to be nobody’s fault.', 'Maybe it is nobody’s.']], { ending: 'rigged' }],
      ['Corrin Rael', 'The Provost never looked for the room, he watched the bread. I would have watched the bread. I am telling you that as though it were a compliment to him.', 'Is it?'],
      ['Corrin Rael', 'You know the other thing she did that I would not? She fed the widow. I would have shut the door. It would have been the sensible sum.', 'She was hungry.', { neighbour: 'fed' }],
      ['Corrin Rael', 'You shut the widow out. It is the arithmetic of it, and I approve, and I wish I did not approve so easily.', 'Wish it harder.', { neighbour: 'watched' }],
      ['Corrin Rael', 'You read about two friends who would not burn a thing, or would, in the nine halls. You keep choosing the awkward side, or the tidy one, and I can never tell which before you do it.', 'That is the point.', { done: 'rooms' }],
      ['Corrin Rael', 'You told them the truth about the lamps in the lane once. Or you would not let me off. I remember it. I notice I remember it less warmly than I did.', 'Keep remembering it.', { 'lanterns.corrin': 'answered' }],
      ['Corrin Rael', 'You thanked me, after the lane. I have leaned on that longer than you meant me to. I do not say that to blame you. It is a very comfortable thing to lean on.', 'Get off it.', { 'lanterns.corrin': 'thanked' }],
      ['Corrin Rael', 'You burnt Haim’s Page to keep the halls together, and the halls came down anyway, some while after. I do not think it was your doing. I notice I wanted to say it was nobody’s.', 'It was a long time.', { 'rooms.ending': 'burnt' }],
      ['Corrin Rael', 'You taught Haim’s way aloud, one at a time. Mera did it with no teacher at all. You see what it costs when the only method needs somebody to be in the room.', 'Somebody was.', { 'rooms.ending': 'spoken' }],
      ['Corrin Rael', 'You printed the Page with the sitting in it. There is no copy in her attic. They had to find the sitting for themselves, and they did, badly, and I think that is rather wonderful.', 'So do I.', { 'rooms.ending': 'printed' }],
      ['In the margin', 'If you are reading this after me: eat something. She would have made you. Then tell me whether I am wrong about the word.', 'Shut the book.'],
      ['Corrin Rael', 'Iva says I have stopped sounding worried. She says it as if it were a fault. I expect it is one. Go on home. The lamp will keep.', 'I will come again.']],
  };

  return {
    script: T,
    offer: [
      ['Mirel', 'She used to leave the window open when she cooked. My sister said you could smell barley from the third landing. Then there was a whole winter when nobody would say where the barley went.', 'Where did it go?'],
      ['Mirel', 'Upstairs, to people who were not enrolled. Sev Lin kept a school. There is a book of hers up there, and a Rael sitting over it. Go and see that they have eaten.', 'I will go up.']],
    chapters: [
      () => [
        gather('Climb to the attic above the Sump and open Mera Dunne’s account', 'city', [away() ? iva('sump', 0, T.ivaOpen) : person('Corrin Rael', at('city', 'sump', 0), 'tobin', CORRIN, T.corrin), doc('Mera Dunne’s account', at('city', 'sump', 1), T.account)]),
        gather('As Mera: ask Sev Lin for the attic, and hear the terms', 'city', [sev('sump', 2, T.sev)]),
        dash('Get down Gannet Cut to the miner before his shift reaches the face', { zone: 'city', from: at('city', 'hollow', 0), to: at('city', 'hollow', 1), secs: 18, foot: true, label: 'The face', start: 'Top of the cut',
          radio: ['Sev Lin', 'The bell for his shift is ringing. It is downhill all the way, which is the good news.'], radioWon: ['Gil Tarrow', 'Stop there. Something up top is thinking about moving. Now it has decided not to.'] }),
        gather('Talk to Gil Tarrow at the face of Gannet Cut before his shift takes it', 'city', [person('Gil Tarrow', at('city', 'hollow', 2), 'hob', GIL, T.gil)]),
        reachZone('Cross to Chandra, where the girl the watch never finds works a market', 'chandra'),
        gather('Find the thief in the Lantern Market on Chandra and offer her supper', 'chandra', [person('Ness Abery', at('chandra', 'chandra-lantern-market', 0), 'jinx', NESS, T.ness)], { extra: [{ name: 'A stallholder', at: at('chandra', 'chandra-lantern-market', 2), look: 'trader', coat: 0x6a5a3a, pages: [['A stallholder', 'She took a purse off me on Monday and gave it back on Tuesday, emptier. I have stopped being surprised.', 'Poor luck.']] }] }),
        gather('Sit by the wall in Keelside and hum back to the boy', 'city', [thing('Hum through the plaster', 'The tenement wall', at('city', 'keelside', 0), T.tam)]),
      ],
      () => [
        gather('Back at the attic: hear Sev on the boy, then sit with all six', 'city', [sev('sump', 0, T.attic)], { extra: [stood('Joss', 'sump', 1, 'pim', TAM), stood('Gil Tarrow', 'sump', 2, 'hob', GIL), stood('Ness Abery', 'sump', 3, 'jinx', NESS)] }),
        gather('Read the bakery slate, and find out who has been counting the loaves', 'city', [doc('The bakery slate', at('city', 'sump', 1), T.bread), doc('A fraction sheet with sums on the back', at('city', 'sump', 0), T.market), person('Widow Arle', at('city', 'sump', 2), 'ames', ARLE, weigh(T.arle, 'neighbour', T.choice))]),
        quiet('Sit with all six in the attic until not one of you makes a sound', { zone: 'city', at: at('city', 'sump', 3), label: 'The attic', foot: true, secs: 9, pages: T.stillness }),
        tail('Follow the Quiet Office courier and see where the bread count goes', { zone: 'space', name: 'Office courier', path: [sky('space', 0), sky('space', 1)], speed: 34,
          radio: ['Sev Lin', 'That shuttle collects from the office by our baker every ten days. Do not let it see you. I want to know who reads our slate.'], radioWon: ['Sev Lin', 'It went to the Provost’s own post. Not a ward. Him.'] }),
        gather('Go to the Sovereign Court and face Provost Caul', 'city', [person('Provost Caul', at('city', 'court', 1), 'quartermaster', CAUL, T.caul)]),
      ],
      () => [
        gather('It is Thursday. Hear Ness, and decide who sees to the lamp', 'city', [person('Ness Abery', at('city', 'sump', 0), 'jinx', NESS, weigh(T.night, 'ending', T.choice2))], { extra: [stood('Sev Lin', 'sump', 1, 'bar', SEV), stood('Joss', 'sump', 2, 'pim', TAM), stood('Gil Tarrow', 'sump', 3, 'hob', GIL)] }),
        fight('Fight the Quiet Office in the dark stairwell, listening for Gil to call the turn', { zone: 'city', at: at('city', 'sumpward', 2), label: 'The stairwell', foes: [['silencer', 2, 'Office man'], ['baton', 2, 'Office man']],
          radio: ['Gil Tarrow', 'Every lamp on the stair is out. Left, then left again. I will tell you before it happens.'], radioWon: ['Joss', 'They kept bumping into each other. They could not hear each other. We could.'] }),
        fork(() => picked('ending') === 'stayed'
          ? hold('Hold the window so the others can get down the drain', { zone: 'city', at: at('city', 'sump', 4), label: 'The window', secs: 35, r: 14,
            radio: ['Sev Lin', 'The lamp is where you left it. Keep them looking at it. The drain grate is off.'],
            waves: [[6, [['baton', 2, 'Office man']]], [20, [['silencer', 1, 'Office man'], ['baton', 1, 'Office man']]]],
            radioWon: ['Sev Lin', 'The last one is through the grate. I am locking the school door from the outside.'] })
          : dash('Run the six down to the drain while the lamp burns behind you', { zone: 'city', from: at('city', 'sumpward', 0), to: at('city', 'sumpward', 2), secs: 14, foot: true, label: 'The drain grate', start: 'Foot of the stair',
            radio: ['Ness Abery', 'Do not look back at the window. They are looking at it for us.'], radioWon: ['Gil Tarrow', 'Everybody through. Back in a minute, I want to see that the string is holding.'] })),
        gather('Read Sev’s last pages, then talk them over with a Rael at the Anchorage', 'city', [doc('The last pages, in Sev’s writing', at('city', 'anchorage', 0), T.end), away() ? iva('anchorage', 1, T.ivaBack) : person('Corrin Rael', at('city', 'anchorage', 1), 'tobin', CORRIN, T.back)]),
      ],
    ],
    endings: { stayed: 'The keeper stayed with the lamp', rigged: 'The lamp burned on its own' },
    log: [
      'Read Mera Dunne’s account for Corrin. Found a miner, a thief and a boy who hums, and gave them somewhere to sit.',
      [['Fed Widow Arle, who had been counting the loaves. Learnt that Provost Caul never looked for the attic: he watched the food.', { neighbour: 'fed' }], ['Shut Widow Arle out and watched her. Learnt that Provost Caul never looked for the attic: he watched the food.', { neighbour: 'watched' }]],
      [['Stayed with the lamp. Five went down the drain, and Sev kept the school without knowing where they went.', { ending: 'stayed' }], ['Rigged the lamp to burn alone. All escaped but Gil Tarrow, who went back to check it.', { ending: 'rigged' }]]],
    greets: {
      mirel: [['You came down from the attic with barley on your coat. My sister’s window has a lamp in it again. I looked from the foot of the stair.']],
      ilse: [['Mera’s account is back on the shelf. The keeper has drawn three lines under one word, hard enough to tear it.']],
    },
    bonds: {},
  };
};
