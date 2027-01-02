// A Different Medium: book V of the Long Lane (docs/GALACTIC_SAGA.md). The Lull arrive. They read a thing by taking it apart and
// setting it out by size, and a person is only a disturbance to them until that person stops. Picks: whether Sceld flies,
// what to do with Ro Senal’s grief, whether to wait for Corrin, and how the reach answers the next visit.
import { WATERLINE_OPERATION } from './waterline-fleet.js';

// A signed receipt releases one relief pilot from Ashwater. Read the operation's
// save record without enrolling the player, taking its aircraft or paying it again.
export function musterRelief(flags) {
  const record = flags?.militaryOperations?.[WATERLINE_OPERATION];
  if (!record?.ended || record.winner !== 'kindling') return;
  if (record.settlement === 'public') return {
    briefing: 'Roun sent a relief pilot. She pinned the Waterline’s public receipt beside the sortie board. She says every ferry on this watch will get a time and a place to land, in ink.',
    ship: 'Waterline Relief One',
  };
  if (record.settlement === 'witnesses') return {
    briefing: 'One of the pilots who carried the witnessed Waterline receipt has come up from Ashwater. She asked where to put the names so the families could find them. I gave her the seat next to my own.',
    ship: 'Waterline Witness Flight',
  };
  if (record.settlement === 'partial') return {
    briefing: 'Ashwater sent its partial convoy report. They need every airframe they have left on that watch. They asked what we needed. I said, let us borrow your way of counting the crews.',
  };
}

