// The Convergence: everything anybody says. A page is [speaker, line, the player's reply]; mechanics are in convergence.js.
// The ship: the Patient Margin, 212 passengers and relief stores, signed in as arrived by five worlds in one week. It landed on none.
// Each world told one small lie for a decent reason. Together they made a ship that no port may admit, because it has already come.
const O = 'Odessa', I = 'Ines Cade', H = 'Warden Hadda Roun', J = 'Jorren Bly', T = 'Observer Ansel Tove', M = 'Clerk Maren Dool', A = 'Dock-steward Halme Aster', V = 'Lio Varrow', B = 'Captain Ro Brume', W = 'Wick Tamble', S = 'Comptroller Sohl', Q = 'Envoy Quellan', R = 'Registrar Anwe';

export const TITLE = {
  cv_arrivals: ['The Ship That Arrived', 'Act I', 'Odessa’s apprentice was aboard a ship the board says has landed. He has not come home.'],
  cv_kharuun: ['Water, Signed For', 'Act II: Kharuun', 'Ashwater signed for forty drums from the Patient Margin. Ask the well.'],
  cv_elyndra: ['The Kept Observation', 'Act II: Elyndra', 'A watch tower at Crownwater logged the ship going by. Somebody has to read what it logged.'],
  cv_chandra: ['A Head Count', 'Act II: Chandra', 'Two hundred and twelve people voted in Votive Capital without setting foot in it.'],
  cv_habes: ['The Courtesy of the House', 'Act II: Habes', 'House Tessivar put its crest on the ship. A pilot at Habes would like you not to ask why.'],
  cv_margin: ['The Patient Margin', 'Act III', 'Four receipts, one bearing. Something is keeping very still in the Lantern Drift.'],
  cv_table: ['Terms at the Table', 'Act IV', 'Five worlds sit down at the Zenith Exchange. None of them came to apologise.'],
  cv_lane: ['The Next Departure', 'Act V', 'One old ship, one open lane, and whoever turned up to hold it.'],
};
export const CALL = [O, 'You flew my crate and you brought my ship back with the wings on. I have a harder one. It is not a delivery. It is the opposite of a delivery. Come and see me.'];
export const OFFER = [
  [O, 'I had an apprentice. Wick Tamble. Nineteen, all elbows, best hands for a coupling I ever saw. He went out on the Patient Margin with two hundred and eleven other people and a hold full of water filters.', 'Went out where?'],
  [O, 'Round. Five worlds, one relief run, everybody chips in, everybody gets a stop. She was due here five weeks ago. And the board downstairs says she arrived.', 'So where is he?'],
  [O, 'That is what I asked the desk. The desk said, madam, he has arrived. I have looked at the pad. I have looked under the pad. I would like you to go and look at the paper.', 'I will look at the paper.']];

