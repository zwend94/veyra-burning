// The Last Named Seat: the last book on Corrin Rael's shelf (docs/GALACTIC_SAGA.md). A quarry yard book from the Quiet Schools' years,
// played where it happened: the pilot stands in as Gerren Oit, who argued the schools into one chair, and then as Pella Run, whom he means to
// put in it. Its last margin note is the one Iva reads aloud in The Lamp Line.
export default K => {
  const { at, speak, person, doc, thing, weigh, gather, dash, duel, hold, quiet, fight, fork, picked, fits, talkCity } = K;
  const CORRIN = 0x5f6b7a, IVA = 0x3f6f73, MAUDRY = 0x5a4a6a, OBREN = 0x6a6458, GERREN = 0x3a4a44, PELLA = 0x8a6a3a, DAW = 0x6a4a3a, TACE = 0x7a5a6a, BREN = 0x54585a;
  const gone = () => fits({ away: true });
  const took = { 'school.class': 'took' }, kept = { not: { 'school.class': 'took' } };
  const here = (name, place, i, look, coat, run) => person(name, at('city', place, i), look, coat, run);
  const stood = (name, place, i, look, coat) => ({ name, at: at('city', place, i), look, coat });

  const T = {
    corrin: [
      ['Corrin Rael', 'Wenna gave me the desk nearest the stove and then moved the stove. I deserve it. I wrote all over her book.', 'What is it?'],
      ['Corrin Rael', 'A yard book. A quarry over Vey, as they called the quarter under the Sump, in the years when the Quiet Schools wrote almost nothing. The cutters wrote plenty. Who was paid, who was hurt, who sat in the chair.', 'What chair?'],
      ['Corrin Rael', 'A stone one. The wards believed one person could sit in it and take in all their noise, so the rest could have quiet. It ruins whoever does it. Go and be Gerren Oit, who was a clever young man.', 'Clever how?'],
      ['Corrin Rael', 'I went to Asthe’s class, you know. I slept six hours. I have read this since with a very clear head, and I am not sure the clear head has been a help.', 'So did I.', took],
      ['Corrin Rael', 'I went to Asthe’s class, and you did not take what he offered. I did. I slept six hours. I keep noticing that you did not, and wondering what you are keeping.', 'Myself.', kept],
      ['Corrin Rael', 'I used to lie awake over Nan Ostler. These days I can put her away for an evening. That is how I got through this many pages.', 'Where did you put her?', { 'lanterns.corrin': 'answered' }],
      ['Corrin Rael', 'You thanked me once, after the lane. There are people in this book who got thanked a great deal. Notice what it did.', 'I will.', { 'lanterns.corrin': 'thanked' }],
      ['Corrin Rael', 'I am back and well. I have no anxious habits left to speak of. I ran through the whole shelf again and it was very easy going.', 'Too easy?', { done: 'company' }]],
    away: [
      ['Iva Rael', 'He left the book with Wenna. It is full of his pencil. I have it now.', 'Is he coming?'],
      ['Iva Rael', 'No. Sit. You are Gerren Oit first. A young man with an idea.', 'What idea?'],
      ['Iva Rael', 'Read.', 'Reading.']],
    yard: [
      ['The yard book', 'Fifth month. Nine hearing masters at the Schools’ founding. Three now, and they will not share a loaf. Each says the others hear wrong. The wards stand under our quarry and ask us which to believe. We cut stone.', 'Read on.'],
      ['The yard book', 'The young man Oit has been at the foot of the stair every night for a month, talking to anyone who will stop. He has a good memory for what people want.', 'Read on.'],
      ['In the margin', 'He was not a bad young man. I want that noted before anything else happens to him.', 'Noted.']],
    maudry: [
      ['Maudry Sele', 'Gerren. My best pupil. Say what you have been saying on the stairs. No, say it to Obren, I have heard it four times and I taught you the first half.', 'One seat.'],
      ['Maudry Sele', 'Go on. All of it.', 'Three masters is three quarrels. A school that argues with itself in front of the wards will not be alive in ten years. One chair, one holder, handed on to one pupil. No vote. Nothing left to argue over.'],
      ['Obren Kell', 'And the holder does what, young man? Besides look important.', 'Hears for everyone.'],
      ['Obren Kell', 'All three wards. All night. A man’s own thoughts come to him in other people’s voices within a year. You do understand that you are volunteering somebody?', [['Somebody has to be willing', 'Ah. You have got to the useful sentence. I have heard it from three pupils, and each of them meant somebody else.', 'I mean you.'], ['A school that dies helps nobody', 'No. And I am very old, and I have noticed that the sentence is usually said about somebody very old.', 'I am sorry.']]],
      ['Maudry Sele', 'He will do it, because he is kind and because he is tired of being right alone. You saw that in him before you spoke. I taught you to see what a person needs, Gerren. I did not think you would use it on a chair.', 'You did not stop me.'],
      ['Maudry Sele', 'No. I did not. Carry him. The stairs are steep and they are waiting to cheer.', 'Take his weight.']],
    harke: [
      ['Ansel Harke', 'Stop there. Nine of us could hear. Nine. And you have argued us into one old man and a chair, and after him who? Whoever he chooses. Whoever you stand beside.', 'You had your turn.'],
      ['Ansel Harke', 'We had it badly. We quarrelled like fishwives and we were still nine heads. Put it in one and it is only as sound as that one. Draw, if you mean it, boy. I want to see if your idea can fight.', 'Then watch.']],
    harkeDown: [
      ['Ansel Harke', 'Enough. I am down and my knees are not what they were. Your idea can fight. It cannot be argued with, which is a different thing, and you will find out which.', 'Stay down, Ansel.'],
      ['Ansel Harke', 'I am going south. Somebody ought to remember that there were nine. Tell your holder that. No, you will not. You remember what suits.', 'I will remember.'],
      ['The yard book', 'Master Harke left on the sixth day with two pupils and one bag. The third master took his name off the door the same week. There is now one.', 'Turn the leaf.']],
    wait: [
      ['The yard book', 'Six years. Kell lasted two. Master Sele carried him down herself, weeping, and sat. She said it was the only decent thing. The wards were very grateful, and very quiet.', 'Read on.'],
      ['The yard book', 'Fourth year of Sele. Her hands shake. She does not know Oit’s name on Mondays. The wards send bread up and stand on the lowest step to thank her in whispers.', 'Go up to her.']],
    second: [
      ['Maudry Sele', 'Gerren. Is it you? There are so many. The baker is frightened about a debt. A woman in Pump Ward is counting her children. It does not stop. Do not look at me like that, it is what I wanted.', 'You wanted this?'],
      ['Maudry Sele', 'I wanted them to sleep. Leave me. If you lift me they will hear that the chair is empty, and they will be terrified, and you will have to sit in it by morning.', 'Think about me.']],
    secondChoice: ['Maudry Sele', 'What will you do with your teacher?', [
      ['lifted', 'Lift her out, against her will', 'She is dying, and a promise made by a person who cannot remember your name does not bind you', [
        ['Maudry Sele', 'Put me down. Put me down, you wretched boy. I taught you this. I taught you to know what I wanted and you are doing the other thing.', 'You taught me both.'],
        ['The yard book', 'He carried her down with her fists going on his back. The crowd on the stair did not part. They asked him, very politely, who would hear them tonight. He said that he would.', 'Turn the leaf.'],
        ['In the margin', 'She did not want to be saved, and he did it anyway. I would like to think that was love. I would have done it. I am not sure I should be allowed to.', 'You did ask.']]],
      ['left', 'Leave her in the chair, and stay beside her', 'She chose this with a clear head, and it is not yours to undo because watching hurts you', [
        ['Maudry Sele', 'There. Good pupil. Sit on the step. Tell me the names again if I ask.', 'As often as you ask.'],
        ['The yard book', 'She held through the winter. On the last night she asked him who the young man was. He told her, and in the morning he sat where she had been, and nobody had to carry anybody.', 'Turn the leaf.'],
        ['In the margin', 'He let her do it, because she had asked. Asking first is what a good friend says. I keep looking for the place where it was the wrong thing, and I find it was only very long.', 'It was long.']]]]],
    gerren: [
      ['Gerren Oit', 'Pella. You are cutting from the wrong side of the grain and you will know in a minute, so I will not tell you. Here. Barley soup, no onion.', 'How did you know no onion?'],
      ['Gerren Oit', 'You push it to the edge of the bowl. Nineteen years up there teaches you to look. Eat, then finish your stone. You want your own yard mark, I know.', [['Why do you feed me', 'Because you do not eat. Is there a harder reason you would prefer?', 'I will think of one.'], ['I do not want the chair', 'Did I say chair? I said soup. Nobody has said chair to you. It would be rude.', 'Good.']]],
      ['Gerren Oit', 'I will tell you one thing about the yard, since you work in it. My teacher chose me when there were three pupils left. She taught me to read a need before a person knew it, and to meet it before they could refuse. The ward learned to depend on the Seat. The Seat learned to depend on me.', 'And the worst?']],
    daw: [
      ['Daw Cutler', 'I run a quarry. I do not run a school. Your stone is good. Your mark is not being struck this month.', 'You said a month ago.'],
      ['Daw Cutler', 'I said a month ago. Now I say not this month. Ask me in spring. Go and eat the soup.', 'Who told you to say that?'],
      ['Daw Cutler', 'Nobody tells me things. People suggest them very gently, with a bowl in their hand.', 'Read on.']],
    stone: [
      ['Your stone', 'A lintel block for a tenement door. One face dressed, the other rough. At the bottom corner, where a yard mark goes, you have pencilled the shape of yours and rubbed it out twice.', 'Cut a little more.'],
      ['In the margin', 'She only wanted to finish a carving. I keep hoping somebody will just let her. I would have. I am nearly certain I would have.', 'Keep it nearly.']],
    tace: [
      ['Widow Tace', 'Lower your voice, love. Lower it. You are near the Seat’s stairs, and you never know what is being heard up there.', 'What would he do with it?'],
      ['Widow Tace', 'Nothing! Nothing at all, he is very good. That is the thing. He knew my rent was short before I did, and there it was on the step. You do not want to think ill in front of a man like that.', [['Do you think ill of him', 'Hush. Not up here. Not at all, and if I did, not up here.', 'Not up here.'], ['So you are quiet out of thanks', 'Thanks. Yes. And a little because of what he would think if I was not. A little of each.', 'Mostly which?']]],
      ['Widow Tace', 'You are the girl from the yard. He looks at you. Well. Somebody has to have it.', 'Why does somebody?']],
    bren: [
      ['Bren Alder', 'I sell lamp oil on the fourth landing. I have not raised my voice there since Master Sele. I have a lovely voice. Ask my wife, at home, with the shutters shut.', 'Why shut them?'],
      ['Bren Alder', 'Why do you think?', 'So you are not heard.']],
    deaf: [
      ['The Deaf Cut', 'A side gallery where the stone folds twice. Sound goes in and does not come back. You stand. Somewhere behind you, three people from Pump Ward are talking at full voice about the Seat.', 'Listen.'],
      ['A man in the dark', 'He cannot hear us down here. That is what my father said. That is why the Cut is so loud.', 'Stay still.'],
      ['A woman in the dark', 'I have not said this anywhere else in five years. I think he is a lonely old man and I hate him a little for being so kind to me.', 'Stay still.'],
      ['A man in the dark', 'Do you think he hears it, up there? Truly hears it?', 'Do they know?'],
      ['A woman in the dark', 'He must. Otherwise what have we all been so careful for?', 'Hold your breath.']],
    ninth: [
      ['Gerren Oit', 'Ninth day. Attend, Pella. Masters, cutters and wards, hear the appointment. The old system of nine voices has ended; I announce one successor so the authority of the Seat remains undivided.', 'I did not say yes.'],
      ['Gerren Oit', 'Witness the appointment. There is no need to compete, no need for the first pupil to fight the second. You inherit alone. I have spared you the struggle, or so I intended.', 'You made it impossible.'],
      ['Daw Cutler', 'The first week Oit bought our outstanding shares. Asked that we withhold your mark. A pupil with an independent trade could leave the wards, and he had already selected you for the succession.', 'And you did it.'],
      ['Daw Cutler', 'He had paid my debt on the winch before I knew I had one. What would you have said to him? I will not climb up there to say it now.', 'I will.'],
      ['The yard book', 'Run is given a room by the yard, a stipend from the wards, and no mark. By dark there is nowhere else in Vey she could sleep that he has not paid for.', 'Turn the leaf.']],
    slip: [
      ['The hidden slip', 'Under the seat, in a split in the stone, a strip of cloth in a shaking hand. “I have listened four years. I can hear nothing from the wards that I did not bring up with me. They were quiet before I sat.”', 'Read the rest.'],
      ['The hidden slip', '“I tried to tell Gerren. He thought it was the sickness. Perhaps it is. If someone is reading this with a clear head, shout from here, and see who stops you.”', 'Shout.'],
      ['The quarry', 'You shout from the Seat with every breath you have. Your own voice comes back off the quarry wall. That is all. Nothing was ever brought to this chair that the chair could hold.', 'It quiets nothing.'],
      ['In the margin', 'So every one of them heard the hush and thought it was their doing. It was only people being careful of them. I have read this four times. I wish it did not make me so sorry for them.', 'Be sorry for them.']],
    confess: [
      ['Gerren Oit', 'You found her slip. I found it on my first night. I have had it nineteen years.', 'And you sat on it.'],
      ['Gerren Oit', 'Someone must inherit the office. I spent nineteen years teaching the wards to obey a single Seat. If the thing never worked, my master died for a deception and the whole succession has been maintained by my silence.', 'Look at your hands.'],
      ['Gerren Oit', 'An eager heir would take the chair for its authority. I chose you because you would stay for the wards. Someone who accepts suffering for others can be bound to it longer than someone seeking power.', 'You chose me for that.', { second: 'lifted' }],
      ['Gerren Oit', 'I judged you by the way I waited beside my master. You would never abandon the man who sat here, so I could make you believe accepting the Seat was an act of loyalty to him.', 'You chose me for that.', { second: 'left' }]],
    offering: [
      ['Gerren Oit', 'I am getting up. My knees are done. There it is, Pella, in front of everyone. Three wards are standing at the bottom waiting to see if it is safe to speak.', 'Is it?'],
      ['Gerren Oit', 'You have the truth I concealed. If you expose it, the school I made collapses. If you take my place, you preserve the order without believing its claims. I will not hide that cost from you now.', 'Let me think.'],
      ['Widow Tace', 'What is it, love? What did you find? You can whisper it.', 'I will not whisper.']],
    seatChoice: ['Pella Run', 'He gets up. The chair is empty. What will you do?', [
      ['sat', 'Sit', 'People believe in it, and their believing keeps the peace', [
        ['Pella Run', 'The stone is still warm. I am sitting down. Tell Daw I want my mark struck on the arm of it.', 'They are watching.'],
        ['The yard book', 'The wards were hushed and grateful. Within the month Run’s hands had begun to shake, though she knew very well there was nothing to hear.', 'Turn the leaf.'],
        ['Gerren Oit', 'You knew, and you sat. I did not do that. I was never that brave, or that wrong.', 'Go to bed, Gerren.']]],
      ['broken', 'Break the stone', 'A lie that eats a person every generation has to end', [
        ['Pella Run', 'Daw, your heaviest mallet. No, the one you are saving. Stand back, Widow Tace.', 'She is swinging.'],
        ['The yard book', 'It broke on the sixth blow. There was a silence, and then a man from the oil landing shouted an old name about a debt, and a great many people shouted back. The feuds started the same week.', 'Turn the leaf.'],
        ['Gerren Oit', 'You destroyed the seat, not merely the doctrine. There can be no succession. But you also decided what every surviving ward would be allowed to believe. Is this the liberty you wanted?', 'No. I did not.']]],
      ['empty', 'Leave it empty, in plain view', 'Let them find out in their own time that nothing happens', [
        ['Pella Run', 'It stays. I am not sitting and I am not breaking it. I am going to tell you all what I found, once, at the top of my voice, and then I am going home to cut.', 'Say it.'],
        ['The yard book', 'Some wards whispered for years. One child, in the second summer, climbed into it and ate a heel of bread there. Nothing happened. Her mother could not stop looking.', 'Turn the leaf.'],
        ['Gerren Oit', 'You deny both destruction and succession. The wards may invent another holder by themselves. Are you willing to live without deciding their answer?', 'Theirs to get to.']]]]],
    held: [
      ['Gerren Oit', 'They are settling. Hear that? No, you hear nothing. That is the point. It is very like it was.', 'It is not.', { 'seat.ending': 'sat' }],
      ['Widow Tace', 'Bless you, love. Bless you. I slept right through.', 'I did not.', { 'seat.ending': 'sat' }],
      ['Bren Alder', 'They are fighting on the fourth landing. About a fence. Thirty-year fence. It is marvellous and I hate it.', 'Let them.', { 'seat.ending': 'broken' }],
      ['Gerren Oit', 'I have nothing to say to you, and I am going to go on having nothing to say to you.', 'I understand.', { 'seat.ending': 'broken' }],
      ['Widow Tace', 'I said a rude thing about him out loud this morning. Then I waited for something to happen. I am still waiting.', 'Wait with me.', { 'seat.ending': 'empty' }],
      ['Bren Alder', 'Daw struck your mark this morning. I watched him. He did it in one go.', 'Thank you, Bren.', { 'seat.ending': 'empty' }]],
    leaf: [['In the margin', 'You will be tired, so this is short. I have been cross with every one of them for sitting down, and tonight I can’t manage it. Somebody was hurting in front of them, there was no time to ask the whole ward, and they did not wait for someone better. They were wrong about the stone. At least they were willing. Leave the leaf as it is, and go and eat something. I will see to the lamp.', 'Close the book.']],
    wenna: [
      ['Wenna', 'You still have stone dust on you. Did she get her mark? The girl. I turned to the pay pages and could not find it.', 'Ask me what she chose.'],
      ['Wenna', 'I will read it tonight. There is a loose leaf at the back I have not looked at, being in his hand and not the cutters’. Take it with you to the dock and read it there.', 'I will.']],
    back: [
      ['Corrin Rael', 'You read the last one. I watched your mouth. Well. Tell me what she did, or what you did.', 'What Pella did.'],
      ['Corrin Rael', 'She sat. Knowing. I think that is the most generous thing in the whole book, and I am frightened of how much I think so.', [['It was a waste', 'Was it? They slept. She counted the cost and chose it. I cannot find the place where she was cheated.', 'Her hands.'], ['Stay frightened', 'Yes. I will try. It is harder than it was before the winter.', 'Try anyway.']], { ending: 'sat' }],
      ['Corrin Rael', 'She broke it. So that nobody could ever be that willing again. I understand it. I feel as if she had taken something from me.', 'What?', { ending: 'broken' }],
      ['Corrin Rael', 'She told them and went home. She did not decide for them what they would do with it. Iva would call that asking.', 'And you?', { ending: 'empty' }],
      ['Corrin Rael', 'Gerren’s whole trick was to give people what they needed before they asked. I used to think that was the best thing a person could do.', 'Used to?'],
      ['Corrin Rael', 'I still think it. I should like to be told why not.', [['Because nobody can refuse it', 'That is very good. I will write it down and argue with it.', 'Argue gently.'], ['Because it makes them careful of you', 'Careful of me. Yes. I have noticed people lower their voices when I do the sums.', 'Keep noticing.']]],
      ['Corrin Rael', 'I slept so well after Asthe that I am not sure I hear people lowering their voices any more. You would tell me?', 'I would.', took],
      ['Corrin Rael', 'You would not take Asthe’s lesson, and you have been careful with me since. Do not be careful. It is the one thing I can’t stand, now I know what it was in the book.', 'Then listen.', kept],
      ['Corrin Rael', 'You let the drowned class’s barge go ashore. Now you leave her a whole quarry to find out in. You do trust people to come to things late.', 'Some do.', { 'school.ending': 'ashore' }],
      ['Corrin Rael', 'Tirin learnt to doubt. Pella learnt to shout. It was the slow ones both times.', 'It was.', { 'school.ending': 'both' }],
      ['Corrin Rael', 'You handed Runa’s barge on, whole, to the certain ones. I do wonder, now I have read about one seat handed on.', 'So do I.', { 'school.ending': 'given' }],
      ['Corrin Rael', 'You burnt Haim’s last copy to hold nine halls together. It did hold. Gerren held three wards on less.', 'Do not compare.', { 'rooms.ending': 'burnt' }],
      ['Corrin Rael', 'You taught Haim’s page one at a time. No chair. Slower. I notice that and I resent it a little.', 'Resent it.', { 'rooms.ending': 'spoken' }],
      ['Corrin Rael', 'You printed Haim’s page. Nobody can sit on a printed sheet for everyone else. That is probably a point in its favour.', 'Probably.', { 'rooms.ending': 'printed' }],
      ['Corrin Rael', 'Forty-Two stayed on the door. Nobody asked you either. I think of that when I read about kind people sitting down.', 'It was one night.', { 'shift.ending': 'stay' }],
      ['Corrin Rael', 'At the Foundry you wedged the door with a machine. Would that there were a pump core for chairs.', 'There is a mallet.', { 'shift.ending': 'wedge' }],
      ['Corrin Rael', 'You named Nineteen for the door. Gerren named Pella in front of the yard. Do you hear that, or is it only me?', 'I hear it.', { 'shift.ending': 'chosen' }],
      ['Corrin Rael', 'You took the Convergence’s passage as a standing thing. Chairs stand.', 'They can be left.', { 'cv.passage': 'standing' }],
      ['Corrin Rael', 'Nobody sat alone over that passage, at least. You made it temporary. I thought it fussy at the time.', 'And now?', { 'cv.passage': 'temporary' }],
      ['Corrin Rael', 'That is the shelf. Five books, and somebody willing in every one. I think I have learnt something. Go and eat.', 'You too.']],
    awayBack: [
      ['Iva Rael', 'You read the last one.', 'I did.', { not: { done: 'lamps' } }],
      ['Iva Rael', 'You had that leaf from me once already. Out loud. It sounds different with the rest of the book behind it.', 'It does.', { done: 'lamps' }],
      ['Iva Rael', 'He is very gentle there. That is how he is when he has stopped arguing with himself.', 'Is that bad?'],
      ['Iva Rael', 'Ask him. When you can.', 'I will.', { not: { done: 'lamps' } }],
      ['Iva Rael', 'It was. I thought it was peace. I was pleased for him.', 'So was I.', { done: 'lamps' }],
      ['Iva Rael', 'She sat. He would have liked her too much.', 'He did.', { ending: 'sat' }],
      ['Iva Rael', 'She broke it. Good. Loud is fine.', 'Loud is hard.', { ending: 'broken' }],
      ['Iva Rael', 'She told them, then left them to it. That is the one I would have done.', 'He would not.', { ending: 'empty' }],
      ['Iva Rael', 'Eat something. That part he has right.', 'I will.']],
  };

  const corrinStart = () => (gone()
    ? gather('Take the yard book from Iva in Wenna’s library at the Collegium', 'city', [here('Iva Rael', 'collegium', 0, 'mirel', IVA, T.away), doc('The yard book', at('city', 'collegium', 1), T.yard)])
    : gather('Meet Corrin in Wenna’s library at the Collegium and open the yard book', 'city', [here('Corrin Rael', 'collegium', 0, 'tobin', CORRIN, T.corrin), doc('The yard book', at('city', 'collegium', 1), T.yard)]));

  return {
    script: T,
    offer: [
      ['Wenna', 'A quarry yard book, the last thing on his shelf. It came back with pencil in every margin, and he does not usually write in my books without apologising first. He did not apologise.', 'Should I worry?'],
      ['Wenna', 'I worry about readers who agree with a book by the end. Read it standing where it happened, and tell me whether he should have it again.', 'I will read it.']],
    chapters: [
      () => [
        fork(corrinStart),
        gather('As young Gerren Oit: say your idea to Maudry Sele and old Obren at the quarry chair', 'city', [here('Maudry Sele', 'deeps', 0, 'oriel', MAUDRY, T.maudry)], { extra: [stood('Obren Kell', 'deeps', 1, 'moth', OBREN)] }),
        dash('Carry Obren Kell up the Pump Ward Stairs while the wards cheer him', { zone: 'city', from: at('city', 'sumpward', 0), to: at('city', 'sumpward', 2), secs: 16, foot: true, label: 'The top of the stair', start: 'Where Obren waits',
          radio: ['Obren Kell', 'Mind the third step. Do not look at them. If you look at them you will like it.'], radioWon: ['Maudry Sele', 'Listen to that cheer. Now listen to how it stops when he sits. They are being polite to him.'] }),
        duel('At the Cross, face Master Ansel Harke, who will not accept one seat', { zone: 'city', at: at('city', 'cross', 0), foe: { name: 'Ansel Harke', look: 'duelist', hull: 170, yield: .35 }, radio: T.harke[1].slice(0, 2), pages: T.harkeDown }),
        gather('Six years on: climb to Maudry in the chair and decide what you owe her', 'city', [doc('The yard book', at('city', 'deeps', 2), T.wait), here('Maudry Sele', 'deeps', 0, 'oriel', MAUDRY, weigh(T.second, 'second', T.secondChoice))]),
        fork(() => (picked('second') === 'lifted'
          ? hold('Keep the stair clear of the wards while you bring Maudry down', { zone: 'city', at: at('city', 'sumpward', 1), label: 'The stair', secs: 30, r: 14,
            radio: ['A woman on the stair', 'Put her back! Who is to hear us tonight?'], waves: [[5, [['thug', 2, 'Frightened neighbour']]], [17, [['baton', 2, 'Ward watchman']]]],
            radioWon: ['Maudry Sele', 'They are all so frightened. Gerren, you will have to sit. Look at them.'] })
          : quiet('Sit on the step beside Maudry until she sleeps', { zone: 'city', at: at('city', 'deeps', 4), label: 'The step', foot: true, secs: 9,
            pages: [['Maudry Sele', 'Are you still there, young man? I cannot hear you. Only the others.', 'I am here.'], ['Maudry Sele', 'Good. I like you. I think I taught you something.', 'You did.']] }))),
      ],
      () => [
        gather('As Pella Run: finish your stone in the Stoneyard, with Gerren watching', 'city', [thing('Dress the lintel block', 'Your stone', at('city', 'footings', 0), T.stone), here('Gerren Oit', 'footings', 1, 'quill', GERREN, T.gerren), here('Daw Cutler', 'footings', 2, 'hob', DAW, T.daw)]),
        gather('Walk the Pump Ward Stairs, where every voice drops as you pass', 'city', [here('Widow Tace', 'sumpward', 1, 'ames', TACE, T.tace), here('Bren Alder', 'sumpward', 3, 'trader', BREN, T.bren)]),
        quiet('Stand silent in the Deaf Cut and hear what the wards say where they feel unheard', { zone: 'city', at: at('city', 'stillwater', 2), label: 'The Deaf Cut', foot: true, secs: 8, pages: T.deaf }),
        hold('Keep your place at your stone while the wards queue to be heard by the heir', { zone: 'city', at: at('city', 'footings', 3), label: 'Your bench', secs: 25, r: 14,
          radio: ['A man in the queue', 'Only a minute of your time, heir. It is about my chimney. You need not answer. Just hear it.'], radioWon: ['Pella Run', 'They all thanked me. I did not say one word to any of them.'] }),
        gather('The ninth day: stand in the yard while Gerren names you, then make Daw explain', 'city', [here('Gerren Oit', 'footings', 1, 'quill', GERREN, T.ninth)], { extra: [stood('Daw Cutler', 'footings', 2, 'hob', DAW)] }),
      ],
      () => [
        gather('Search under the Seat for what Maudry hid, then ask Gerren about it', 'city', [thing('Reach into the split under the seat', 'The hidden slip', at('city', 'deeps', 0), T.slip), here('Gerren Oit', 'deeps', 1, 'quill', GERREN, T.confess)]),
        gather('Gerren gets up before all three wards. Answer him at the foot of the Seat', 'city', [here('Gerren Oit', 'cross', 1, 'quill', GERREN, weigh(T.offering, 'ending', T.seatChoice))], { extra: [stood('Widow Tace', 'cross', 2, 'ames', TACE), stood('Bren Alder', 'cross', 3, 'trader', BREN), stood('Daw Cutler', 'cross', 4, 'hob', DAW)] }),
        fork(() => (picked('ending') === 'broken'
          ? fight('Face the old keepers who have come to put the stone back', { zone: 'city', at: at('city', 'deeps', 4), label: 'The broken chair', foes: [['baton', 3, 'Seat keeper'], ['silencer', 1, 'Seat keeper']],
            radio: ['Seat keeper', 'You have no right. We will glue it if we have to and put somebody on it by night.'], radioWon: ['Daw Cutler', 'They are gone, and they took a piece each. It will make a nice argument for somebody.'] })
          : quiet(picked('ending') === 'sat' ? 'Sit in the chair through one night and listen to what comes to you' : 'Stand by the empty chair while the wards wait for something to happen', { zone: 'city', at: at('city', 'deeps', 4), label: 'The Seat', foot: true, secs: 10,
            pages: picked('ending') === 'sat' ? [['Pella Run', 'I know there is nothing. I know it. And still I am listening for the baker’s debt.', 'Stay still.'], ['Pella Run', 'My left hand moved. I did not move it.', 'Hide it.']]
              : [['A voice on the stair', 'Is that it? Is something going to happen? My mother is asking.', 'Nothing is.'], ['A voice on the stair', 'She says she will give it till supper.', 'Let her.']] }))),
        gather('A month on, hear what the wards sound like', 'city', [here('Gerren Oit', 'cross', 1, 'quill', GERREN, T.held)], { extra: [stood('Widow Tace', 'cross', 2, 'ames', TACE), stood('Bren Alder', 'cross', 3, 'trader', BREN)] }),
        talkCity('wenna', 'Bring the yard book back to Wenna at the Collegium', T.wenna),
        gather('Read the last leaf beside the lamps at Cinder Dock, and talk it over', 'space', [gone()
          ? person('Iva Rael', at('space', 'cinder', 1), 'mirel', IVA, next => speak(T.leaf, () => speak(T.awayBack, next)))
          : person('Corrin Rael', at('space', 'cinder', 1), 'tobin', CORRIN, next => speak(T.leaf, () => speak(T.back, next)))]),
      ],
    ],
    endings: { sat: 'Pella Run sat down, knowing', broken: 'The stone was broken', empty: 'The chair was left empty in plain view' },
    log: [
      [['Read the yard book as Gerren Oit, who argued the Quiet Schools into one seat, and lifted his teacher out of it.', { second: 'lifted' }], ['Read the yard book as Gerren Oit, who argued the Quiet Schools into one seat, and stayed beside his teacher while she held it.', { second: 'left' }]],
      'As Pella Run: heard the wards speak freely in the Deaf Cut, and learnt that Gerren had quietly closed every other road before naming her his heir.',
      [['Found that the Seat quiets nothing. Pella sat in it all the same, and her hands began to shake.', { ending: 'sat' }], ['Found that the Seat quiets nothing. Pella broke the stone, and the old feuds came back loud.', { ending: 'broken' }], ['Found that the Seat quiets nothing. Pella said so aloud and left it standing empty.', { ending: 'empty' }]]],
    greets: {
      wenna: [['So he wrote one more page than I have shelf for. Have you had something to eat?', { done: 'seat' }]],
      oriel: [['Wenna says you finished the shelf. I hear it has a chair in it. I have one of those in my office, and I have started leaving it empty.']],
    },
    bonds: {},
  };
};
