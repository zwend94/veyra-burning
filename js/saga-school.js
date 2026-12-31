// An Unlicensed Lesson: book IV of the Long Lane (docs/GALACTIC_SAGA.md). Runa Selv teaches listening on a canal barge that can leave.
// A polite man teaches her pupils how to stop being afraid. In the third chapter somebody hires the pilot to find herself.
export default K => {
  const { at, sky, person, doc, weigh, gather, talkCity, flyTo, course, tail, quiet, hold, duel, dash, fork, picked } = K;
  const RUNA = 0x6a7a4a, ASTHE = 0x3a3f58, TIRIN = 0x5a6a7a, CORRIN = 0x5f6b7a, IVA = 0x3f6f73, ANSA = 0x8a6a3a, EIRA = 0x5a4a6a, JORI = 0x4a5a52;
  const took = { class: 'took' }, kept = { not: { class: 'took' } };

  const runa = (p, i, run) => person('Runa Selv', at('chandra', p, i), 'ilse', RUNA, run);
  const tirin = (zone, p, i, run) => person('Tirin Malk', at(zone, p, i), 'pim', TIRIN, run);

  const T = {
    // ------------------------------------------------------------ chapter 1
    deck: [
      ['Bett Okum', 'Bett Okum, barge master. Mind the washing, love. The barge is mine as far as the hull goes and Selv’s from the deck up, and I will not cast off with anybody in the water, so keep your feet on the planks.', 'Where’s Selv?'],
      ['Bett Okum', 'Aft, counting blankets. Twelve pupils and nine blankets, which is the whole problem in a sentence. There was a town meeting about us last night, and nobody thought to ask us to it.', 'What did they decide without us?', { not: { done: 'fleet' } }],
      ['Bett Okum', 'Aft, counting blankets. Twelve pupils, nine blankets, and a town that learnt from Sceld’s ports how to empty a place politely. They mean to empty us, and they have been very well brought up about it.', 'What did they decide without us?', { done: 'fleet' }]],
    meetingNotice: [
      ['A notice on the mooring post', 'The lock company will stop releasing the teaching barge at dusk. Twelve pupils listed as dependents. No signatures from the barge. Beneath the seal, Bett has written: If you want our names for your meeting, you can ask us at our door.', 'Take this to Runa.']],
    runa: [
      ['Runa Selv', 'Oriel sent blankets, or she sent you to ask about blankets, which is how she approves of people. Sit down, you are making the deck look untidy. I teach people to listen. Nobody has done it in the open since they took the lamps down, so I do it on a barge, which can leave if it has to.', 'Why in the open, though?'],
      ['Runa Selv', 'Because what gets taught in cellars picks up cellar manners. I want them to learn it where a baker can watch and be bored by the whole business.', [['Is anyone bored yet?', 'Not yet. They are frightened, and they have brought lanterns to see better. I will take those off them first.', 'Then we had better get on with it.'], ['What do they listen to?', 'Ask me when you have done it. If I tell you first, you will spend the whole lesson listening for my answer, and you will hear it, and that will be that.', 'Fair enough. I will try it your way.']]],
      ['Runa Selv', 'I want one of these twelve to get further than I ever did. I would like it to be Ansa. She brings me tea and understands things before I have finished my sentence, which is irritating and useful. I am a little afraid it will not be her.', 'Who else is in this class?'],
      ['Runa Selv', 'Eleven others. You should meet two of them before the lanterns get here, or you will spend the morning being polite to the wrong one.', 'Where are they, then?']],
    ansa: [
      ['Ansa Reel', 'You are the pilot! Do you want to see something? Drop the spoon. No, drop it wherever you like, and do not warn me first, that is the whole trick.', 'There. Did you catch it?'],
      ['Ansa Reel', 'Caught! Four weeks ago I could not have done that with my eyes shut. Selv says catching is not the point. It is a very good not-the-point, though, and I am keeping it.', 'What is the point?'],
      ['Ansa Reel', 'Hearing the spoon slip instead of listening for somebody to tell me to catch it. It took a week before I stopped guessing. I still guess, if everybody’s looking.', 'What happens when everyone’s looking?']],
    tirin: [
      ['Tirin Malk', 'Tirin. I’m the slow one. It’s all right, they call me that because it’s true, and I’ve mostly stopped minding. Ansa caught the spoon in a week. I’ve had seventeen months, and I’ve mostly caught the floor.', 'What happens when you try?'],
      ['Tirin Malk', 'I hear it, and then I think, did I, though? And by then the spoon’s already landed. Selv says be patient. She says it in the voice people keep for being patient with you.', [['Keep doing the did-I', 'Nobody has told me to keep that. They have all been helping me get rid of it, bless them.', 'Then keep it until someone tells you why.'], ['Catching spoons is not everything', 'It’s a lot of it, when there are eleven people watching you not catch one.', 'I suppose it is, when you put it like that.']]]],
    learn: [
      ['Runa Selv', 'Stand where you are. Do not listen for anything yet. That is where everyone starts, and it is the wrong place. Only stop being about to do something.', 'I am standing, as instructed.'],
      ['Runa Selv', 'You are about to nod. There, you did it. Now the lock, the reeds, Bett swearing at a knot. And under all that, the people. Somebody behind you wants to speak and has decided not to.', 'It’s Tirin, isn’t it?'],
      ['Tirin Malk', 'I was going to say sorry about the rope. I hadn’t made up my mind whether saying it would help, so I was waiting.', 'How did she know?'],
      ['Runa Selv', 'You did it. It is not a trick. It is what is left when you stop being busy. Now imagine doing that while someone is shouting at you. That takes about ten years, and I have not finished yet.', 'And if you have less time than that?']],
    first: ['Runa Selv', 'One place on the fore deck in the mornings, one pupil in it, and the other eleven will watch every move. You have seen both of them now. Which would you have me teach first?', [
      ['tirin', 'Teach Tirin first', 'He needs it most, and the quick ones will notice', [
        ['Tirin Malk', 'Me? Is this about the rope? I can be worse with rope, if it gets me a morning on the deck.', 'It is because you stopped to check. Most people would have let go of it.'],
        ['Ansa Reel', 'No, it’s fine. It’s right, he needs it more. I’ll practise on my own in the evenings. Plenty of people are up in the evenings.', 'What people, Ansa?'],
        ['Runa Selv', 'She took it well. I wish she had thrown something, so I would know what she was feeling. Still, seventeen months, and nobody has ever given him a morning before. Look at him. He is terrified of it, and he is going to do it anyway.', 'Good. Then he starts tomorrow.']]],
      ['gifted', 'Teach Ansa first', 'She can carry it further, and teach the rest', [
        ['Ansa Reel', 'Mornings! I’ll be up. I’ll be up before you are, and I’ll have the kettle on before either of you has thought of tea.', 'I believe you. Put the kettle on, then.'],
        ['Tirin Malk', 'That’s sensible, really. If she gets it, she can show the others, and she shows things nicely. I’ll do the washing while you’re at it. I can hear fine from the washing line.', 'Are you all right, Tirin?'],
        ['Runa Selv', 'He says he is. He has folded one blanket four times, which is what he does instead of shouting. But you are right that a school needs somebody who can teach beside me, and soon, and she can.', 'Then teach her.']]]]],

    // ------------------------------------------------------------ chapter 2
    corrin: [
      ['Corrin Rael', 'Pilot? It is Corrin. I moved nothing to get here, and I want that noted. I have leave, and I am not sure what to do with it, so I came here. I have not slept properly since winter, and somebody on the lane says there is a man on your barge who can fix that.', 'Since winter?'],
      ['Corrin Rael', 'Since the storm. You thanked me, and now I lie awake checking whether I deserved it.', 'Come and hear him. You will sleep better for it.', { 'lanterns.corrin': 'thanked' }],
      ['Corrin Rael', 'Since the storm. You said what you said to me about the tender’s lamp, and you were fair about it, and I have been answering you at three in the morning ever since.', 'Come and hear him, then. He answers back.', { 'lanterns.corrin': 'answered' }],
      ['Corrin Rael', 'And I still get up in the night to see that the Ferry lane is lit. I lit it again months ago, and you were there.', 'I was. I remember the cold.', { 'cv.lamp': 'relit' }],
      ['Corrin Rael', 'And the seventeenth boat off the Ferry lane still waits for daylight before it moves. You thanked me for that night too. You are generous with it, and I am not sure I have earned it.', 'I meant it, and I still do.', { 'cv.lamp': 'thanked' }],
      ['Corrin Rael', 'Nine hundred on a liner, and one tender gone dark. I would do it again, and I cannot stop doing it again, all night. Lead on, please.', 'Follow me down.']],
    vote: [
      ['Asthe', 'Please do not get up. My name is Asthe. I have brought bread, and I would like to come aboard. If the answer is no, I will leave you the bread and go away quietly.', 'What do you teach?'],
      ['Asthe', 'One thing, in an evening class: how to stop being frightened. I don’t teach listening. Keeper Selv does listening far better than I ever did.', 'You have met before, then.'],
      ['Asthe', 'Some years ago. We disagreed about something that happened in the water, and we have both been careful about it since. She will tell you as much of it as she likes.', 'And what about the pupils?']],
    voted: [
      ['Runa Selv', 'They voted. Eight to have him, three against, and Tirin asking whether he could decide after supper. My boat does not lock people in, and it does not lock teachers out. I said so in front of them in the spring, and I meant it.', 'Do you regret it?'],
      ['Runa Selv', 'Since about noon, if you want the truth. He is kind, pilot, and I want to be very clear, because you will go looking for the hook. When I knew him there was no hook. He was the kindest person in the building.', 'I will keep looking, and I will try not to enjoy it.']],
    tvote: [
      ['Tirin Malk', 'I didn’t vote. I couldn’t tell whether I wanted him on, or whether I just wanted to have wanted him on. Is that the same for everyone, or is it just me being slow?', 'Come to the class and see.']],
    lesson: [
      ['Asthe', 'Sit anywhere you like. Here is the whole of it, so nobody can say I hid it. Fear is noise. It tells you nothing the room has not already told you. And frightened people hurt others. They grab, they lock doors, they strike first. You know that. You have flown away from it more than once.', 'I have, more than I would like.'],
      ['Asthe', 'Keeper Selv teaches you to hear more, and then you have more to be afraid of, and you stand in it weighing everything. I teach you to put the noise down. What is left is the first good thing you were going to do anyway, and then you do it.', 'And if the first thing is not a good one?'],
      ['Asthe', 'Then you were never going to do a better one while shaking, were you? Ansa, breathe out. Where is it? Where is the fear sitting? Point to it.', 'Watch her. She is good at this.'],
      ['Ansa Reel', 'It was here. It was here the whole time, and I thought it was me. Oh. It isn’t me. Oh, that is so much better.', 'I think she means it.'],
      ['Corrin Rael', 'Second row, yes. I know. I pointed to mine. It sits just under the ribs, and I asked it politely to sit down. Do it, pilot. You carry people through weather for a living. You must be carrying some of it.', 'Perhaps I am, a little.']],
    offerClass: ['Asthe', 'There is a place beside your friend, if you want it. You needn’t take it. I never ask twice. Will you take the lesson?', [
      ['took', 'Take the lesson', 'You cannot judge what you have not tried', [
        ['Asthe', 'Breathe out. You have been holding something since the ship that did not answer you. There. You do not have to put it down for good. Only notice that you are allowed to.', 'Oh.'],
        ['The evening', 'It is very good. The deck is level, the lamps are the right colour, and the next thing to do is perfectly obvious. You sit for an hour without once wondering who is late.', 'Stay a while.'],
        ['Runa Selv', 'You went. I am not cross with you. You should know what they are getting, and now you do. How was it?', 'Quiet, mostly.']]],
      ['refused', 'Stay at the rail', 'Somebody aboard should still be able to flinch', [
        ['Asthe', 'Of course. Somebody ought to watch the lamps. If you change your mind, it will be the same lesson, and I will be just as pleased either way.', 'Thank you.'],
        ['The evening', 'You stand at the rail with your stomach doing what it does. Behind you eight people become comfortable, one after another. It sounds like a house where everyone has got home.', 'Keep watch.'],
        ['Runa Selv', 'You stayed out. They noticed. Ansa asked me if you were unwell, and I said no, you are a pilot, and pilots are paid to be slightly worried all the time.', 'Nobody pays me for that, you know.']]]]],
    after: [
      ['Tirin Malk', 'I did the breathing. I couldn’t find where to point, though. I found four places, and I wasn’t sure about any of them.', 'Is that bad, do you think?'],
      ['Tirin Malk', 'Everyone else is asleep, by the look of it. There’s one thing I don’t like about it, and I can’t say what it is. It’s where the did-I goes. Where does it go? He says nowhere.', [['Then it is still somewhere', 'That’s what I think, but I only thought it slowly.', 'Then it still counts.'], ['Maybe you do not need it', 'Maybe. I’d like to be asleep. I’d just like to have checked first, that’s all.', 'Then check, and then sleep.']], kept],
      ['Tirin Malk', 'You went too, didn’t you? You look better for it. I was going to ask you about the did-I.', 'It’s fine, Tirin. Ask me another day.', took]],
    night: [
      ['Iva Rael', 'He’s asleep. On a coil of rope. Don’t speak loud.', 'How long?'],
      ['Iva Rael', 'Most of the night. He didn’t ask who was watching the lamps.', [['That is good, surely', 'Surely.', 'You don’t think so.'], ['Did you tell him who was?', 'He didn’t ask.', 'I see.']], kept],
      ['Iva Rael', 'Nearly the whole night. He didn’t ask who was watching the lamps.', 'Good for him.', took],
      ['Iva Rael', 'You used to argue with me.', 'Did I?', took],
      ['Iva Rael', 'I told him once: ask them first. He said, ask whom? I’m glad he’s sleeping. I am.', 'You are trimming that wick very short, Iva.']],
    report: [
      ['Dean Oriel', 'Well? Blankets, and then the other thing. You have the face of someone carrying another thing.', 'A second teacher.'],
      ['Dean Oriel', 'Asthe. He taught at our relay school on Elyndra, until there was no relay school. A lovely man. I wrote him a reference, and I would write it again, which is what troubles me.', [['What happened there?', 'A tide, a locked stair, and a class that did not come back up whole. The record names no teacher. Somebody took the name out.', 'Who would take a name out of a record?'], ['His pupils do feel better, you know.', 'Then do not let anyone tell you they are only pretending. It would be so much easier if they were.', 'They aren’t.']]],
      ['Dean Oriel', 'If somebody comes asking you about that school, hear them. I have been waiting for somebody to.', 'I will, Dean.']],

    // ------------------------------------------------------------ chapter 3
    hire: [
      ['Eira Veld', 'You are the pilot off Selv’s barge. I am Eira Veld. I was suspended from the Collegium. I want to hire you to find whoever taught the relay class on the night it drowned.', 'Why now?'],
      ['Eira Veld', 'Because Asthe is teaching again, and he teaches what he does because of that night. Twelve went into the water. Somebody told them to wait. I want that person found, and looked at by someone fair.', [['Why not the Collegium?', 'The Collegium struck the name out. They have views about it already.', 'And I have none.'], ['What happens when I find them?', 'You decide what they deserve. That is the fee’s other half.', 'That is not my trade.']]],
      ['Eira Veld', 'There were four people close enough to know. Start on the west coast. I have written it all down, and the money is with the letter.', 'I will go.'],
      ['Eira Veld', 'One more thing. You have just been taught not to fret, haven’t you? Fret a little, for me. I am paying for it.', 'I’ll try.', took]],
    letter: [
      ['The letter of hire', 'Jori Fael and Runi Sandor, the Shattered Coast. Brother Anselm Coe, cook. Mrs. Marek, mother of the pupil Teo, who did not surface. Fee: 700, half now.', 'Look at the writing.'],
      ['The letter of hire', 'A small, upright hand. Every seven is crossed. Under the total the writer has added it again, to be sure.', 'Fold it away.']],
    jori: [
      ['Jori Fael', 'The teacher? Tall. Cold. Made us count to twenty before anyone moved, and if one of us was not ready we began again. “Wait,” like a door shutting.', 'Man or woman?'],
      ['Jori Fael', 'I was fifteen, and I have made sure I don’t see the face. Teo was not ready. Teo was never ready. We counted, with the water at our knees. I want to hear that teacher say Teo’s name.', [['And if they say it?', 'Then I’ll know whether that was all I wanted. I won’t strike a turned back. After that I make no promises.', 'That is honest.'], ['Did you come up by waiting?', 'I didn’t come up by waiting. I broke the count and swam. Think about that a while.', 'I will.']]]],
    runi: [
      ['Runi Sandor', 'Tall? No. Barely up to my chin, and laughed like a gull. Sang us silly songs to get our shoulders down. Gave me the last of the honey once, and lied about it.', 'Jori says cold.'],
      ['Runi Sandor', 'Jori got the drill. I got the afternoons. I don’t use any of it now, only on eels. If you want the night, ask the cook. His skiff takes stores up the coast this evening, and he won’t tell you where he lives.', 'Then I’ll follow him.'],
      ['Runi Sandor', 'And if it’s Selv you’re with, tell her that slow boy of hers should fish. Anyone who checks twice makes a good eel man.', 'I’ll tell him.', { first: 'tirin' }],
      ['Runi Sandor', 'And if it’s Selv you’re with, tell her to watch the quick one. The quick ones were the ones we were all proud of.', 'I’ll tell her.', { first: 'gifted' }]],
    coe: [
      ['Brother Coe', 'You followed my skiff. Well, soup, then. The teacher came down to my kitchen at night and asked me what I thought. Me. Asked whether a person could be taught to wait too well.', 'What did you say?'],
      ['Brother Coe', 'I said yes, look at bread. The teacher wrote it down, thanked me, and waited anyway. I won’t tell you a lie if you ask me straight. You haven’t asked me straight yet.', [['Was the teacher a woman?', 'Yes.', 'Thank you.'], ['Do you know where the teacher is now?', 'I know who pays my rent. Eat your soup.', 'I am eating it.']]],
      ['Brother Coe', 'There was a second tutor on the far bank. Asthe. He shouted to them to go. They could not hear him for counting. He has not raised his voice since.', 'He was there.']],
    marek: [
      ['Mrs. Marek', 'She came to my door three days after. Grey coat. A slate under her arm. She stood on the step the whole evening, trying to begin, and at dark she went away without having said one word.', 'Did you know her name?'],
      ['Mrs. Marek', 'I never asked. I was waiting for her to say it. That is a family thing with us, it seems.', 'I am sorry.'],
      ['Mrs. Marek', 'If you find her, I don’t want her punished. I want the rest of that evening.', 'I’ll remember.']],
    classroom: [
      ['The drowned classroom', 'Stand still as you were shown. Water on stone. A counterweight turning a finger’s width with each swell. Twelve benches. On the wall, under the weed, a lesson slate that the tide has not finished.', 'Wipe it.'],
      ['The lesson slate', '“Nobody moves until everybody has heard. Count to twenty. If one is not ready, begin again.” Below it, the names of twelve pupils. A small, upright hand. Every seven is crossed.', 'Take out the letter.'],
      ['The letter of hire', 'The same hand. The same seven. Under the class list the writer has counted the names again, to be sure.', 'She hired me.'],
      ['Eira Veld', 'Yes. I am the teacher. I came up behind you. You did not hear me because you were reading, which is how it should be. Four of them told you four people. I was all of them.', 'Why hire me?'],
      ['Eira Veld', 'If I had told you first, you would have been kind or you would have been angry. I wanted you to arrive. You are known for arriving.', [['Nobody asked me to judge you', 'I did. In writing. With half the fee down.', 'So you did.'], ['You could have told Mrs. Marek', 'I could. I have been about to for six years.', 'Then stop being about to.']], kept],
      ['Eira Veld', 'If I had told you first, you would have been kind or you would have been angry. I wanted you to arrive.', 'Here I am.', took],
      ['Jori Fael', 'I followed the pair of you. It was you. It was YOU. Say it, then. Say the name.', 'Jori, put it down.']],
    jdone: [
      ['Jori Fael', 'She turned round. Look at her. She has her back to me and her hands folded. She knows I can’t.', 'Then don’t.'],
      ['Eira Veld', 'Teo Marek. Teo was not ready, and I had them begin again, and I would have told you it was the careful thing. Teo Marek.', 'He heard you.'],
      ['Jori Fael', 'Six years. It takes no time at all.', 'Sit down, Jori.']],
    eira: ['Eira Veld', 'That is the whole of it. I taught them to weigh, and they weighed while the water came. You are the fair person, God help you. What becomes of me?', [
      ['watched', 'Teach again, with somebody in the room', 'She knows where it goes wrong better than anyone alive', [
        ['Eira Veld', 'Three pupils and a chaperone. I shall be insufferably careful about when to stop being careful. Runi says she will sit in, if she may gut eels.', 'She may.'],
        ['Jori Fael', 'I won’t visit. I won’t stop her, either. Write down somewhere that the stair stays unlocked.', 'It is written.'],
        ['Mrs. Marek', 'She came again. She began this time. We were up till the lamps went out.', 'I’m glad.']]],
      ['barred', 'She never teaches again', 'Trust broken that deep is not mended by being sorry', [
        ['Eira Veld', 'Yes. I hoped for that and hoped against it in about equal measure. I can mend nets. The Coast has plenty.', 'Mend them well.'],
        ['Jori Fael', 'So there’s nobody on this coast to teach it. The Certain are setting up at the old lock. Somebody will go to them who would have gone to her.', 'I know.'],
        ['Mrs. Marek', 'She mends my nets now. She doesn’t talk while she does it. Some evenings I make her.', 'That is something.']]],
      ['pupils', 'Let those who were there decide', 'They paid for it; a stranger never could', [
        ['Jori Fael', 'Us? Runi, me, the Ashe twins by letter. Fine. I say never. Runi says let her. The twins say let her teach swimming.', 'And the count?'],
        ['Eira Veld', 'Three to one. Swimming. I can’t swim very well. I shall have to be taught, by one of them, and do as I am told.', 'That seems right.'],
        ['Mrs. Marek', 'They asked me too. I said I had no vote, I only wanted the evening. She is coming for it on restday.', 'Good.']]]]],

    // ------------------------------------------------------------ chapter 4
    ansalow: [
      ['Ansa Reel', 'Oh. You didn’t mean to hurt me. You only kept getting in the way of the knife. I didn’t see that coming, and I see everything coming, usually.', 'Give me the knife, Ansa. Please.'],
      ['Ansa Reel', 'I’m not angry. I don’t seem to be anything at all, is that right? Selv would have called me an idiot and then hugged me, and I would have hated it.', 'Sit down a moment.'],
      ['Tirin Malk', 'You taught her first, and she learnt the whole of it properly. That’s why she’s so good at this now.', 'Come and help me with her.', { first: 'gifted' }],
      ['Tirin Malk', 'When I got the mornings, she started going to him in the evenings. I saw her go. I didn’t like to say anything about it.', 'I didn’t see her go.', { first: 'tirin' }]],
    listen: [
      ['Tirin Malk', 'Me. I’m very loud at it, I’m afraid. I’m not sure about the upper rope, and I’m going to be not sure as hard as I can manage. Stay by me.', 'I’m here.']],
    heard: [
      ['Tirin Malk', 'There. Ansa’s head turned. She heard me wondering about the upper rope, and for a moment she wondered what I was wondering. Quick, while it lasts. Go on, ask them things.', 'What sort of things?'],
      ['Tirin Malk', 'Anything with two answers. You’re good at it.', 'Right. I will.']],
    dov: [
      ['Dov Amery', 'I cut the bow line. It was the right line, I’m sure of it. It was fouling.', 'Fouling on what, exactly?'],
      ['Dov Amery', 'On the other line, which Ansa cut. Which was holding the... I didn’t look. Why didn’t I look? I could have. There was time, I think there was time.', 'Then look now, Dov.']],
    hesta: [
      ['Hesta Quin', 'I opened the sluice to lift us off, and it lifted us off, just like it was meant to.', 'Where did the water go?'],
      ['Hesta Quin', 'Down the... there are houses down there. I stayed in one on Monday. The woman gave me plums, and I am going to be sick.', 'Then be sick over the rail, and help me shut it.']],
    ansaask: [
      ['Ansa Reel', 'You want to ask me something. Go on, ask. I’ll have the answer before you finish the question.', 'What did Tirin mean?'],
      ['Ansa Reel', 'He meant... he meant he doesn’t know if the upper rope will take her. He never knows. He checks. Somebody has to go and feel it, don’t they? And I haven’t felt it. I only saw it.', 'Then go and feel it, Ansa.'],
      ['Asthe', 'She is shaking again. Do you understand what you have done? It took me an afternoon to give her that, and you have taken it away in an evening.', 'Look, she is tying a knot.'],
      ['Asthe', 'So she is. Badly, and carefully.', 'It is holding, though.']],
    runaend: [
      ['Runa Selv', 'He outgrew me. Seventeen months I was patient with him, in that voice, and on the night the one thing I could not do was stay unsure out loud, in front of them, until they caught it.', 'Were you hoping for that?', { first: 'tirin' }],
      ['Runa Selv', 'He learnt it off the washing, listening, and I gave the mornings to Ansa. On the night it was the one thing I could not do: stay unsure out loud until they caught it. He did that.', 'He came back to eat.', { first: 'gifted' }],
      ['Runa Selv', 'I was afraid it would not be the one I liked. It turns out I had not finished liking him.', 'You should tell him that.']],
    asthe: [
      ['Asthe', 'On the relay I shouted until I had no voice, and they stood there counting. Two came up who did not wait for the count. I have never wanted anything so much as for the next ones not to stand there. I still want it.', 'I believe you.'],
      ['Asthe', 'Eira is teaching again, I hear, with somebody in the room. Put me wherever you like. I would never have thought to ask anyone to sit in with me.', 'Would you now?', { eira: 'watched' }],
      ['Asthe', 'You told Eira she may never teach again. You were right about what waiting did, and I ask you to be as careful about what I have done.', 'I will be.', { eira: 'barred' }],
      ['Asthe', 'You let her pupils decide what became of her. I suppose you will not let mine decide anything.', 'I might, if they ask nicely.', { eira: 'pupils' }]],
    corrinend: [
      ['Corrin Rael', 'I watched it from the tender. All that shouting. I was not worried once. I knew somebody would manage it, and it is extraordinary, pilot. I simply knew.', 'You did not come down, though. Why not?'],
      ['Corrin Rael', 'There was nothing I could add. In the winter I would have come down anyway and got in everyone’s way. I am much better now.', 'You sound it, Corrin.'],
      ['Iva Rael', 'He used to check everything twice.', 'I noticed.', kept],
      ['Iva Rael', 'He used to check everything twice. He has stopped, mostly.', 'He’s fine, I think.', took],
      ['Iva Rael', 'Perr asked after you. He still says the lamps first. In front of people, now.', 'He should.', { 'lanterns.perr': 'open' }],
      ['Iva Rael', 'Perr asked after you. He tells the new lamp hands who taught him. Before they ask.', 'Good.', { 'lanterns.perr': 'kept' }]],
    ending: ['Runa Selv', 'Bett says she will float by morning. Then somebody has to say who is on her when she does. The pupils will argue with whatever you tell me, so tell me anyway.', [
      ['ashore', 'Put Asthe ashore', 'What he teaches cannot be given back', [
        ['Asthe', 'Then I will walk. I have walked before, and I am rather good at it. Four of them will come with me, and I will look after them as well as I know how.', 'Look after their did-I, then.'],
        ['Runa Selv', 'Eight pupils and nine blankets. It is the first surplus we have ever had, and I hate it.', 'You still have your arguments, at least.'],
        ['Tirin Malk', 'Ansa stayed. She’s being slow just now, and I’m showing her how. It’s the first thing I’ve ever shown anybody.', 'Show her well.']]],
      ['both', 'Keep both teachers', 'A pupil who can choose between them learns what a choice is', [
        ['Runa Selv', 'Aft for him, fore for me, and a chalk line across the middle. I shall be sitting in his class. He will be sitting in mine. We are both going to be unbearable.', 'Who cooks?'],
        ['Asthe', 'I will. And I will tell them before each lesson that there is something it takes away from you. I never knew how to say what it was. Your slow boy can say it.', 'Tirin can.'],
        ['Tirin Malk', 'I go to both. I get about half of each. Nobody’s asleep much now. It’s quite a loud boat.', 'Good.']]],
      ['given', 'Hand him the barge', 'They are happier, and it is their life', [
        ['Asthe', 'I did not ask for it, and I will take it, because they will ask me to. I will never lock anyone aboard. Bett can have my oath and the bow line.', 'She’ll keep both.'],
        ['Runa Selv', 'Then I begin again on the bank, with whoever will walk. I count three, and one of them is carrying the kettle.', 'And the third?'],
        ['Tirin Malk', 'Me. I thought about it all night, and I’m still thinking about it. I can do the thinking while I walk.', 'Then walk, Tirin, and tell me how it goes.']]]]],
  };

  return {
    script: T,
    offer: [
      ['Dean Oriel', 'Runa Selv was my best tutor and my most tiresome one. She has twelve pupils on a canal barge at Sevenbridge on Chandra, no licence, and, I gather, a neighbourhood full of opinions.', 'What do you want of me?'],
      ['Dean Oriel', 'A lock company on Sevenbridge is collecting names like Sceld collected passengers. They claim it entitles them to decide who can live on the canal. I would like someone to ask the pupils what they call themselves.', 'I can ask them.', { done: 'fleet' }],
      ['Dean Oriel', 'Officially, nothing. I disapprove very strongly. Unofficially, there is a bale of blankets at the porter’s desk, and you have a ship.', 'I will take the blankets.']],
    chapters: [
      () => [
        gather('Bring the blankets to Sevenbridge and read the lock company’s notice with Runa', 'chandra',
          [person('Bett Okum', at('chandra', 'chandra-sevenbridge', 0), 'cobb', 0x6a5a3a, T.deck),
            doc('Lock company notice', at('chandra', 'chandra-sevenbridge', 2), T.meetingNotice), runa('chandra-sevenbridge', 1, T.runa)]),
        gather('Meet two of Runa’s pupils on deck: the quick one and the slow one', 'chandra', [person('Ansa Reel', at('chandra', 'chandra-sevenbridge', 2), 'jinx', ANSA, T.ansa), tirin('chandra', 'chandra-sevenbridge', 3, T.tirin)], { extra: [{ name: 'Runa Selv', at: at('chandra', 'chandra-sevenbridge', 1), look: 'ilse', coat: RUNA }] }),
        hold('Hold the plank while Bett poles off, and hurt nobody who only brought a lantern', { zone: 'chandra', at: at('chandra', 'chandra-sevenbridge', 4), label: 'The boarding plank', secs: 30, r: 14,
          radio: ['Bett Okum', 'Here they come. Most of them are only looking. The ones with staves are from the lock company, and they are not.'],
          waves: [[3, [['baton', 2, 'Lock company man']]], [14, [['thug', 2, 'Hired hand']], ['Townswoman', 'We only want to know what she does with them at night!']]],
          radioWon: ['Bett Okum', 'She’s off. Somebody’s gran is waving. I think that one was friendly.'] }),
        dash('Run the towpath and take the bow line before the barge drifts into the lock', { zone: 'chandra', foot: true, from: at('chandra', 'chandra-sevenbridge', 4), to: at('chandra', 'chandra-sevenbridge', 3), secs: 18, start: 'Where Tirin dropped the rope', label: 'The lock bollard',
          radio: ['Tirin Malk', 'I had it! I had it, and then I wondered if it was the right one! It’s on the towpath now. I’m so sorry!'],
          radioWon: ['Bett Okum', 'Made fast. It was the right one, boy. For next time.'], radioLost: ['Bett Okum', 'Bumped her. She’ll forgive one bump. Again, from the rope.'] }),
        quiet('At the Glasswood mooring, let Runa teach you the first thing: stand and do nothing', { zone: 'chandra', at: at('chandra', 'chandra-glasswood', 0), label: 'The Glasswood mooring', foot: true, secs: 8,
          radio: ['Runa Selv', 'Come ashore where the glass trees are. Stand by the post and stay put until I speak.'], pages: T.learn }),
        gather('Tell Runa which pupil she should teach first, Tirin or Ansa', 'chandra', [runa('chandra-glasswood', 1, weigh([['Runa Selv', 'Oriel would give it to the gifted one and call that efficiency. Then again, Oriel got me, so I am not one to talk.', 'Ask your question.']], 'first', T.first))],
          { extra: [{ name: 'Tirin Malk', at: at('chandra', 'chandra-glasswood', 2), look: 'pim', coat: TIRIN }, { name: 'Ansa Reel', at: at('chandra', 'chandra-glasswood', 3), look: 'jinx', coat: ANSA }] }),
      ],
      () => [
        flyTo('Meet Corrin Rael’s tender above Chandra and lead him down to the barge', 'chandra-orbit', sky('chandra-orbit', 0), { label: 'Corrin’s tender', r: 220, hold: 3, radio: ['Corrin Rael', 'I am holding where the lane comes in. Come alongside. I would rather say this to your face than send it.'], pages: T.corrin }),
        gather('At the Lantern Market moorings, hear the man who asks to come aboard', 'chandra', [person('Asthe', at('chandra', 'chandra-lantern-market', 0), 'sarrow', ASTHE, T.vote), runa('chandra-lantern-market', 1, T.voted), tirin('chandra', 'chandra-lantern-market', 2, T.tvote)]),
        gather('Sit in on Asthe’s evening class at Kilnside, where Corrin already is', 'chandra', [person('Asthe', at('chandra', 'chandra-kilnside', 0), 'sarrow', ASTHE, weigh(T.lesson, 'class', T.offerClass))],
          { extra: [{ name: 'Corrin Rael', at: at('chandra', 'chandra-kilnside', 1), look: 'tobin', coat: CORRIN }, { name: 'Ansa Reel', at: at('chandra', 'chandra-kilnside', 2), look: 'jinx', coat: ANSA }] }),
        fork(() => quiet('After the class, stand on the Kilnside steps and try Runa’s exercise again', { zone: 'chandra', at: at('chandra', 'chandra-kilnside', 3), label: 'The Kilnside steps', foot: true, secs: picked('class') === 'took' ? 4 : 8,
          radio: ['Runa Selv', 'Same as before. Do not listen for anything. Just stop.'],
          pages: [['The steps', 'Kilns ticking, the water, eight people breathing slow and level on the deck. One person not level, by the stern, turning over. It is Tirin.', 'Go to him.', kept],
            ['The steps', 'It comes at once. Kilns, water, breathing. All very clear. It does not occur to you to wonder who is not asleep.', 'Lovely.', took],
            ['Runa Selv', 'That was quick. That was very quick. Did you hear the stern?', 'What’s at the stern?', took],
            ['Runa Selv', 'Tirin. He was making the noise a person makes deciding. You used to make it.', 'Oh.', took]] })),
        gather('Find Iva Rael on the night deck, and then ask Tirin what the class did for him', 'chandra', [person('Iva Rael', at('chandra', 'chandra-kilnside', 4), 'mirel', IVA, T.night), tirin('chandra', 'chandra-kilnside', 0, T.after)],
          { extra: [{ name: 'Corrin Rael', at: at('chandra', 'chandra-kilnside', 1), look: 'tobin', coat: CORRIN }] }),
        talkCity('oriel', 'Take Dean Oriel the news that there is a second teacher aboard', T.report),
      ],
      () => [
        gather('Meet the tutor who wants to hire you, at the Collegium, and read her letter', 'city', [person('Eira Veld', at('city', 'collegium', 0), 'oriel', EIRA, T.hire), doc('The letter of hire', at('city', 'collegium', 1), T.letter)]),
        gather('On Elyndra’s Shattered Coast, take the accounts of Jori Fael and Runi Sandor', 'elyndra', [person('Jori Fael', at('elyndra', 'shattered-coast', 0), 'contact', JORI, T.jori), person('Runi Sandor', at('elyndra', 'shattered-coast', 2), 'marsh', 0x4a6a5a, T.runi)]),
        tail('Follow Brother Coe’s store skiff up the coast to where he lives', { zone: 'elyndra-orbit', name: 'Coe’s skiff', path: [sky('elyndra-orbit', 0), sky('elyndra-orbit', 0, 520, 60, -340), sky('elyndra-orbit', 0, 1050, -30, -520)],
          radio: ['Runi Sandor', 'That’s his. He flies it like a pan of hot fat. Don’t crowd him or he’ll go home the long way.'], radioWon: ['Runi Sandor', 'Emberstrand. So that’s where. Mrs. Marek is two doors along from the quay, did you know?'] }),
        gather('At Emberstrand, hear the cook and then the mother of the pupil who drowned', 'elyndra', [person('Brother Coe', at('elyndra', 'emberstrand-harbour', 0), 'hob', 0x6a5a4a, T.coe), person('Mrs. Marek', at('elyndra', 'emberstrand-harbour', 2), 'wenna', 0x555a66, T.marek)]),
        quiet('Stand still in the drowned relay classroom until you know what is on the wall', { zone: 'elyndra', at: at('elyndra', 'drowned-archive', 0), label: 'The relay classroom', foot: true, secs: 7,
          radio: ['Jori Fael', 'The classroom is down the stair. Low water gives you an hour. I’m not going in.'], pages: T.classroom }),
        duel('Stop Jori Fael reaching Eira, without hurting him more than you must', { zone: 'elyndra', at: at('elyndra', 'drowned-archive', 2), foe: { name: 'Jori Fael', look: 'duelist', hull: 160, yield: .7 },
          radio: ['Jori Fael', 'Get out of the way. You don’t even know what she is yet.'], radioLow: ['Jori Fael', 'Stop. Stop it. She’s turned her back.'], pages: T.jdone }),
        gather('Decide what becomes of Eira Veld, as she paid you to', 'elyndra', [person('Eira Veld', at('elyndra', 'drowned-archive', 1), 'oriel', EIRA, weigh([['Eira Veld', 'There was a note for you with Coe’s stores, from a Corrin Rael. “Whatever you find, sleep on it. It is easier than you think. I do it every night now.”', 'Every night.']], 'eira', T.eira))],
          { extra: [{ name: 'Jori Fael', at: at('elyndra', 'drowned-archive', 3), look: 'contact', coat: JORI }] }),
      ],
      () => [
        course('Fly the reaches above Silverfall and find where the barge has lodged', 'habes-orbit', [sky('habes-orbit', 0), sky('habes-orbit', 0, 380, -40, -420), sky('habes-orbit', 0, 120, -90, -900), sky('habes-orbit', 0, -300, -130, -1250)],
          { radio: ['Bett Okum', 'She’s loose! The House shipped us here to Habes to teach a season on the falls, and now there’s a flood coming, and Selv’s certain half decided she’d ride it better free. All at once. Follow the river down; I’ve hung every lamp I own off her.'], label: 'Down the river' }),
        dash('Run the Silverfall bank and catch the barge’s stern line before she swings out', { zone: 'habes', foot: true, from: at('habes', 'silverfall', 0), to: at('habes', 'silverfall', 4), secs: 16, start: 'The top of the bank', label: 'The stern line',
          radio: ['Bett Okum', 'Stern line’s trailing! Three cut in one breath, clean as anything, I’ve never seen such knife work. Get it round the post!'],
          radioWon: ['Bett Okum', 'One line. One. Now nobody touch it.'], radioLost: ['Bett Okum', 'Missed. She swung back, thank the river. Again.'] }),
        duel('Ansa is going to cut the last line: stop her without doing her harm', { zone: 'habes', at: at('habes', 'silverfall', 2), foe: { name: 'Ansa Reel', look: 'duelist', hull: 170, yield: .75 },
          radio: ['Ansa Reel', 'It’s all right, pilot. If the last line goes she floats, and floating is what a boat is for. I can see it so clearly.'], radioLow: ['Ansa Reel', 'You were only ever in the way. You weren’t trying to win.'], pages: T.ansalow }),
        quiet('Stand by Tirin on the sand bar, so the others can hear somebody who is not sure', { zone: 'habes', at: at('habes', 'silverfall', 3), label: 'Tirin, on the bar', foot: true, secs: picked('class') === 'took' ? 6 : 9,
          radio: ['Tirin Malk', 'You can’t argue someone out of a thing they aren’t weighing. They can still hear, though. Get quiet with me, and let them hear somebody who isn’t sure.'], pages: [...T.listen, ['Tirin Malk', 'You’ve gone very still. Too still. You’re not helping me wonder, and I need help. Wonder about something. The rope, say. Anything.', 'All right. The rope.', took], ...T.heard] }),
        gather('Ask Dov, Hesta and Ansa the things that have two answers', 'habes', [person('Dov Amery', at('habes', 'silverfall', 0), 'pim', 0x6a6a5a, T.dov), person('Hesta Quin', at('habes', 'silverfall', 1), 'mara', 0x5a5a6a, T.hesta), person('Ansa Reel', at('habes', 'silverfall', 2), 'jinx', ANSA, T.ansaask)],
          { extra: [{ name: 'Tirin Malk', at: at('habes', 'silverfall', 3), look: 'pim', coat: TIRIN }] }),
        gather('Speak with Asthe and Corrin, then tell Runa who is aboard when the barge floats', 'habes', [
          person('Asthe', at('habes', 'silverfall', 0), 'sarrow', ASTHE, T.asthe),
          person('Corrin Rael', at('habes', 'silverfall', 1), 'tobin', CORRIN, [...T.corrinend,
            ['Corrin Rael', 'They say in Halden you hear the Hush. I used to want to ask you what it was like. It does not seem urgent now.', 'No.', { hush: true }]]),
          person('Runa Selv', at('habes', 'silverfall', 4), 'ilse', RUNA, weigh(T.runaend, 'ending', T.ending))],
          { extra: [{ name: 'Iva Rael', at: at('habes', 'silverfall', 2), look: 'mirel', coat: IVA }] }),
      ],
    ],
    endings: { ashore: 'Asthe put ashore', both: 'Two teachers, one boat', given: 'The barge handed over' },
    log: [
      [['Took Runa Selv’s barge out of a frightened town. She is teaching Tirin Malk first; Ansa Reel says it is fine.', { first: 'tirin' }], ['Took Runa Selv’s barge out of a frightened town. She is teaching Ansa Reel first; Tirin Malk is doing the washing.', { first: 'gifted' }]],
      [['Sat in Asthe’s evening class. It worked. Corrin Rael slept six hours, and did not ask who was watching the lamps.', { class: 'took' }], ['Stayed out of Asthe’s evening class. It works. Corrin Rael slept six hours, and did not ask who was watching the lamps.', { class: 'refused' }]],
      [['Hired by Eira Veld to find the teacher of the drowned relay class. It was Eira. She may teach again, with somebody in the room.', { eira: 'watched' }], ['Hired by Eira Veld to find the teacher of the drowned relay class. It was Eira. She will not teach again.', { eira: 'barred' }], ['Hired by Eira Veld to find the teacher of the drowned relay class. It was Eira. Her pupils voted: she teaches swimming.', { eira: 'pupils' }]],
      [['The certain half cut the wrong lines at Silverfall, flawlessly. Tirin made them wonder. Asthe went ashore.', { ending: 'ashore' }], ['The certain half cut the wrong lines at Silverfall, flawlessly. Tirin made them wonder. The barge carries two teachers.', { ending: 'both' }], ['The certain half cut the wrong lines at Silverfall, flawlessly. Tirin made them wonder. The barge is Asthe’s now.', { ending: 'given' }]]],
    greets: {
      oriel: [['Selv writes that she has eight pupils and a spare blanket. She underlined spare. I shall send a pupil round to use it.', { ending: 'ashore' }], ['Two unlicensed teachers on one unlicensed boat. I have had to disapprove twice over, and send twice the blankets.', { ending: 'both' }], ['Selv is teaching on a towpath with three pupils. I have offered her a room. She said it did not float.', { ending: 'given' }]],
      ilse: [['A young man came in and asked if he might sit and not be sure for a while. Tirin something. I said this is the place.', { done: 'school' }]],
      wenna: [['My nephew took that man’s class. He sleeps like a stone now. He left the stove on twice, and was not the least bit bothered.', { ending: ['both', 'given'] }], ['That polite man passed through with bread. My nephew says he was lovely. So he was.', { ending: 'ashore' }]],
      sarrow: [['Heard you were paid to find a teacher and found your own client. In my line we call that a short trip.', { done: 'school' }]],
      moth: [['A certain young woman came to buy a rope from me. She asked was it sound, and then asked again. I nearly told her the truth.', { done: 'school' }]],
    },
    bonds: {
      first: { tirin: [['sg-tirin', 12], ['sg-runa', 4]], gifted: [['sg-runa', 8], ['sg-tirin', -4]] },
      class: { took: [['sg-asthe', 10], ['sg-runa', -3]], refused: [['sg-runa', 6], ['sg-tirin', 4]] },
      eira: { watched: [['sg-eira', 12], ['sg-jori', -3]], barred: [['sg-jori', 6], ['sg-eira', -5]], pupils: [['sg-jori', 8], ['sg-eira', 6]] },
      ending: { ashore: [['sg-asthe', -8], ['sg-runa', 8]], both: [['sg-runa', 6], ['sg-asthe', 6]], given: [['sg-asthe', 14], ['sg-runa', -6]] },
    },
  };
};