// ---------------------------------------------------------------- Act I
export const ARRIVALS = {
  ines: [
    [I, 'Arrivals. If you are here about the Patient Margin, she has arrived. That is what the board says and I am paid to agree with the board.', 'Did you see her land?'],
    [I, 'I saw the entry. The entry was very clear. There are three copies posted, over there, there and there. I would read all three. I am not telling you to read all three.', 'I will read all three.']],
  copies: [
    ['Berth copy', [['Berth copy, Halden', 'PATIENT MARGIN. Arrived 04:10. Berth 6. Passengers 212. Fees paid.\n\nBerth 6 has a tree growing in it.', 'Nobody has parked there in years.']]],
    ['Relief copy', [['Relief copy, Halden', 'PATIENT MARGIN. Arrived 11:30. Stores received in full. Contribution credited to the city.\n\nSame day. Seven hours later. It would appear she arrived twice.', 'Received by whom?']]],
    ['Clearing copy', [['Clearing copy, the Settling House', 'PATIENT MARGIN. Delivery DISPUTED by four other ports, each reporting arrival. Dispute settled. Voyage CLOSED. No further landing permitted under this name.\n\nSigned, A. Sohl, Comptroller.', 'Four other ports.']]]],
  confess: [
    [I, 'You read them. I can tell, you have gone quiet. It was me. I wrote the first one.', 'Why?'],
    [I, 'She was an hour out, on the radio, close enough to hear the kettle. If she was in before the quarter closed, the lower decks got their filters this season and not next. So I wrote her in. An hour early. It was only an hour.', 'And then?'],
    [I, 'And then four other desks had the same idea. Now she has landed on five worlds and she is not allowed to land on any of them. A port cannot admit a ship that has already come. They turned her away from here, politely. I had to do it. I used the good voice.', 'Will you say that again, to somebody who matters?']],
  witness: ['Ines Cade', 'What she says next could cost her the desk. It could also be the only honest thing in the file.', [
    ['public', 'Say it out loud, under your own name', 'Strongest at the table. She will be known for it', [[I, 'My own name. Right. It has been a while since anybody asked for that one.', 'Thank you, Ines.']]],
    ['limited', 'Write it down. Only the delegates will read it', 'Sealed. Enough to be heard, not enough to be hunted', [[I, 'Sealed. I can do sealed. I will press very hard with the pen.', 'That will do.']]],
    ['hidden', 'Say nothing. I never met you', 'Her desk is safe. You carry a copy and no witness', [[I, 'You are kind. I am not sure it was the right thing to be. Take the copies. Take all three.', 'Look after yourself.']]]]],
  tender: [
    ['Tender recorder', 'This is the Patient Margin’s own boat. Unmanned. If you have found it, then I got the clamp right, and somebody owes me a drink. Wick Tamble, second mechanic, acting everything else.', 'Go on, Wick.'],
    ['Tender recorder', 'We are all right. I am to say we are all right. We have been to every door. They were ever so nice. We have water because we are carrying it, and that is a joke nobody laughs at now. The Captain says there is a place ships go when nobody will look at them.', 'Where?'],
    ['Tender recorder', 'If you know a woman at Halden with amber paint under her nails, tell her the number two coupling held. Tell her I did it the slow way.', 'She will want to hear that.']],
  route: ['Odessa', 'The slow way. He did it the slow way. All right. I am all right.\n\nSo it is paper that did this. You will need somebody who can make paper sit up. There are two in this city who would even open the door.', [
    ['hearing', 'File it in the open, with Registrar Anwe', 'A public hearing at the Concord. Everybody will know you are asking'],
    ['joint', 'Compare copies quietly, with Envoy Quellan', 'The Legation. Five worlds in one room, with the door shut']]],
  hearing: [
    [R, 'You wish to record that a ship which arrived has not arrived. There is no form for that. I have looked. I looked for some time, because I wanted there to be one.', 'Make one.'],
    [R, 'I have. It is form one. You are its first user. Four other ports signed for this vessel. A finding needs each of them to withdraw, in person, and give a reason. I cannot send a letter. They would answer it.', 'Then I will go and ask.'],
    [R, 'Begin with Kharuun. They signed second, and they are the least practised at lying. It is on the public board as of now, pilot. People will read it. That is what it is for.', 'Kharuun, then.']],
  joint: [
    [Q, 'Four years I have waited for the Assembly to hear me. You have been here four minutes and you have brought me a scandal. Sit. The tea is honest on this side.', 'Five ports. One ship.'],
    [Q, 'Five signatures. I know these desks. Not one of them is wicked. Each wanted something small and good, and was in a hurry. That is how it is always done. If you shout, they will defend themselves. If you ask, they may be ashamed.', 'And if I ask nicely?'],
    [Q, 'Then begin with my own people. Warden Roun, at Ashwater. She signed second. She will be rude. It means she has not been sleeping. Bring each of them back with a reason, and I will find us a table.', 'Kharuun, then.']],
  away: ['Settling House', 'To the pilot at the drifting tender. That voyage is closed. You are reading a closed file. There is no penalty for this. We merely note it.'],
  salvors: ['Salvor', 'Closed ship, closed boat. That makes it scrap, love, and we have got the ticket. Off you go.'],
};
// ---------------------------------------------------------------- Act II
export const KHARUUN = {
  hadda: [
    [H, 'Forty drums. Yes. I signed for forty drums. Look in the cistern. Go on. Look.', 'It is half empty.'],
    [H, 'It was a quarter. The contract pays in two halves. They send the second forty when you sign for the first. The first was late. So I signed. The second came. We drank it. That was the whole of the crime.', 'And the ship?'],
    [H, 'Came down two days after. Shining like a pan. And the pad clerk read her my own signature and sent her off, because she had been. I heard her go over. I was asleep. I have not been since.', 'Did she leave anything?'],
    [H, 'Something fell, out by the wreck. East, past the gate. I told myself it was weather. There are people picking at it now. Not mine.', 'I will go and look.']],
  picker: ['Picker', 'Finders. It fell, we found it. That is the law out here, and there are more of us than there is of the law.'],
  pod: [
    ['Drop pod', 'A crash pod, let go on purpose and low, by somebody who knew exactly how low was too low. Twelve water filters, packed in blankets.\n\nA note: FOR ASHWATER. YOU LOOKED THIRSTY. W. T.', 'They threw them their own filters.'],
    ['Drop pod', 'Under the note, in a different hand, larger: AND IF THERE ARE STILL FAMILIES IN THE LEE OF THE WELL WALL, THEM FIRST. RO BRUME, MASTER.', 'Twelve.']],
  jorren: [
    [J, 'We are the families in the lee of the wall. Nineteen of us. We walked in from a dry claim. We are not on the well’s book, so we do not drink from the well. Nobody is cruel about it. They look at their feet.', 'What do you do for water?'],
    [J, 'We buy from people who are on the book. My girl waved at that ship. She thought it was for us. I have not told her it was not.', 'Perhaps it was.']],
  choice: [H, 'Twelve filters. In the cistern they clean what the whole town drinks. Under the wall they keep nineteen people who are not my responsibility, and I have said that sentence so often it has gone smooth.\n\nYou carried them. You say.', [
    ['families', 'The families first. Then write them in the book', 'As the Captain asked. The town waits longer', [[H, 'In the book. You do not ask for small things. Give me the pen before I think about it. Bly. B, L, Y.', 'And the signature?']]],
    ['cistern', 'The cistern. Everybody drinks from it, or nobody does', 'More water for the town. The families stay off the book', [[H, 'That is the sensible thing. I have done a great deal of the sensible thing this year. I will see they get the overflow.', 'And the signature?']]]]],
  after: [[H, 'Withdrawn. There. “The Warden signed for what she had not got.” The second forty will be charged back to us, and we will pay it, slowly, and be rude about it. Tell your table that. Tell them Ashwater wants a door that is open always, not when somebody remembers. And we keep our own book.', 'I will tell them.'],
    [H, 'She flew off toward the blue one. Elyndra. They write down everything there. It must be exhausting.', 'Thank you, Warden.']],
};
export const ELYNDRA = {
  tove: [
    [T, 'You are from the ship. No. You are from the people looking for the ship. That is worse. Good morning.', 'You logged her as arrived.'],
    [T, 'I logged “a vessel of that description, inbound.” Eleven thousand nights, the tower has never missed a vessel it expected. I did not see her come in. I saw cloud. I had the pen in my hand, and I wrote what I was sure was behind it.', 'Eleven thousand nights.'],
    [T, 'My teacher’s, and hers, and hers. It is a very good record. It is now a very good record with one lie in it, which is not a record at all. There is a tide buoy that would know better. It passes its tape by lamp, to a ship flying the marks. Would you?', 'I will fly the marks.']],
  buoy: [
    ['Tide buoy', '02:14. Engine note, large, slow. It does not descend.\n02:31. Voices, relayed. A roll is being called. It goes on for some time. Everybody answers.\n02:52. Heading out. Bearing for Habes, and for the bright mist beside it.', 'They called the roll. They were checking.'],
    ['Tide buoy', '02:53 to 02:53 and twelve seconds. Nothing.\n\nNot quiet. Nothing: no sea, no wind, no hiss of tape. Then the sea again, as if somebody had taken a hand off it.', 'What was that?']],
  hushYes: 'You know that kind of nothing. You have stood in it. It is not an answer, and you do not write one down.',
  hushNo: 'You play it again. Your own breathing seems loud. You find you have stopped doing it.',
  choice: [T, 'So. She passed, and she never landed, and I have the bearing. The Open Measure publishes corrections. That is the whole of what we are. But it is not only you who can read, and there is a salvage ticket out on that ship.', [
    ['open', 'Publish it all. A correction with a hole in it is another lie', 'The record is whole. Salvors can read a bearing too', [[T, 'All of it. Yes. I had hoped you would say something easier. I will put my name at the bottom, where it can be found.', 'And the arrival?']]],
    ['sealed', 'Correct the arrival. Keep the bearing sealed until they are safe', 'The ship stays hidden. The record says that something is missing', [[T, '“Withheld, with reason, until a named day.” That is allowed. It is hardly ever used. People mistake it for hiding.', 'And the arrival?']]]]],
  after: [[T, 'Struck. One line, ruled, still readable underneath. That is how we do it: you may be wrong here, but you may not have been right all along. The tower’s count begins again tonight. Night one.', 'It is a good number.'],
    [T, 'When you have your table, tell them what we would sign. A copy in every hand, so that no one desk can be sure on everybody’s behalf. And a day when it ends. I no longer trust a thing that says forever.', 'I will tell them.']],
};
export const CHANDRA = {
  maren: [
    [M, 'Welcome to Votive Capital. The relief measure passed by four. If you are here to ask how, I would like to sit down first.', 'Two hundred and twelve residents who are not here.'],
    [M, 'The measure needed a tenth of the ward present. We were short, because the people it would help were working. The ship was due by nightfall. Two hundred and twelve persons, bound for this ward. I counted them as in the room. They were nearly in the room.', 'What did it pay for?'],
    [M, 'Pumps, a night clinic, a school roof. All standing. You can touch the roof. Do not take my word. There are three people out there who live on that vote. Ask them whether I should take it back.', 'I will ask them.']],
  voices: [
    ['Hester Noll', 'mirel', 0x6a4e58, [['Hester Noll, night clinic', 'I had my boy in that clinic, six days ago, at three in the morning. If you strike the vote, they lock the door at dusk. I would like you to know his name. It is Tam.', 'Hello to Tam.'], ['Hester Noll, night clinic', 'And I will tell you the other thing. It sits wrong. They used people to do it. People with no say. I know how that feels, I have been the people.', 'Thank you.']]],
    ['Old Carrow Finn', 'marsh', 0x51614d, [['Old Carrow Finn, pump keeper', 'Four votes! I have seen a wall go up on one. Leave it be. The water is running. What would they say, those passengers? “Turn it off”? Nobody ever said turn it off.', 'Has anybody asked them?'], ['Old Carrow Finn, pump keeper', 'Now that is a low sort of question. No. Nobody has asked them. I suppose they would like to be asked.', 'I suppose they would.']]],
    ['Ysolt Penn', 'oriel', 0x3f5670, [['Ysolt Penn, ward auditor', 'It is my job to find this kind of thing. I found it on the second day. I have been carrying it about like a hot dish, looking for somewhere to put it down.', 'Why did you not report it?'], ['Ysolt Penn, ward auditor', 'I walked past the school. It was raining. They were dry. If it can be done once for a good reason, the next clerk will have a reason too. I would rather lose the roof than the count. Ask me again when it rains.', 'That is honest.']]]],
  choice: [M, 'So you have heard them. The Assembly will take my correction in whatever words I bring. I have written it twice.', [
    ['count', 'Let the measure stand, and write down that it was borrowed', 'The clinic stays open. 212 people were spoken for', [[M, '“Borrowed.” From people who did not know they were lending. I will put that in. It will be read out every year until somebody pays it back.', 'And their arrival?']]],
    ['voices', 'Strike the count. They can speak for themselves when they land', 'The relief pauses until a true vote. Nobody is counted unasked', [[M, 'Then the clinic shuts at dusk, and I will go and tell Hester Noll myself. No. I will. It ought to be a person.', 'And their arrival?']]]]],
  after: [[M, 'Withdrawn, by the clerk who entered it. I have resigned the pen for a month. They were quite kind. One of them asked whether the ship was all right. It was the first time anybody had.', 'It is what I am trying to find out.'],
    [M, 'At your table, Chandra will ask for two things. That the record be held in more than one place. And that whoever watches the desks is changed, often, before they grow fond of them.', 'I will tell them.']],
};
export const HABES = {
  hail: [V, 'That is far enough, Kestrel. Nothing personal. I have flown this lane twice a week for a month and I would like to go on doing it without company.'],
  low: [V, 'All right! All right. Guns cold. You are better than the paper said, and I read the paper twice.'],
  yield: [
    [V, 'Lio Varrow. I fly for the Settling House. I close things. People do not enjoy meeting me, and I have stopped taking it to heart.', 'What is out here that wants closing?'],
    [V, 'Ask the house with its crest on it. I am paid to turn people back, and I have now been paid and beaten in the same morning. What happens next is rather up to you.', 'It is.']],
  spare: ['Lio Varrow', 'The ring-wing is leaking light from two places. One more pass would do it. There are crates lashed behind the seat. Bread, by the look of them. An odd thing for a man who closes files to carry.', [
    ['spared', 'Go home, Varrow. Get that seal looked at', 'Calm. He will remember it', [[V, 'You could have had the ship. Huh. If you find what you are looking for, come in slowly, with your lamps on. Do not ask me how I know.', 'Fly safe.']]],
    ['driven', 'Put a last burst across his nose and send him running', 'Fury. He will not be back, for either side', [[V, 'Message received. Several of them. I had deliveries to make, you know. Somebody will go short.', 'Go.']]]]],
  dead: [V, 'Ejecting! That was a good ship! That was a really good ship, and there was bread in it!'],
  aster: [
    [A, 'Good day. You have a hole in your wing and you are asking about the Patient Margin. I shall answer the second. She docked at Tessivar Quay in full honours, under our crest.', 'Did she?'],
    [A, 'No. But the crest was already painted. One does not paint a crest on a ship that then does not come. It would have been remarked upon. So her arrival was… observed, in advance, as a courtesy.', 'She came, though. Later.'],
    [A, 'She did. And the harbour had already held the reception. There was nothing to receive her with. I believe there had been a cake. Two of the papers are still about: the reception book, and the painter’s bill. You had better see them. I find I should like somebody to.', 'I will see them.']],
  papers: [
    ['Reception book', [['Reception book, Tessivar', '“Received, with every honour, the Patient Margin and her two hundred and twelve.” Forty guests have signed. The space for the Master’s signature is empty. Somebody has drawn a small neat line through it, so that it would look finished.', 'Nobody asked where the Master was.']]],
    ['Painter’s bill', [['Painter’s bill', 'One house crest, starboard bow, applied in orbit at the owner’s convenience.\n\nUnder it, a joiner’s hand: “The people at the windows waved. I did not know what to do so I waved.”', 'He saw them.']]]],
  choice: [A, 'You will want it withdrawn. I can do that; the shame is mine and quite portable. There is the further matter of what the House does next. Lady Tessivar offers a launch, crewed and provisioned, to go wherever that ship is. It would carry the crest. Everything we do carries the crest.', [
    ['crest', 'Take the launch. Hungry people do not read crests', 'Real help, soon. The House will expect to be seen helping', [[A, 'Quite so. I shall have the bread put aboard before anybody designs a menu for it.', 'And the arrival?']]],
    ['plain', 'Send the bread, and leave the crest on the quay', 'No name on it, no debt after. The House will be slower to come', [[A, 'Unmarked. How very… I do not think it has been done. I shall say it was my idea. It will finish me, and I shall enjoy it.', 'And the arrival?']]]]],
  after: [[A, 'Withdrawn. “The House regrets that it welcomed an absence.” I am rather proud of the wording. At the table we shall ask for a standing passage, and that a house of good name should keep the watch. We are very good at being watched, you see. It makes one careful.', 'I will tell them.'],
    [A, 'As for where she is: our old pilots will not take a ship through the bright mist, the Lantern Drift. They say it swallows a signal. If I wished not to be looked at, that is where I should go.', 'The Lantern Drift.']],
};
// ---------------------------------------------------------------- Act III
export const MARGIN = {
  lamps: ['A lamp on a line, hand-made. The shade is a soup tin.', 'A second lamp. Somebody has scratched NEARLY on it.', 'A third. This one is lit, and it is the amber of a Halden workshop.'],
  brume: [
    [B, 'Unknown ship. You came in slowly with your lamps on. That is either manners or a very patient robbery. This is Ro Brume, master of the Patient Margin. We are not here. I have it in writing.', 'Odessa sent me.'],
    [W, 'Odessa? Odessa from Halden? Did she get the bit about the coupling?', 'She got the bit about the coupling.'],
    [B, 'Two hundred and twelve went aboard. Two hundred and thirteen now, the Annick baby could not wait for a port. Nobody has died. I would like that written down somewhere, by somebody, because it was not easy.', 'How have you lived?'],
    [B, 'We carry filters. We have the air. And twice a week a man in a ring-wing leaves bread on the line and never says a word. Closed our file himself, I found out. Lio Varrow. I have not decided what I think of him.', 'He shot at me.'],
    [B, 'Then he was worried for us. Pilot, I have five contacts on the glass, and that is not bread.', 'Get everybody away from the windows.']],
  salvor: ['Salvor', 'There she is. One closed ship, sold as seen. Anybody still aboard is trespassing on our scrap.'],
  varrow: [V, 'Slowly, I said, with your lamps on. You listened. Move over, Kestrel. I am about to be dismissed.'],
  house: ['Tessivar launch', 'Patient Margin, this is the launch Good Opinion, with bread. We were not told there would be shooting. We are staying anyway.'],
  after: [
    [B, 'They have gone. There is a hole in the laundry, and nobody was in it. I have been a master for thirty years and I have never been so fond of a laundry.', 'What do you need?'],
    [B, 'Two things, and I cannot have both. I have thirty who are ill. Old, mostly. The refuge at Chandra would take thirty sick travellers tonight, no names asked. But then I am a ship of a hundred and eighty-three, and every desk will say: see, they are arriving. It is mending itself.', 'Or?'],
    [B, 'Or we all stay. All of us, on one roll, until five worlds have to look at the number. The thirty have voted. They say stay. I do not know that I should let them.', 'Let me think.']],
  choice: [B, 'Nobody else is going to say it for me, so I am asking the one person who came.', [
    ['berth', 'Take the thirty off tonight. A number is not worth a person', 'They are treated now. The desks will call it progress', [[B, 'Thank you. I wanted somebody to overrule them, and I was not brave enough to do it. Wick, get the warm boat ready. Do it the slow way.', 'I will get you your table.']]],
    ['hold', 'They voted. Stay on one roll, and I will be quick', 'Two hundred and thirteen, together. The sick wait', [[B, 'Then we hold. I will tell them it was close. Be quick, pilot. I have said that to a good many people this month, but you are the first who came back to be told.', 'I will get you your table.']]]]],
  medkit: 'Send your spare medkit across first',
  gift: [B, 'A medkit. An actual medkit. The nurse is crying. She says to tell you she is not.'],
};
// ---------------------------------------------------------------- Act IV
export const TABLE = {
  open: ['Zenith steward', 'Five chairs, one table, no flag. The Exchange has asked me to say it takes no position. It has also sent up soup.'],
  // name, look, coat, opening line, what they want in one line
  seats: {
    veyra: ['Ines Cade', 'tamsin', 0x39576a, 'I am the delegate for Halden. I know. They asked for somebody who understood the file, and I was the only one who put a hand up.', 'A short agreement that ends unless it is renewed, watched by desks that take turns. And if I say it was me, I want it to count that I said it.'],
    kharuun: ['Warden Hadda Roun', 'wenna', 0x8a5b38, 'I have never been this high up. I do not care for it. The soup is thin.', 'A door that is always open. Our own book, kept by us, at our well. And do not tell me about need unless you saw to the people under my wall.'],
    elyndra: ['Observer Ansel Tove', 'ilse', 0x4b8d86, 'Night nine, on the new count. Clear skies. I wrote “clear”, and I went outside to check.', 'A copy in every hand, and a day on which it ends. And that nobody publishes what will get a person killed.'],
    chandra: ['Clerk Maren Dool', 'anwe', 0x7a5a8c, 'I am on leave from the pen. I have been allowed a pencil.', 'Copies in more than one place. Watchers who are changed before they grow comfortable. And never again a count of people who were not asked.'],
    habes: ['Dock-steward Halme Aster', 'cassius', 0x2f5d6b, 'Lady Tessivar sends her regrets, her regards, and me. I am the cheapest of the three.', 'A standing promise, and a house of good name to keep it. We should also like to be thanked. I know how that sounds.'],
  },
  sohl: [
    [S, 'Aurel Sohl. I closed your ship. I thought it proper to come and be looked at.', 'Two hundred and thirteen people.'],
    [S, 'Yes. Nineteen years ago I left a voyage open. One dispute, honestly kept. No desk would ship until it was settled, for who would pay? Forty-one days. It was winter at the high camps. I went and counted them after. So now I close things. I have closed eleven thousand, and I have not had to count again.', 'You knew she was still flying.'],
    [S, 'I sent bread. I am aware of what that sounds like. If I reopen one I must reopen all of them, and I did not know how to do that and keep the grain moving. I still do not. That is why I should like very much for you to have thought of something.', 'We are about to find out.']],
  clauses: [
    ['passage', 'First clause: passage', 'How long is a port bound to let a ship land, whatever its papers say?', [
      ['standing', 'Always. No closing date', 'Kharuun and Habes want this. It can never lapse, or be put right by lapsing'],
      ['temporary', 'For one year, and then ask again', 'Veyra and Elyndra want this. It must be argued for every time']]],
    ['custody', 'Second clause: the record', 'Who keeps the list of what has come, and who was aboard?', [
      ['copies', 'A copy at every port', 'Elyndra and Chandra want this. No one desk can be sure for everybody'],
      ['local', 'Each world keeps its own book', 'Kharuun wants this. Nobody reads your ledger but you']]],
    ['oversight', 'Third clause: the watch', 'And when a desk lies for a good reason, who is there to notice?', [
      ['rotating', 'Each world takes a turn, and then hands it on', 'Veyra and Chandra want this. Slow, clumsy, hard to own'],
      ['house', 'One trusted house, paid for and answerable', 'Habes wants this. It would work well, for as long as it worked']]]],
  yes: { veyra: 'Halden signs. In ink. With the time on it, the real time.', kharuun: 'Ashwater signs. I have read it twice, and I cannot find the trick.', elyndra: 'The Measure signs, and notes that it was present when it did so.', chandra: 'Chandra signs. I counted the room first. Everybody in it is in it.', habes: 'The House signs. I have been asked to say “graciously”. I have now said it.' },
  no: { veyra: 'Halden will not sign this one. I would only be writing something in early again.', kharuun: 'No. It is a good paper for somebody else’s well.', elyndra: 'We cannot sign. We will write down that we did not, and why, and that you were civil.', chandra: 'Chandra declines. I would have to tell people they had agreed, and they have not.', habes: 'The House regrets. It does so very well.' },
  sohlYes: [[S, 'It is untidy. It has people in it at every step. If it fails, it will fail where somebody can see. I had not thought of that as a virtue.', 'Will you reopen her?'], [S, 'I have. I did it while you were talking. The salvors hold a ticket until midnight, and they do not take the Settling House’s word for things. I taught them not to. She will have to be flown in.', 'Then we fly her in.']],
};
// ---------------------------------------------------------------- Act V
export const LANE = {
  muster: [B, 'Patient Margin, under way. I have not said that in a while. Halden approach, we are two hundred and some souls, one laundry with a hole in it, and we are coming in the front door.'],
  roll: { 'Halden pilot': 'Halden pilot, on your left. We brought a ladder, in case the berth has a tree in it.', 'Ashwater tug': 'Ashwater tug. I tow things. Something tries to stop her, I tow that.', 'Survey cutter': 'Survey cutter, observing. We may observe quite closely.', 'Civic pilot': 'Civic pilot. I took a vote. It was unanimous. There is only me.', 'Tessivar launch': 'Launch Good Opinion. We have been asked not to scratch the paint. We shall see.', 'Lio Varrow': 'Varrow. Unemployed since midnight. I have never flown better.' },
  wave1: ['Salvor', 'We have a ticket till midnight. It says scrap. It does not say how many friends it is allowed.'],
  wave2: ['Salvor', 'Second crew, in, in! She is slow and she is full of filters!'],
  hurt: [B, 'We are hit. We are still a ship. Carry on.'],
  lost: [B, 'Too many. We are falling back into the mist. Get your breath, pilot. We will come again.'],
  won: [B, 'Halden, I can see your lamps. I can see people. There are a great many people. Is that for us?'],
  wick: [
    [W, 'You are the pilot. You are shorter than on the radio. I am Wick. I have been holding this spanner since Elyndra, I do not think I can put it down.', 'There is somebody here who will take it off you.'],
    [O, 'You are thin. You are late. You are five weeks late. Did you really do the number two the slow way?', 'He did. I saw it.'],
    [W, 'I kept thinking you would check.', '…'],
    [O, 'I am checking. It is holding. Come and eat something, you daft boy.', 'I will leave you to it.']],
  ask: ['Ines Cade', 'They are nearly all off. I have been writing them in one at a time, as they come through the door. It takes ages. It is wonderful.\n\nThe table wants one last thing from you, since you are the only one who went to all five. What do we call what we have got?'],
  endings: {
    charter: ['The Common Passage Charter', 'One promise, signed by several, watched by turns', 'It is signed by those who would sign, and it binds nobody else. Every landing now takes a little longer, because somebody has to look at it. On Kharuun they call it the Slow Door. They mean it kindly, most days.'],
    tables: ['Five Local Tables', 'No centre. Five worlds that agree to read each other’s receipts', 'There is no office, no seal and no Comptroller. There are ten separate agreements, and they do not quite match. When two of them disagree, somebody has to fly there and talk. It turns out that this is what was missing.'],
    service: ['The Bounded Service Compact', 'A year of guaranteed landings, and then ask again', 'It covers passage, water and repair, and it covers them for one year. The date is painted on every arrivals board in letters as high as the desk. Already people have started arguing about it. That was the idea.'],
    stewards: ['The Renewed Stewardship', 'A house of good name keeps the watch, and can be dismissed', 'The berths are repaired within the month. The lamps are new. There is a small crest on every one of them, and a public book beside it where anybody may write a complaint. On the first day, somebody writes that the crest is too big.'],
    open: ['Unratified, but Open', 'Nothing agreed. The door stays open anyway', 'The table rises without a name for it. The refusals are written down, with reasons, and a date to sit again. That night three ships land at Halden without papers in order, and three desks let them in. Nobody signed anything. They just looked up.'],
  },
  last: [
    [S, 'I have been to see Berth 6. They are leaving the tree. I have begun on the other eleven thousand. The first was a grain ship. She is a restaurant now. They gave me lunch.', 'Only ten thousand nine hundred and ninety-nine to go.'],
    [B, 'We sail in the spring. Same run, five stops. This time I am going to make every one of them come outside and wave.', 'I will wave.']],
};
export const LOG = {
  cv_arrivals: 'The Patient Margin was signed in at five worlds and landed at none. Wick Tamble is aboard, and alive.',
  cv_kharuun: 'Ashwater withdrew its receipt. Warden Roun had signed early so that the second water would come.',
  cv_elyndra: 'The Crownwater tower struck its entry. A tide buoy heard the ship pass, call its roll, and turn for Habes.',
  cv_chandra: 'Votive Capital withdrew 212 residents who had never been in the room.',
  cv_habes: 'House Tessivar withdrew its welcome. The old pilots say ships hide in the Lantern Drift.',
  cv_margin: 'Found the Patient Margin in the Lantern Drift. 213 aboard. Nobody has died. Captain Brume asked that it be written down.',
  cv_table: 'Five delegates sat at Zenith. Comptroller Sohl reopened the voyage.',
  cv_lane: 'The Patient Margin landed at Halden Terrace, once.',
};
export const CODEX_ROWS = [
  { id: 'cv_margin', cat: 'places', title: 'The Patient Margin', text: 'A relief ship that arrived at five worlds in a single week, according to five worlds. Its passengers were not consulted.' },
  { id: 'cv_settling', cat: 'factions', title: 'The Settling House', text: 'Closes disputed deliveries so that trade can go on. Eleven thousand closed, none reopened. Visitors may read any file. Most of them are one page.' },
];
export const AFTER = {
  odessa: 'He has reorganised my spanners. By size. They were by temperament.',
  quellan: 'My appointment has been brought forward. Four years to the day. I shall need a new grievance.',
  anwe: 'Form one has been used again. I have had to print more. I cannot describe how it feels.',
};

