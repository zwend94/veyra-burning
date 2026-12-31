// The Kindest Fleet: book III of the Long Lane (docs/GALACTIC_SAGA.md). Marshal Oriane Sceld wins by rescuing people.
// She never lies, she is right about every danger, and nobody, herself included, ever built the thousandth night.
export default K => {
  const { at, sky, off, still, speak, person, doc, decide, weigh, picked, reachZone, gather, talkCity, ask, flyTo, course, tail, escort, quiet, fight, hold, dogfight, dash } = K;
  // lines that turn on an answer are getters: the kit reads them when they are said, not when the chapter is built
  const who = (name, look, coat) => (place, run) => person(name, place, look, coat, run);
  const bystander = (name, look, coat) => (place, pages) => ({ name, at: place, look, coat, pages });
  const NELLA = ['Nella Rusk', 'wenna', 0x7a5a3a], ORIM = ['Orim Day', 'hob', 0x4f5f58], SCELD = ['Marshal Sceld', 'anwe', 0x2f4560], HARR = ['Harr Pell', 'ossel', 0x3f4f68];
  const IRIN = ['Irin Lase', 'ngozi', 0x4a6a7a], KARA = ['Kara Pivet', 'brisk', 0x8a5a3a], LERA = ['Lera Osset', 'officer', 0x5a5040], CORRIN = ['Corrin Rael', 'tobin', 0x5f6b7a], IVA = ['Iva Rael', 'mirel', 0x3f6f73];
  const nella = who(...NELLA), sceld = who(...SCELD), harr = who(...HARR), irin = who(...IRIN), lera = who(...LERA), corrin = who(...CORRIN);
  const port = i => at('elyndra', 'emberstrand-harbour', i), dyke = i => at('chandra', 'chandra-sevenbridge', i), relay = i => at('habes', 'drift-lamp', i), shore = i => at('habes', 'glassmere', i), camp = i => at('kharuun', 'redscar', i), quay = i => at('city', 'anchorage', i);
  // a large quiet hull hanging by a mark
  const hang = (type, place, name, scale = 1) => b => { const e = still(b, type, off(place(), 0, 70, -260), name); if (e && scale !== 1) e.group.scale.setScalar(scale); };

  const T = {
    quellan: [
      ['Envoy Quellan', 'Emberstrand Harbour, on Elyndra. Twelve hundred people off the quays in one night, and not one shot fired. The water came in behind them exactly when she said it would. The Legation has sent her a letter of thanks, and I am the one who has to forward it.'],
      ['Envoy Quellan', 'Alis sent me the Marigold’s landing roll. Its captain could tell me where everybody stepped ashore. Sceld’s letter has the same careful count, but no berth names beyond intake. Find out why.', 'I can start with the quay.', { 'lanterns.ending': 'hold' }],
      ['Envoy Quellan', 'Marrable is in custody, so the surviving crews can testify about the false lamps. Sceld says she moved her rescue ships into position before the wrecks. I would like to know what she saw that the crews did not.', 'I can start with the quay.', { 'lanterns.ending': 'marrable' }],
      ['Envoy Quellan', 'Nine ports now, and I cannot write a protest against blankets, however hard I try. One woman refused to board. Nella Rusk. Go and ask her what I am failing to see, because I have been staring at it all morning.', [['What do you think you are failing to see?', 'How the Marshal’s ships are always at anchor before the trouble. Nobody is that lucky nine times running. Luck does not come in rows.', 'I will ask her.'], ['And if the Marshal is only good at this?', 'Then I shall be delighted, and you will have had a walk by the sea. I rather expect not to be delighted.', 'I will go.']]]],
    table: [['The kitchen table', 'Four bowls, a ladle still in the pot, a child’s spoon on the floor. Nobody cleared because nobody thought they would be long. On the door, in neat chalk: WARM, FED, AND LISTED.', 'Try the next house.']],
    manifest: [['The allowance board', 'ONE BAG EACH. PETS WELCOME. BEDSIDE PHOTOGRAPHS WELCOME. FURNITURE, BELLS AND SHRINE STONES CANNOT BE CARRIED. Somebody has thought very hard about what a person will stay for, and let them bring it.', 'Read the date.']],
    tide: [['The tide board', 'High water came at the fifth bell on the ninth. The keeper’s note above it: fleet anchored offshore on the sixth. Three days early, with the soup already on.', 'Find Nella Rusk.']],
    nella: [
      ['Nella Rusk', 'If you have come with a blanket, I have one already. Sit down. That was my neighbour’s chair, and she would hate to see it empty.'],
      ['Nella Rusk', 'My mother is buried under that step, and I am not leaving the step, so you can stop being beautiful about it. They asked three times. The third time they asked about the dog, and I let them take the dog, because the dog could walk.', [['Were they wrong about the water?', 'No. It came to the second stair. They were right, and I would like to know how long they had been right before they bothered to tell us.', 'So would I.'], ['What do you want?', 'My own street, lived in. Not a berth with my name chalked on it. My street, with my neighbours back on it, shouting at each other.', 'I will remember that.']]],
      ['Nella Rusk', 'You did the New Hope, didn’t you? Took thirty off that same night. Then you know how fast a person says yes when you are standing on their step with a warm boat behind you.', 'They needed it.', { 'cv.rescue': 'berth' }],
      ['Nella Rusk', 'You did the New Hope, didn’t you? You let them vote to stay sick aboard. I heard that and thought, there is one who will not carry me out over my own step. Good for you, I suppose.', 'It was their ship.', { 'cv.rescue': 'hold' }],
      ['Nella Rusk', 'There are men on the fish stairs with sacks, stripping what we could not carry. She will not have allowed for them. No, that is wrong, I can hear myself being unfair. She allows for everything.', 'Stay indoors, then, and lock the door.']],
    quay: [
      ['Marshal Sceld', 'You are not hurt. Good. My wardens were two streets off, and I told them to wait where they stood. I wished to see whether you would stay for a stranger, and you did. It is good to see you again.'],
      ['Marshal Sceld', 'At the Zenith you thanked me for the beds. Nobody used them, and I did not hold that against you. I did count it, though, and I keep the count where I can see it.', 'I remember the beds, and the empty rows.', { 'cv.sceld': 'thanked' }],
      ['Marshal Sceld', 'At the Zenith you turned my beds down, because nobody had been asked first. I have thought about that a good deal since. I ask everyone now. I ask three times, and I bring the soup with me.', 'So I heard, from everyone.', { 'cv.sceld': 'refused' }],
      ['Marshal Sceld', 'Ask me anything you like. I do not lie, and you will find it saves a great deal of time, in the long run.', [['Did you know the water was coming?', 'Yes. For five months. The sea wall had a year left in it at the most.', 'Five months.'], ['Why not tell them five months ago?', 'I have told ports five months ahead. They hold meetings. In one of them the meeting was still sitting when the wall went.', 'You counted them.']]],
      ['Marshal Sceld', 'Ms Rusk, the third stair will flood on the spring tide, in nineteen days. That is not a threat, it is a timetable. I will leave a boat at the foot of it. You need only untie it.'],
      ['Nella Rusk', 'She will, too. That is the worst of her, she keeps her word about the boats. Then where does the next boat go? Where does any of it go? Come back and tell me, properly, not in a letter.', 'I will come back.'],
      ['Marshal Sceld', 'Mr Day was carried out of my sixth port with his daughter. He will meet you at Chart Assembly. Signal my flagship first, and we will send his shuttle. I would rather you asked him in a place where nobody takes attendance.', 'I will look.']],
    intake: [
      ['Harr Pell', 'Constant Lamp, intake. Lieutenant Commander Pell speaking. Your name has gone onto the rescued list. Mr Day’s shuttle will meet you at Chart Assembly. Dock there and walk to the back of the public archive.'],
      ['Harr Pell', 'The Marshal says you are a visitor. You will be free to leave the archive at any time. My form has no box for that sort of passenger, so I have drawn one in pencil. Please do not tell the clerks.', [['Do you enjoy this work?', 'I have checked in forty-one thousand people who would otherwise be dead. Enjoy is not the word I would choose. I would not give it back for anything.', 'I see that.'], ['What are the locks on the deck doors?', 'They shut from the corridor side. It is a fire rule, and also a lost-child rule. It is also a lock. I will not pretend it is only the first two.', 'Thank you.']]],
      ['Harr Pell', 'The Marshal had your file read out to me. On the New Hope you took the thirty off at once, without a second thought. She thinks that means you will understand us. I am to see that you are comfortable, and I intend to do it correctly.', 'Is that an order?', { 'cv.rescue': 'berth' }],
      ['Harr Pell', 'The Marshal had your file read out to me. On the New Hope you let thirty sick people vote to stay where they were. She thinks you will be difficult. I am still to see that you are comfortable, and I will.', 'I will try to be.', { 'cv.rescue': 'hold' }]],
    orim: [
      ['Orim Day', 'This is the first place I have sat down off the ship. The good deck has a stove, proper bunks and a window that looks onto a painting of a garden. My girl Tansy sleeps eleven hours now. In the old house I sat up all night with her coughing.'],
      ['Orim Day', 'People keep telling me to sit down and be grateful, as if I had not noticed. I am grateful. I have been grateful since spring. You can get very tired standing in one position for that long.', [['Who told you it was spring here?', 'The clock on the ship does the seasons. Somebody kind set it.', 'Does anyone leave?'], ['What happens to the door at night?', 'It locks. I stopped hearing it about the second week. I am hearing it now because you asked.', 'I am sorry.']]],
      ['Orim Day', 'Nobody leaves. There is nowhere yet. They say the next place is being looked into. I owe that woman my daughter, and I will not argue about that with anyone. But do not make me look into it with you.', 'Only as far as you like.']],
    supper: [
      ['Marshal Sceld', 'Eat first, the bread is from the fourth port and it is better than it looks. Now. The tenth port is Sevenbridge, on Chandra. The canal dyke has a failing gate, number three, and a storm season will finish it. I have the soundings. You may copy them down.'],
      ['Marshal Sceld', 'Their keepers will not leave their bells, or their graves. If the gate goes at night, forty will die. Perhaps sixty. I have been wrong about a number like that twice, and both times I was too low.', [['And when do you intend them to leave?', 'On the twelfth, by daylight, with my hulls alongside and the kettles hot.', 'The twelfth. You are sure of it.'], ['And after they leave?', 'They have a first night that is better than any they expected. Ask anyone below.', 'I asked about after.']]],
      ['Marshal Sceld', 'Tell me about the funeral you would have preferred to my berth. I ask it seriously. If you have one in mind, I should very much like to know its date.', 'I do not have one, and I did not expect to be asked.'],
      ['Marshal Sceld', 'I read what you did with your lamps last winter. You brought a liner down a dark lane, nose to tail, and lost nobody who could be held. I was at the far end of that lane with blankets, and I was not needed. That pleased me.', 'You were early, I suppose.', { 'lanterns.ending': 'hold' }],
      ['Marshal Sceld', 'I read what you did last winter. You went after Teague Marrable and you took him. A man who drowns people for money, and I have never once managed to catch one of them. I am too busy with the people who need pulling out of the water.', 'Then you have my sympathy.', { 'lanterns.ending': 'marrable' }],
      ['Harr Pell', 'The pinnace Heron leaves for Sevenbridge at second bell. Passengers: four engineers. Cargo: tools. Purpose, as logged: survey. I am required to tell a visitor if he asks. I am telling you a little before you ask, which is not the same thing, and I would like that noted.', 'Thank you, Commander.']],
    gate: [
      ['Gate three', 'The great pin that holds the gate is half drawn. It is not corroded here; the threads are bright and newly greased. A chalk mark on the post: 12th, fourth bell, hulls alongside.', 'Look for the engineers.']],
    engineer: [
      ['Engineer Sabe', 'Please do not touch that, I beg you. It is set to give in daylight, on a rising tide, a little at a time. It took me nine days to make it that gentle.'],
      ['Engineer Sabe', 'Left alone, it goes some night this winter, all at once, with nobody standing by. We did not invent the rot. We only picked the hour. I have a mother in a town that did not get an hour picked for it.', 'Did she order it?'],
      ['Engineer Sabe', 'She signed it. She signs all of them herself. Nine ports, nine signatures, and nobody drowned. Write that down as well, if you are the sort who writes things down.', 'I will write both.']],
    orimDyke: [
      ['Orim Day', 'So that is how it is done. She finds what will break inside the year, and she breaks it on a day she can stand beside. Tansy’s cough and the sea wall, the same sort of patience. Was it our wall too?', 'Very probably. I am sorry.'],
      ['Orim Day', 'Ms Rusk followed us on the mail boat. She wants a town told in time. Then warn her crews before you tell the town, all right? There are ratings on those hulls who carried my girl up a ladder. A town that hears this will not stop to ask which sailor knew.', 'I will think about who hears first.']],
    keeper: [
      ['Keeper Ambry', 'My grandfather hung that bell, and I know a face that is carrying bad news with a choice on top of it. Go on. Say the news.'],
      ['Keeper Ambry', 'Gate three. Well. We have been saying next year about gate three since before I had my teeth, and I am tired of saying it.']],
    choice: ['Keeper Ambry', 'We can have the whole town in the square within the hour. So. What are they going to hear from you?', [
      ['shown', 'Show them what her people did', 'They will turn her hulls away', [['Keeper Ambry', 'They will not board a ship that draws the pin first. Neither would I. We will shore gate three with barge timber and our own backs, and we will not sleep this winter.'], ['Orim Day', 'You showed them her pin in a square full of people. Some of her sailors were buying onions. One of them has a split head now. He carried Tansy.', 'I did not wish that.'], ['Nella Rusk', 'You let them know before they chose. That is all I wanted on the sixth day. It may drown us, and I still wanted it.', 'Keep the timber coming.']]],
      ['used', 'Take her ships and name your own day', 'Everyone leaves safely, and the port is hers', [['Keeper Ambry', 'So the gate is real and the day is ours. The eighteenth. We take the bell down ourselves, and her engineer can seat that pin until then. The bell goes in your hold.'], ['Nella Rusk', 'You knew what she does, and you made her ships work for us. They will walk up those ramps on their own day, smiling, and they will never know what day it was.', 'They will all be alive.'], ['Orim Day', 'Thank you. You could have set the crews and the town on each other, and you did not. I will tell Tansy we went to fetch some people.', 'Fetch them all.']]]]],
    irin: [
      ['Irin Lase', 'May I come through this door? It is only a gangway, I know, but I ask anyway, I always do. I am Irin Lase. I have ten thousand berths leased from four harbours and nobody to offer them to.'],
      ['Irin Lase', 'Dovetail gathers forty thousand travellers into one city every tenth year, and this year they did not come. A cousin fleet took the Marshal’s help two years ago, and none of it has sailed since.', 'So they are hiding.'],
      ['Irin Lase', 'I want to broadcast that help is coming. They would hear it, and they would be less afraid, which is more than I can say for the silence.', [['Who else would hear it?', 'Her. Yes. I had got as far as the children and stopped there.', 'Keep it off the air.'], ['Would they believe it from a transmitter?', 'They would believe somebody was looking. That is what they are afraid of. All right. No broadcast.', 'Thank you.']]]],
    kara: [
      ['Kara Pivet', 'Sit down, you are thin as a hook. Peel those. I have cooked for five gatherings in my life, and I know where a frightened city goes, and I am not saying it within a mile of a radio.'],
      ['Kara Pivet', 'Two ways to tell you, and I will not say it twice. Past the empty anchor, look for the lantern hung upside down. After that, lamps out, and listen for pans.', [['Why would you trust me?', 'I do not. I trust a person who peels without being asked twice. It is all I have to go on.', 'I will take it.'], ['Are you well enough to travel?', 'I am old enough to be on everybody’s list of who ought to. Peel.', 'Peeling.']]]],
    perr: [
      ['Perr Voss', 'Hello! Sorry, not you, the lamp. Perr Voss, rescue section, on loan. I have four old buoys and a great deal of spare patience. I can make a trail that looks exactly like forty thousand people being careless.'],
      ['Perr Voss', 'I learnt it from Teague Marrable, who lit false lamps and sold what they broke. I told the section so before anybody had to find out for themselves. So I can say it out loud now: this is his trick, and it is about to be used on somebody who means well.', 'Use it.', { 'lanterns.perr': 'open' }],
      ['Perr Voss', 'You know where I learnt it, and they all know now. You kept it for me, and then I told them myself, one lamp too late for Lio. I should like to do one good thing with it, for once.', 'Lay the lamps.', { 'lanterns.perr': 'kept' }],
      ['Perr Voss', 'Fly the marks in order. Her scouts read drive wakes like print, so give them one to read. It will cost you most of your fuel margin, I am afraid.', 'Spend it.']],
    anchor: [
      ['Kara Pivet', 'There. Lantern upside down on the third mooring. That means they have gone, and they are not all right. There is a knot under it with seven turns. Seven weeks of filters when they left.'],
      ['Tova Hern', 'Tova Hern, keeping the count for the rescue section. Forty thousand, Kara says, and I only say numbers I have heard, so I say it as she said it. Two weeks gone. That leaves five.', 'Then five weeks it is.'],
      ['Harr Pell', 'Open channel, to whoever is at the anchor. This is Commander Pell. The Marshal’s estimate is five weeks of filters. She asks me to add that she would be glad to be wrong. End of message.', 'Do not answer.']],
    elders: [
      ['Deck elder Hanno', 'You found us, so she can too. Speak quickly, there is a water line behind you. No, stay where you are. They may as well hear it.'],
      ['Irin Lase', 'May I speak on your deck? I have ten thousand berths. Anyone may refuse them, and I will not board a ship that has not asked me aboard first.'],
      ['Deck elder Hanno', 'We have five weeks of filters and seven of clean water. Some of our old will not see the difference. We chose the dark knowing that much. Were any of her people asked what they knew?', 'No, they were not.'],
      ['Corrin Rael', 'Corrin Rael, lamp keeper, on the lane channel. Ten thousand out of forty thousand. Send the oldest first and the filters last three weeks longer. It works out. I am sorry, it works out very nicely, and I hate that it does.', 'We heard you.'],
      ['Corrin Rael', 'Last winter you thanked me for putting out a tender’s lamp, and I should like to be thanked again, so I will say it before anyone asks. Somebody has to choose the ten thousand.', 'Not you, Corrin.', { 'lanterns.corrin': 'thanked' }],
      ['Corrin Rael', 'Last winter you made me answer for a lamp I put out. So ask me this one now, before, while it can still be undone. Who chooses the ten thousand?', 'They do. Between them.', { 'lanterns.corrin': 'answered' }]],
    berths: ['Irin Lase', 'They will take your word on what can be done. So what are you asking them to do?', [
      ['filled', 'Fill the berths with the old and the sick', 'They live. The city may not gather again', [['Deck elder Hanno', 'Then the grandmothers go, if they will. Most will, once you put it to them that the children drink longer. That is a hard way to put it. You did put it, though.'], ['Kara Pivet', 'I am on that list myself. Who ties the lashings? Who says whose turn it is at the oven? Ten years from now nobody will know how this is done.', 'They will be alive to ask you.']]],
      ['hidden', 'Run them supplies and keep them sailing', 'The city stays whole, and you must keep finding it first', [['Deck elder Hanno', 'Filters by night, then, in your own hold, and never twice by the same road. And if you are followed, do not come.'], ['Irin Lase', 'Then my berths go home empty. I asked and they said no. That is allowed. It is the whole point. It is very hard to watch.', 'Yes.']]]]],
    stores: [['The store ledger', 'Flour, nineteen days at full ration. Water recycler, main pump: cracked housing. In the margin in a courteous hand, copied from a letter: your pump will fail on the twentieth night. It was checked. She is right.', 'Close the ledger.']],
    lera: [
      ['Lera Osset', 'Relay commander Osset. I have read the ration book aloud to them, every line, twice, so nobody can say they were not told. Three hundred and six people. Fifteen walked out on Fifthday.'],
      ['Lera Osset', 'At dusk she puts her ovens upwind, and the smell comes right over my wall. Fresh bread. I cannot fire on a bakery, and I will not fire on a ship full of evacuees. She knows both things about me.', [['What keeps the rest here?', 'Some have relatives in her camps who write that it is lovely. Some noticed every letter says lovely.', 'Keep those letters.'], ['Do you want to stay?', 'I want a relay where staying is something somebody chose. Not something that happened to them because a door stuck.', 'Then we find out what they want.']]],
      ['Lera Osset', 'She quotes your Table at me, word for word. A port must let a ship land, whatever its papers, always. So her supper boats land. I am the law’s most obedient idiot, and she knows that too.', 'It was meant for refugees.', { 'cv.passage': 'standing' }],
      ['Lera Osset', 'Your Table gave a year’s landing, and then asked us to ask again. The year is up in spring. She has sent a very polite request for the renewal, with a pie in the box.', 'Do not sign hungry.', { 'cv.passage': 'temporary' }],
      ['Lera Osset', 'Irin’s grandmothers are in my east gallery. Two hundred of them, and they knit at my sentries and then they eat my flour. I am down three days of flour and up a great deal of nerve.', 'They insisted.', { berths: 'filled' }],
      ['Lera Osset', 'Her picket is thin tonight. A third of it is out in the dark reach, hunting a city with its lamps off. Your travellers are holding my door open without knowing it.', 'Let us use it.', { berths: 'hidden' }],
      ['Lera Osset', 'Sevenbridge has sent flour. Barge people, with sore backs, who have not slept in two nights. Gate three is still up, mostly.', 'Mostly.', { sluice: 'shown' }],
      ['Lera Osset', 'The Sevenbridge people sailed with her on their own day. Keeper Ambry writes that it is very comfortable, and then asks what month it is.', 'He chose the day.', { sluice: 'used' }]],
    wall: [
      ['Corrin Rael', 'I came to tend the relay lamp and stayed to read her. Look at her dispositions. She has not wasted a single hull. Nine ports, two hundred thousand people, none dead. I have been doing this sum since I was eighteen, and I have never once got it that clean.', 'You admire her.'],
      ['Corrin Rael', 'Very much. Which is exactly why I know what beats her. Weld the outer gate. Frightened, hungry people are not choosing anything. In twelve days the witness arrives from Harr’s fleet, or else she does not.', [['And if somebody wants out?', 'Two will try the outer hull. Ludo Fay, who is eighteen and fast and thinks he is faster. And Mrs Anning, whose sister writes to her from the camps.', 'You already know their names.'], ['What does it cost?', 'Two. I have it down to Ludo Fay and Mrs Anning. Against perhaps a hundred and fifty who walk out into something we cannot see.', 'You worked out who.']]],
      ['Iva Rael', 'Ask them. Ask Anning. She is downstairs.', 'Ask them what?'],
      ['Iva Rael', 'If they want a door. Then tell him her answer. He will not like it either way.'],
      ['Corrin Rael', 'My sister thinks there is always time to ask. There are nineteen days of flour. I counted them so that she would not have to, and now I have to tell her.', 'I heard you both.'],
      ['Iva Rael', 'He put out a lamp once, so you would thank him. Now he thinks every door is a lamp.', 'They are not.', { 'lanterns.corrin': 'thanked' }],
      ['Iva Rael', 'You made him answer for the tender. Now make him answer for Anning.', 'I will.', { 'lanterns.corrin': 'answered' }]],
    gunner: [
      ['Gunner Lowe', 'You can sit on the bag, it is only my bag. I packed it on Thirdday, just in case. My mother is aboard the Constant Lamp, and she says there is a bath.'],
      ['Gunner Lowe', 'I will not go tonight. I might go tomorrow. It is odd, though. Nobody has sat down with me in weeks who did not want something from me.', [['I want you to stay', 'I know. Say it sitting down and it is not so bad.', 'Then I have said it.'], ['I want to know what you want', 'A bath. And to look Lera in the face afterwards. I cannot see how you get both.', 'Nor can I, yet.']]]],
    across: [
      ['Marshal Sceld', 'Sit down. There is soup. I have not fired a shot, and your gate opens from your own side. You are asking them to go cold for the sake of your opinion.'],
      ['Marshal Sceld', 'The pump goes on the twentieth night. I have offered Commander Osset a new housing. She has not accepted, because it comes with my engineers attached. I would not accept it either, in her place.', [['What is on the thousandth night?', 'Which port? Ah. You mean for them. They are warm. I am attending to the eleventh port.', 'That is not an answer.'], ['What are you early for?', 'For the tide at the eleventh port.', 'And after all the tides?']]],
      ['Marshal Sceld', 'No. I will not answer that one. Nor will I answer it falsely, so we had better talk about the pump instead.'],
      ['Harr Pell', 'For the record, Marshal. Supper delivered to the relay, forty covers. Returned uneaten, three. Returned eaten, thirty-seven. I had the soup myself, and it is good, which I did not expect to say.', 'Commander, sit.']],
    rows: [['The chalk on row one', 'Each bunk has a name and a number of nights, chalked up each morning by whoever is kind enough. The top bunk says 996. The next says 996. Somebody has drawn a flower beside one.', 'Walk on down.']],
    school: [['The school slate', 'WHERE WE ARE GOING, a composition. Twenty-two slates. Nineteen of them are about the soup.', 'Set them straight.']],
    iske: [
      ['Grandmother Iske', 'First port. I was the first up the ramp, and they gave me a flower for it. Nine hundred and ninety-six nights now, and it is very nice, I will not complain. Is the house ready?'],
      ['Grandmother Iske', 'I mean the next house. She said, first we get you out, and then we see. She never once lied to me. I am still seeing.', 'I will take that to her.'],
      ['Orim Day', 'Tansy asked me how long we are here. I had an answer ready. I had had it ready for a year. I opened my mouth, and there was nothing in it.', 'Stay with her.']],
    corrinCamp: [
      ['Corrin Rael', 'Clean water. No fever. Nobody has died here who would not have died anyway. I checked every name, and I half wanted to find one, because then I would know where it went wrong. She did everything right, up to the first morning.'],
      ['Corrin Rael', 'And then she stopped. That is the whole failure, and it is a quiet one. She moved them and did not finish them. A house for each one, work, a school, a date. Somebody who carries people has to carry them all the way home.', [['Or ask where they want to go', 'Bettan, the third child in row four, wants to go to the moon with the soup. You cannot run forty thousand like that.', 'You can ask.'], ['Who does the finishing?', 'Somebody willing. She was nearly willing enough. It is strange to be so sorry for someone’s schedule.', 'It was never only a schedule.']]],
      ['Iva Rael', 'He says finish. These are people, not a hem to be stitched up.']],
    harr: [
      ['Harr Pell', 'Report, in order. Camp four, occupants eleven thousand two hundred and six. Water, adequate. Food, adequate. Destination, none. Building begun toward a destination, none. Orders drafted for the same, none. I searched the Marshal’s own files twice. Night count, first intake:'],
      ['Harr Pell', 'Nine hundred and', 'Commander?'],
      ['Harr Pell', 'I told Grandmother Iske at intake that it would be a few weeks. That was me, not the Marshal. The Marshal never says a thing like that. I said it because it was printed on my card, and I am very good with a card.'],
      ['Harr Pell', 'Excuse me. Where was I. Nine hundred and ninety-six. In four nights it is a thousand. I have served her nine years, and I want to have served something good by the end of it. I do not know what you expect me to do about that.', [['What did you do before the fleet?', 'Harbour clerk. I closed the tide office at six, because there was somebody to collect from school. There still is. I write on Sundays. I have not said which deck of what.', 'I like you, Commander.'], ['Would she lie to you now?', 'No. That is the difficulty. If she lied I could simply leave.', 'Yes.']]]],
    harrChoice: ['Harr Pell', 'I am standing in the wrong place for an officer, I know. Say what you have to say to me, and do not soften it.', [
      ['asked', 'Ask her what she wants to do', 'She may walk back to her ship', [['Harr Pell', 'What I want. Nobody has put that question to me since I was nineteen, and then it was only about lunch. Give me a moment. I shall have to do it in order.'], ['Harr Pell', 'I want to tell her first. To her face. Then I want the fleet turned for the ports, with the passengers on deck so that each harbour can see whom it has. I will not let anyone hurt her. Those are my terms. Mine.', 'Agreed.']]],
      ['told', 'Tell her to bring the night count and come over', 'She will, because she was told', [['Harr Pell', 'Yes. Understood. Bring the count, take whichever watch officers will come, and turn what hulls I can. Is there a time you want it by?'], ['Harr Pell', 'That was very easy. I want to remark on it once. It was as easy as the first day I did it for her. I am not complaining. You are probably right, and there are only four nights left.', 'There are four nights.']]]]],
    stand: [
      ['Lera Osset', 'Pell has sent word. Her ships turn at dawn, if she can carry them, and until then the Marshal’s ovens are burning and my gate is still a gate.'],
      ['Corrin Rael', 'Four nights. Weld it, and nobody else walks into camp four. Fay and Anning will try the hull. I am not saying it to win an argument. It is simply in front of us.'],
      ['Iva Rael', 'Anning is here. Ask.'],
      ['Mrs Anning', 'My sister says it is lovely. She has said it for two years, in the same five words. I want to go and hear what else she has to say. At least, I did this morning. Ask me again in an hour.', 'I will ask.'],
      ['Lera Osset', 'Irin’s old people say they have been carried once this year, and they will sit this one out. They would have anyway, mind you.', 'Good. Tell Irin I said so.', { berths: 'filled' }]],
    ending: ['Lera Osset', 'It is my relay, and I will take your advice, whatever it costs me. So. The gate?', [
      ['open', 'Open it. Anyone may leave, and we hold with the rest', 'The garrison halves', [['Lera Osset', 'Gate up. A hundred and forty-four walking out. Gunner Lowe is among them, with the bag. A hundred and forty-seven staying, and for the first time I can say of each one that they chose it.'], ['Mrs Anning', 'I will walk over, see her, and ask what month she thinks it is. Keep my cup for me.', 'It will be here.'], ['Corrin Rael', 'You have halved it. If Pell is a day late, this place falls. I hope very much I am only being arithmetical.', 'So do I.']]],
      ['welded', 'Weld it until Pell turns the fleet', 'It holds. Two will try the outer hull', [['Lera Osset', 'Welded. Nobody shouted. Gunner Lowe unpacked, then packed again, and then unpacked again.'], ['Lera Osset', 'Third night. Ludo Fay and Mrs Anning went out by the outer hull. Fay’s line parted, and Anning went back for him. We have them both under a flag now.', 'He named them.'], ['Iva Rael', 'She had said ask again in an hour.', 'I did not ask again.'], ['Corrin Rael', 'I had it right. I wish you knew how much I wanted to have it wrong.', 'I believe you.']]]]],
    taken: [
      ['Marshal Sceld', 'Commander Pell told me to my face, and in order. She did not stop once. I was proud of her. I am to be held here, I understand. Did everyone get off?', [['Every one of the camp ships is under way', 'Good. Then count them at the other end. I did not.', 'They will be counted.'], ['Off what?', 'Any of it. The ports. The hulls. Did anyone stay behind?', 'Some chose to.']]],
      ['Marshal Sceld', 'You asked me about the thousandth night. I have thought about it for four days, which is four more than I had before. I meant to build it afterwards. There was always one more port before afterwards. That is the whole of my answer, and it is not sufficient.'],
      ['Marshal Sceld', 'Ms Rusk’s third stair went under on the nineteenth day. I left the boat.', 'She untied it. For the neighbour’s chair.'],
      ['Marshal Sceld', 'The gate at Sevenbridge went on a night in the thaw, and there was no hull of mine within a week of it. I had the dead as forty. It was seven. They had moved their beds upstairs. I am glad to have been high.', 'Seven is still seven.', { sluice: 'shown' }],
      ['Marshal Sceld', 'Sevenbridge is aboard the camp ships, asking after its bell. You chose their day. I would have chosen a worse one, and they would be no nearer home for it.', 'They are going home now.', { sluice: 'used' }],
      ['Marshal Sceld', 'I never did find Dovetail. I am told it has lamps again, a few of them. They left one hanging for the old people you carried out. I should have liked to see it done the other way round.', 'So would Kara.', { berths: 'filled' }],
      ['Marshal Sceld', 'I never did find Dovetail. You went to them by a different road each time, and my scouts admired it. They are whole, and they were hungry for a month for it.', 'They chose that.', { berths: 'hidden' }],
      ['Harr Pell', 'Marshal, you are early for something. You have been early for it since the first port. What is it?', 'Answer her.'],
      ['Marshal Sceld', 'No.'],
      ['Harr Pell', 'Her face did that. I have seen it do that once, at a survey table, with an empty chart. She will not say, and she does not lie, so she will not say it is nothing.', 'Then we will have to find out.']],
    last: [
      ['Corrin Rael', 'I have been drawing it. Camp four, with an end to it. Streets, trades, who goes where on which day. It closes. If somebody had been allowed to finish it, it would have closed by now.', 'Who would they be asking?'],
      ['Corrin Rael', 'At the start? Nobody. You ask at the end, when there is something good to show them. She had the courage for half of it. That is what I learnt here.', 'That is not what I learnt.'],
      ['Iva Rael', 'Put it away, Corrin. Come and eat.'],
      ['Harr Pell', 'Last report of the fleet, in order. Ships under way, sixty-one. Passengers on deck, all who wish. Officer reporting, unemployed. The soup was good. End.', 'Stay for supper, Harr.', { ending: 'open' }],
      ['Harr Pell', 'Last report of the fleet, in order. Ships under way, sixty-one. Dead at this relay, two, names attached. I will take the letter to the sister. Officer reporting, unemployed. End.', 'I will come with you.', { ending: 'welded' }]],
  };

  return {
    script: T,
    offer: [
      ['Envoy Quellan', 'You will remember Marshal Sceld, who had beds for everyone. She has taken a ninth port without firing a shot, and the port has thanked her for it. The tenth is being studied, and she is far too polite to deny it.'],
      ['Envoy Quellan', 'You brought people home last winter by knowing what they would not let go of. She knows that too, and better than anyone. That is why I am asking you and not a fleet.'],
      ['Envoy Quellan', 'Will you go and look at Emberstrand, and then at whatever it leads to? I will not pretend to know the way.', 'I will look.']],
    chapters: [
      () => [
        talkCity('quellan', 'Hear from Envoy Quellan how Emberstrand Harbour was emptied', next => speak(T.quellan, next)),
        reachZone('Go down to Elyndra, where Emberstrand emptied in one night', 'elyndra'),
        gather('Learn what the townsfolk were allowed to take, and when the water came', 'elyndra', [
          doc('The kitchen table', port(1), T.table), doc('The allowance board', port(2), T.manifest), doc('The tide board', port(3), T.tide)]),
        gather('Speak to Nella Rusk, who refused to board', 'elyndra', [nella(port(0), T.nella)]),
        fight('Drive the strippers off Nella’s street', { zone: 'elyndra', at: port(4), label: 'The fish stairs', foes: [['thug', 2, 'Stripper'], ['hookman', 1, 'Stripper']],
          radio: ['Stripper', 'It is abandoned, so it belongs to nobody. Walk away, it is only chairs and a table.'], radioWon: ['Nella Rusk', 'Put that chair back. It is Mrs Tabb’s, and she will know. Thank you.'] }),
        gather('Meet the woman who was here first: Marshal Sceld, on the quay', 'elyndra', [sceld(port(2), T.quay)], { extra: [bystander(...NELLA)(port(0))] }),
      ],
      () => [
        flyTo('Signal Sceld’s flagship above Elyndra for clearance to interview Orim', 'elyndra-orbit', sky('elyndra-orbit', 0), { r: 260, hold: 3, label: 'Flagship Constant Lamp',
          radio: ['Orim Day', 'Tell intake you are here to see me. If they send you straight into a berth, make them read your clearance back.'], scene: hang('barge', sky('elyndra-orbit', 0), 'Constant Lamp', 2.4), pages: T.intake }),
        gather('Dock at Chart Assembly and ask Orim Day about life on the evacuee deck', 'elyndra-orbit',
          [who(...ORIM)(at('elyndra-orbit', 'chart-assembly', 0), T.orim)]),
        gather('Meet Marshal Sceld in the public archive and ask which port is next', 'elyndra-orbit',
          [sceld(at('elyndra-orbit', 'chart-assembly', 1), T.supper)]),
        tail('Follow the pinnace Heron, unseen, to see what her engineers do at Sevenbridge', { zone: 'chandra-orbit', name: 'Pinnace Heron', ship: 'shuttle', speed: 34,
          path: [sky('chandra-orbit', 0), sky('chandra-orbit', 0, 420, 40, -260), sky('chandra-orbit', 0, 800, -60, -700)], radio: ['Harr Pell', 'This channel is logged. I am only remarking that the Heron never once looks behind her.'],
          radioWon: ['Orim Day', 'She is heading down to the canal gates. Surveyors do not carry that many spanners.'] }),
        gather('Examine gate three at Sevenbridge and find how she is always early', 'chandra', [
          doc('Gate three', dyke(1), T.gate), person('Engineer Sabe', dyke(3), 'ngozi', 0x3a4a5a, next => speak(T.engineer, () => speak(T.orimDyke, next)))], { extra: [bystander(...ORIM)(dyke(4))] }),
        gather('Tell Keeper Ambry about the pin, and decide what Sevenbridge hears', 'chandra', [person('Keeper Ambry', dyke(0), 'hale', 0x5a5a4a, weigh(T.keeper, 'sluice', T.choice))], { extra: [bystander(...NELLA)(dyke(2)), bystander(...ORIM)(dyke(4))] }),
      ],
      () => [
        gather('Meet Irin Lase and Kara Pivet, who are looking for a missing city', 'city', [irin(quay(0), T.irin), person('Kara Pivet', quay(2), 'brisk', 0x8a5a3a, T.kara), person('Perr Voss', quay(3), 'rusk', 0x4a6078, T.perr)]),
        course('Lay Perr’s false lantern trail so Sceld’s scouts follow you, not the travellers', 'space', [sky('space', 1), sky('space', 1, 500, 80, -300), sky('space', 1, 900, -60, -800), sky('space', 1, 1400, 40, -1000)], {
          label: 'False lantern', radio: ['Perr Voss', 'Four lamps, four untidy wakes. Wobble a bit, that is how it should look. Forty thousand frightened people do not fly straight.'] }),
        flyTo('Read the knots at Dovetail’s empty anchor, where the travellers ought to be', 'space', sky('space', 2), { r: 240, hold: 4, label: 'The empty anchor',
          radio: ['Kara Pivet', 'No beacons left. Look for the moorings by their shine.'], pages: T.anchor }),
        quiet('In the dark reach, cut your drive and listen for forty thousand people keeping quiet', { zone: 'space', at: sky('space', 3), label: 'The dark reach', secs: 9,
          radio: ['Kara Pivet', 'Everything off. You will not see them. You will hear someone drop a pan, and then you will know.'], pages: [['Kara Pivet', 'There. Iron on iron, and then somebody being told off for it. That is a kitchen. That is them.', 'Go gently.']] }),
        ask('Plead with the deck elders and help the city decide about the berths', weigh(T.elders, 'berths', T.berths)),
        dogfight('Break the picket before it calls home, and keep the water barge whole', { zone: 'space', at: sky('space', 4), label: 'The picket line', foes: [['scrapper', 2, 'Picket cutter'], ['stiletto', 1, 'Picket leader']],
          guard: { type: 'freighter', name: 'Water barge', hull: 800 }, get radio() { return picked('berths') === 'filled' ? ['Deck elder Hanno', 'The grandmothers are across with Lase now. This barge is what the rest drink. Keep it.'] : ['Deck elder Hanno', 'All forty thousand drink from this barge. If their cutters report it, we are found, and then nobody drinks. Keep it.']; },
          radioWon: ['Harr Pell', 'Picket three is overdue. I am obliged to report that, in order, after item sixteen.'] }),
        escort('Bring the slowest barge through at her own pace; the city will not leave without her', { zone: 'space', from: sky('space', 4, -200, 0, 200), to: sky('space', 4, -1800, 120, 1300), speed: 26, ship: { type: 'barge', name: 'Slow Margery', hull: 1500, shield: 300 },
          waves: [[.25, [['scrapper', 2, 'Salvor']], ['Kara Pivet', 'Those are not hers. Salvage men, and they can smell the cooking from here.']], [.55, [['stiletto', 2, 'Salvor']], ['Irin Lase', 'May I advise? I will take your silence as a yes. Get behind her.']]],
          radio: { get start() { return picked('berths') === 'filled' ? ['Kara Pivet', 'Margery carries the looms and the big ovens. The old ones have gone on ahead. She still sets the pace.'] : ['Kara Pivet', 'Margery carries the old folk, the looms and the big ovens. Nobody goes faster than Margery.']; },
            hurt: ['Deck elder Hanno', 'She is holed aft. We are stuffing the hole with bedding.'], won: ['Deck elder Hanno', 'All lashings holding. The city is through, and nobody has lit a lamp.'] } }),
      ],
      () => [
        dash('Get Surgeon Tern through the blockade to Osset’s relay before the night tide closes', { zone: 'habes-orbit', from: sky('habes-orbit', 0), to: sky('habes-orbit', 0, 1500, -80, -900), secs: 30, label: 'The relay approach', start: 'Blockade line',
          radio: ['Surgeon Tern', 'She will offer us coffee on the way in, and she will mean it. Do not stop for it.'], radioWon: ['Harr Pell', 'Relay approach, one civil hull, one surgeon. Noted. Good landing, which is not in the form.'], radioLost: ['Lera Osset', 'The tide has shut on you. Go back out and take it again.'] }),
        gather('See Commander Osset and count the stores her people are living on', 'habes', [lera(relay(0), T.lera), doc('The store ledger', relay(1), T.stores)]),
        hold('Hold the gate while Sceld’s boarders try to take it by hand', { zone: 'habes', at: relay(2), label: 'The relay gate', secs: 45, r: 15, allies: [['officer', 2, 'Relay guard']],
          radio: ['Boarding officer', 'We are here to open the door, not to hurt anyone. Stretchers are coming up behind us.'],
          waves: [[4, [['baton', 3, 'Berth warden']]], [22, [['baton', 2, 'Berth warden'], ['bulwark', 1, 'Berth warden']], ['Boarding officer', 'Second party. Carry their wounded first, and then ours.']]],
          radioWon: ['Lera Osset', 'They stopped twice to bandage my sergeant. Now he will be very difficult to command.'] }),
        gather('Hear what Corrin and Iva Rael would do with the gate', 'habes', [corrin(relay(3), T.wall)], { extra: [bystander(...IVA)(relay(1)), bystander(...LERA)(relay(0))] }),
        quiet('Sit the night watch with a gunner who has her bag packed, and do not hurry her', { zone: 'habes', at: relay(4), label: 'The gunner’s post', foot: true, secs: 7, pages: T.gunner }),
        gather('Answer the Marshal, who has brought supper to the shore at Glassmere', 'habes', [sceld(shore(1), T.across)], { extra: [bystander(...HARR)(shore(2)), bystander(...LERA)(shore(3))] }),
      ],
      () => [
        reachZone('Take Pell’s countersign to Kharuun, where the rescued are waiting', 'kharuun'),
        gather('Walk camp four: the bunks, the school and the first woman Sceld ever carried', 'kharuun', [
          doc('The chalk on row one', camp(0), T.rows), doc('The school slate', camp(1), T.school), person('Grandmother Iske', camp(3), 'marsh', 0x7a5a6a, T.iske),
          corrin(camp(4), T.corrinCamp)], { extra: [bystander(...IVA)(camp(2))] }),
        gather('Speak with Harr Pell, who has counted the nights for herself', 'kharuun', [harr(camp(1), weigh(T.harr, 'harr', T.harrChoice))]),
        gather('Go back to the relay and advise Lera Osset about the gate', 'habes', [lera(relay(0), weigh(T.stand, 'ending', T.ending))], { extra: [bystander(...CORRIN)(relay(3)), bystander(...IVA)(relay(1))] }),
        dogfight('Keep Harr Pell’s cutter alive while she orders the fleet home', { zone: 'habes-orbit', at: sky('habes-orbit', 1), label: 'Pell’s cutter', guard: { type: 'shuttle', name: 'Pell’s cutter', hull: 800 },
          foes: [['stiletto', 2, 'Loyal escort'], ['halberd', 1, 'Loyal gunship']],
          get radio() { return picked('harr') === 'asked' ? ['Harr Pell', 'All ships. I have told the Marshal myself. I am not relaying an order. I am asking you to count your own decks, and then turn.'] : ['Harr Pell', 'All ships. I am directed to instruct you to turn for the ports. The night count follows. I will read it until you do.']; },
          radioLost: ['Harr Pell', 'Cutter holed. I am in a suit now, reading from memory. Come round.'],
          get radioWon() { return picked('harr') === 'asked' ? ['Captain Reyes', 'Constant Lamp turning. Harr, I counted. God help me, I counted every one. Turning.'] : ['Captain Reyes', 'Constant Lamp turning. Understood, Commander. We are used to doing as we are told.']; } }),
        gather('Hear the Marshal, taken at the lowered bridge, and see who learnt what', 'habes', [sceld(relay(2), next => speak(T.taken, () => speak(T.last, next)))], { extra: [bystander(...HARR)(relay(4)), bystander(...CORRIN)(relay(3)), bystander(...IVA)(relay(1))] }),
      ],
    ],
    endings: { open: 'The gate left up', welded: 'The gate welded' },
    log: [
      'Emberstrand was emptied by ships that arrived three days before the water. Nella Rusk stayed. Marshal Sceld says she knew for five months, and she does not lie.',
      [['Marshal Sceld picks the hour a failing thing gives way. Showed Sevenbridge the drawn pin; they turned her hulls away and are shoring gate three themselves.', { sluice: 'shown' }], ['Marshal Sceld picks the hour a failing thing gives way. Took her hulls and let Sevenbridge name its own day. Everyone left safely, and the port is hers.', { sluice: 'used' }]],
      [['Found Dovetail in the dark. Ten thousand of the old and sick took Irin Lase’s berths, and the city went on without them.', { berths: 'filled' }], ['Found Dovetail in the dark. The city stayed whole and hidden, and someone must keep taking it filters before the Marshal finds it.', { berths: 'hidden' }]],
      'Held Lera Osset’s gate. Corrin would weld it and has worked out who would die. Iva says ask them. The Marshal brought supper and would not say what she is early for.',
      [['Harr Pell was asked, and told the Marshal herself. The gate was left up, the fleet is going back to the ports, and no destination had ever been built.', { harr: 'asked', ending: 'open' }],
        ['Harr Pell was asked, and told the Marshal herself. The gate was welded; Fay and Anning died of it. The fleet is going back to the ports.', { harr: 'asked', ending: 'welded' }],
        ['Harr Pell was told, and came over. The gate was left up, the fleet is going back to the ports, and no destination had ever been built.', { harr: 'told', ending: 'open' }],
        ['Harr Pell was told, and came over. The gate was welded; Fay and Anning died of it. The fleet is going back to the ports.', { harr: 'told', ending: 'welded' }]],
    ],
    greets: {
      quellan: [['The harbours are taking their people back one deck at a time. Nobody has written to thank anyone, which I find restful, on the whole.', { ending: 'open' }], ['I have two names on my desk from Osset’s relay, and sixty-one ships of the living. I keep the names on top.', { ending: 'welded' }]],
      odessa: [['Sevenbridge people came through asking for timber. Good customers, bad sleepers.', { sluice: 'shown' }], ['Sevenbridge people came through asking after their bell. I hear you had it in your hold all along.', { sluice: 'used' }]],
      sable: [['Travellers in the market with their grandmothers’ recipes and nobody to tell them the measures.', { berths: 'filled' }], ['Somebody has been buying every filter in the district, a few at a time. I have not noticed and I am not noticing now.', { berths: 'hidden' }]],
      pim: [['A lady off the fleet asked me where the tide office is. She wants to close it at six.', { harr: 'asked' }], ['A lady off the fleet asked what she should do next. She waited for me to say.', { harr: 'told' }]],
      anwe: 'I have been asked to file forty thousand people who were saved and not delivered. There is no form. I am drawing one.',
    },
    bonds: {
      sluice: { shown: [['sg-nella', 14], ['sg-orim', -10], ['sg-sceld', -8]], used: [['sg-orim', 12], ['sg-nella', -12], ['sg-sceld', 6]] },
      berths: { filled: [['sg-irin', 8], ['sg-sceld', 4]], hidden: [['sg-irin', 6], ['sg-sceld', -4], ['sg-lera', 4]] },
      harr: { asked: [['sg-harr', 20]], told: [['sg-harr', 6]] },
      ending: { open: [['sg-lera', 10], ['sg-harr', 8]], welded: [['sg-lera', -6], ['sg-harr', -4]] },
    },
  };
};
