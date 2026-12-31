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
      ['Envoy Quellan', 'Emberstrand Harbour, on Elyndra. Twelve hundred people, one night, no shot fired. The water came in behind them exactly as she said it would. They have sent the Legation a letter of thanks to forward.'],
      ['Envoy Quellan', 'Nine ports, and I cannot write a protest against blankets. One woman refused to board. Nella Rusk. Go and ask her what I am failing to see.', [['What do you think you are failing to see?', 'How the Marshal’s ships are always at anchor before the trouble. Luck does not do nine in a row.', 'I will ask her.'], ['And if the Marshal is only good at this?', 'Then I shall be delighted, and you will have had a walk by the sea. I do not expect to be delighted.', 'I will go.']]]],
    table: [['The kitchen table', 'Four bowls, a ladle still in the pot, a child’s spoon on the floor. Nobody cleared because nobody thought they would be long. On the door, in neat chalk: WARM, FED, AND LISTED.', 'Try the next house.']],
    manifest: [['The allowance board', 'ONE BAG EACH. PETS WELCOME. BEDSIDE PHOTOGRAPHS WELCOME. FURNITURE, BELLS AND SHRINE STONES CANNOT BE CARRIED. Somebody has thought very hard about what a person will stay for, and let them bring it.', 'Read the date.']],
    tide: [['The tide board', 'High water came at the fifth bell on the ninth. The keeper’s note above it: fleet anchored offshore on the sixth. Three days early, with the soup already on.', 'Find Nella Rusk.']],
    nella: [
      ['Nella Rusk', 'If you have come with a blanket I have one. Sit. That was my neighbour’s chair and she would hate it empty.'],
      ['Nella Rusk', 'My mother is buried under that step and I am not leaving the step. They asked three times, beautifully. The third time they asked about the dog. I let them take the dog.', [['Were they wrong about the water?', 'No. It came to the second stair. They were right, and I would like to know how long they had been right before they told us.', 'So would I.'], ['What do you want?', 'My own street, lived in. Not a berth with my name chalked on it. My street.', 'I will remember that.']]],
      ['Nella Rusk', 'You did the New Hope, didn’t you? Took thirty off that same night. Then you know how quick a person says yes when you are standing there with a warm boat.', 'They needed it.', { 'cv.rescue': 'berth' }],
      ['Nella Rusk', 'You did the New Hope, didn’t you? Let them vote to stay sick aboard. I heard that and thought: there is one who will not carry me out over my own step.', 'It was their ship.', { 'cv.rescue': 'hold' }],
      ['Nella Rusk', 'There are men on the fish stairs with sacks. Stripping what could not be carried. She will not have allowed for them. No, that is wrong. She allows for everything.', 'Stay indoors.']],
    quay: [
      ['Marshal Sceld', 'You are not hurt. Good. My wardens were two streets away and I told them to wait. I wished to see whether you would stay for a stranger. It is good to see you again.'],
      ['Marshal Sceld', 'At the Zenith you thanked me for beds. Nobody used them. I did not count that against you; I counted it.', 'I remember.', { 'cv.sceld': 'thanked' }],
      ['Marshal Sceld', 'At the Zenith you turned down my beds because nobody had been asked. I have thought about that. I ask everyone now. I ask three times, and I bring the soup.', 'So I heard.', { 'cv.sceld': 'refused' }],
      ['Marshal Sceld', 'You may ask me anything. I do not lie. It saves a great deal of time.', [['Did you know the water was coming?', 'Yes. For five months. The sea wall had a year in it at the most.', 'Five months.'], ['Why not tell them five months ago?', 'I have told ports five months ahead. They hold meetings. In one of them the meeting was still sitting when the wall went.', 'You counted them.']]],
      ['Marshal Sceld', 'Ms Rusk, the third stair will flood on the spring tide, in nineteen days. That is not a threat. I will leave a boat. You need only untie it.'],
      ['Nella Rusk', 'She will, too. That is the worst of her. Where does the next boat go? Where does any of it go? Come back and tell me.', 'I will.'],
      ['Marshal Sceld', 'Mr Day here was carried out of my sixth port with his daughter. He will bring you aboard, if you wish to see it. I would rather you looked than guessed.', 'I will look.']],
    intake: [
      ['Harr Pell', 'Flagship Constant Lamp. Intake, Lieutenant Commander Pell. In order: your ship is berthed, your name is listed as rescued, your blanket is grey, and the blanket weighs one kilo and a half. People ask.'],
      ['Harr Pell', 'The Marshal says you are a visitor. My form has no box for visitor. I have drawn one. Please do not tell the clerks.', [['Do you enjoy this work?', 'I have checked in forty-one thousand people who would otherwise be dead. Enjoy is not the word I would choose. I would not give it back.', 'I see that.'], ['What are the locks on the deck doors?', 'They shut from the corridor side. It is a fire rule and also a lost child rule. It is also a lock. I will not pretend it is only the first two.', 'Thank you.']]],
      ['Harr Pell', 'The Marshal had your file read to me. On the New Hope you took the thirty off at once. She thinks you will understand us. I am to see that you are comfortable.', 'Is that an order?', { 'cv.rescue': 'berth' }],
      ['Harr Pell', 'The Marshal had your file read to me. On the New Hope you let thirty sick people vote to stay. She thinks you will be difficult. I am to see that you are comfortable.', 'I will try to be.', { 'cv.rescue': 'hold' }]],
    orim: [
      ['Orim Day', 'This is the good deck. Stove, bunks, a window that opens onto a picture of a garden. My girl Tansy sleeps eleven hours. In the old house she coughed all night.'],
      ['Orim Day', 'People keep telling me to sit down and be grateful. I am grateful. I have been grateful since spring. You can get very tired in one position.', [['Who told you it was spring here?', 'The wall clock does the seasons. Somebody kind set it.', 'Does anyone leave?'], ['What happens to the door at night?', 'It locks. I stopped hearing it about the second week. I am hearing it now because you asked.', 'I am sorry.']]],
      ['Orim Day', 'Nobody leaves. There is nowhere yet. They say the next place is being looked into. I owe that woman my daughter. Do not make me look into it with you.', 'Only as far as you like.']],
    supper: [
      ['Marshal Sceld', 'Eat first. The bread is from the fourth port. Now. The tenth is Sevenbridge, on Chandra. The canal dyke has a failing gate, number three. A storm season will finish it. I have the soundings, and you may copy them.'],
      ['Marshal Sceld', 'Their keepers will not leave their bells or their graves. Forty will die if the gate goes at night. Perhaps sixty. I have been wrong about such a number twice, both times low.', [['And when do you intend them to leave?', 'On the twelfth, by daylight, with my hulls alongside and the kettles hot.', 'The twelfth. You are sure of it.'], ['And after they leave?', 'They have a first night that is better than any they expected. Ask anyone below.', 'I asked about after.']]],
      ['Marshal Sceld', 'Show me the funeral you would have preferred to my berth. I ask it seriously. If you have one I should like to know its date.', 'I do not have one.'],
      ['Marshal Sceld', 'I read what you did about your lamps last winter. You brought a liner down a dark lane nose to tail and lost nobody who could be held. I was at the far end with blankets.', 'You were early.', { 'lanterns.ending': 'hold' }],
      ['Marshal Sceld', 'I read what you did last winter. You went after Teague Marrable and you took him. A man who drowns people for money. I have never once caught one. I am too busy with the people.', 'You were early.', { 'lanterns.ending': 'marrable' }],
      ['Harr Pell', 'The pinnace Heron leaves for Sevenbridge at second bell. Passengers: four engineers. Cargo: tools. Purpose, as logged: survey. I am required to tell a visitor if he asks, and I am telling you slightly before you ask.', 'Thank you, Commander.']],
    gate: [
      ['Gate three', 'The great pin that holds the gate is half drawn. It is not corroded here; the threads are bright and newly greased. A chalk mark on the post: 12th, fourth bell, hulls alongside.', 'Look for the engineers.']],
    engineer: [
      ['Engineer Sabe', 'Please do not touch that. It is set so that it gives in daylight, on a rising tide, a little at a time. It took me nine days to get it that gentle.'],
      ['Engineer Sabe', 'Left alone it goes some night this winter, all at once. We did not invent the rot. We picked the hour. I have a mother in a town that did not get an hour picked.', 'Did she order it?'],
      ['Engineer Sabe', 'She signed it. She signs all of them. Nine ports, nine signatures, and nobody drowned. Write that down as well, if you are writing.', 'I will write both.']],
    orimDyke: [
      ['Orim Day', 'So that is how. She finds what will break inside the year and breaks it on a day she can stand next to it. Tansy’s cough and the sea wall. Was it our wall too?', 'Very probably.'],
      ['Orim Day', 'Ms Rusk followed us on the mail boat. She wants to see a town told in time. Then warn her crews before you tell the town. There are ratings on those hulls who carried my girl up a ladder. A town that hears this will not ask which sailor knew.', 'I will think about who hears first.']],
    keeper: [
      ['Keeper Ambry', 'My grandfather hung that bell. You have the look of somebody carrying bad news and a choice about it. Say the news.'],
      ['Keeper Ambry', 'Gate three. Well. We have been saying next year about gate three since before I had teeth.']],
    choice: ['Keeper Ambry', 'We can have the town in the square in an hour. What are they going to hear from you?', [
      ['shown', 'Show them what her people did', 'They will turn her hulls away', [['Keeper Ambry', 'They will not board a ship that draws the pin first. Neither would I. We will shore gate three with barge timber and our own backs, and we will not sleep this winter.'], ['Orim Day', 'You did it to her in a square full of people. Some of her sailors were buying onions. One of them has a split head. He carried Tansy.', 'I did not wish that.'], ['Nella Rusk', 'You let them know before they chose. That is all I wanted on the sixth. It may drown us, and I still wanted it.', 'Keep the timber coming.']]],
      ['used', 'Take her ships and name your own day', 'Everyone leaves safely, and the port is hers', [['Keeper Ambry', 'So the gate is real and the day is ours. The eighteenth. We take the bell down ourselves, and her engineer can seat that pin until then. The bell goes in your hold.'], ['Nella Rusk', 'You knew what she does and you booked her. They will walk up those ramps on their own day, smiling, and they will not know what day it is after.', 'They will all be alive.'], ['Orim Day', 'Thank you. You could have set the crews and the town on each other and you did not. I will tell Tansy we went to fetch some people.', 'Fetch them all.']]]]],
    irin: [
      ['Irin Lase', 'May I come through this door? It is only a gangway. I ask anyway. Irin Lase. I have ten thousand berths leased from four harbours and nobody to offer them to.'],
      ['Irin Lase', 'Dovetail lashes forty thousand travellers into one city every tenth year. This year they did not come. A cousin fleet took the Marshal’s help two years ago. None of it has sailed since.', 'So they are hiding.'],
      ['Irin Lase', 'I want to broadcast that help is coming. They would hear it and be less afraid.', [['Who else would hear it?', 'Her. Yes. I had got as far as the children and stopped there.', 'Keep it off the air.'], ['Would they believe it from a transmitter?', 'They would believe somebody was looking. That is what they are afraid of. All right. No broadcast.', 'Thank you.']]]],
    kara: [
      ['Kara Pivet', 'Sit, you are thin. Peel those. I have cooked for five gatherings and I know where a frightened city goes, and I am not saying it within a mile of a radio.'],
      ['Kara Pivet', 'Two ways to tell you. Past the empty anchor, look for the lantern hung wrong way up. After that, lamps out, and listen for pans.', [['Why would you trust me?', 'I do not. I trust a person who peels without being asked twice. It is all I have to go on.', 'I will take it.'], ['Are you well enough to travel?', 'I am old enough to be on everybody’s list of who ought to. Peel.', 'Peeling.']]]],
    perr: [
      ['Perr Voss', 'Hello. Sorry, not you, the lamp. Perr Voss, rescue section, on loan. I have four old buoys. I can make a trail that looks exactly like forty thousand people being careless.'],
      ['Perr Voss', 'I learnt how from Teague Marrable, who lit false lamps and sold what they broke, and I told the section so before anybody had to find out. So I can say it out loud: this is his trick, used on somebody who means well.', 'Use it.', { 'lanterns.perr': 'open' }],
      ['Perr Voss', 'You know where I learnt it. They all do now. You kept it for me, and I told them myself, one lamp too late for Lio. I should like to do one good thing with it.', 'Lay the lamps.', { 'lanterns.perr': 'kept' }],
      ['Perr Voss', 'Fly the marks in order. Her scouts read drive wakes. Give them one to read. It will cost you most of your fuel margin.', 'Spend it.']],
    anchor: [
      ['Kara Pivet', 'There. Lantern upside down on the third mooring. That means we have gone and we are not all right. A knot under it: seven turns. Seven weeks of filters when they left.'],
      ['Tova Hern', 'Tova Hern, keeping the count for the rescue section. Forty thousand, Kara says. I only say numbers I have heard, so: she says. Two weeks gone. That leaves five.', 'Then five.'],
      ['Harr Pell', 'Open channel, to whoever is at the anchor. Commander Pell. The Marshal’s estimate is five weeks of filters, and she asks me to say she would be glad to be wrong. End of message.', 'Do not answer.']],
    elders: [
      ['Deck elder Hanno', 'You found us, so she can. Speak quickly, there is a water line behind you. No, stay. They may as well hear.'],
      ['Irin Lase', 'May I speak on your deck? Ten thousand berths. Anyone may refuse them. I will not board a ship that has not asked me aboard.'],
      ['Deck elder Hanno', 'We have five weeks of filters and seven to clean water. Some of our old will not see the difference. We chose the dark knowing that. Were any of her people asked what they knew?', 'No.'],
      ['Corrin Rael', 'Corrin Rael, lamp keeper, on the lane channel. Ten thousand into forty thousand. Send the oldest and the filters last three weeks longer. It works out. I am sorry, it works out very nicely.', 'We heard you.'],
      ['Corrin Rael', 'Last winter you thanked me for putting out a tender’s lamp. So I will say it without waiting to be asked: somebody has to choose the ten thousand.', 'Not you.', { 'lanterns.corrin': 'thanked' }],
      ['Corrin Rael', 'Last winter you made me answer for a lamp I put out. So ask me this one now, before. Who chooses the ten thousand?', 'They do.', { 'lanterns.corrin': 'answered' }]],
    berths: ['Irin Lase', 'They will take your word for what can be done. What are you asking them to do?', [
      ['filled', 'Fill the berths with the old and the sick', 'They live. The city may not gather again', [['Deck elder Hanno', 'Then the grandmothers go, if they will. Most will, when you put it to them that the children drink longer. That is a hard way to put it. You did put it.'], ['Kara Pivet', 'I am on the list. Who ties the lashings? Who says whose turn at the oven? Ten years from now they will not know how this is done.', 'They will be alive to ask you.']]],
      ['hidden', 'Run them supplies and keep them sailing', 'The city stays whole, and you must keep finding it first', [['Deck elder Hanno', 'Filters by night, then, in your own hold, and never twice by the same road. And if you are followed, do not come.'], ['Irin Lase', 'Then my berths go home empty. I asked and they said no. That is allowed. It is the whole point. It is very hard to watch.', 'Yes.']]]]],
    stores: [['The store ledger', 'Flour, nineteen days at full ration. Water recycler, main pump: cracked housing. In the margin in a courteous hand, copied from a letter: your pump will fail on the twentieth night. It was checked. She is right.', 'Close the ledger.']],
    lera: [
      ['Lera Osset', 'Relay commander Osset. I have read the ration book aloud to them, every line, twice. Three hundred and six people. Fifteen walked out on Fifthday.'],
      ['Lera Osset', 'At dusk she puts her ovens upwind. Fresh bread. I cannot fire on a bakery. I will not fire on a ship carrying evacuees. She knows both.', [['What keeps the rest here?', 'Some have relatives in her camps who write that it is lovely. Some noticed every letter says lovely.', 'Keep those letters.'], ['Do you want to stay?', 'I want a relay where staying is something somebody did. Not something that happened to them because a door stuck.', 'Then we find out what they want.']]],
      ['Lera Osset', 'She quotes your Table at me. A port must let a ship land, whatever its papers, always. So her supper boats land. I am the law’s most obedient idiot.', 'It was meant for refugees.', { 'cv.passage': 'standing' }],
      ['Lera Osset', 'Your Table gave a year’s landing and then ask again. The year is up in spring. She has sent a very polite request for the renewal, with a pie.', 'Do not sign hungry.', { 'cv.passage': 'temporary' }],
      ['Lera Osset', 'Irin’s grandmothers are in my east gallery. Two hundred of them. They knit at my sentries and they eat. I am down three days of flour and up a great deal of nerve.', 'They insisted.', { berths: 'filled' }],
      ['Lera Osset', 'Her picket is thin tonight. A third of it is out in the dark reach hunting a city with lamps off. Your travellers are holding my door open without knowing it.', 'Let us use it.', { berths: 'hidden' }],
      ['Lera Osset', 'Sevenbridge sends flour. Barge people, with sore backs, who have not slept. Gate three is still up, mostly.', 'Mostly.', { sluice: 'shown' }],
      ['Lera Osset', 'The Sevenbridge people sailed with her on their own day. Keeper Ambry writes that it is very comfortable and asks what month it is.', 'He chose the day.', { sluice: 'used' }]],
    wall: [
      ['Corrin Rael', 'I came to tend the relay lamp and stayed to read her. Look at her dispositions. She has not wasted a hull. Nine ports, two hundred thousand people, none dead. I have been doing this sum since I was eighteen and I have never once got it that clean.', 'You admire her.'],
      ['Corrin Rael', 'Very much. Which is why I know what beats her. Weld the outer gate. Frightened hungry people are not choosing anything. In twelve days the witness arrives from Harr’s fleet, or she does not.', [['And if somebody wants out?', 'Two will try the outer hull. Ludo Fay, who is eighteen and fast and thinks he is faster. And Mrs Anning, whose sister writes to her from the camps.', 'You already know their names.'], ['What does it cost?', 'Two. I have it down to Ludo Fay and Mrs Anning. Against perhaps a hundred and fifty who walk out into something we cannot see.', 'You worked out who.']]],
      ['Iva Rael', 'Ask them. Ask Anning. She is downstairs.', 'Ask them what?'],
      ['Iva Rael', 'If they want a door. Then tell him her answer. He will not like it either way.'],
      ['Corrin Rael', 'My sister thinks there is always time to ask. There are nineteen days of flour. I counted them so that she would not have to.', 'I heard you both.'],
      ['Iva Rael', 'He put out a lamp for you to thank him. Now he thinks doors are lamps.', 'They are not.', { 'lanterns.corrin': 'thanked' }],
      ['Iva Rael', 'You made him answer for the tender. Make him answer for Anning.', 'I will.', { 'lanterns.corrin': 'answered' }]],
    gunner: [
      ['Gunner Lowe', 'You can sit on the bag. It is only my bag. I packed it on Thirdday. My mother is aboard the Constant Lamp and she says there is a bath.'],
      ['Gunner Lowe', 'I will not go tonight. I might go tomorrow. It is odd, nobody has sat down with me who did not want something.', [['I want you to stay', 'I know. Say it sitting down and it is not so bad.', 'Then I have said it.'], ['I want to know what you want', 'A bath. And to look Lera in the face afterwards. I cannot see how you get both.', 'Nor can I, yet.']]]],
    across: [
      ['Marshal Sceld', 'Sit down. There is soup. I have not fired once, and your gate opens from your own side. You are asking them to be cold for your opinion.'],
      ['Marshal Sceld', 'The pump goes on the twentieth night. I have offered Commander Osset a new housing. She has not accepted it because it comes with my engineers. I would not accept it either.', [['What is on the thousandth night?', 'Which port? Ah. You mean for them. They are warm. I am attending to the eleventh port.', 'That is not an answer.'], ['What are you early for?', 'For the tide at the eleventh port.', 'And after all the tides?']]],
      ['Marshal Sceld', 'No. I will not answer that one. I will not answer it falsely either, so we had better talk about the pump.'],
      ['Harr Pell', 'For the record, Marshal. Supper delivered to the relay, forty covers. Returned uneaten, three. Returned eaten, thirty-seven. I had the soup myself. It is good.', 'Commander, sit.']],
    rows: [['The chalk on row one', 'Each bunk has a name and a number of nights, chalked up each morning by whoever is kind enough. The top bunk says 996. The next says 996. Somebody has drawn a flower beside one.', 'Walk on down.']],
    school: [['The school slate', 'WHERE WE ARE GOING, a composition. Twenty-two slates. Nineteen of them are about the soup.', 'Set them straight.']],
    iske: [
      ['Grandmother Iske', 'First port. I was the first up the ramp, they gave me a flower for it. Nine hundred and ninety-six nights. It is very nice. Is the house ready?'],
      ['Grandmother Iske', 'I mean the next house. She said, first we get you out, and then we see. She never lied to me. I am still seeing.', 'I will take that to her.'],
      ['Orim Day', 'Tansy asked me how long we are here. I had it ready. I had had it ready for a year. I opened my mouth and there was nothing in it.', 'Stay with her.']],
    corrinCamp: [
      ['Corrin Rael', 'Clean water. No fever. Nobody has died here who would not have died anyway. I checked, I wanted to find one. She did everything right up to the first morning.'],
      ['Corrin Rael', 'And then she stopped. That is the whole failure. She moved them and did not finish them. A house for each one, work, a school, a date. Somebody who carries people has to carry them all the way.', [['Or ask where they want to go', 'Bettan, the third child in row four, wants to go to the moon with the soup. You cannot run forty thousand like that.', 'You can ask.'], ['Who does the finishing?', 'Somebody willing. She was nearly willing enough. It is strange to be so sorry for someone’s schedule.', 'It was never only a schedule.']]],
      ['Iva Rael', 'He says finish. These are people. They are not a job of sewing.']],
    harr: [
      ['Harr Pell', 'Report. In order. Camp four, occupants eleven thousand two hundred and six. Water, adequate. Food, adequate. Destination, none. Building begun toward a destination, none. Orders drafted for same, none. I searched the Marshal’s own files. Night count, first intake:'],
      ['Harr Pell', 'Nine hundred and', 'Commander?'],
      ['Harr Pell', 'I told Grandmother Iske at intake that it would be a few weeks. That was me. The Marshal never says it. I said it, because it was on my card, and I am very good with a card.'],
      ['Harr Pell', 'Excuse me. Where was I. Nine hundred and ninety-six. In four nights it is a thousand. I have served her nine years and I want to have served something good. I do not know what you expect me to do.', [['What did you do before the fleet?', 'Harbour clerk. I closed the tide office at six, because there was somebody to collect from school. There still is. I write on Sundays. I have not said which deck of what.', 'I like you, Commander.'], ['Would she lie to you now?', 'No. That is the difficulty. If she lied I could simply leave.', 'Yes.']]]],
    harrChoice: ['Harr Pell', 'I am standing in the wrong place for an officer. Say what you have to say to me.', [
      ['asked', 'Ask her what she wants to do', 'She may walk back to her ship', [['Harr Pell', 'What I want. Nobody has put that to me since I was nineteen, and then it was about lunch. Give me a moment. I shall need to do it in order.'], ['Harr Pell', 'I want to tell her first. To her face. Then I want the fleet turned for the ports, with the passengers on deck so that each harbour can see whom it has. I will not let anyone hurt her. Those are my terms. Mine.', 'Agreed.']]],
      ['told', 'Tell her to bring the night count and come over', 'She will, because she was told', [['Harr Pell', 'Yes. Understood. Bring the count, take the watch officers who will come, turn what hulls I can. Is there a time you want it by?'], ['Harr Pell', 'That was very easy. I want to remark on it once. It was as easy as the first day I did it for her. I am not complaining. You are probably right, and there are four nights.', 'There are four nights.']]]]],
    stand: [
      ['Lera Osset', 'Pell has sent word. Her ships turn at dawn if she can carry them, and until then the Marshal’s ovens are burning and my gate is still a gate.'],
      ['Corrin Rael', 'Four nights. Weld it and nobody else walks into camp four. Fay and Anning will try the hull. I am not saying it to win. It is in front of us.'],
      ['Iva Rael', 'Anning is here. Ask.'],
      ['Mrs Anning', 'My sister says it is lovely. She has said it for two years in the same five words. I want to go and hear what else she has. Or I did. Ask me again in an hour.', 'I will ask.'],
      ['Lera Osset', 'Irin’s old people say they have been carried once this year and they will sit this one out. They would, either way.', 'Good.', { berths: 'filled' }]],
    ending: ['Lera Osset', 'My relay, and your advice, and I will take it. The gate?', [
      ['open', 'Open it. Anyone may leave, and we hold with the rest', 'The garrison halves', [['Lera Osset', 'Gate up. A hundred and forty-four walking. Gunner Lowe is among them, with the bag. A hundred and forty-seven staying, and for the first time I can say each of them is staying.'], ['Mrs Anning', 'I will walk over, see her, and ask what month she thinks it is. Keep my cup.', 'It will be here.'], ['Corrin Rael', 'You have halved it. If Pell is a day late this place falls. I hope very much that I am only being arithmetical.', 'So do I.']]],
      ['welded', 'Weld it until Pell turns the fleet', 'It holds. Two will try the outer hull', [['Lera Osset', 'Welded. Nobody shouted. Gunner Lowe unpacked, then packed again.'], ['Lera Osset', 'Third night. Ludo Fay and Mrs Anning went out by the outer hull. Fay’s line parted. Anning went back for him. We have them both under a flag.', 'He named them.'], ['Iva Rael', 'She had said ask again in an hour.', 'I did not.'], ['Corrin Rael', 'I had it right. I wish you knew how much I wanted to have it wrong.', 'I believe you.']]]]],
    taken: [
      ['Marshal Sceld', 'Commander Pell told me to my face, in order. She did not stop once. I was proud of her. I am to be held here, I understand. Did everyone get off?', [['Every one of the camp ships is under way', 'Good. Then count them at the other end. I did not.', 'They will be counted.'], ['Off what?', 'Any of it. The ports. The hulls. Did anyone stay behind?', 'Some chose to.']]],
      ['Marshal Sceld', 'You asked me about the thousandth night. I have thought about it for four days, which is more than I had. I meant to build it afterwards. There was always a port before afterwards. That is the whole of my answer, and it is not sufficient.'],
      ['Marshal Sceld', 'Ms Rusk’s third stair went under on the nineteenth day. I left the boat.', 'She untied it. For the neighbour’s chair.'],
      ['Marshal Sceld', 'The gate at Sevenbridge went on a night in the thaw. No hull of mine within a week. I had the dead as forty. It was seven; they had moved their beds upstairs. I am glad to have been high.', 'Seven is seven.', { sluice: 'shown' }],
      ['Marshal Sceld', 'Sevenbridge is aboard the camp ships, asking for its bell. You chose their day. I would have chosen a worse one, and they would be no nearer home.', 'They are going home now.', { sluice: 'used' }],
      ['Marshal Sceld', 'Dovetail I never did find. I am told it has lamps again, a few. They left one hanging for the old people you carried out. I should have liked to see it done the other way.', 'So would Kara.', { berths: 'filled' }],
      ['Marshal Sceld', 'Dovetail I never did find. You went to them by a different road each time. My scouts admired it. They are whole, and they were hungry for a month.', 'They chose that.', { berths: 'hidden' }],
      ['Harr Pell', 'Marshal, you are early for something. You have been early for it since the first port. What is it?', 'Answer her.'],
      ['Marshal Sceld', 'No.'],
      ['Harr Pell', 'Her face did that. I have seen it do that once, at a survey table, with an empty chart. She will not say, and she does not lie, so she will not say it is nothing.', 'Then we will have to find out.']],
    last: [
      ['Corrin Rael', 'I have been drawing it. Camp four with an end to it. Streets, trades, who goes where on which day. It closes. If somebody had been allowed to finish, it closes.', 'Who would they be asking?'],
      ['Corrin Rael', 'At the start? Nobody. You ask at the end, when there is something good to show them. She had the courage for half. That is what I learnt here.', 'That is not what I learnt.'],
      ['Iva Rael', 'Put it away, Corrin. Come and eat.'],
      ['Harr Pell', 'Last report of the fleet, in order. Ships under way, sixty-one. Passengers on deck, all who wish. Officer reporting, unemployed. The soup was good. End.', 'Stay for supper, Harr.', { ending: 'open' }],
      ['Harr Pell', 'Last report of the fleet, in order. Ships under way, sixty-one. Dead at this relay, two, names attached. I will take the letter to the sister. Officer reporting, unemployed. End.', 'I will come with you.', { ending: 'welded' }]],
  };

  return {
    script: T,
    offer: [
      ['Envoy Quellan', 'You will remember Marshal Sceld, who had beds for everyone. She has taken a ninth port without firing. It has thanked her. The tenth is being studied, and she is not rude enough to deny it.'],
      ['Envoy Quellan', 'You brought people home last winter by knowing what they would not let go of. So does she. That is why I am asking you and not a fleet.'],
      ['Envoy Quellan', 'Will you go and look at Emberstrand, and then at whatever it leads to?', 'I will look.']],
    chapters: [
      () => [
        talkCity('quellan', 'Hear from Envoy Quellan how Emberstrand Harbour was emptied', next => speak(T.quellan, next)),
        reachZone('Go down to Elyndra, where Emberstrand emptied in one night', 'elyndra'),
        gather('Learn what the townsfolk were allowed to take, and when the water came', 'elyndra', [
          doc('The kitchen table', port(1), T.table), doc('The allowance board', port(2), T.manifest), doc('The tide board', port(3), T.tide)]),
        gather('Speak to Nella Rusk, who refused to board', 'elyndra', [nella(port(0), T.nella)]),
        fight('Drive the strippers off Nella’s street', { zone: 'elyndra', at: port(4), label: 'The fish stairs', foes: [['thug', 2, 'Stripper'], ['hookman', 1, 'Stripper']],
          radio: ['Stripper', 'It is abandoned. That makes it nobody’s. Walk away, it is only chairs.'], radioWon: ['Nella Rusk', 'Put the chair back. That one is Mrs Tabb’s. Thank you.'] }),
        gather('Meet the woman who was here first: Marshal Sceld, on the quay', 'elyndra', [sceld(port(2), T.quay)], { extra: [bystander(...NELLA)(port(0))] }),
      ],
      () => [
        flyTo('Join Sceld’s flagship above Elyndra, as one of the rescued', 'elyndra-orbit', sky('elyndra-orbit', 0), { r: 260, hold: 3, label: 'Flagship Constant Lamp',
          radio: ['Orim Day', 'Come in slowly and they will think you have been through something. Well. You have.'], scene: hang('barge', sky('elyndra-orbit', 0), 'Constant Lamp', 2.4), pages: T.intake }),
        ask('Walk the evacuee deck with Orim Day and hear what rescue is like', next => speak(T.orim, next)),
        ask('Take supper with the Marshal and learn which port comes tenth', next => speak(T.supper, next)),
        tail('Follow the pinnace Heron, unseen, to see what her engineers do at Sevenbridge', { zone: 'chandra-orbit', name: 'Pinnace Heron', ship: 'shuttle', speed: 34,
          path: [sky('chandra-orbit', 0), sky('chandra-orbit', 0, 420, 40, -260), sky('chandra-orbit', 0, 800, -60, -700)], radio: ['Harr Pell', 'This channel is logged. I am only remarking that the Heron does not look behind her.'],
          radioWon: ['Orim Day', 'She is going down to the canal gates. Surveyors do not take that many spanners.'] }),
        gather('Examine gate three at Sevenbridge and find how she is always early', 'chandra', [
          doc('Gate three', dyke(1), T.gate), person('Engineer Sabe', dyke(3), 'ngozi', 0x3a4a5a, next => speak(T.engineer, () => speak(T.orimDyke, next)))], { extra: [bystander(...ORIM)(dyke(4))] }),
        gather('Tell Keeper Ambry about the pin, and decide what Sevenbridge hears', 'chandra', [person('Keeper Ambry', dyke(0), 'hale', 0x5a5a4a, weigh(T.keeper, 'sluice', T.choice))], { extra: [bystander(...NELLA)(dyke(2)), bystander(...ORIM)(dyke(4))] }),
      ],
      () => [
        gather('Meet Irin Lase and Kara Pivet, who are looking for a missing city', 'city', [irin(quay(0), T.irin), person('Kara Pivet', quay(2), 'brisk', 0x8a5a3a, T.kara), person('Perr Voss', quay(3), 'rusk', 0x4a6078, T.perr)]),
        course('Lay Perr’s false lantern trail so Sceld’s scouts follow you, not the travellers', 'space', [sky('space', 1), sky('space', 1, 500, 80, -300), sky('space', 1, 900, -60, -800), sky('space', 1, 1400, 40, -1000)], {
          label: 'False lantern', radio: ['Perr Voss', 'Four lamps, four untidy wakes. Wobble a bit. Forty thousand people do not fly straight.'] }),
        flyTo('Read the knots at Dovetail’s empty anchor, where the travellers ought to be', 'space', sky('space', 2), { r: 240, hold: 4, label: 'The empty anchor',
          radio: ['Kara Pivet', 'No beacons. Look for the moorings by their shine.'], pages: T.anchor }),
        quiet('In the dark reach, cut your drive and listen for forty thousand people keeping quiet', { zone: 'space', at: sky('space', 3), label: 'The dark reach', secs: 9,
          radio: ['Kara Pivet', 'Everything off. You will not see them. You will hear somebody drop a pan.'], pages: [['Kara Pivet', 'There. Iron on iron, and then somebody being told off. That is a kitchen. That is them.', 'Go gently.']] }),
        ask('Plead with the deck elders and help the city decide about the berths', weigh(T.elders, 'berths', T.berths)),
        dogfight('Break the picket before it calls home, and keep the water barge whole', { zone: 'space', at: sky('space', 4), label: 'The picket line', foes: [['scrapper', 2, 'Picket cutter'], ['stiletto', 1, 'Picket leader']],
          guard: { type: 'freighter', name: 'Water barge', hull: 800 }, get radio() { return picked('berths') === 'filled' ? ['Deck elder Hanno', 'The grandmothers are over with Lase. This barge is what the rest drink. Keep it.'] : ['Deck elder Hanno', 'All forty thousand drink from this barge. If their cutters report it, we are found. Keep it.']; },
          radioWon: ['Harr Pell', 'Picket three is overdue. I am obliged to report that. I will report it in order, after item sixteen.'] }),
        escort('Bring the slowest barge through at her own pace; the city will not leave without her', { zone: 'space', from: sky('space', 4, -200, 0, 200), to: sky('space', 4, -1800, 120, 1300), speed: 26, ship: { type: 'barge', name: 'Slow Margery', hull: 1500, shield: 300 },
          waves: [[.25, [['scrapper', 2, 'Salvor']], ['Kara Pivet', 'Those are not hers. Salvage men. They smelt the cooking.']], [.55, [['stiletto', 2, 'Salvor']], ['Irin Lase', 'May I advise? I will take that as yes. Behind you.']]],
          radio: { get start() { return picked('berths') === 'filled' ? ['Kara Pivet', 'Margery carries the looms and the big ovens. The old have gone. She still sets the pace.'] : ['Kara Pivet', 'Margery carries the old, the looms and the big ovens. Nobody goes faster than Margery.']; },
            hurt: ['Deck elder Hanno', 'She is holed aft. We are stuffing it with bedding.'], won: ['Deck elder Hanno', 'All lashings holding. The city is through, and nobody has lit a lamp.'] } }),
      ],
      () => [
        dash('Get Surgeon Tern through the blockade to Osset’s relay before the night tide closes', { zone: 'habes-orbit', from: sky('habes-orbit', 0), to: sky('habes-orbit', 0, 1500, -80, -900), secs: 30, label: 'The relay approach', start: 'Blockade line',
          radio: ['Surgeon Tern', 'She will offer us coffee on the way. She means it. Do not stop.'], radioWon: ['Harr Pell', 'Relay approach, one civil hull, one surgeon. Noted. Good landing. That last is not in the form.'], radioLost: ['Lera Osset', 'Tide has shut. Go back out and take it again.'] }),
        gather('See Commander Osset and count the stores her people are living on', 'habes', [lera(relay(0), T.lera), doc('The store ledger', relay(1), T.stores)]),
        hold('Hold the gate while Sceld’s boarders try to take it by hand', { zone: 'habes', at: relay(2), label: 'The relay gate', secs: 45, r: 15, allies: [['officer', 2, 'Relay guard']],
          radio: ['Boarding officer', 'We are here to open the door, not to hurt you. Stretchers are behind us.'],
          waves: [[4, [['baton', 3, 'Berth warden']]], [22, [['baton', 2, 'Berth warden'], ['bulwark', 1, 'Berth warden']], ['Boarding officer', 'Second party. Carry their wounded first, then ours.']]],
          radioWon: ['Lera Osset', 'They stopped twice to bandage my sergeant. He is going to be very difficult to command.'] }),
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
          radioLost: ['Harr Pell', 'Cutter holed. I am in a suit and reading from memory. Come round.'],
          get radioWon() { return picked('harr') === 'asked' ? ['Captain Reyes', 'Constant Lamp turning. Harr, I counted. God help me, I counted. Turning.'] : ['Captain Reyes', 'Constant Lamp turning. Understood, Commander. We are used to doing as we are told.']; } }),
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
      quellan: [['The harbours are taking their people back one deck at a time. Nobody has written to thank anyone, which I find restful.', { ending: 'open' }], ['I have two names on my desk from Osset’s relay, and sixty-one ships of the living. I keep the names on top.', { ending: 'welded' }]],
      odessa: [['Sevenbridge people came through asking for timber. Good customers, bad sleepers.', { sluice: 'shown' }], ['Sevenbridge people came through looking for their bell. I hear you had it in your hold.', { sluice: 'used' }]],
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