// After the ending: what each decision came to, in the words of whoever had to live with it. One letter per decision
export const LETTERS = {
  rescue: {
    berth: ['Captain Ro Brume', 'The thirty are mending. The nurse on Chandra has their names pinned up by the kettle, all thirty, spelled right. I went to see. I had thought I would have to argue for that.', 'Give them my best.'],
    hold: ['Captain Ro Brume', 'We lost nobody. I have written that sentence four times to see whether it changes. Thirty people were ill on my ship because they voted to be, and they would like you to know they would vote again.', 'I believe it.'] },
  kharuun: {
    families: ['Jorren Bly', 'Hadda Roun entered us in the well book. Not as guests. There is a column for people who carry water, and we are in it, because we do.', 'Good column.'],
    cistern: ['Warden Hadda Roun', 'The cistern runs clear. Bly’s people drink from it like everybody else, one cup behind everybody else. I notice it every morning. I am working on the cup.', 'Keep noticing.'] },
  elyndra: {
    sealed: ['Observer Ansel Tove', 'I published the correction, and beside it a line saying what I had left out and why. Two colleagues have resigned over it. Nine have asked how to do the same.', 'Nine is a start.'],
    open: ['Observer Ansel Tove', 'Every figure is public. Somebody used one to find her, and you were there. I have not decided whether that makes me right or only lucky. I have published that too.', 'Of course you have.'] },
  chandra: {
    voices: ['Clerk Maren Dool', 'The ward voted again, with no count to lean on. It took nine hours, and an old man fell asleep on the bell. They voted for the beds by eleven. Nobody was borrowed.', 'Nine hours well spent.'],
    count: ['Clerk Maren Dool', 'The beds are open. The minute beneath the vote says who was counted and never asked. Schoolchildren copy it out for handwriting. I did not plan that part.', 'I like that part.'] },
  habes: {
    crest: ['Dock-steward Halme Aster', 'The House has hung a picture of its launch in the lane. It is a flattering picture. I had the painter put your Kestrel in the corner. He charged extra, and this time I read the bill.', 'Frame it.'],
    plain: ['Dock-steward Halme Aster', 'A lady asked me who sent the bread. I said I could not say. She said that she had heard it was good bread. In this town, that is very nearly a revolution.', 'Nearly.'] },
  varrow: {
    spared: ['Lio Varrow', 'Got the seal looked at. Turns out I like flying toward people. Pays terribly. If you ever hear something behind you and it is me, wave.', 'I will wave.'],
    driven: ['Lio Varrow', 'You put a burst across my nose. I have been telling everyone it was four ships. I am off salvage for a while. Do not read anything into it.', 'Four ships. Understood.'] },
};
