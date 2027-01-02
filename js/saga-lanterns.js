// Lantern Section: book II of the Long Lane (docs/GALACTIC_SAGA.md). A rescue wing made of one tender and the people nobody else wanted,
// against a wrecker who knows what an honest light looks like from the seat. Picks: who flies tired, what happens to Perr's secret,
// what to say to Corrin Rael, and whether the line holds.
export default K => {
  const { at, sky, speak, person, doc, thing, weigh, decide, gather, talkCity, reachZone, ask, flyTo, course, dogfight, escort, tail, dash, quiet, fight, duel, fork } = K;
  const ALIS = 0x4a5a48, PERR = 0x4a6078, MERA = 0x6a4a30, TOVA = 0x5a6f4a, CORRIN = 0x5f6b7a, IVA = 0x3f6f73, LIO = 0x8a6a3a;
  const alis = (p, run) => person('Alis Denn', p, 'varro', ALIS, run);
  const perr = (p, run) => person('Perr Voss', p, 'rusk', PERR, run);
  const mera = (p, run) => person('Mera Pacht', p, 'cobb', MERA, run);
  const tova = (p, run) => person('Tova Hern', p, 'jinx', TOVA, run);
  const lio = (p, run) => person('Lio Fenn', p, 'contact', LIO, run);
  const zen = i => at('space', 'zenith', i);

  const T = {
    // ------------------------------------------------ chapter 1
    alis: [
      ['Alis Denn', 'You found the New Hope, good. I have been retiring every year for six years, so I will be quick, and you can decide early that I am a nuisance. Three ships have gone onto rocks since autumn, on lanes that were clean last spring.', [['What is putting them on the rocks?', 'Their own eyes, and the lamps. Every crew that lived says the lamps looked right. I believe them, and that is what keeps me up at night.', 'And the outer stations?'], ['Why is nobody else on it?', 'The school says weather. The freight houses say the pilots were careless. Careless pilots are cheap to blame, and nobody has to find a budget for them.', 'And the outer stations?']]],
      ['Alis Denn', 'Night freight stops the day nobody trusts a lane, and the outer stations have eleven days of filters left on the shelf. So here is what I have. One tender, which is mine. No money. Four pilots every other wing turned down, and I want you to fly lead over them.', 'Why did every other wing turn them down?'],
      ['Alis Denn', 'Go and ask them, then. But hear this first. I do not sign anyone off as fit when they are not, not for my oldest friend and not for a good story. I have lost two friends over that. I would rather not lose a third to you.', 'I will try not to give you a reason.'],
      ['Alis Denn', 'You read a clerk’s name out at the public table, in front of the whole city. I thought that was hard on her. I also thought, here is a pilot who does not flinch when a signature costs somebody.', 'She knew what she was signing up for. So did I.', { 'cv.witness': 'public' }],
      ['Alis Denn', 'You kept that clerk’s name off the public record. People here still talk about the evidence you brought in. I like that they can do that without making her the story. I also like to know where a person’s line is before they cross it, so I will show you where mine is.', 'Then show me. I would rather know now.', { 'cv.witness': ['limited', 'hidden'] }]],
    wreckReports: [
      ['Zenith dispatch', 'Three wreck reports. Three different pilots drew the same approach by hand. Each marked the lamp before the turning point; wreck teams found all three hulls beyond it.', 'So the lamp gave them a turn they could not make.'],
      ['Zenith dispatch', 'Next scheduled night freight: eleven days of filter stock at the receiving stations. Until a wing checks the bearings, the dispatcher will hold the shipment at Zenith.', 'I will get Alis a crew that can check the lane.']],
    lio: [
      ['Lio Fenn', 'Hi! Sorry, you had not asked. I am Lio. I came two days early because the barracks gave my bunk to somebody who did not wash out. Do not tell Alis I said that.', 'What did you wash out for?'],
      ['Lio Fenn', 'Talking, mostly. On the channel. An instructor said I would talk my way through my own collision. I only do it so people know where I am. If I go quiet, that is when you start worrying. Pear drop? They are the last of the pears, so have the good one.', [['Yes, one', 'Keep the wrapper. They crackle on the handset, so the others know it is me.', 'That is useful.'], ['Not before flying', 'Very proper. Alis likes proper. I will keep the green one for you.', 'Keep it safe.']]]],
    mera: [
      ['Mera Pacht', 'So Alis wants me? Did she tell you why nobody else will take me on? I check my welds three times, and then I go home and lie awake and check them again. Once I went back to a dock at night with a torch.', 'Why do you check them so often?'],
      ['Mera Pacht', 'My brother Davi went out in a cutter I had patched. It never came back. The inquiry wrote lost to weather, which is what they put down when they have not bothered to look. I took that personally.', [['You think your weld failed', 'I think I do not know, and that is worse. If it failed, at least I could stop asking myself.', 'Does flying help?'], ['Did anyone find the hull?', 'No. So it is me or the weather. I cannot weld the weather, believe me, I have tried.', 'Come and fly, then.']]],
      ['Mera Pacht', 'I will come. But I am not welding anything for anyone I do not trust to bring it home, and that includes you. You are on probation. So is everybody, and I do not care who is offended.', 'Fair enough. I expect to be on probation for a while.']],
    tova: [
      ['Tova Hern', 'You are lead for Alis, so learn this now. When I count, I count voices I have actually heard. Not blips, not what the board says. Once I stopped a whole exercise for nineteen minutes because one man had his handset off.', 'What was wrong with him?'],
      ['Tova Hern', 'He was asleep. Nineteen minutes, and the examiner failed me for stopping the exercise. I would do it again tomorrow. A number you have not heard is only a wish someone has written down, and I will not write down wishes.', [['Then keep the count for us', 'I will. It will be slow, and you will hate it. Be slow anyway.', 'I will try to be patient.'], ['And if there is no time to count?', 'Then somebody gets left in the dark while everyone feels very efficient. Make the time.', 'Fine, count, then.']]],
      ['Tova Hern', 'The people you brought off the New Hope gave each other their names at the door. I heard them do it, one after another. That is the only sort of arrival I trust.', 'It is the sort I would want too.']],
    lampman: [
      ['Perr Voss', 'Sorry! Not you, the lamp. I had its housing open, and it is cold out here, and it sulks when I take the cover off. Hold on. There. Better, see? It has stopped sulking.', 'You apologise to lamps?'],
      ['Perr Voss', 'Manners cost nothing, and lamps hold grudges, believe me. I failed instruments at the school. I fly the lanes by looking out of the window, which the examiners say is not flying, and they may be right. I do not mind. I have never been lost.', [['Can you see a bad lamp?', 'A tired one, mostly. A bad one, I hope not. It depends who trimmed it, and how long ago, and whether they were looking at the lamp or at the chart.', 'Show me, then.'], ['Who taught you to look?', 'A man with a great deal of patience and a shed full of lamps. A long time ago. Would you hold this screw for me?', 'Holding it.']]],
      ['Perr Voss', 'Short, short, long, and then wait. That is how you say still here, on a lamp, where I learnt it. It is not in any school book, and I like it much better than the one they gave me.', 'I will remember it. Teach it to the others.']],
    lamp: ['Alis', 'Night course. I have pulled your instruments down to a glow. Fly the four lamps in order, and tell me nothing until you are through.'],
    tired: [
      ['Alis', 'Down you come, no, stay up, you are not going anywhere. Signal from the Ember run: a crew hauler, fourteen aboard, four hours late and not answering. The school wing is asleep. There is nobody else to send.'],
      ['Tova', 'Heard: Perr. Heard: Mera. Heard: Lio, twice. Lead, you have all been up nineteen hours, and Lio just flew into the last mark.'],
      ['Lio', 'I flew near the last mark. Very near. I am fine, honestly. I just seem to be awake in several places at once.'],
      ['Alis', 'That is the trouble. I would sign Mera without thinking. I would not sign Lio, and I would not sign Perr, and I would not sign you if I liked you less. I am not going to choose your wing for you on the first night. Tell me how it is going to be.']],
    roster: ['Alis', 'Everybody is tired and somebody is late. So. Who flies?', [
      ['rested', 'Only those Alis will sign. The rest sleep', 'Fewer lamps on the search', [['Lio', 'Grounded, on night one. I want it written down that I was very willing indeed.'], ['Alis', 'Written down. Mera and the lead go out. It took the two of you five hours to cover what five would have done in two. The hauler was alive when you got there, but they had been freezing for three hours longer than they had to be.'], ['Tova', 'Heard: all fourteen, one at a time. The cook lost two toes. Nobody flew who could not see straight. I can live with that sentence. I am not sure the cook can.']]],
      ['willing', 'Anyone who says yes flies', 'More lamps, tired hands', [['Lio', 'Yes! Yes, from me. Was that too quick? It was too quick, wasn’t it.'], ['Alis', 'You had them in under two hours. Lio clipped the hauler’s mast coming alongside and knocked his own left lamp off. One more arm’s length and I would be writing to somebody’s mother.'], ['Tova', 'Heard: all fourteen, and then all four of ours. Nobody lost a toe. Alis has not said a word since, and I should like it noted that she is not pleased.']]]]],
    // ------------------------------------------------ chapter 2
    late: [
      ['Perr', 'There. Four is late.'],
      ['Mera', 'Four was not late. I was looking straight at it.'],
      ['Perr', 'Just a fraction. It holds, then seems to think about it, then flashes. I know, I know. It sounds like nothing.'],
      ['Tova', 'I have it on the watch. Thirty flashes, and two of them a tenth of a second behind. Now I have heard that number, and I wish I had not.'],
      ['Alis', 'Leave it be. There is a distress call just past it, a hauler split at the keel. Move, all of you.']],
    hull: [
      ['Captain Sudra Bell', 'We turned on Buoy Four, same as every week for eight years. It was where it should be and the colour it should be, and then there was a rock in my galley. I have never been so surprised by my own dinner.', 'Was it blinking right?'],
      ['Captain Sudra Bell', 'It was right. I swear on the freight house it was right. If it had looked wrong I would have looked twice, and I am not a looking-twice sort of woman. I am a get-the-cargo-home sort.', [['I believe you', 'Then you are the first. The freight house has already asked me how much I had to drink.', 'Somebody is making it look right.'], ['Would you have caught a fraction of a second?', 'Nobody would. Who lies awake over a fraction of a second?', 'Someone on this lane did.']]],
      ['Tova Hern', 'Heard: twenty-two off the hauler. The captain says twenty-two. I asked her to say it again and she cried, and then she said it again. Twenty-two.', 'Thank you, Tova. Tell her to sit down.'],
      ['Alis Denn', 'Mera went in through the split with her torch and brought the last three out. She checked the frame she cut, then checked it again with people waiting on her. That is what rested looks like on her. Slow, and right.', 'Or it is what careful looks like at three in the morning.', { roster: 'rested' }],
      ['Alis Denn', 'Lio flew that ring on one lamp because he would not stay down to fix the other. It worked. And every time something like that works, it gets easier to say yes next time. Watch for that in yourself.', 'I will watch it, and I will watch him.', { roster: 'willing' }]],
    raels: [
      ['Corrin Rael', 'Iva, look, it is the pilot. You went out for the New Hope, good. I am Corrin. We keep these lamps, which is to say Iva keeps them, and I fill in the returns and hold opinions about them.', 'You heard about Four?', { not: { done: 'rooms' } }],
      ['Corrin Rael', 'There you are. The one who reads the margins. I wish we were meeting over a book again, and not over a buoy with its hull split behind it.', 'Four. You heard about Four, then?', { done: 'rooms' }],
      ['Corrin Rael', 'I heard. I still think about the Ferry lane, you know. One night dark, so the New Hope could have three lamps. Nothing hit anything. I have checked it, and checked it again, and I am still checking.', [['Did you tell the Ferry boats?', 'All seventeen. Afterwards. One of them asked why I had not told him beforehand, and I said there was no time. He asked how long I had spent looking for some.', 'And what did you say?'], ['It brought them out', 'It did. Two hundred and thirteen people. I keep saying the number to myself. It helps a little.', 'That is a good number to have.']]],
      ['Corrin Rael', 'There was nobody awake to ask, and when there is nobody awake, someone has to be willing. That is rather the whole job, I am afraid.', 'Is that what Iva says?'],
      ['Iva Rael', 'No. Wake them. Then ask them.', 'And if they say no?'],
      ['Iva Rael', 'Then it is their rock, and they can say so. Hold this wick.', 'Holding it.']],
    buoyFour: [['Buoy Four', [['Iva Rael', 'The casing was opened, not forced. A shutter has been set to wait before it shows. Small work, patient work. Whoever did this has held a wick before.', 'A keeper?'], ['Corrin Rael', 'Or a teacher of keepers, and there are not many of those. Oh. I would rather not have that thought until I can prove it.', 'Keep it to yourself for now.']]]],
    sorted: [
      ['Perr', 'That is Buoy Nine. What is left of it. No, sorry, that is all of it. Every piece is there.'],
      ['Mera', 'It has been taken apart properly. Screws here, washers there, then the lens rings, small to large. Nothing broken. Nothing missing. It is only laid out, as if somebody wanted to look at it.'],
      ['Corrin', 'That will be Marrable, whoever Marrable is. Wreckers take buoys for parts, Mera, not for a tidy shelf.'],
      ['Mera', 'Wreckers carry parts away. Who leaves them in rows like a shop window?'],
      ['Iva', 'Nobody I know. Do not touch it. Come home.']],
    odessa: [
      ['Odessa', 'Sorted by size, you say. Show me. Hm. Nobody strips a buoy that way. A fitter sorts by what goes back in first. Sorting by size is what you do when you have no idea what any of it is for.', [['A child?', 'A child would have lost the washers by the second row.', 'Then who?'], ['Marrable’s people?', 'Teague Marrable sells lamp cells to every yard on this side of the Drift. He would never leave a cell lying in a row. That is money, and he knows it.', 'Who, then?']]],
      ['Odessa', 'Teague Marrable. There, you have a name for it. A quiet man, buys old shutters, pays on time, never shouts. His people drink at a place on Ashwater on Kharuun, and they are always hiring hands. I did not tell you that with any enthusiasm, mind.', 'Thank you, Odessa. I mean it.'],
      ['Odessa', 'Kip says the lane felt wrong coming in from the Drift. I told him lanes do not feel anything. Do not prove me wrong, it is my day off.', 'I will try not to spoil your day off.', { 'cv.rescue': 'berth' }],
      ['Odessa', 'My lad lay sick in that ship while you lot voted to stay together. He got up in the end. He will not fly at night now, and I cannot blame him. Somebody had better make night safe for him.', 'We are working on it. Slowly.', { 'cv.rescue': 'hold' }]],
    // ------------------------------------------------ chapter 3
    cover: [
      ['Perr Voss', 'Hessa Crane hires for Marrable. She will ask where you learnt lamps. Do not say the school, whatever you do. Say a tender, say a skipper who drank, or say you would rather not talk about it. People believe the thing you would rather not talk about.', 'You know her, don’t you?'],
      ['Perr Voss', 'I know the sort, sorry. I will stand by the pump and be nobody. I am rather good at being nobody.', 'Stay close, then.']],
    crane: [
      ['Hessa Crane', 'You want night work. Everybody wants night work, it pays better than anything else on this side. What can you do with a lamp?', [['Trim it so it looks older than it is', 'Now that is an odd thing to be good at. Who taught you that? No, do not answer. I do not want to know.', 'I would rather not say.'], ['Fly past one and not ask what it is', 'That is most of the job. The rest is carrying crates and keeping your mouth shut.', 'I can do both.']]],
      ['Hessa Crane', 'I had a good look at your face while you were thinking. You are the one from the Concord, who read a clerk’s name out in front of everybody, and now you are after night work. Fallen out with your nice friends, have you?', 'You could put it that way.', { 'cv.witness': 'public' }],
      ['Hessa Crane', 'Good. Lamp money never asks where you have been. It only asks you to stand still while I look at your hands.', 'Then look.']],
    hands: [['Hessa Crane', 'Burns on the right thumb, old glass cuts on the left. All right, those are honest hands, and honest hands are easy to spoil. The tender goes up at the next bell. You follow her in your own boat with your lamps out, and you learn the drop by heart.', 'With my lamps out, in the dark?'], ['Hessa Crane', 'Out. If Teague’s pilot sees your lamps, he stops his boat, and once he has stopped, you will not get hired twice.', 'Understood. Dark it is.']],
    housing: [
      ['The lamp housing', [['Mera Pacht', 'An old pilot lamp. Somebody has fitted it with a shutter clock, so it waits before it shows. It is exactly what Iva found in Four.', 'Anything written on it?'], ['Mera Pacht', 'Scratched inside the lid, low down, where a child would sit. Two ticks, a long stroke, a dot. Somebody was practising.', 'Perr? Do you know this?'], ['Perr Voss', 'Sorry. It is very dusty. It could belong to anybody. It is terribly dusty, that is all I can see.', 'Perr.']]]],
    slate: [
      ['The lesson slate', [['The slate', 'LOOKOUTS, THIRD WINTER. Draw the lamp as it shows from your own seat, not from the chart. Draw the frame of your window. A good lamp is one you do not look at twice.', 'He taught from the seat, not the chart.'], ['The slate', 'Under it, a tally of boats taken at the Spur with their salvage. Sixth line: PACHT, cutter, keel plate and all welds sound, hit on the port quarter, went down entire.', 'Give it to Mera.'], ['Mera Pacht', 'Sound. All welds sound. He wrote that down because sound plate fetches more. It was not me. I have been up with that torch for two years, and nothing I did ever sank anyone.', 'It was never you, Mera.'], ['Mera Pacht', 'No. Somebody showed him a light first. I should like to meet whoever it was, across a table, with my torch in my hand. I will not weld anything for him, not ever, and I want that said to his face.', 'We will say it to his face, then.']]]],
    marrable: [
      ['Teague Marrable', 'Lantern Section, is it? One tender and a lot of children with torches. Do not wave your wings about, I only want a word. You think I drown people because I enjoy it.', 'Why, then?'],
      ['Teague Marrable', 'My wife and my two were on a rock with a working lamp for nine days. Eleven ships went past it. Every one of them saw it. It was on nobody’s schedule, so nobody turned. The lines feed whoever they choose to see, and never us.', [['I am sorry about your family', 'Thank you. You are the first from your side who said that before the other thing.', 'The other thing is coming, is it?'], ['So you wreck whoever is on the lane', 'I light a lamp where a decent pilot would look twice, if he cared to look. The careless ones never look twice.', 'Captain Bell was not careless.']]],
      ['Teague Marrable', 'I answer the ships that would not have turned either. Show me one freight house that stops for an unscheduled lamp, and I will pack up and go and grow beans.', 'You cannot know which ones would turn.'],
      ['Teague Marrable', 'I know more than you think. Your people on the New Hope voted to share the cold, I hear. Very handsome of them. Nobody outside that hull ever voted to share it with them.', 'Somebody came for them anyway.', { 'cv.rescue': 'hold' }],
      ['Teague Marrable', 'Thirty of them put off in a warm boat from the New Hope, I hear, and every port on the line looked up at once. A light on somebody’s schedule. That is all I ever asked for.', 'Then ask for it properly, next time.', { 'cv.rescue': 'berth' }],
      ['Teague Marrable', 'And that buoy your keeper found laid out in little rows. Not mine. I sell them whole. I have not the patience to take one apart, let alone line up the screws like a schoolmaster.', 'Then whose is it?'],
      ['Teague Marrable', 'I should very much like to know. Oh, and tell the boy with the lamps that he still drags his long signal, every single time.', 'What boy?']],
    // ------------------------------------------------ chapter 4
    confess: [
      ['Perr Voss', 'You heard him. Sorry. I had better say it before I cannot. I was nine when my people did not come back from a run, and Teague took me in. He ran a lookout school, a real one, then. Thirty or so of us, in a cold room.', 'He taught you the signals.'],
      ['Perr Voss', 'He taught half the lane. He had us draw the good lamps from our own seats, window frame and all, and he kept every drawing. That is how he knows what honest looks like. We told him. I told him, proudly.', [['That was before he did this', 'Yes. He did not do this until later. I left when I was fourteen, and I did not ask where the new shutters came from.', 'Did you guess, though?'], ['You saw Four was late and said nothing about why', 'I said it was late. I did not say I knew the hand. I thought if I was quick enough at spotting them, it would come to the same thing.', 'It does not, Perr.']]],
      ['Perr Voss', 'If the school or the freight houses hear this, I am out within the hour, and the section with me, probably. I will not ask you to lie for me. I am only asking what you are going to do about it.', 'Give me a moment to think.']],
    perr: ['Perr Voss', 'Marrable reads our lamps because he wrote our lessons. So what do we do with what I know?', [
      ['open', 'Take it to the section, today, with you there', 'Alis will not let him fly', [['Perr Voss', 'Yes. All right. Stand where I can see you, would you? Not beside me. Where I can see your face.'], ['Alis Denn', 'I heard all of it. Thank you for bringing him in. Perr, you are grounded from this minute, and I am not punishing you for it. A man who has to prove he is not one of them is not fit to fly against them. I will take his place on the wing myself.'], ['Alis Denn', 'I am dreadful at this, you know. Perr, on the open channel so they can all hear it: what am I doing wrong?'], ['Perr Voss', 'Everything, sorry! Start with your left hand, it is all over the place.']]],
      ['kept', 'Keep it. You will fly his signals yourself', 'Nobody changes anything yet', [['Perr Voss', 'You would do that for me? You would have to learn his long signal, and nobody can hear the difference except him.'], ['Perr Voss', 'Short, short, long. No, longer, drag it. There. Sorry. You are far too good at it, and I do not like hearing it come out of your mouth.'], ['Alis Denn', 'You two are very thick for people who met last week. I shall not ask. I will only say that when I am not told things, I find out at the worst possible moment.'], ['Perr Voss', 'Thank you. I will be careful enough for both of us, then.']]]]],
    plan: [
      ['Mera Pacht', 'Seven false lamps between here and the Spur. I can put each one dark if somebody holds me still for it. I want them welded shut, not smashed. Smashed ones he can mend in an afternoon.', 'Seven, then.'],
      ['Tova Hern', 'You fly the line. I call each false lamp dark, then each of us shows our own light and I count it back to you. Four of you in the dark and me on the handset, and nobody gets to be a hero.', 'We can do that.'],
      ['Lio Fenn', 'Here! I am the tail. Short, short, long, and wait, Perr’s way, so you know it is me and not something pretending.', 'Keep talking, Lio.'],
      ['Tova Hern', 'Perr wants new answer signals, and not tonight. Tired people get new signals wrong, and then I cannot tell a mistake from a stranger. Old lamps, and a voice with every one.', 'A voice with every one. Agreed.', { perr: 'open' }],
      ['Perr Voss', 'I will be at the desk with the headset on. I can hear a lamp on the relay, sort of. It is always a bit late by the time it reaches me.', 'Listen anyway.', { perr: 'open' }],
      ['Perr Voss', 'Teague can copy ours, you know. If we changed the answer signal today, people would ask why. All right. I will watch for him, and I will be quick about it.', 'Be quick.', { perr: 'kept' }],
      ['Alis Denn', 'You all know what he knows now. Do not give him anything you would not give your own instructor. I meant that as a joke. I am told it is a poor one.', 'Very poor.', { perr: 'open' }],
      ['Mera Pacht', 'Lio has had three hours of sleep in two days. You said anyone who says yes flies, and I am not arguing with that. I am only saying I saw his eyes.', 'So did I.', { roster: 'willing' }],
      ['Mera Pacht', 'Lio slept. Alis signed him off with a hammer in her other hand. He is as fit as he will ever be, which worries me all by itself.', 'Good. Keep an eye on him anyway.', { roster: 'rested' }]],
    found: [
      ['Tova', 'Say that again, Lio. I have you as heard, at lamp six.'],
      ['Perr', 'That was not him. Tova, that was not him at all. It dragged the long.', null, { perr: 'kept' }],
      ['Alis', 'Perr is shouting at me from the desk. He says that was not Lio. He says it dragged the long, and he is never wrong about the long.', null, { perr: 'open' }],
      ['Mera', 'Here he is. On the rock behind lamp seven. There is no light on the boat at all, and the cockpit is open to the dark.'],
      ['Tova', 'When did I last hear him? Lamp four. I counted a light at six without his voice, and I said heard. I said it out loud, and I should not have.'],
      ['Alis', 'Come home, all of you, and bring him with you. Tova, nobody is going to ask you for a number tonight.']],
    count: [
      ['Tova Hern', 'A lamp answered for him. His pattern, on time, very nearly. I was tired of waiting for his voice, and the lamp said what I wanted to hear.', [['It was Marrable’s lamp', 'It was my count. He can flash what he likes at us. I am the one who says heard, and I said it.', 'Then we will carry it together.'], ['You were under fire', 'I have been under fire before. I have never once rounded up before.', 'No, you have not.']]],
      ['Perr Voss', 'I heard it from the desk and knew at once. The handset was on Alis’s side of the table, and I was not allowed to touch it, so I asked her for it. Very politely.', 'You were grounded. I brought you to her.', { perr: 'open' }],
      ['Perr Voss', 'He used what I kept. If we had changed the answer the morning I told you, he would have had nothing to copy. I did not want to be asked why, and that is all it was, and it was enough to lose him.', 'I kept it with you.', { perr: 'kept' }],
      ['Alis Denn', 'I signed him out this morning. He was fit, by the book. I want it understood that doing it properly did not save him.', 'Understood.', { roster: 'rested' }],
      ['Alis Denn', 'He had not slept. You said anyone who says yes flies, and I let you, and he said yes before you had finished the question. I will not tell you that is why. I cannot tell you it is not.', 'Neither can I.', { roster: 'willing' }],
      ['Mera Pacht', 'He left these on the dash. Pear drops. There is one green one, wrapped on its own, with your name on the paper.', 'I will keep it.']],
    tin: [['Lio’s tin', [['The tin', 'Boiled sweets, a bunk receipt marked RELET, and a card in round letters. THINGS TO SAY IF QUIET. Here. Still here. Sorry, was busy. Here.', 'Read it to them.'], ['Tova Hern', 'Lio Fenn. Not heard. From tonight I say the name of anyone I have not heard, and I say not heard, and I do not move on until somebody tells me they know.', 'I know.']]]],
    // ------------------------------------------------ chapter 5
    storm: [
      ['Alis Denn', 'Storm front on the approach, and the liner Marigold is inside it with nine hundred and six aboard. Every lamp on the approach is lit, and not one of them is ours. Marrable has called her in, and she is listening.', 'What can she see?'],
      ['Alis Denn', 'Lamps, that is all she can see. She has no reason to doubt any of them. So we switch our sensors off, sit nose to tail on the true lane, and become the lamps. We cannot move. If his boats come, we sit and let them come.', 'Who takes the tail?'],
      ['Alis Denn', 'The tail was Lio’s, so I will bring the tender and sit in it myself. She does not fit the line, and neither do I.', 'We will make room.'],
      ['Tova Hern', 'Heard: Alis. Heard: Mera. Lio Fenn, not heard. I know. I have put that down in the book. Somebody tell me you know it too.', [['I know', 'Thank you. That is one more I can put down.', 'Carry on, then.'], ['We know, Tova', 'That is three of you. I will take it, and I will not like it.', 'Carry on.']]],
      ['Perr Voss', 'Alis has cleared me. She said she would rather have me frightened in front of her than honest in a chair somewhere else. I have changed every answer we use. He does not have these ones.', 'Fly beside me.', { perr: 'open' }],
      ['Perr Voss', 'I told them. This morning, on my own, at the desk. All of it, and that you knew too. Alis was very quiet for a long time, and then she asked which signal he did not have. I should have done it when he was alive.', 'You have done it now.', { perr: 'kept' }],
      ['Alis Denn', 'You knew. I am not going to discuss it tonight. I am going to sit behind you now, and tomorrow I am going to discuss it for a very long time.', 'That is fair.', { perr: 'kept' }],
      ['Alis Denn', 'One rule tonight, and I will not be argued with. Nobody comes who I have not signed. I have signed four of you, and that is the whole number.', 'That is fair enough.', { roster: 'rested' }],
      ['Alis Denn', 'I asked who was willing and every hand went up, even the ones that shook. I have stopped asking that question. Tonight you get the four I would sign, and no more.', 'Then I am glad it is four.', { roster: 'willing' }]],
    liner: [['Alis', 'Marigold has us in sight and she is turning onto our line. Keep your lamps steady and let her crawl down the outside of you like a cat along a rail.']],
    corrin: [
      ['Corrin', 'It is Corrin. Before anyone else gets to tell you, I want to be the one. The tender Brisling was anchored off the Spur with a good lamp on the wrong side of the shoal. Marigold was steering by it. I cut it from the lamp house.'],
      ['Corrin', 'Her skipper lost the shoal in the dark and put her on the rocks. Three aboard. Two got into the boat, and Nan Ostler did not. I knew it was three when I did it. Nine hundred and six against three, and I did the sum before I did the thing.'],
      ['Corrin', 'I did not ask her. There was time to ask, about forty seconds of it. I thought she might say wait, and I did not want to hear the word wait. You should have that too, all of it.']],
    corrinChoice: ['Corrin', 'So. What do you say to me?', [
      ['answered', 'Nine hundred are alive. You still had to ask her', 'You will not let him off', [['Corrin', 'Yes. I had forty seconds and I spent every one of them being sure. Iva would have said it with far fewer words.'], ['Iva', 'I said it shorter.'], ['Corrin', 'I will go and see Nan Ostler’s mother. I do not know what I will say to her. I will not open with the number. Thank you for not being kind about it.']]],
      ['thanked', 'Thank you. Nine hundred people are alive', 'You will not argue with that', [['Corrin', 'Oh. I had braced for the other thing. Thank you. I feel far steadier than a man ought to, ten minutes after. I was rather hoping somebody would mind.'], ['Iva', 'I mind.'], ['Corrin', 'Yes. You do, and you are right to. I will sit with Nan Ostler’s mother tomorrow. Today I think I shall lie down for an hour, and then probably not.']]]]],
    flight: [
      ['Teague Marrable', 'You have your liner. My tender is going out past the last lamp with your section’s signal book aboard. The one your friend drew as a boy, brought up to date. Come and take it, if you are the kind who leaves a line open.', 'Or what?'],
      ['Alis', 'Or you stay where you are. There are twelve small boats behind Marigold that have only our lamps to go by. If you break the line, one of them will not find the way home. If you stay, he lights another lamp next winter, somewhere else.']],
    ending: ['Alis', 'Hold the line, or take him?', [
      ['hold', 'Hold until the last ship is through', 'He gets away with the book', [['Teague Marrable', 'So you keep the line and let me go. Twelve boats, and not one of them yours to chase. Well. I did say I would go and grow beans.'], ['Alis', 'He will not grow a thing. Hold your lamps. Tova, count them in.'], ['Tova', 'Counting. I will say nothing I have not heard.']]],
      ['marrable', 'Break the line and take Marrable', 'One boat may not find the way', [['Alis', 'Then go. I will not say I agree with it. I will say go quickly, and I will try to be two lamps at once.'], ['Tova', 'Gap at three. I am saying gap at three, out loud, so somebody remembers I said it.'], ['Teague Marrable', 'You left them. Well, well. Now you know what it is like to have somewhere else to be.']]]]],
    held: [
      ['Tova', 'Twelve through. Heard: all twelve, each by name, and it took eighteen minutes. Perr says Marrable’s lamp has gone off the plot, and it will not be back tonight.'],
      ['Alis', 'He has the book now, every signal we use. So we draw new ones, from our own seats, and this time nobody keeps the drawings.'],
      ['Mera', 'He would have drowned more than one of them next winter, and he still might. I welded his seven shut. I have not stopped wanting to say that to his face.'],
      ['Alis', 'You did not break formation. Twelve boats will never know there was anything to decide, and I know it, and I will not forget it. Come home.']],
    taken: [
      ['Teague Marrable', 'All right, all right, you have hold of me. Do not put holes in anything, I would like to live long enough to be asked questions. Did you know the one behind you has lost your lamp?', 'Which one?'],
      ['Teague Marrable', 'A little red hauler, the Teal. I watched her go in. I did not light a thing for her. She went looking for a lamp where a lamp ought to have been.', 'Mera, the Teal.'],
      ['Mera', 'Found her. Two aboard, one alive. I will not weld anything for him, and I want that in the record before anything else is.'],
      ['Alis', 'You took him, and he will not light another lamp. I have put two names on the wall this winter because of this wing, and one of them because you left your place. I will not forgive that gap. I will still sign you.']],
    epilogue: [
      ['Alis', 'Marigold is down, with nine hundred and six aboard, as she should be. Kip from Odessa’s shop was on the pier with a torch he did not need, and he would not go home.'],
      ['Corrin', 'I slept. Six hours, straight through, the first night. I woke feeling rather well, and I thought you should know that too. I am not sure I had any right to it.', 'Neither am I, Corrin.', { corrin: 'thanked' }],
      ['Corrin', 'I have not slept. I lie there going over the forty seconds. I am told that is the right way round, for a man like me. It does nothing at all for Nan Ostler.', 'No. It does not.', { corrin: 'answered' }],
      ['Perr', 'Sorry to ask. Did you hear what Corrin did? He is telling everyone. He told the dock cat, too. He does not seem well about it, or he seems very well. I cannot tell which.', 'Which do you hope?', { corrin: 'thanked' }],
      ['Perr', 'Corrin went to see the mother. She shut the door on him. He stood there a long while, and then she opened it again, only to shut it properly. He says that was fair, and he means it.', 'It was fair.', { corrin: 'answered' }],
      ['Tova', 'Last count. Perr, Mera, Alis, lead. Lio Fenn, not heard. Nan Ostler, not heard, and not ours. I am keeping her on the count anyway.', 'Keep them both.'],
      ['Alis', 'There is one chair in the mess that nobody sits in. It is kept for whoever is out late, and the rule is that somebody goes out for them. That includes you.', 'I will be glad of it.']],
  };

  const drop = i => sky('kharuun-orbit', 0, -420 * i, 40 * i, -330 * i);
  return {
    script: T,
    offer: [
      ['Odessa', 'Three ships have gone onto rocks since the New Hope came in. One was carrying filters, same kind those lower decks needed. The outer stations are running through their spares while Zenith holds the next shipment.', 'Who is asking for me?'],
      ['Odessa', 'The Common Passage inspectors can read the wreck reports at every port. They can see the same lamp in all three, but nobody on that watch has a tender to go and look at it.', 'Who has a tender?', { 'cv.ending': 'charter' }],
      ['Odessa', 'Three of the local tables have sent bearings, and none uses the same mark for the turn. Someone has to fly it and show them where the hulls actually went down.', 'Who can fly it?', { 'cv.ending': 'tables' }],
      ['Odessa', 'The compact still guarantees those ships a berth and a repair. The clock is running on that promise, and a berth does a fat lot of good if you stick on a rock two hours out.', 'Who can get them in?', { 'cv.ending': 'service' }],
      ['Odessa', 'The stewards fitted those lamps themselves. Someone has put three wrecks in the complaints book, under the same serial number. The tender should carry a second set of eyes.', 'Whose eyes?', { 'cv.ending': 'stewards' }],
      ['Odessa', 'Halden is still taking ships whose papers are wrong. Bless those desks, but a desk cannot go out in the dark. The freight houses will not pay a rescue wing without a signed agreement.', 'Who will go anyway?', { 'cv.ending': 'open' }],
      ['Odessa', 'Alis Denn, up at the Zenith. She has been retiring since before you were born. She has a tender and four people nobody else would take, and she does not flatter anybody. I told her you might be difficult, and she perked right up.', 'I will go and meet her.']],
    chapters: [
      () => [
        gather('Meet Alis and Lio and check the wreck reports on the Zenith deck', 'space',
          [alis(zen(0), T.alis), doc('Wreck reports', zen(1), T.wreckReports), lio(zen(2), T.lio)]),
        gather('Find Mera Pacht at Cinder Dock, checking a weld for the third time', 'space', [mera(at('space', 'cinder', 0), T.mera)]),
        gather('Find Tova Hern at the Tether Spire, who keeps the count her own way', 'city', [tova(at('city', 'tether', 0), T.tova)]),
        gather('Find Perr Voss in the Anchorage, where he is apologising to a lamp', 'city', [perr(at('city', 'anchorage', 0), T.lampman)]),
        course('Lead the section through Alis’s night course by lamplight', 'space', [sky('space', 1, -300, 0, 0), sky('space', 1, 0, 60, 280), sky('space', 1, 300, 0, 0), sky('space', 1, 0, -40, -280)], { radio: T.lamp, label: 'Next lamp' }),
        ask('A crew hauler is late and your wing is worn out. Decide with Alis who flies', weigh(T.tired, 'roster', T.roster)),
      ],
      () => [
        quiet('Hold still beside Buoy Four and time its flashes with Perr', { zone: 'space', at: sky('space', 2), label: 'Buoy Four', secs: 10, r: 240, radio: ['Perr', 'Lamps out, engines down, and just watch it. Sorry. It is the only way I know how to do this.'], pages: T.late }),
        dogfight('Keep the salvors off Captain Bell’s split hauler while the crew is lifted off', { zone: 'space', at: sky('space', 2, 500, 0, -200), label: 'Split hauler', guard: { type: 'freighter', name: 'Bell’s hauler', hull: 900 }, foes: [['scrapper', 2, 'Salvor']],
          radio: ['Alis', 'They were waiting for her. Somebody knew she would be here. Keep them off the hull, all of you.'], radioWon: ['Tova', 'Clear. Lifting the last of them now, and I can hear them breathing.'] }),
        gather('Hear Captain Bell and Tova’s count on the Zenith deck', 'space', [person('Captain Sudra Bell', zen(1), 'wenna', 0x6a5a50, T.hull)], { extra: [{ name: 'Lio Fenn', at: zen(3), look: 'contact', coat: LIO, pages: [['Lio Fenn', 'Twenty-two people and one dog. Nobody counted the dog, so I did. Nobody else would have.', 'Then you are the only one who counted him.']] }] }),
        gather('Open Buoy Four at Cinder Dock with the Raels, who keep these lanes', 'space', [person('Corrin Rael', at('space', 'cinder', 1), 'tobin', CORRIN, T.raels), thing('Open the buoy’s casing', 'Buoy Four', at('space', 'cinder', 3), T.buoyFour[0][1])], { extra: [{ name: 'Iva Rael', at: at('space', 'cinder', 2), look: 'mirel', coat: IVA, pages: [['Iva Rael', 'He is a good brother. He sleeps badly, so do not give him a reason to sleep well.', 'I will not.']] }] }),
        flyTo('Buoy Nine stopped answering. Find it with the section and the Raels', 'space', sky('space', 3, 0, 40, 250), { label: 'Buoy Nine', r: 220, hold: 2, radio: ['Alis', 'Nine has stopped answering, and it was not on the lane that wrecked anybody. Go and look at it.'], pages: T.sorted }),
        talkCity('odessa', 'Ask Odessa in Halden who would take a buoy apart and sort it by size', T.odessa),
      ],
      () => [
        reachZone('Follow Odessa’s lead: go to Kharuun to hire on with Marrable’s people', 'kharuun'),
        gather('Take Perr’s coaching by the pump at Ashwater before you meet the recruiter', 'kharuun', [perr(at('kharuun', 'ashwater', 0), T.cover)], { extra: [{ name: 'Mera Pacht', at: at('kharuun', 'ashwater', 1), look: 'cobb', coat: MERA, pages: [['Mera Pacht', 'If they ask me to weld anything, I leave. That is in my cover too.', 'Fine.']] }] }),
        gather('Ask Hessa Crane for night work', 'kharuun', [person('Hessa Crane', at('kharuun', 'ashwater', 3), 'rebel', 0x5a3a30, T.crane)]),
        quiet('Stand still while Hessa Crane looks over your hands', { zone: 'kharuun', at: at('kharuun', 'ashwater', 3), label: 'Hessa Crane', foot: true, secs: 6, r: 6, radio: ['Hessa Crane', 'Do not move. People who move are always thinking about something.'], pages: T.hands }),
        tail('Follow Marrable’s tender from orbit to the drop without being seen', { zone: 'kharuun-orbit', name: 'Marrable’s tender', path: [drop(0), drop(1), drop(2)], speed: 30,
          radio: ['Perr', 'There she is. Lamps out. Keep well back, his pilot checks over his shoulder every minute.'], radioWon: ['Perr', 'She has dropped a cell at Irongrave. That is the rock. I know that rock. Sorry, I have heard it spoken of, that is all.'],
          radioSeen: ['Perr', 'He has seen something and he has stopped. Fall back and let him forget he ever saw you.'], radioLost: ['Perr', 'We have lost him. Go back to where he started, and we will try again.'] }),
        gather('Walk the dark side of Marrable’s rock at Irongrave and search it', 'kharuun', [thing('Open the old lamp housing', 'The lamp housing', at('kharuun', 'irongrave', 0), T.housing[0][1]), doc('A lesson slate', at('kharuun', 'irongrave', 2), T.slate[0][1])]),
        fight('Marrable’s hands have come back for the slate. Keep it', { zone: 'kharuun', at: at('kharuun', 'irongrave', 1), label: 'Irongrave', foes: [['thug', 2, 'Wrecker'], ['hookman', 1, 'Wrecker']],
          radio: ['Wrecker', 'That is our old teacher’s slate. Put it down, walk off, and we never saw you here.'], radioWon: ['Mera', 'They knew that housing. One of them started to apologise to it, then thought better of it.'] }),
      ],
      () => [
        gather('Marrable knew Perr’s lamp. Find Perr in the Anchorage', 'city', [perr(at('city', 'anchorage', 0), weigh(T.confess, 'perr', T.perr))]),
        gather('Plan the darkening of Marrable’s seven lamps on the Zenith deck', 'space', [tova(zen(0), T.plan)], { extra: [{ name: 'Lio Fenn', at: zen(2), look: 'contact', coat: LIO, pages: [['Lio Fenn', 'If I go quiet, worry. I am not going to. Just so you know the rule.', 'I know the rule.']] }] }),
        course('Fly the line of false lamps so Mera can weld each shutter on Tova’s count', 'space', [sky('space', 3, -400, 0, 0), sky('space', 3, -150, 60, 280), sky('space', 3, 150, 0, -100), sky('space', 3, 420, -40, 220)], { radio: ['Tova', 'One. Show me your lamps. Heard: Perr. Heard: Mera. Heard: Lio. Heard: lead.'], label: 'False lamp' }),
        dogfight('Marrable’s boats are on the last lamps. Cover Mera’s cutter in the wreck field', { zone: 'space', at: sky('space', 3, 500, 0, -300), label: 'Wreck field', guard: { type: 'shuttle', name: 'Mera’s cutter', hull: 800 }, foes: [['scrapper', 3, 'Wrecker']],
          radio: ['Tova', 'Contacts coming through the old hulls. These are his own wrecks, six of them. Show me lamps as you can.'], radioWon: ['Tova', 'Clear. Heard: Mera. Heard: lead. Lio shows at six. Heard.'] }),
        flyTo('Lio has stopped talking. Search behind the seventh lamp', 'space', sky('space', 3, 650, -60, 300), { label: 'Lio’s boat', r: 200, hold: 2, radio: ['Perr', 'Sorry. Somebody tell me you can see Lio, because I cannot hear him at all.'], pages: T.found }),
        gather('Bring Lio home and hear the count on the Zenith deck', 'space', [tova(zen(1), T.count), doc('Lio’s tin', zen(3), T.tin[0][1])], { extra: [{ name: 'Alis Denn', at: zen(0), look: 'varro', coat: ALIS, pages: [['Alis Denn', 'I have written to his barracks. They asked which Fenn. I told them the one who talked.', 'Send me the address.']] }] }),
      ],
      () => [
        gather('The Marigold is coming into a storm. Gather the section on the Zenith', 'space', [alis(zen(0), T.storm)], { extra: [{ name: 'Mera Pacht', at: zen(2), look: 'cobb', coat: MERA, pages: [['Mera Pacht', 'I have checked the tender’s welds. Twice. Once I would normally do three times. I slept.', 'Good.']] }] }),
        dash('Reach the Marigold before Marrable’s tender does', { zone: 'space', from: sky('space', 0), to: sky('space', 1), secs: 45, label: 'The Marigold', start: 'The pier mark', r: 180,
          radio: ['Tova', 'His tender is already burning toward her. Go, go.'], radioWon: ['Alis', 'You are there first. She has seen your lamp and his, and she is looking at them twice.'], radioLost: ['Tova', 'He got there first, but she has not turned yet. Back to the mark and go again.'] }),
        quiet('Sensors off. Sit nose to tail and be the lane, and do not move', { zone: 'space', at: sky('space', 1, 0, 0, -200), label: 'Your place in the line', secs: 12, r: 240, radio: ['Alis', 'Sensors off. Lamps up. Nobody moves, and nobody talks unless they have to. Short, short, long, and wait.'], pages: T.liner }),
        escort('Walk the Marigold down the line while Marrable’s boats come for your lamps', { zone: 'space', from: sky('space', 1), to: sky('space', 0), ship: { type: 'freighter', name: 'The Marigold', scale: 1.7, hull: 1800, shield: 400 }, speed: 30, label: 'The Marigold',
          waves: [[.25, [['scrapper', 2, 'Wrecker']], ['Tova', 'Two boats on the left. Lead, you are the only one free to move, so move.']], [.6, [['scrapper', 2, 'Wrecker']], ['Mera', 'Two more. I will not weld for you, Teague. Put that down somewhere and think about it.']]],
          radio: { start: ['Alis', 'Here she comes, nine hundred and six of them. Ride beside her and do not let go.'], hurt: ['Alis', 'Marigold is holed aft, but she is still steering. Get them off her.'], lost: ['Alis', 'She has stopped. Back to your place. We take it again from the top.'], won: ['Tova', 'Marigold is past the last lamp. Heard: her captain, and she is shouting.'] } }),
        ask('Corrin is calling, and Marrable is running. Answer them both', next => speak(T.corrin, () => decide('corrin', T.corrinChoice, () => speak(T.flight, () => decide('ending', T.ending, next))))),
        fork(() => (K.picked('ending') === 'marrable'
          ? duel('Run down Teague Marrable’s tender past the last lamp', { zone: 'space', at: sky('space', 4), foe: { name: 'Teague Marrable', ship: 'scrapper', hull: 260, shield: 90, yield: .35 }, radio: ['Teague Marrable', 'Past the last lamp it is only us. Nobody is watching which way you turn now.'], radioLow: ['Teague Marrable', 'Enough. I am striking. Stop.'],
            pages: next => speak([...T.taken, ...T.epilogue], next) })
          : quiet('Hold your lamp until the last small boat is through', { zone: 'space', at: sky('space', 1, 0, 0, -200), label: 'Your place in the line', secs: 12, r: 240, radio: ['Alis', 'Twelve of them, all small and all slow. Do not move an inch.'], pages: next => speak([...T.held, ...T.epilogue], next) }))),
      ],
    ],
    endings: { hold: 'The line held', marrable: 'Marrable, and one gap' },
    log: [
      [['Joined Lantern Section: Alis, Perr, Mera, Tova and Lio. On the first night, only those Alis would sign went out.', { roster: 'rested' }], ['Joined Lantern Section: Alis, Perr, Mera, Tova and Lio. On the first night, everyone who said yes went out.', { roster: 'willing' }]],
      'Buoy Four was set to flash a fraction late, and only Perr saw. Corrin Rael says someone has to be willing; Iva says ask them first. Buoy Nine was taken apart and sorted by size.',
      'Hired on with Marrable’s people and followed his tender to Irongrave. Mera’s welds were sound. Marrable told me his reason, and denied the sorted buoy.',
      [['Perr learnt from Marrable. He told the section and Alis grounded him. Lio Fenn was lost when a false lamp answered for him.', { perr: 'open' }], ['Perr learnt from Marrable. I kept it. Lio Fenn was lost when a false lamp answered for him with a signal we never changed.', { perr: 'kept' }]],
      [['The Marigold came in on our lamps. Corrin told me he darkened a tender to turn her, three aboard, one dead. I held the line. Marrable got away with the signal book.', { ending: 'hold' }], ['The Marigold came in on our lamps. Corrin told me he darkened a tender to turn her, three aboard, one dead. I broke the line and took Marrable. The Teal lost one.', { ending: 'marrable' }]],
    ],
    greets: {
      odessa: [['Alis says you held your place. Kip has drawn the whole line on my wall, every lamp of it. I am pretending to be annoyed about the paint.', { ending: 'hold' }], ['Kip asked whether you left the line. I said yes. Then he asked who the Teal was, and I did not know. I wish I had known.', { ending: 'marrable' }]],
      brannik: 'The table by the door is kept for whoever is late. Your people asked me to. I said I do not do reservations, and then I went and did one.',
      hob: 'The outer stations got their filters after all. Somebody up there is asking after your name. I gave them your tab, and I hope you can stand the company.',
      jinx: [['That Corrin fellow told me about the tender while he was buying wicks. I never asked. He seemed remarkably rested, for a man who had just done that.', { corrin: 'thanked' }], ['That Corrin fellow asked me how you tell someone their daughter is dead. I sell parts, I am no use at it. I told him to go anyway.', { corrin: 'answered' }]],
      deke: [['Heard your lot sat still while boats came at them. I could not. I would have gone for him. Do not tell anyone.', { ending: 'hold' }], ['Heard you went for him. I would have. I also heard about the gap. Nobody ever tells you about the gap.', { ending: 'marrable' }]],
    },
    bonds: {
      roster: { rested: [['sg-alis', 15], ['sg-tova', 5]], willing: [['sg-alis', -10], ['sg-mera', 5]] },
      perr: { open: [['sg-alis', 15], ['sg-perr', 10]], kept: [['sg-perr', 25], ['sg-alis', -10]] },
      corrin: { answered: [['sg-iva', 20], ['sg-corrin', 10]], thanked: [['sg-corrin', 20], ['sg-iva', -10]] },
      ending: { hold: [['sg-tova', 20], ['sg-mera', -5]], marrable: [['sg-mera', 20], ['sg-alis', -20]] },
    },
  };
};