export default K => {
  const { G, at, sky, off, still, speak, person, doc, thing, weigh, decide, picked, talkCity, gather, ask, flyTo, reachZone, course, tail, escort, quiet, hold, dogfight, dash, duel, fork } = K;
  const who = (name, look, coat) => (place, run) => person(name, place, look, coat, run);
  const by = (name, look, coat) => (place, pages) => ({ name, at: place, look, coat, pages });
  const TAVRI = ['Tavri Elt', 'mara', 0x4a5a78], RO = ['Ro Senal', 'cassius', 0x3a3a3a], IMKA = ['Imka Rool', 'brisk', 0x9a8a5a], SCELD = ['Marshal Sceld', 'anwe', 0x2f4560];
  const HARR = ['Harr Pell', 'ossel', 0x3f4f68], PERR = ['Perr Voss', 'rusk', 0x4a6078], CORRIN = ['Corrin Rael', 'tobin', 0x5f6b7a], IVA = ['Iva Rael', 'mirel', 0x3f6f73];
  const tavri = who(...TAVRI), ro = who(...RO), imka = who(...IMKA), sceld = who(...SCELD), harr = who(...HARR), corrin = who(...CORRIN), iva = who(...IVA);
  const tallow = i => at('space', 'tallow-transfer', i), ward = i => at('city', 'ward', i), isle = i => at('habes', 'quiet-isle', i), quay = i => at('city', 'anchorage', i);
  const yard = i => at('space', 'meridian', i), rooms = i => at('space', 'patience', i), deck = i => at('space', 'zenith', i);
  // something large and unhurried hanging beyond a mark
  const vast = (place, name, scale = 3) => b => { const e = still(b, 'barge', off(place(), 0, 120, -520), name); if (e) e.group.scale.setScalar(scale); };

  const T = {
    // ------------------------------------------------ chapter 1
    odessa: [
      ['Odessa', 'Sit by the bench and listen. This is Carrick Deep’s own tape, outer station, sixty-one aboard. That is the evening bulletin, a man with a lovely voice reading out filter prices. Now listen to what comes after.'],
      ['Odessa', 'An hour and four minutes of nothing. Not hiss, not static. Nothing at all. Kip put his ear to the speaker and then asked me whether he had gone deaf.', [['You have heard this before', 'In a way. Twelve seconds of it, off the New Hope. I kept a copy because it annoyed me.', 'It was longer this time.'], ['Could the tape be faulty?', 'The spool turned the whole hour. I watched the counter. A machine working perfectly, recording almost nothing.', 'Then it is real.']]],
      ['Odessa', 'Your rescue section has the call. Harr Pell, who came over from the Marshal’s fleet, and Perr, your lamp boy, are already out there. Harr Pell does not send “come quickly”. She sent it twice. Go on, go.', 'Going. Tell them I am coming.']],
    rows: [
      ['Harr Pell', 'Report, in order. Carrick Deep is not wrecked. Plates first, forty metres to two, in a line. Then pipes. Then chairs. Then spoons. The rows run for three kilometres. I have checked the order twice.'],
      ['Perr Voss', 'It is Buoy Nine. Sorry. It is Buoy Nine, with sixty-one people in it. Marrable said the buoy was not his, and everyone enjoyed not believing him.', 'He was telling the truth.'],
      ['Harr Pell', 'Mr Voss has apologised to the debris, twice. I have stopped writing it down.', 'He does that. It is one of his better habits.']],
    stop: [
      ['Imka Rool', 'Is that a boat? Listen, boat. Stop. Do not come closer, do not wave, and above all do not be helpful. It only tidies things that move. Cold your drive and sit on your hands.'],
      ['Harr Pell', 'Who is this, please?'],
      ['Imka Rool', 'Imka Rool, cook. I am standing in a galley with no galley round it. There is something going past your left side that is bigger than my whole life. Stay stopped.', 'Staying put. I promise.']],
    passedBy: [
      ['Imka Rool', 'Good. It has gone on. It went round you as if you were a post.'],
      ['Perr Voss', 'What was it? I looked straight at it, and I still cannot say what shape it was. Like water with the lights behind it. Slow, very slow.'],
      ['Harr Pell', 'Report: unknown. I will leave that line short. There are salvage boats coming in on the far side of the rows, burning hard.', 'They will bring it back.']],
    tavri: [
      ['Tavri Elt', 'Tavri Elt, materials. The others are calling it the Lull, for the quiet on your tape. I was in corridor C when the wall was removed. Removed. The bolts went first, in order of diameter. I had a suit on. I could not make my legs work, so I stood there.', 'How long?'],
      ['Tavri Elt', 'Four hours and eleven minutes. It came within an arm. It took the torch out of my hand and set it with the other torches. It did not take the hand. I moved my eyes. It did not mind the eyes. When it moved on I shut myself in a cabin and wrote down the times.', [['That was brave', 'No. Please write down that it was not. I was so frightened I could not fall over. If you call it brave, someone will ask me to do it again.', 'They may anyway.'], ['What did it do at the end?', 'It put a space in the row beside me. Empty. My width. Then it waited. I have thought about nothing else. I think that was a place, and I was being offered it.', 'Or asked about it.']]],
      ['Tavri Elt', 'People who ran were opened like the pipes. It was not cruel. I measured the cuts afterwards. It was extremely careful. It did not know there was anything in them that could mind.', 'I will remember that.']],
    imka: [
      ['Imka Rool', 'You made a racket out there with those salvors, and it came back to tidy up. A lovely reason, I suppose.', 'I made it worse.'],
      ['Imka Rool', 'Three pot-washers. Aro, Benet, little Sim. I told their mothers they would learn a trade and be home for the thaw.'],
      ['Imka Rool', 'Do you know where they were? Cold store. All three, stood among the hams, not daring to breathe because I had told them what I would do if they touched anything. Saved by my temper, for once.', [['Are they hurt?', 'Frost on Sim’s ears. He is very pleased about it. He thinks it is a medal.', 'Good.'], ['What now?', 'Now I get them home. Three of them, on a boat that stays in one piece. I am not fussy about anything else.', 'I will help.']]]],
    pots: [['The cold store door', [['Aro', 'Are we allowed to move yet? Cook said on no account.'], ['Benet', 'Sim sneezed at about the second hour, and we have all been very angry with him since.'], ['Sim', 'It did not mind a sneeze. It minded Mr Tuck running. Where is Mr Tuck?', 'I am sorry.']]]],
    roll: [['The roll of Carrick Deep', [['The roll', 'SIXTY-ONE. Forty-four taken off. Seventeen not. Set against two of the seventeen, in a good round hand: Senal, Ysa. Senal, Tam, aged seven.', 'Who is Senal?']]]],
    roFirst: [
      ['Ro Senal', 'I read the bulletin. That was my voice on your tape. I was at the relay, twenty minutes off, telling my own house what filters cost.'],
      ['Ro Senal', 'Ysa set the table before it came. It is still set. I mean it is all there. Three plates, three cups, in a row with every other plate on the station.', [['I am so sorry', 'Thank you. People will say that, and then they will say it was nobody’s fault. Do not say the second half.', 'I will not.'], ['Stay with the others tonight', 'I have a house to go back to. It is very quiet. I expect I will think.', 'Think near people.']]],
      ['Ro Senal', 'Somebody did this. Or something. I would like to be there when it finds out that it did.', 'Get some sleep, Ro.']],
    // ------------------------------------------------ chapter 2
    quellan: [
      ['Envoy Quellan', 'You want the Marshal. She is held in the Quiet Ward for the ports she emptied. I put in a request that she be kept somewhere with a window. She has asked for nothing but newspapers.'],
      ['Envoy Quellan', 'She read one item about Carrick Deep and asked the warder for a pen. Then she gave it back, unused. Here is your pass. I should like to be told what she says, if it is bearable.', 'I will tell you.']],
    file: [['An old inquiry', [['The finding', 'ONDRY LANDING, twenty-two years past. Port lost with 1,109 persons. Captain O. Sceld, harbour command, reports the port “taken apart”. No damage consistent with attack. Finding: salvors, after a failure of the air plant. The captain’s account is noted.', 'Noted.']]]],
    marshal: [
      ['Marshal Sceld', 'You have the face of someone who has seen the rows. Sit down. I will tell you in order, which is a habit I caught from Commander Pell.'],
      ['Marshal Sceld', 'You asked me about the thousandth night and got an answer that was not sufficient. You asked what I was early for and got none. I will answer now, because it has stopped being a matter of whether I am believed.', 'Then tell me. I would like to know.'],
      ['Marshal Sceld', 'I had a harbour at Ondry Landing. Four times the port tape went blank. Twelve seconds, a minute, six, twenty. I asked them to leave. They held a meeting. I was a captain, and I obeyed the meeting.'],
      ['Marshal Sceld', 'Thirty-one came with me. They were the ones who did not wait for the result. I came back and found one thousand one hundred and nine people and their spoons, arranged.', [['And nobody believed you', 'They believed the port was gone. They did not believe it was gone like that. There is no word for it that does not sound like a woman who has lost her mind and a harbour.', 'So you never waited again.'], ['You could have told people since', 'I told two admiralties and a bishop. After the bishop I stopped saying and started moving people. It was quicker.', 'Without asking them.']]],
      ['Marshal Sceld', 'At the Zenith you thanked me for my beds, and I asked whether the spool had kept turning. It had. So the silence was not your machine failing. I went home and ordered nine thousand more blankets.', 'That was why.', { 'cv.sceld': 'thanked' }],
      ['Marshal Sceld', 'At the Zenith you refused my beds, and I still asked whether the spool had kept turning. It had. So something had looked at two hundred and thirteen people and gone on. I did not expect it to go on twice.', 'That was why.', { 'cv.sceld': 'refused' }],
      ['Marshal Sceld', 'Your Observer published her record whole. I read it with my breakfast. Twelve seconds, not accounted for. It was the first time in twenty-two years anyone had written the thing down where I could put my finger on it.', 'She does not guess.', { 'cv.elyndra': 'open' }],
      ['Marshal Sceld', 'Your Observer sealed the bearing until a named day. The silence she left in the open: not accounted for, with a line under it. I had waited twenty years for somebody to draw that line.', 'She does not guess.', { 'cv.elyndra': 'sealed' }],
      ['Marshal Sceld', 'I do not know what it is. If you have someone who says it is the Hush, ask them what they measured. I have had twenty-two years, and I have measured nothing but rows.', 'Then we will measure.']],
    wardVisit: [
      ['Harr Pell', 'Visiting, one quarter hour. I have brought her the bread she likes. I am not her officer. I want that clear before the bread.', 'It is clear.'],
      ['Harr Pell', 'I told her to her face what I thought, and she heard me through. It turns out I can be angry with someone and still want her fed.', 'That is allowed.', { 'fleet.harr': 'asked' }],
      ['Harr Pell', 'You told me to come over, and I came. I am still working out which parts of it were me. Bringing bread is me. I checked.', 'Good. Keep checking.', { 'fleet.harr': 'told' }]],
    ondry: [
      ['Tavri Elt', 'I would like it recorded that I did not wish to come. Now. These rows have drifted for twenty-two years, and they are still rows.'],
      ['Tavri Elt', 'Largest first, as at Carrick. But look at what was opened before anything. The drive cores. Then the lamps. Then everything with a motor, down to a shaving brush. It takes what is loudest first.'],
      ['Perr Voss', 'So a lamp is shouting.'],
      ['Tavri Elt', 'A lamp, an engine, a person running. To it, those are one kind of thing: disturbance. It tidies disturbance. Then it sorts what is left to see what it was.', [['So it is trying to read us', 'I think so. I will go that far. It takes a thing apart to find out what it says.', 'And we say nothing.'], ['Does it hate us?', 'I have looked for any cut that was rougher than it needed. There is none. In more than eleven hundred dead there is not one.', 'That is almost worse.']]],
      ['Marshal Sceld', 'On the channel, by the warder’s leave. She is right. I searched those rows for a single thing done in temper. I wished very much to find one.', 'I understand.']],
    sceldAsk: [
      ['Marshal Sceld', 'You have seen Ondry, so you know I am not mad. There will be a large visit. They come further in each time. Somebody has to move perhaps two thousand ships to where they can all go quiet at once.'],
      ['Marshal Sceld', 'I can do that. There is no one living who has moved more. I will not promise to ask every one of them first. I will promise not to lie to any of them. Or you may keep me here, and I will answer what I am asked.'],
      ['Harr Pell', 'For the record, a thousand nights. Camp four still has people in it asking the month.', 'I have not forgotten.'],
      ['Harr Pell', 'The gate at Osset’s relay stayed up, and people chose. She saw that. Whether it took, I cannot report.', 'Nor can I, I am afraid.', { 'fleet.ending': 'open' }],
      ['Harr Pell', 'The gate at Osset’s relay was welded, and two died of it, and she sent their families letters from a cell. Unasked. I censor them. They are good letters.', 'That is something.', { 'fleet.ending': 'welded' }]],
    sceld: ['Marshal Sceld', 'Say what you think. I will not argue for either of them; I have had my turn at arguing.', [
      ['freed', 'Fly. Move the fleet, under Pell’s countersign', 'The best hand for it, and the one who keeps gates shut', [['Marshal Sceld', 'Under Commander Pell’s countersign. So that each order can be refused by someone who knows how I give them. Yes. I would have asked for that, if I had thought of it.'], ['Harr Pell', 'I will countersign in order. I will not countersign anything with a lock on it.'], ['Orim Day', 'On the relay. I hear she is out. My girl asked if we have to go in a ramp again. I said I would ask someone. Who do I ask?', 'Ask Harr Pell.']]],
      ['held', 'Stay here. Dictate, and others will carry it out', 'No more camps, and a slower fleet', [['Marshal Sceld', 'Yes. That is reasonable. A person who has done what I did should be asked questions through a door for a while. It will cost you about a day in four.'], ['Harr Pell', 'A day in four is a number. I want it said aloud that some ships will be late who would not have been.', 'I have heard it.'], ['Marshal Sceld', 'Then take the pen. No. You hold it, and I will talk. Largest hulls first is wrong. Start with the frightened ones.']]]]],
    flown: ['Marshal Sceld', 'You let me out, and you are flying beside me. That is how it should be done. Watch me. If I shut a door on somebody, say so.'],
    charted: ['Marshal Sceld', 'Survey line, as dictated. Four anchorages where a great many ships could lie cold and not drift into each other. I chose them years ago. I never dared tell anyone what they were for.'],
    // ------------------------------------------------ chapter 3
    lesson: [
      ['Tavri Elt', 'Quiet Isle, because the ground does not hum. Three things. Nothing running. Nothing lit. Then you, and you are the hard one: no weight shifting, no hands. Breathing seems to pass. I am not certain. I hope.'],
      ['Tavri Elt', 'And it must be a stop, not only an absence. A rock is absent. You move, then you stop, where it can see you do it. That is the word. I think it is the only one we have.', [['Are you all right?', 'No. My mouth tastes of metal. Each time I practise I am in corridor C. I would like, very much, to teach somebody and then stop being needed.', 'Teach me, then.'], ['What is the second word?', 'I have not got one. Do not hurry me into a second word. A wrong one might mean please dismantle.', 'One word, then.']]]],
    classTaken: [
      ['Corrin Rael', 'Asthe’s class helps with this, you know. You must have found that. I stop, and there is nothing tugging. No second thoughts fidgeting.', 'I did find that, yes.', { 'school.class': 'took' }],
      ['Corrin Rael', 'You did not take Asthe’s lesson, did you? I can see you thinking while you stand. It shows in your shoulders. I mean that kindly. It used to show in mine.', 'I like my thinking.', { 'school.class': 'refused' }],
      ['Iva Rael', 'He stands like a post now. He used to fidget. I used to tell him off.'],
      ['Corrin Rael', 'You see, she misses being annoyed. Watch this. I am very good.', 'Show me.']],
    rested: [
      ['Tavri Elt', 'Seven minutes. Mr Rael, you may stop. Mr Rael. Stop stopping.'],
      ['Corrin Rael', 'Oh. Is that all it was? That was lovely. I have not rested like that since I was a boy. Nothing to decide at all.', [['You were gone a long way', 'I was exactly here. That was the point of it. Do not look like my sister.', 'She has a reason.'], ['Did you hear us calling?', 'I heard. It did not seem to want anything of me. So few things do not.', 'Stay with us.']]],
      ['Iva Rael', 'You did not blink.'],
      ['Corrin Rael', 'Didn’t I? Well. Nobody was hurt by it.'],
      ['Iva Rael', 'I counted. I do not count.']],
    grazing: [
      ['Tavri Elt', 'There. One, alone, going over an old lamp platform. Do not light anything. Follow on what speed you have. When it turns to look, you are a stone.'],
      ['Tavri Elt', 'I am going to talk quietly the whole way, for my sake, not yours.', 'Then talk, Tavri. I am listening.']],
    answer: [
      ['Tavri Elt', 'It has seen the drive go out. It is coming. Do not correct the drift. Let the nose wander. Oh, it is very near.'],
      ['Tavri Elt', 'It has set something down. A row. Look: bolt, bolt, washer. Then a gap the size of this cutter. It is the same gap. It is asking if we are one of those who belong in a place.'],
      ['Tavri Elt', 'Now I will move one arm, once, and stop. ...It has moved one plate. And stopped. It stopped for as long as I did. To the tenth of a second. That was not an accident.', [['What did you say to it?', 'As near as I can tell: here. And it said: here. I am going to cry inside a helmet, which is a technical problem.', 'You did it.'], ['Can you do it again?', 'Yes. Unfortunately. Anyone could. That is what I wanted to know: it need not be me.', 'Then we teach it.']]],
      ['Corrin Rael', 'It waited for you. Did you see? Something that size, and it waited to be told. I should very much like a longer conversation with it.', 'Not today, Corrin.']],
    after3: [
      ['Iva Rael', 'He slept the whole night after the isle. He woke up and asked what was for breakfast.'],
      ['Iva Rael', 'He has not asked that in ages.', [['Is that not good?', 'He looks well. He hasn’t got the lane in his face. He put it down somewhere out there and did not miss it.', 'We will watch him.'], ['Talk to him', 'I did. He agreed with everything. Very gently.', 'That is not like him.']]],
      ['Iva Rael', 'He darkened the tender and you made him answer for it. He answered. Make him answer for this.', 'I will try.', { 'lanterns.corrin': 'answered' }],
      ['Iva Rael', 'He darkened the tender and you thanked him. He told me he sleeps on that. Do not thank him for standing still.', 'I will not.', { 'lanterns.corrin': 'thanked' }]],
    corrinAfter: [
      ['Corrin Rael', 'You should not mind about me. For once I am the one who is not worrying. I had all of it: the Ferry lane, Nan Ostler, the gate at the relay. It simply was not loud.'],
      ['Corrin Rael', 'You count things now. I have watched you. I do not say it to tease; it is rather good to have company.', 'Someone has to.', { lean: 'counts' }],
      ['Corrin Rael', 'You ask everyone first. I have watched you. I wonder what you will do when there is nobody awake to ask.', 'Wake them.', { lean: 'asks' }],
      ['Corrin Rael', 'At the relay I said nineteen days of flour. I said I counted them so that Iva would not have to. It is easier, you know, not counting. I had no idea.', 'Count with us a bit longer.']],
    // ------------------------------------------------ chapter 4
    speech: [
      ['Ro Senal', 'You all know my voice. You had your filter prices from it. So I will give you a price. Seventeen at Carrick Deep. It took my family to pieces very carefully.'],
      ['Ro Senal', 'There are people who want to learn its manners. It does not know we were there. So I will make sure that it finds out. Who has a gun and a boat?'],
      ['Iva Rael', 'Look at them. Half that quay has an empty chair in it now. He is giving them something to do with their hands.'],
      ['Corrin Rael', 'He is very good. He believes every word, that is why. I believed him for a full minute.', [['What would stop him?', 'Tavri’s numbers. That they go slowest when they are reading, and that a ship that fires is the loudest thing in the sky. He will take the first half and leave the second.', 'Then give him both.'], ['Is he wrong to be angry?', 'No. I do not think anger is wrong. I think it is very loud.', 'Very.']]]],
    muster: [
      ['Imka Rool', 'They signed on. My three. Loaders, on his second gunship, at a man’s wage. Aro says for Mr Tuck. Benet says for the money. Sim says he likes the hat.', 'They are children.'],
      ['Imka Rool', 'Sim is fifteen and Ro is taking anyone who can lift. I shouted. It did not work on them, it only works on soup. Get them off that boat before it goes anywhere, would you?', [['I will ask them', 'Ask. They will say no to me because I am me. They might say something else to you.', 'I will try.'], ['I will ask Ro', 'He is polite. He will say they chose. He is right, and they chose it out of a bulletin voice.', 'I will ask anyway.']]]],
    sunday: [
      ['Harr Pell', 'I am writing. It is not Sunday. I am writing early, in case Sunday is busy. To somebody at school.', 'Say hello from me.'],
      ['Perr Voss', 'Sorry. I will take it to the mail boat. I will not read it. I will just hold it by the edges.'],
      ['Harr Pell', 'He has put a new wick in my cabin lamp without being asked, and then asked whether that was all right. In that order. I am working out what I think.', [['What do you think?', 'I think I left it lit. That is as far as the report goes.', 'Far enough.'], ['He asked, though', 'He did. After. He is learning. So am I; I thanked him.', 'Good.']]],
      ['Perr Voss', 'I told them all where I learnt lamps, and she was not there for it. So I told her again. She wrote it down and then crossed it out.', 'She would.', { 'lanterns.perr': 'open' }],
      ['Perr Voss', 'I told her where I learnt lamps. All of it. It is easier the second time than the first, and the first was a lamp too late.', 'It is.', { 'lanterns.perr': 'kept' }]],
    table: [['The gunnery table', [['The table', 'THEY ARE SLOWEST WHILE READING. Open fire at the fourth second of any pause. Figures from the log of T. Elt. Under it in pencil: the whole muster, all guns, on my word.', 'All two thousand ships.'], ['Tavri Elt', 'Those are my pauses. If two thousand ships fire in one, there will be two thousand loud things. It will not feel attacked. It will simply have a great deal to tidy.', 'All of it.']]]],
    logroom: [
      ['Tavri Elt', 'I will not give them the rest of the log. I will not stop so that somebody can shoot what stops with me. It is the one thing I have said to it, and I did not say it as a trick.'],
      ['Tavri Elt', 'They are coming to take it. I am going to lock myself in and shake. I would appreciate someone on the other side of the door.', 'I am on it.']],
    held4: ['Volunteer', 'All right, she can keep her book. You did not have to stand there all that while.'],
    house: [['The kitchen wall', [['The wall', 'Pencil marks in a column, with dates. TAM, 3. TAM, 4. TAM, 5 AND A HALF. The wall panel has been cut out of the row at Carrick Deep and brought here, and screwed up very straight.', 'Go in gently.']]]],
    grief: [
      ['Ro Senal', 'I brought the wall home. There is nothing else in here you could call a house. Sit down if you can find where.'],
      ['Ro Senal', 'She said bring bread. It was the last thing on the relay. I said yes, yes, and started the bulletin. I have bread. I have had it nine days.', 'Nine days.'],
      ['Ro Senal', 'You are here to tell me that it did not mean it. I know. Tavri showed me the cuts. It meant nothing at all. I cannot stand that. Give me one that meant it.']],
    senal: ['Ro Senal', 'Well? You flew through her rows. What have you got for me?', [
      ['mourned', 'Mourn them with him. Say their names, eat the bread', 'He holds his fire once, and keeps his fleet', [['Ro Senal', 'Ysa. Tam. No. Say them slower. Ysa Senal. She could not whistle and would not stop trying. Tam was afraid of the drain.'], ['Ro Senal', 'The bread is like a brick. You are actually eating it. All right. All right. One passage. I will lie cold with the rest, because she would have wanted the neighbours’ children to get through. One.'], ['Imka Rool', 'I heard you were with him till morning. He sent my three back with their hats. He said a house should not be empty if it can be helped.', 'He said that?']]],
      ['refused', 'Refuse him. His war will kill every ship there', 'True, said to his face, and he goes on without you', [['Ro Senal', 'You said no to my face. Good. Most of them say yes and go to bed. I have her log from the yard copies; I do not need her. I have learnt her word very well. I will use it once.'], ['Ro Senal', 'I am not a fool. I will not fire from among the ferries. I will take those who are with me to the flank. Seven hulls. Nobody has to come who has not heard you out.'], ['Imka Rool', 'He would not take my three after that. Said if it goes the way you say, he will not have boys aboard. Then he went.', 'So he did hear.']]]]],
    koll: [['Gunner Koll', 'Enough. My drive is shot and my hands will not stop. You want to know why. My sister was on Carrick. He read her name so beautifully.', 'I know he did.']],
    kollAsked: [['Gunner Koll', 'I saw your lamp and throttled down. He asked me to hold, and I went anyway, to see if I could. I cannot say it is obedience. I am tired.', 'Come in.']],
    afterWar: [
      ['Tavri Elt', 'They have turned toward the noise we just made. I had the muster six days ahead of them. It is four now. I am sorry to be exact.', 'Four days.'],
      ['Ro Senal', 'That was mine. She went without my word and it was still mine. I taught her to feel it and did not teach her to wait. One passage. I gave it, and it stands.', 'Keep it.', { senal: 'mourned' }],
      ['Ro Senal', 'You have stopped one of mine. There are seven more who will not be stopped by being chased. I will see you at the passage.', 'I will see you there.', { senal: 'refused' }],
      ['Tavri Elt', 'Is it the Hush? Someone on the quay asked me that. I do not know. I have measured these. I have not measured that. I will not guess so that somebody feels better.', 'Say you do not know.']],
    // ------------------------------------------------ chapter 5
    brief: [
      ['Tavri Elt', 'Two thousand three hundred ships. At the first of them, every drive out, every lamp out, everyone sat down. It may take five hours. One burn marks a hull as debris, and the people in it with it.'],
      ['Marshal Sceld', 'I have them in forty-one blocks. Each block can see one other, so nobody believes he is the last one left. That was the thing about Ondry. People moved because they felt alone.', 'Good.', { sceld: 'freed' }],
      ['Marshal Sceld', 'By wire from the Ward. My blocks are drawn. The people carrying them out are slower than I would be and kinder than I was. Sixty ships are still under way. Someone will have to fetch the last.', 'We will.', { sceld: 'held' }],
      ['Harr Pell', 'Order of reporting. Each block reports cold to me by lamp, then puts out the lamp. After that nobody reports. I have written that down, because I find it very hard.'],
      ['Harr Pell', 'If I stop halfway through, Perr, say something.'],
      ['Perr Voss', 'I will. Sorry. I will say something about lamps.']],
    briefSides: [['Imka Rool', 'Aro and Benet are sat on a sack in the Zenith galley. Sim is on the late ferry, because he went back for the hat. That is the Kind Anne, ninety aboard, and my hat-wearing idiot. Bring him in.', 'I will.']],
    cold: [
      ['Harr Pell', 'Last lamp report. Forty-one blocks cold. Out.'],
      ['Tavri Elt', 'Here they are. Do not count them. Look at one rivet and keep looking. They are going between the ships. Very slowly. They have stopped at us.']],
    burnMourned: [
      ['Tova Hern', 'The tug Amiable has lit her drive. One burn. I heard her skipper say, it is looking at me. Two aboard.', null, { senal: 'mourned' }],
      ['Ro Senal', 'I have her in my sights and I could reach whatever is on her. I am sitting on my hands. I am saying Ysa. I am saying Tam.', null, { senal: 'mourned' }],
      ['Tova Hern', 'Heard nothing further from Amiable. She is in a row. I will say both names when I may.', null, { senal: 'mourned' }],
      ['Tova Hern', 'Senal’s flank has fired. His gunship Answer is burning her drives to get clear. Nine aboard. The others have stopped. Ro has stopped them.', null, { senal: 'refused' }],
      ['Ro Senal', 'Cold. All of you, cold. Leave her. I said leave her. I have never said that before.', null, { senal: 'refused' }],
      ['Tova Hern', 'Heard nothing further from Answer. She is in a row. Nine names. I will say them when I may.', null, { senal: 'refused' }]],
    turning: [
      ['Tavri Elt', 'The burn has woken them. They are not going on. They are going back along the blocks and looking harder. If they open one hull, somebody will move, and then everybody.'],
      ['Corrin Rael', 'Pilot. Short band, only us. I have the lamp tender Second Wick off the end of the line, nobody aboard but me. Every lamp she has, and a full tank.'],
      ['Corrin Rael', 'The loudest thing in the sky, going the other way. I have worked it out. It is one. I know you dislike it when I have worked it out.'],
      ['Corrin Rael', 'So I am telling you first. You see, I remembered. That is nearly asking. Do not answer, there is not time for you to answer well, and I am not tired at all.'],
      ['Corrin Rael', 'Tell Iva I did not count her.', 'Corrin. Wait.'],
      ['Tova Hern', 'His lamps are lit. He is under way. He did not wait.']],
    ivaFew: [
      ['Iva Rael', 'He told you.'],
      ['Iva Rael', 'Not me.', [['He said he did not count you', 'No. He would think that was a present.', 'It was meant as one.'], ['There was no time', 'There was time to tell you.', 'Yes.']]],
      ['Iva Rael', 'They are turning after him. All of them. Look. He was right.'],
      ['Iva Rael', 'I hate that he was right.']],
    corrinChoice: ['Harr Pell', 'The line is clear. The last of them has turned after him. The fleet can start drives in ten minutes. His lamps are still showing. Do we wait?', [
      ['waited', 'Wait. Lie cold at the edge until his lamps are gone', 'Somebody should be there if he turns round', [['Harr Pell', 'Cutter stays. I will report every quarter hour that there is nothing to report.'], ['Iva Rael', 'Sit, then. Do not talk.'], ['Tavri Elt', 'I will stay. I want to be home. If he stops out there and they see him stop, he may be greeted, as I was. I cannot say more than may.']]],
      ['left', 'Go. Take the fleet home while he is buying the time', 'He spent it for them, and they are still in danger', [['Harr Pell', 'Drives in ten minutes, block by block. All but sixty will be clear before anything could turn back. That is what he bought.'], ['Iva Rael', 'Yes. Get them in.'], ['Iva Rael', 'I will look back. You fly.', 'Flying.']]]]],
    watch: [['Iva Rael', 'That was his lamp. Small. Then not.'], ['Tova Hern', 'I have not heard him go out. I have only not heard him. I am putting it that way.', 'Put it that way.']],
    home: [['Harr Pell', 'Last block clear. Report: everyone who held is home or going there. One tender outstanding.'], ['Tova Hern', 'Corrin Rael, not heard.', 'I know.']],
    count: [
      ['Imka Rool', 'Three pot-washers. Counted them, fed them, counted them again. Sim has lost the hat. He is heartbroken. I have never been so pleased with a child.'],
      ['Harr Pell', 'He brought in the Kind Anne, Imka. The pilot did. I only wrote it down.'],
      ['Harr Pell', 'I stopped, at the fourth hour. In the dark. Perr said something about lamps for nine minutes, very low. I am not putting it in the report.', 'Keep it.']],
    iva: [
      ['Iva Rael', 'Missing. Write that. Not the other word.'],
      ['Iva Rael', 'He would have liked the sum. One against all those ships. Do not say the figure to me.', 'I will not.'],
      ['Iva Rael', 'You waited.', 'We did.', { corrin: 'waited' }],
      ['Iva Rael', 'You took them home. That is what he asked you for. He did not ask.', 'No.', { corrin: 'left' }],
      ['Iva Rael', 'I used to say ask first. He did. He did not stop for the answer. I will have to say it longer.', 'Say it to me.']],
    next: [
      ['Tavri Elt', 'They come again. My estimate is forty days, within three. The reach has to decide now what it will be doing when they do. I can teach stillness. I cannot make people want it.'],
      ['Ro Senal', 'I kept my one passage. I have thought what I want next, and it is what I wanted before, with fewer ships and better aim. Put it to them.', 'I hear you.', { senal: 'mourned' }],
      ['Ro Senal', 'Nine of mine are dead because I was wrong about how close. I was not wrong that we cannot live at its mercy. I will not be told that twice by somebody who has not lost a house.', 'You were wrong once.', { senal: 'refused' }],
      ['Marshal Sceld', 'Racketing buoys on the four anchorages would turn them aside. I considered it for years. I think it would work. Nothing would ever be said to them again, or by them.', 'And the dead?']],
    ending: ['Tavri Elt', 'They will take your word because you were next to me. I wish they would not. What do we do when they come?', [
      ['still', 'Teach the whole reach to hold. Meet them, every time', 'Nobody answers for the dead, and someone must always be still', [['Tavri Elt', 'Then I am needed. I had hoped I was not, but I am. Give me the children’s deck first. They are good at it, and they think it is a game. I will teach until one of them is better than me, and then I will go back to my materials.'], ['Ro Senal', 'You will need people who are awake when one of yours twitches. I will drill them. Cold, and loaded. Do not ask me to unload.', 'Cold, at least.'], ['Iva Rael', 'If they all learn it, one of them might meet him.']]],
      ['war', 'Let Ro break them once, well away from the ferries', 'People stop living at its mercy, and it comes wider for years', [['Ro Senal', 'Volunteers only, off the far anchorage, when they are reading. No child, no ferry, no one who was not asked twice. That last is from you.'], ['Tavri Elt', 'You will burn part of the visit. The rest will sweep wider and slower, for years. I will not give you my pauses. I will be at the other anchorage, holding, with whoever will.'], ['Iva Rael', 'He went to turn them. Do not shoot where he went.', 'I will tell them.']]],
      ['noise', 'String racketing buoys across the reach and turn them aside', 'Nobody has to freeze again, and nobody speaks to them again', [['Marshal Sceld', 'Old drives, cheap lamps, bells. A very ugly line. It will need tending for as long as there is a reach.'], ['Ro Senal', 'Buoys stop. I will keep hulls on your ugly line, loaded, for when one does.'], ['Tavri Elt', 'I said one thing to it, and it said it back. Now we are going to shout until it goes away. I understand why. I am relieved. I am so ashamed of being relieved.'], ['Iva Rael', 'He is on the other side of that line.']]]]],
    last: [
      ['Perr Voss', 'I put a lamp in the end window of the Zenith. Short, short, long, and wait. Sorry. It will not reach him. I wanted it on.', 'Leave it on.'],
      ['Iva Rael', 'He is missing. Come and eat.']],
  };

  return {
    script: T,
    offer: [
      ['Odessa', 'That twelve seconds of nothing on the New Hope’s tape. It has happened again. It lasted an hour, and when it stopped there was no station.'],
      ['Odessa', 'Carrick Deep, outer reach. Sixty-one people. Commander Pell and your lamp boy are flying out to look, and she asked for the pilot who can be told to hold still.'],
      ['Odessa', 'I would not send Kip. I am sending you. Will you go?', 'I will go.']],
    chapters: [
      () => [
        talkCity('odessa', 'Hear Carrick Deep’s hour of silence at Odessa’s bench', next => speak(T.odessa, next)),
        flyTo('Join Harr and Perr at Carrick Deep and see what is left of the station', 'space', sky('space', 4), { r: 260, hold: 3, label: 'Carrick Deep', radio: ['Harr Pell', 'Approach slowly. You will think you have the wrong bearing. You do not.'], pages: T.rows }),
        quiet('A cook on the radio says stop: cold your drive while the thing passes', { zone: 'space', at: sky('space', 4, 0, 0, -200), label: 'Among the rows', secs: 9, r: 240, radio: T.stop[0].slice(0, 2), scene: vast(sky('space', 4), 'Unknown', 4), pages: [...T.stop.slice(1), ...T.passedBy] }),
        dogfight('Drive the salvage boats off before they strip the rows and the dead with them', { zone: 'space', at: sky('space', 4, 300, 40, 100), label: 'The salvors', guard: { type: 'shuttle', name: 'Perr’s tug', hull: 800 }, foes: [['scrapper', 2, 'Salvor'], ['stiletto', 1, 'Salvor']],
          radio: ['Salvor', 'Nobody owns a row. Lovely clean metal, all sorted for us.'], radioWon: ['Harr Pell', 'Salvors gone. Report: all that drive fire has been noticed. It is turning back.'] }),
        dash('Tow the last closed cabin clear before the thing reads its way to it', { zone: 'space', from: sky('space', 4, 300, 40, 100), to: sky('space', 4, -900, -60, 800), secs: 40, label: 'Clear of the rows', start: 'The tapping cabin',
          radio: ['Imka Rool', 'You made a racket. Now be quick about it.'], radioWon: ['Perr Voss', 'Cabin clear. Someone inside is counting aloud in minutes and seconds. Sorry. She will not stop.'], radioLost: ['Harr Pell', 'It reached the row first. The cabin is still shut. Back to the mark.'] }),
        gather('Meet the survivors at Tallow Transfer and learn how any of them lived', 'space', [
          tavri(tallow(0), T.tavri), imka(tallow(1), next => speak(T.imka, next)), doc('The cold store door', tallow(2), T.pots[0][1]), doc('The roll of Carrick Deep', tallow(3), T.roll[0][1]), ro(tallow(4), T.roFirst)]),
      ],
      () => [
        talkCity('quellan', 'Get a pass from Envoy Quellan to see the Marshal in the Quiet Ward', next => speak(T.quellan, next)),
        gather('Ask Marshal Sceld in the Quiet Ward what she has been early for', 'city', [doc('Her old inquiry', ward(1), T.file[0][1]), sceld(ward(0), T.marshal)], { extra: [by(...HARR)(ward(2), T.wardVisit)] }),
        flyTo('Test her story: fly Tavri out to the wreck of Ondry Landing', 'kharuun-orbit', sky('kharuun-orbit', 4), { r: 260, hold: 4, label: 'Ondry Landing', radio: ['Tavri Elt', 'Gently. If there is anything here still reading, I would like to hear about it from a distance.'], pages: T.ondry }),
        gather('Go back to the Ward and decide whether the Marshal flies', 'city', [sceld(ward(0), weigh(T.sceldAsk, 'sceld', T.sceld))], { extra: [by(...HARR)(ward(2), [['Harr Pell', 'Whatever you say, say it to her and not to me. She has had enough people decide things in the corridor.', 'I will.']])] }),
        fork(() => (picked('sceld') === 'held'
          ? course('Fly the four cold anchorages the Marshal dictated through her door', 'space', [sky('space', 2), sky('space', 2, 500, 80, -400), sky('space', 2, -300, -60, -900), sky('space', 2, -800, 40, -300)], { label: 'Anchorage', radio: T.charted })
          : escort('Escort the Marshal’s cutter out to take up the fleet again', { zone: 'space', from: sky('space', 0), to: sky('space', 0, -1400, 90, 900), speed: 30, ship: { type: 'shuttle', name: 'Marshal’s cutter', hull: 1100, shield: 250 },
            waves: [[.4, [['scrapper', 2, 'Aggrieved']], ['Harr Pell', 'Two boats from a town she moved. They have a case. They also have guns.']]],
            radio: { start: T.flown, hurt: ['Harr Pell', 'She is holed. She says to hit nobody harder than you must.'], lost: ['Harr Pell', 'Cutter stopped. She is unhurt and very courteous about it. Again.'], won: ['Marshal Sceld', 'Thank you. I will write to that town. I will not say I was wrong about their wall.'] } }))),
      ],
      () => [
        reachZone('Take Tavri down to Habes, where the ground at Quiet Isle does not hum', 'habes'),
        gather('Learn Tavri’s one word at Quiet Isle, with the Raels', 'habes', [tavri(isle(0), T.lesson), corrin(isle(1), T.classTaken)], { extra: [by(...IVA)(isle(2), [['Iva Rael', 'He asked to come. He never asks to go anywhere there is nothing to fix.', 'Maybe this is fixing.']])] }),
        quiet('Stand beside Corrin and hold still as if something were reading you', { zone: 'habes', at: isle(3), label: 'Your place by Corrin', foot: true, secs: 8, r: 6, radio: ['Tavri Elt', 'Move to the mark. Then stop where I can see you do it.'], pages: T.rested }),
        tail('Trail a lone one, unlit, and learn how it goes about reading', { zone: 'habes-orbit', name: 'The lone visitor', ship: 'barge', speed: 28,
          path: [sky('habes-orbit', 0), sky('habes-orbit', 0, 380, 60, -300), sky('habes-orbit', 0, 700, -40, -760)], radio: T.grazing[0].slice(0, 2),
          radioSeen: ['Tavri Elt', 'Too close. It has stopped to see what you are. Back away slowly.'], radioLost: ['Tavri Elt', 'We have lost it. Go back to where it was.'], radioWon: ['Tavri Elt', 'It has stopped over the platform. This is as good a moment as there will be.'] }),
        quiet('Cut every system and let it come to you, so Tavri can say here', { zone: 'habes-orbit', at: sky('habes-orbit', 0, 700, -40, -500), label: 'In its sight', secs: 14, r: 260, radio: T.grazing[1].slice(0, 2), scene: vast(sky('habes-orbit', 0, 700, -40, -500), 'The lone visitor'), pages: T.answer }),
        gather('Find Iva on the isle and hear what worries her about her brother', 'habes', [iva(isle(2), T.after3), corrin(isle(4), T.corrinAfter)], { extra: [by(...TAVRI)(isle(0), [['Tavri Elt', 'Do not send him out first. The person who is best at it should not be the one who has stopped wanting to come back.', 'Have you told him?']])] }),
      ],
      () => [
        gather('Hear Ro Senal raise a fleet on the Anchorage quay', 'city', [ro(quay(0), T.speech)], { extra: [by(...IVA)(quay(2), [['Iva Rael', 'He reads it well.', 'He does.']]), by(...CORRIN)(quay(3), [['Corrin Rael', 'Ask him about bread. No. Later. Go on.', 'Later.']])] }),
        gather('Visit the war muster at the Iron Meridian and see who has signed on', 'space', [
          imka(yard(0), next => {
            const relief = musterRelief(G.flags);
            speak(relief ? [...T.muster, ['Imka Rool', relief.briefing, 'I will tell Harr what Ashwater sent.']] : T.muster, next);
          }), harr(yard(1), T.sunday), doc('The gunnery table', yard(2), T.table[0][1])], { extra: [by(...PERR)(yard(3), [['Perr Voss', 'Sorry. They have asked me to aim lamps on the gun decks. I said I would light their way home.', 'Good.']])] }),
        hold('Hold Tavri’s log-room door against volunteers who want her figures', { zone: 'space', at: yard(4), label: 'The log room', secs: 40, r: 15, allies: [['officer', 2, 'Yard watch']], radio: T.logroom[0].slice(0, 2),
          waves: [[4, [['baton', 3, 'Volunteer']], T.logroom[1].slice(0, 2)], [20, [['baton', 2, 'Volunteer'], ['hookman', 1, 'Volunteer']], ['Volunteer', 'My brother is in a row. Open the door.']]],
          radioWon: T.held4 }),
        gather('Go to Ro Senal’s quarters on the Long Patience and answer him', 'space', [doc('The kitchen wall', rooms(1), T.house[0][1]), ro(rooms(0), weigh(T.grief, 'senal', T.senal))]),
        fork(() => (picked('senal') === 'refused'
          ? duel('Stop Gunner Koll before she fires the first shot of Ro’s war', { zone: 'space', at: sky('space', 3), foe: { name: 'Gunner Koll', ship: 'halberd', hull: 260, shield: 90, yield: .35 }, radio: ['Gunner Koll', 'He said wait for the passage. I cannot wait. There is one out there now.'], radioLow: ['Gunner Koll', 'Striking. Do not let it hear my drive.'], pages: T.koll })
          : dash('Reach Gunner Koll, who has slipped out to fire against Ro’s word', { zone: 'space', from: sky('space', 1), to: sky('space', 3), secs: 60, label: 'Koll’s gunship', start: 'Yard mouth',
            radio: ['Ro Senal', 'Koll. I asked you. Koll, answer me. Pilot, she has her lamps out. Get in front of her.'], radioWon: ['Gunner Koll', 'One round gone, wide. I see you. Throttling down.'], radioLost: ['Ro Senal', 'You are behind her. Back to the yard mouth, quickly.'] }))),
        ask('Hear what the noise has cost, and what Ro will do at the passage', next => speak([...(picked('senal') === 'refused' ? [] : T.kollAsked), ...T.afterWar], next)),
      ],
      () => [
        gather('Gather on the Zenith and learn how two thousand ships will hold still', 'space', [tavri(deck(0), T.brief), imka(deck(1), T.briefSides)], { extra: [by(...PERR)(deck(2), [['Perr Voss', 'I have been round the lamps saying goodnight. It is only for a few hours. They do not know that.', 'Tell them.']]), by(...IVA)(deck(3), [['Iva Rael', 'He has taken the Second Wick to be refitted. She did not need refitting.', 'Have you asked him?']])] }),
        escort('Bring the late ferry and Sim into the muster before she has to go cold', { zone: 'space', from: sky('space', 1), to: sky('space', 1, -1300, 80, 1000), speed: 30, ship: { type: 'freighter', name: 'Kind Anne', hull: 1500, shield: 300 },
          get allies() {
            const support = musterRelief(G.flags)?.ship;
            return support ? [['stiletto', 1, support]] : [];
          },
          waves: [[.3, [['scrapper', 2, 'Deserter']], ['Tova Hern', 'Two boats breaking out of the muster for home. They want her berth on the lane.']]],
          radio: { get start() {
            const support = musterRelief(G.flags)?.ship;
            return support ? [support, 'Ashwater has her on the roll. I will keep the fighters off her while you bring her in.'] : ['Sim', 'I got the hat. Are we very late?'];
          }, hurt: ['Sim', 'There is a hole. A man is sitting in it with a blanket.'], lost: ['Tova Hern', 'Kind Anne stopped short of the line. Back to the mark.'], won: ['Harr Pell', 'Kind Anne in her block. Drive cold. Ninety aboard, and a hat.'] } }),
        quiet('Engines cold, lamps out: hold your place while the Lull read the muster', { zone: 'space', at: sky('space', 2), label: 'Your place in the passage', secs: 20, r: 260, radio: ['Harr Pell', 'First contact at the outer block. From now, nothing.'], scene: vast(sky('space', 2), 'The passage', 5), pages: [...T.cold, ...T.burnMourned] }),
        ask('Corrin is calling on the short band. Answer him, then answer Harr', next => speak([...T.turning, ...T.ivaFew], () => decide('corrin', T.corrinChoice, next))),
        fork(() => (picked('corrin') === 'left'
          ? course('Lead the cold blocks out by the safe marks while Corrin draws them off', 'space', [sky('space', 2, 0, 0, 300), sky('space', 2, -600, 80, 500), sky('space', 2, -1100, -40, 900), sky('space', 0)], { label: 'Way home', radio: ['Harr Pell', 'Block one, drives. Follow the pilot. Nobody looks back who is flying.'] })
          : quiet('Lie cold at the edge and watch Corrin’s lamps until they are gone', { zone: 'space', at: sky('space', 2, 0, 0, -700), label: 'The edge of the muster', secs: 18, r: 240, radio: ['Iva Rael', 'There. Small. Do not light anything.'], pages: T.watch }))),
        gather('Sit with Iva on the Zenith, then say how the reach meets the next visit', 'space', [iva(deck(3), next => speak([...(picked('corrin') === 'left' ? T.home : []), ...T.iva], next)), tavri(deck(0), next => speak(T.next, () => decide('ending', T.ending, () => speak(T.last, next))))], { extra: [by(...IMKA)(deck(1), T.count.slice(0, 1)), by(...HARR)(deck(4), T.count.slice(1))] }),
      ],
    ],
    endings: { still: 'The reach learns to hold', war: 'Broken once', noise: 'The racketing line' },
    log: [
      'Carrick Deep was set out by size. Seventeen of sixty-one died. Tavri Elt stood still for four hours and eleven minutes and was offered a place in the row. Imka Rool has her three pot-washers. Ro Senal lost his wife and son.',
      [['Marshal Sceld lost Ondry Landing to it twenty-two years ago and was not believed. It takes the loudest things first and means nothing by it. I let her fly, under Pell’s countersign.', { sceld: 'freed' }], ['Marshal Sceld lost Ondry Landing to it twenty-two years ago and was not believed. It takes the loudest things first and means nothing by it. She stays in the Ward and dictates.', { sceld: 'held' }]],
      'Tavri’s word is a stop, made where it can be seen. It stopped back, for exactly as long. Corrin is better at it than anyone and comes out rested. Iva has started counting.',
      [['Ro Senal raised a fleet. I mourned his dead with him and he promised one cold passage. Gunner Koll fired anyway, and was stopped.', { senal: 'mourned' }], ['Ro Senal raised a fleet. I refused him to his face. He took seven hulls to the flank. I stopped Gunner Koll from firing first.', { senal: 'refused' }]],
      [['The muster held. Corrin told me, did not wait, and led them away with every lamp lit. We waited at the edge until his lamps were gone. He is missing. The reach will learn to hold.', { corrin: 'waited', ending: 'still' }],
        ['The muster held. Corrin told me, did not wait, and led them away with every lamp lit. We waited at the edge until his lamps were gone. He is missing. Ro will break the next visit once.', { corrin: 'waited', ending: 'war' }],
        ['The muster held. Corrin told me, did not wait, and led them away with every lamp lit. We waited at the edge until his lamps were gone. He is missing. A racketing line will turn the next visit.', { corrin: 'waited', ending: 'noise' }],
        ['The muster held. Corrin told me, did not wait, and led them away with every lamp lit. I took the fleet home while he bought the time. He is missing. The reach will learn to hold.', { corrin: 'left', ending: 'still' }],
        ['The muster held. Corrin told me, did not wait, and led them away with every lamp lit. I took the fleet home while he bought the time. He is missing. Ro will break the next visit once.', { corrin: 'left', ending: 'war' }],
        ['The muster held. Corrin told me, did not wait, and led them away with every lamp lit. I took the fleet home while he bought the time. He is missing. A racketing line will turn the next visit.', { corrin: 'left', ending: 'noise' }]],
    ],
    greets: {
      odessa: [['Kip has been practising standing still. He lasts four seconds. I have never enjoyed anything so much.', { ending: 'still' }], ['Ro Senal’s people are buying every firing pin I have. I am charging them full price and hating it.', { ending: 'war' }], ['I have sold nine hundred bells to the buoy line. My ears will not be the same.', { ending: 'noise' }]],
      quellan: [['I have written to the Marshal’s guards to ask that she be allowed out to see her anchorages. They have formed a committee. She finds this very funny.', { sceld: 'held' }], ['The Marshal sends me a list each week of ships whose people she asked before moving. It is not yet every ship. She marks the ones that are not.', { sceld: 'freed' }]],
      jinx: [['A man bought one loaf here every morning and ate it on the step. He has stopped now. He says he was eating it with somebody, and then he was not.', { senal: 'mourned' }], ['That man with the voice was at my stall. Asked the price of drive parts. Did not argue. I did not like that.', { senal: 'refused' }]],
      brannik: [['His sister came in. Asked for the table by the door, the one for whoever is late. She sat two hours and ordered for one.', { corrin: 'waited' }], ['His sister came in. She said he is missing, and that I was to correct anyone who says otherwise. I have corrected three.', { corrin: 'left' }]],
    },
    bonds: {
      sceld: { freed: [['sg-sceld', 12], ['sg-harr', -4]], held: [['sg-harr', 10], ['sg-sceld', -6]] },
      senal: { mourned: [['sg-ro', 25], ['sg-imka', 8]], refused: [['sg-ro', -20], ['sg-tavri', 12]] },
      corrin: { waited: [['sg-iva', 15], ['sg-tavri', 4]], left: [['sg-iva', -6], ['sg-harr', 8]] },
      ending: { still: [['sg-tavri', 10], ['sg-iva', 6]], war: [['sg-ro', 15], ['sg-tavri', -15]], noise: [['sg-imka', 10], ['sg-tavri', -6]] },
    },
  };
};
