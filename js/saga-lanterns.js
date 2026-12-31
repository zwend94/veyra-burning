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
      ['Alis Denn', 'You found the New Hope. Good. I have been told I am retiring every year for six years, so I will say this quickly. Three ships have gone onto rocks since autumn, on lanes that were clean last spring.', [['What is taking them onto the rocks?', 'Their own eyes. Every crew that lived says the lamps were right. I believe them, which is the trouble.', 'And the outer stations?'], ['Why is nobody else on it?', 'The pilot school says weather. The freight houses say pilot error. Errors do not get a budget.', 'And the outer stations?']]],
      ['Alis Denn', 'Night freight stops if nobody trusts a lane. The outer stations have eleven days of air filters on the shelf. So. One tender, which is mine, no money, and four pilots every other wing turned down. I want you to fly lead.', 'Why did they turn them down?'],
      ['Alis Denn', 'Go and ask them. One thing first. I do not sign a pilot off as fit who is not fit. I have broken friendships over it. I expect to break one with you.', 'I will try to be worth it.'],
      ['Alis Denn', 'At the public table you put a clerk’s name up for the whole city to read. I thought that was hard on her. I also thought, this one does not flinch at a signature.', 'She knew what it cost.', { 'cv.witness': 'public' }],
      ['Alis Denn', 'You kept that clerk’s name out of the public record. I noticed. A wing lead who will protect someone quietly is useful to me, up to a point. I will show you where the point is.', 'I expect you will.', { 'cv.witness': ['limited', 'hidden'] }]],
    lio: [
      ['Lio Fenn', 'Here. Sorry, you had not asked. I am Lio. I got here two days early because the barracks let my bunk to somebody who had not washed out.', 'What did you wash out for?'],
      ['Lio Fenn', 'Talking. On the channel, mostly. An instructor said I would talk over my own collision. I only do it so people know where I am. If I go quiet, that is when you should worry. That is free. Sweet? They are pear.', [['I will take one', 'Keep the wrapper. They crackle on the handset. That is how you know it is me.', 'Good to know.'], ['Not before flying', 'Very proper. Alis likes proper. I will save you the green one.', 'Save it.']]]],
    mera: [
      ['Mera Pacht', 'You want me for the section. Did she tell you why nobody else does? I check my own welds three times. Then I check them again when I am home. I have gone back to a dock in the night with a torch.', 'Why?'],
      ['Mera Pacht', 'My brother Davi went out in a cutter I had patched. The cutter did not come back. The inquiry said lost to weather. Weather is what they write when they have not looked.', [['You think your weld failed', 'I think I do not know. That is worse. If it failed I could stop asking.', 'And flying helps?'], ['Did anyone find the hull?', 'No. So it is me or the weather, and I cannot weld the weather.', 'Come and fly.']]],
      ['Mera Pacht', 'I will come. I will not weld anything for anyone I do not trust to bring it back. You are on probation. So is everybody.', 'Understood.']],
    tova: [
      ['Tova Hern', 'Lead for Alis. Then learn this now. When I count, I count voices I have heard. Not dots, not what the board says. I stopped an exercise for nineteen minutes because one man had his handset off.', 'What happened to him?'],
      ['Tova Hern', 'He was asleep. Nineteen minutes, and the examiner failed me for it. I would do it again. A number you have not heard is a wish.', [['Keep the count for us', 'I will. You will find it slow. Be slow.', 'I will try.'], ['And if there is no time to count?', 'Then somebody gets left in the dark, and everybody feels efficient.', 'Count, then.']]],
      ['Tova Hern', 'The people you carried off the New Hope gave one another their names at the door. I heard that. It is the only kind of arrival I believe in.', 'So did I, in the end.']],
    lampman: [
      ['Perr Voss', 'Sorry. Not you. The lamp. I had the housing open and it is cold, it dislikes that. Give me a moment. There. Better.', 'You apologise to lamps?'],
      ['Perr Voss', 'Manners cost nothing and they do hold grudges. I failed instruments. I fly the lanes by looking out of the window, which the school says is not flying, and they may be right.', [['Can you see a bad lamp?', 'I can see a tired one. A bad one, I should hope so. It depends who trimmed it.', 'Show me.'], ['Who taught you to look?', 'A man with a lot of patience. Long ago. Would you hold this screw?', 'Holding it.']]],
      ['Perr Voss', 'Short, short, long, and wait. That is how you say still here on a lamp, where I come from. It is not in the school book. I like it better than what is.', 'I will remember it.']],
    lamp: ['Alis', 'Night course. I have pulled your instruments down to a glow. Fly the four lamps in order and tell me nothing until you are through.'],
    tired: [
      ['Alis', 'Down you come. No. Stay up. Signal from the Ember run: a crew hauler, fourteen aboard, four hours late and not answering. The school wing is in bed. There is nobody else.'],
      ['Tova', 'Heard: Perr. Heard: Mera. Heard: Lio, twice. Lead, you have all been up nineteen hours. Lio flew into the last mark.'],
      ['Lio', 'I flew near the last mark. Very near. I am fine. I am awake in several places.'],
      ['Alis', 'That is my problem. I would sign Mera. I would not sign Lio or Perr, and I would not sign you if I liked you less. I will not decide your wing for you the first night. Say how it is going to be.']],
    roster: ['Alis', 'Everyone is tired and somebody is late. Who flies?', [
      ['rested', 'Only those Alis will sign. The rest sleep', 'Fewer lamps on the search', [['Lio', 'Grounded. On night one. I want it noted that I was extremely willing.'], ['Alis', 'Noted. Mera and the lead go out. It took two of you five hours to cover what five would have done in two. The hauler was alive. They had been sick with cold for three of those hours.'], ['Tova', 'Heard: all fourteen, one at a time. A cook lost two toes. Nobody flew who could not see straight. I can live with that sentence. I do not know if the cook can.']]],
      ['willing', 'Anyone who says yes flies', 'More lamps, tired hands', [['Lio', 'Yes. Yes from me. Was that too quick?'], ['Alis', 'You found them in under two hours. Lio clipped the hauler’s mast coming alongside and took off his own left lamp. Another arm’s length and I would be writing to somebody.'], ['Tova', 'Heard: all fourteen, and then all four of ours. Nobody lost a toe. Alis has not said a word to anyone since. I should like it noted that she is not pleased.']]]]],
    // ------------------------------------------------ chapter 2
    late: [
      ['Perr', 'There. Four was late.'],
      ['Mera', 'Four was not late. I was looking straight at it.'],
      ['Perr', 'A fraction. It holds, then it thinks, then it flashes. I am sorry, I know that sounds like nothing.'],
      ['Tova', 'I have it on the watch. Thirty flashes. Two of them are a tenth of a second behind. I have now heard that number.'],
      ['Alis', 'Do not touch it. There is a distress on the lane just past it. A hauler, split at the keel. Move.']],
    hull: [
      ['Captain Sudra Bell', 'We turned on Buoy Four. Same as every week for eight years. It was where it should be, and it was the colour it should be, and then there was a rock in my galley.', 'Was it blinking right?'],
      ['Captain Sudra Bell', 'It was right. I swear it was right. If it had looked wrong I would have looked twice.', [['I believe you', 'Then you are the first. The freight house has already asked how much I drank.', 'Somebody is making it look right.'], ['Would you have noticed a fraction of a second?', 'Nobody would. Who notices that?', 'One of mine did.']]],
      ['Tova Hern', 'Heard: twenty-two off the hauler. Captain says twenty-two. I asked her to say it again and she cried. Twenty-two.', 'Thank you, Tova.'],
      ['Alis Denn', 'Mera went in through the split with her torch and brought the last three out. She checked the frame she cut, then checked it again, with people waiting. That is what rested looks like. Slow and correct.', 'Or tired and afraid.', { roster: 'rested' }],
      ['Alis Denn', 'Lio flew that ring on one lamp because he would not stay down to fix it. It worked. Every time it works, you will find it easier to say yes. Watch that.', 'I will watch it.', { roster: 'willing' }]],
    raels: [
      ['Corrin Rael', 'Iva, look, the pilot. You went out for the New Hope. I am Corrin. We keep these lamps. That is to say Iva keeps them and I fill in the returns and have opinions.', 'You heard about Four?', { not: { done: 'rooms' } }],
      ['Corrin Rael', 'There you are. The one who reads margins. I wish we were meeting over a book again and not over a buoy with a split hull behind it.', 'You heard about Four?', { done: 'rooms' }],
      ['Corrin Rael', 'I heard. I still think about the Ferry lane, you know. One night dark, so the New Hope could have three lamps. Nothing hit anything. I have checked, and checked.', [['Did you tell the Ferry boats?', 'All seventeen. After. One of them asked why I had not told him before, and I said there was no time, and he asked how long I had looked for some.', 'And?'], ['It brought them out', 'It did. Two hundred and thirteen. I keep saying the number. It helps.', 'It was a good number.']]],
      ['Corrin Rael', 'There was nobody awake to ask. When there is not, someone has to be willing. That is rather the whole job.', 'Is that what Iva says?'],
      ['Iva Rael', 'No. Wake them. Then ask them.', 'And if they say no?'],
      ['Iva Rael', 'Then it is their rock. Hold this wick.', 'Holding.']],
    buoyFour: [['Buoy Four', [['Iva Rael', 'Casing has been opened. Not forced. A shutter has been set to wait before it shows. Small work. Patient work. The man who did this has held a wick before.', 'A keeper?'], ['Corrin Rael', 'Or a teacher of keepers. There are not many. Oh. I would rather not have that thought before I can prove it.', 'Keep it for now.']]]],
    sorted: [
      ['Perr', 'That is Buoy Nine. What is left. No, sorry. That is all of it. It is all there.'],
      ['Mera', 'It has been taken apart. Screws here. Then washers. Then the lens rings, small to large. Nothing is broken. Nothing is missing. It is just set out.'],
      ['Corrin', 'That will be Marrable. Whoever Marrable is. Wreckers take buoys for parts.'],
      ['Mera', 'Wreckers take parts away. Who leaves them in rows?'],
      ['Iva', 'Nobody I know. Do not touch it. Come home.']],
    odessa: [
      ['Odessa', 'Sorted by size. Show me. Hm. Nobody strips a buoy that way. A fitter sorts by what goes back first. By size is how you sort if you have no idea what any of it is for.', [['A child?', 'A child loses the washers.', 'Then who?'], ['Marrable’s people?', 'Teague Marrable sells lamp cells to every yard on this side. He would not leave a cell lying in a row. That is money.', 'Then who?']]],
      ['Odessa', 'Teague Marrable. There. You have a name. Quiet man, buys old shutters, pays on time. His people drink at a place on Ashwater on Kharuun and they are always hiring hands. I did not tell you that with any enthusiasm.', 'Thank you, Odessa.'],
      ['Odessa', 'Kip says the lane felt wrong coming in from the Drift. I told him lanes do not feel. Do not prove me wrong, it is my day off.', 'I will try not to.', { 'cv.rescue': 'berth' }],
      ['Odessa', 'My lad lay ill in that ship while you lot voted to stay together. He got up. He will not fly at night now. Somebody had better make night safe for him.', 'We are working on it.', { 'cv.rescue': 'hold' }]],
    // ------------------------------------------------ chapter 3
    cover: [
      ['Perr Voss', 'Hessa Crane hires for Marrable. She will ask where you learnt lamps. Do not say the school. Say a tender, say a skipper who drank, say you would rather not. People believe what you would rather not.', 'You know her.'],
      ['Perr Voss', 'I know the sort. Sorry. I will stand by the pump and be nobody. I am good at it.', 'Stay close.']],
    crane: [
      ['Hessa Crane', 'You want night work. Everybody wants night work, it pays. What can you do with a lamp?', [['Trim it so it looks older than it is', 'Now that is a thing to say. Who taught you to say it? Never mind. Do not tell me.', 'I would rather not.'], ['Fly past one and not ask what it is', 'That is most of the job. The other part is carrying.', 'I can carry.']]],
      ['Hessa Crane', 'I had a look at your face. You are the one from the Concord. You named a clerk in front of everybody and now you are after work at night. Fallen out with your nice friends?', 'You could say that.', { 'cv.witness': 'public' }],
      ['Hessa Crane', 'Good. Lamp money does not ask your history. It asks you to stand still while I look at your hands.', 'Look, then.']],
    hands: [['Hessa Crane', 'Burns on the right thumb. Old glass cuts. All right, those are honest hands, we can spoil them. Tender goes up at the next bell. You follow it in your own boat with your lamps out, and you learn the drop.', 'With my lamps out.'], ['Hessa Crane', 'Out. If Teague’s pilot sees you, he stops, and if he stops you do not get hired twice.', 'Understood.']],
    housing: [
      ['The lamp housing', [['Mera Pacht', 'Old pilot lamp. Somebody has fitted it with a shutter clock so it waits. Exactly what Iva found in Four.', 'Anything on it?'], ['Mera Pacht', 'Scratched inside the lid, low down, where a child would sit. Two ticks, a long stroke, a dot. Somebody practising.', 'Perr?'], ['Perr Voss', 'Sorry. It is very dusty. It could be anybody’s. It is very dusty, that is all.', 'Perr.']]]],
    slate: [
      ['The lesson slate', [['The slate', 'LOOKOUTS, THIRD WINTER. Draw the lamp as it shows from your own seat, not from the chart. Draw the frame of your window. A good lamp is one you do not look at twice.', 'He taught from the seat.'], ['The slate', 'Under it, a tally of boats taken at the Spur with their salvage. Sixth line: PACHT, cutter, keel plate and all welds sound, hit on the port quarter, went down entire.', 'Give it to Mera.'], ['Mera Pacht', 'Sound. All welds sound. He wrote it down because a sound hull sells. I was not the one. I have been up with that torch for two years.', 'It was never you.'], ['Mera Pacht', 'No. Somebody showed him a light. I should like to meet whoever it was. I will not weld anything for him, not ever, and I would like that said to his face.', 'We will say it.']]]],
    marrable: [
      ['Teague Marrable', 'Lantern Section. One tender and some children. Do not move your wings about, I only want to talk. You think I drown people because I like it.', 'Why, then?'],
      ['Teague Marrable', 'My wife and my two were on a rock with a working lamp. Nine days. Eleven ships went past it. Every one saw it. It was on nobody’s schedule, so nobody turned. The lines feed whoever they choose to see.', [['I am sorry about your family', 'Thank you. You are the first from your side to say that before the other thing.', 'The other thing is coming.'], ['So you wreck whoever is on the lane', 'I light a lamp where a decent pilot would look twice if he cared to. The careless ones do not look twice.', 'Bell was not careless.']]],
      ['Teague Marrable', 'I answer the ships that would not have turned either. Show me a freight house that stops for an unscheduled lamp and I will pack up and grow beans.', 'You cannot know which would turn.'],
      ['Teague Marrable', 'I know more than you think. Your people in the New Hope voted to share the cold, I hear. Very handsome. Nobody outside that hull voted to share it with them.', 'Somebody came for them.', { 'cv.rescue': 'hold' }],
      ['Teague Marrable', 'Thirty put off in a warm boat from the New Hope, I hear, and every port on the line looked up. A light that was on somebody’s schedule. That is all I ask for.', 'Then ask for it.', { 'cv.rescue': 'berth' }],
      ['Teague Marrable', 'And that buoy your keeper found laid out in little rows. That is not mine. I sell them whole. I have not the patience to take one apart, let alone line up the screws.', 'Then whose is it?'],
      ['Teague Marrable', 'I should very much like to know. Oh, and tell the boy with the lamps that he still drags his long.', 'What boy?']],
    // ------------------------------------------------ chapter 4
    confess: [
      ['Perr Voss', 'You heard him. Sorry. I will say it before I cannot. I was nine. My people did not come back from a run and Teague took me in. He ran a lookout school. Real one, then. Thirty or so of us.', 'He taught you the signals.'],
      ['Perr Voss', 'He taught half the lane. He had us draw the good lamps from our own seats, window frame and all, and he kept the drawings. That is how he knows what honest looks like. We told him. I told him.', [['That was before he did this', 'Yes. He did not do this until after. I left when I was fourteen. I did not ask where he got the new shutters.', 'Did you guess?'], ['You saw Four was late and said nothing about why', 'I said it was late. I did not say I knew the hand. I thought if I was quick enough at seeing them it would come to the same thing.', 'It does not.']]],
      ['Perr Voss', 'If the school or the freight houses hear it, I am out within the hour and so is the section, probably. I will not ask you to lie. I am asking what you are going to do.', 'Give me a moment.']],
    perr: ['Perr Voss', 'Marrable reads our lamps because he wrote our lessons. What happens to what you know?', [
      ['open', 'Take it to the section, today, with you there', 'Alis will not let him fly', [['Perr Voss', 'Yes. All right. Will you stand where I can see you? Not next to me. Where I can see you.'], ['Alis Denn', 'I heard it through. Thank you for bringing him. Perr, you are grounded from this minute. I am not punishing you. A man who has to prove he is not one of them is not fit to fly against them. I will take his place on the wing.'], ['Alis Denn', 'I am very bad at it. Perr, on the open channel, so they can all hear: what am I doing wrong?'], ['Perr Voss', 'Everything, sorry. Start with your left hand.']]],
      ['kept', 'Keep it. You will fly his signals yourself', 'Nobody changes anything yet', [['Perr Voss', 'You would do that? You would have to learn his long. Nobody hears the difference but him.'], ['Perr Voss', 'Short, short, long. No, longer. Drag it. There. Sorry, you are too good at it, I do not like hearing it from you.'], ['Alis Denn', 'You two are very thick for people who met last week. I will not ask. I will say that when I am not told things, I find out at the worst time.'], ['Perr Voss', 'Thank you. I will be careful enough for both of us.']]]]],
    plan: [
      ['Mera Pacht', 'Seven false lamps between here and the Spur. I can dark each one if somebody holds me still. I want them welded shut, not broken. Broken he can mend.', 'Seven, then.'],
      ['Tova Hern', 'You fly the line, I call each lamp dark, then each of us shows our own light and I count it. Five pilots. Four in the dark and me on the handset.', 'We can do that.'],
      ['Lio Fenn', 'Here. I am the tail. Short, short, long, and wait, Perr’s way, so you know it is me and not something.', 'Keep talking, Lio.'],
      ['Tova Hern', 'Perr wants new answer signals. Not tonight. Tired people get new signals wrong, and then I cannot tell a mistake from a stranger. Old lamps, and a voice with every one.', 'A voice with every one.', { perr: 'open' }],
      ['Perr Voss', 'I will be at the desk with the headset. I can hear a lamp on a relay. Sort of. It is late by the time it gets here.', 'Listen anyway.', { perr: 'open' }],
      ['Perr Voss', 'Teague can copy ours, you know. If we changed the answer signal today... people would ask why. All right. I will watch for him. I will be quick.', 'Be quick.', { perr: 'kept' }],
      ['Alis Denn', 'You all know what he knows now. Do not give him anything you would not give your own instructor. That is a joke. I am told it is a poor one.', 'Very poor.', { perr: 'open' }],
      ['Mera Pacht', 'Lio has had three hours of sleep in two days. You said anyone who says yes flies. I am not arguing. I am saying I saw his eyes.', 'So did I.', { roster: 'willing' }],
      ['Mera Pacht', 'Lio slept. Alis signed him with a hammer in the other hand. He is as fit as he will ever be, which worries me on its own.', 'Good.', { roster: 'rested' }]],
    found: [
      ['Tova', 'Say again, Lio. Lio, I have you as heard. I have you as heard at lamp six.'],
      ['Perr', 'That was not his. Tova, that was not him. It dragged the long.', null, { perr: 'kept' }],
      ['Alis', 'Perr is shouting at me from the desk. He says that was not Lio. He says it dragged the long.', null, { perr: 'open' }],
      ['Mera', 'Here he is. He is on the rock behind lamp seven. There is no light on the boat at all. The cockpit is open to the dark.'],
      ['Tova', 'When? When did I last hear him. Lamp four. I counted a light at six and I did not hear his voice and I said heard. I said it.'],
      ['Alis', 'Come home. All of you. Bring him. Tova, nobody is going to ask you for a number.']],
    count: [
      ['Tova Hern', 'A lamp answered for him. His pattern, on time, very nearly. I was tired of waiting for the voice and the lamp said what I wanted to hear.', [['It was Marrable’s lamp', 'It was my count. He can flash what he likes. I am the one who says heard.', 'Then we will both carry it.'], ['You were under fire', 'I have been under fire. I have never before rounded up.', 'No.']]],
      ['Perr Voss', 'I heard it from the desk. I knew at once. The handset was on Alis’s side of the table and I was not allowed it, and I asked her for it politely. Politely.', 'You were grounded. I brought you to her.', { perr: 'open' }],
      ['Perr Voss', 'He used what I kept. If we had changed the answer the morning I told you, he would have had nothing to copy. I did not want to be asked why. That is all it was.', 'I kept it with you.', { perr: 'kept' }],
      ['Alis Denn', 'I signed him out this morning. He was fit. I want it understood that doing it properly did not save him.', 'Understood.', { roster: 'rested' }],
      ['Alis Denn', 'He had not slept. You said anyone who says yes flies, and I let you, and he said yes before you had finished the question. I will not tell you that is why. I do not know that it is not.', 'Neither do I.', { roster: 'willing' }],
      ['Mera Pacht', 'He left these on the dash. Pear. There is one green one wrapped on its own with your name on the paper.', 'I will keep it.']],
    tin: [['Lio’s tin', [['The tin', 'Boiled sweets, a bunk receipt marked RELET, and a card in round letters. THINGS TO SAY IF QUIET. Here. Still here. Sorry, was busy. Here.', 'Read it to them.'], ['Tova Hern', 'Lio Fenn. Not heard. From tonight I say the names of the ones I have not heard, and I say not heard, and I do not move on until somebody answers me that they know.', 'I know.']]]],
    // ------------------------------------------------ chapter 5
    storm: [
      ['Alis Denn', 'Storm front on the approach, and the liner Marigold inside it with nine hundred and six aboard. Every lamp on the approach is lit, and none of them is ours. Marrable has called her in.', 'What can she see?'],
      ['Alis Denn', 'Lamps. She has no reason to doubt any of them. So we switch off our sensors, sit nose to tail on the true lane, and be the lamps. We cannot move. If his boats come, we sit.', 'Who takes the tail?'],
      ['Alis Denn', 'The tail was Lio’s. I will bring the tender and sit in it. She does not fit and neither do I.', 'We will make room.'],
      ['Tova Hern', 'Heard: Alis. Heard: Mera. Lio Fenn, not heard. I know. I have added that. Somebody tell me you know.', [['I know', 'Thank you. Carrying on.', 'Carry on.'], ['We know, Tova', 'That is three of you. I will accept it.', 'Carry on.']]],
      ['Perr Voss', 'Alis has cleared me. She said she would rather have me frightened in front of her than honest on a chair. I have changed every answer we use. He does not have these.', 'Fly beside me.', { perr: 'open' }],
      ['Perr Voss', 'I told them. This morning, on my own, at the desk. All of it, and that you knew. Alis was very quiet and then she asked which signal he did not have. I should have done it when he was alive.', 'You have done it now.', { perr: 'kept' }],
      ['Alis Denn', 'You knew. I am not going to discuss it tonight. I am going to sit behind you and then I am going to discuss it for a very long time.', 'That is fair.', { perr: 'kept' }],
      ['Alis Denn', 'One rule tonight and I will not be argued with. Nobody comes who I have not signed. I have signed four of you.', 'Good.', { roster: 'rested' }],
      ['Alis Denn', 'I asked who was willing and every hand went up, including hands with a tremor. I have stopped asking that. Tonight you get the four I would sign.', 'Good.', { roster: 'willing' }]],
    liner: [['Alis', 'Marigold has us in sight. She is turning toward our line. Keep your lamps steady and let her crawl down the outside of you.']],
    corrin: [
      ['Corrin', 'Pilot, it is Corrin. Before anybody else tells you, I want to. The tender Brisling was anchored off the Spur with a good lamp on the wrong side of the shoal. Marigold was steering on it. I cut it from the lamp house.'],
      ['Corrin', 'Her skipper lost the shoal in the dark and put her on the rocks. Three aboard. Two got into the boat. Nan Ostler did not. I knew it was three when I did it. Nine hundred and six, against three.'],
      ['Corrin', 'I did not ask her. There was time to ask, about forty seconds of it. I thought she might say wait, and I did not want to hear wait. You should have that as well.']],
    corrinChoice: ['Corrin', 'What do you say to him?', [
      ['answered', 'Nine hundred are alive. You still had to ask her', 'You will not let him off', [['Corrin', 'Yes. I had forty seconds and I spent them being sure. Iva said something like that, with fewer words.'], ['Iva', 'I said it with four.'], ['Corrin', 'I will go and see Nan Ostler’s mother. I do not know what I will say. I will not say the number first. Thank you for not being kind about it.']]],
      ['thanked', 'Thank you. Nine hundred people are alive', 'You will not argue with that', [['Corrin', 'Oh. I had braced for the other. Thank you. I feel much steadier than a man should, ten minutes after. I was rather hoping somebody would mind.'], ['Iva', 'I mind.'], ['Corrin', 'Yes. You do. I will sit with Nan Ostler’s mother tomorrow. Today I am going to lie down, I think.']]]]],
    flight: [
      ['Teague Marrable', 'You have your liner. My tender is going out past the last lamp with your section’s signal book aboard. The one your friend drew as a boy, brought up to date. Come and take it, if you are the sort who leaves a line.', 'Or?'],
      ['Alis', 'Or you stay. There are twelve small boats behind Marigold that have only our lamps. If you break the line, one of them will not find the way. If you stay, he lights another lamp next winter.']],
    ending: ['Alis', 'Hold the line, or take him?', [
      ['hold', 'Hold until the last ship is through', 'He gets away with the book', [['Teague Marrable', 'So you turn for an unscheduled boat. All twelve. Well. I did say I would grow beans.'], ['Alis', 'He will not grow beans. Hold your lamps. Tova, count them in.'], ['Tova', 'Counting. I say nothing I have not heard.']]],
      ['marrable', 'Break the line and take Marrable', 'One boat may not find the way', [['Alis', 'Then go. I will not say I agree. I will say, go quickly, and I will try to be two lamps.'], ['Tova', 'Gap at three. I am saying gap at three. Somebody remember that I said it.'], ['Teague Marrable', 'You left them. Good. Now you know what it is to have somewhere else to be.']]]]],
    held: [
      ['Tova', 'Twelve through. Heard: all twelve, each by name. It took eighteen minutes. Perr says Marrable’s lamp is gone off the plot and will not be back tonight.'],
      ['Alis', 'He has the book. He has every signal we use. We will draw new ones, from our own seats, and nobody will keep the drawings.'],
      ['Mera', 'He would have drowned more than one next winter. He still might. I welded his seven shut. I have not stopped wanting to say it to his face.'],
      ['Alis', 'You did not break formation. Twelve boats will never know there was anything to decide. I know. Come home.']],
    taken: [
      ['Teague Marrable', 'All right. All right, you have hold of me. Do not put holes in it, I would like to live long enough to be asked questions. Did you know the one behind you has lost your lamp?', 'Which one?'],
      ['Teague Marrable', 'A little red hauler. The Teal. I watched her go in. I did not light anything for her. She went looking where a lamp should have been.', 'Mera, the Teal.'],
      ['Mera', 'Found her. Two aboard, one alive. I will not weld anything for him. I want that in the record before anything else.'],
      ['Alis', 'You took him, and he will not light another lamp. I put two names on the wall this winter because of this wing, and one of them because you left your place. I will not forgive the gap. I will still sign you.']],
    epilogue: [
      ['Alis', 'Marigold is down. Nine hundred and six. Kip from Odessa’s shop was on the pier with a torch, not needed, and would not go home.'],
      ['Corrin', 'I slept. Six hours, straight through, the first night. I woke feeling quite well. I thought you should have that too. I am not sure I should have had it.', 'Neither am I.', { corrin: 'thanked' }],
      ['Corrin', 'I have not slept. I lie there with the forty seconds. I am told that is the right way round. It does not do anything for Nan Ostler.', 'No. It does not.', { corrin: 'answered' }],
      ['Perr', 'Sorry to ask. Did you hear what Corrin did? He is telling everyone. He told the dock cat. He does not seem well about it, or he seems very well, I cannot tell which.', 'Which do you hope?', { corrin: 'thanked' }],
      ['Perr', 'Corrin has been to see the mother. She shut the door. He stood there a long while and then she opened it, to shut it again properly. He says that was fair.', 'It was.', { corrin: 'answered' }],
      ['Tova', 'Last count. Perr, Mera, Alis, lead. Lio Fenn, not heard. Nan Ostler, not heard, not ours. I am keeping her anyway.', 'Keep them both.'],
      ['Alis', 'There is one chair in the mess nobody sits in. It is for whoever is out late. The rule is somebody goes out for them. That includes you.', 'I will be glad of it.']],
  };

  const drop = i => sky('kharuun-orbit', 0, -420 * i, 40 * i, -330 * i);
  return {
    script: T,
    offer: [
      ['Odessa', 'You remember Kip saying the lanes were clean coming in from the Drift. Three ships have gone onto rocks since. One was carrying parts of mine, which is how I came to care.', 'Who is asking for me?'],
      ['Odessa', 'Alis Denn, at the Zenith. She has been retiring since before you were born. She has a tender and four people nobody wanted, and she does not flatter. I told her you might be difficult. She perked up.', 'I will go and meet her.']],
    chapters: [
      () => [
        gather('Meet Alis Denn and the first of her four on the Zenith deck', 'space', [alis(zen(0), T.alis), lio(zen(2), T.lio)]),
        gather('Find Mera Pacht at Cinder Dock, checking a weld for the third time', 'space', [mera(at('space', 'cinder', 0), T.mera)]),
        gather('Find Tova Hern at the Tether Spire, who keeps the count her own way', 'city', [tova(at('city', 'tether', 0), T.tova)]),
        gather('Find Perr Voss in the Anchorage, where he is apologising to a lamp', 'city', [perr(at('city', 'anchorage', 0), T.lampman)]),
        course('Lead the section through Alis’s night course by lamplight', 'space', [sky('space', 1, -300, 0, 0), sky('space', 1, 0, 60, 280), sky('space', 1, 300, 0, 0), sky('space', 1, 0, -40, -280)], { radio: T.lamp, label: 'Next lamp' }),
        ask('A crew hauler is late and your wing is worn out. Decide with Alis who flies', weigh(T.tired, 'roster', T.roster)),
      ],
      () => [
        quiet('Hold still beside Buoy Four and time its flashes with Perr', { zone: 'space', at: sky('space', 2), label: 'Buoy Four', secs: 10, r: 240, radio: ['Perr', 'Lamps out, engines down, and just watch it. Sorry. It is the only way I know.'], pages: T.late }),
        dogfight('Keep the salvors off Captain Bell’s split hauler while the crew is lifted off', { zone: 'space', at: sky('space', 2, 500, 0, -200), label: 'Split hauler', guard: { type: 'freighter', name: 'Bell’s hauler', hull: 900 }, foes: [['scrapper', 2, 'Salvor']],
          radio: ['Alis', 'They were waiting. Somebody knew she would be here. Keep them off the hull.'], radioWon: ['Tova', 'Clear. Lifting the last of them now.'] }),
        gather('Hear Captain Bell and Tova’s count on the Zenith deck', 'space', [person('Captain Sudra Bell', zen(1), 'wenna', 0x6a5a50, T.hull)], { extra: [{ name: 'Lio Fenn', at: zen(3), look: 'contact', coat: LIO, pages: [['Lio Fenn', 'Twenty-two people and one dog. Nobody counted the dog. I counted the dog.', 'Good man.']] }] }),
        gather('Open Buoy Four at Cinder Dock with the Raels, who keep these lanes', 'space', [person('Corrin Rael', at('space', 'cinder', 1), 'tobin', CORRIN, T.raels), thing('Open the buoy’s casing', 'Buoy Four', at('space', 'cinder', 3), T.buoyFour[0][1])], { extra: [{ name: 'Iva Rael', at: at('space', 'cinder', 2), look: 'mirel', coat: IVA, pages: [['Iva Rael', 'He is a good brother. Sleeps badly. Do not give him reasons to sleep well.', 'I will not.']] }] }),
        flyTo('Buoy Nine stopped answering. Find it with the section and the Raels', 'space', sky('space', 3, 0, 40, 250), { label: 'Buoy Nine', r: 220, hold: 2, radio: ['Alis', 'Nine has stopped answering. It was not on the lane that wrecked anybody. Go and look.'], pages: T.sorted }),
        talkCity('odessa', 'Ask Odessa in Halden who would take a buoy apart and sort it by size', T.odessa),
      ],
      () => [
        reachZone('Follow Odessa’s lead: go to Kharuun to hire on with Marrable’s people', 'kharuun'),
        gather('Take Perr’s coaching by the pump at Ashwater before you meet the recruiter', 'kharuun', [perr(at('kharuun', 'ashwater', 0), T.cover)], { extra: [{ name: 'Mera Pacht', at: at('kharuun', 'ashwater', 1), look: 'cobb', coat: MERA, pages: [['Mera Pacht', 'If they ask me to weld anything, I leave. That is in my cover too.', 'Fine.']] }] }),
        gather('Ask Hessa Crane for night work', 'kharuun', [person('Hessa Crane', at('kharuun', 'ashwater', 3), 'rebel', 0x5a3a30, T.crane)]),
        quiet('Stand still while Hessa Crane looks over your hands', { zone: 'kharuun', at: at('kharuun', 'ashwater', 3), label: 'Hessa Crane', foot: true, secs: 6, r: 6, radio: ['Hessa Crane', 'Do not move. People who move are thinking.'], pages: T.hands }),
        tail('Follow Marrable’s tender from orbit to the drop without being seen', { zone: 'kharuun-orbit', name: 'Marrable’s tender', path: [drop(0), drop(1), drop(2)], speed: 30,
          radio: ['Perr', 'There she is. Lamps out. Keep well back, his pilot looks over his shoulder.'], radioWon: ['Perr', 'She has dropped a cell at Irongrave. That is the rock. I know that rock. Sorry. I have heard of it.'],
          radioSeen: ['Perr', 'He has seen something. He has stopped. Fall back and let him forget you.'], radioLost: ['Perr', 'Lost him. Go back to where he started.'] }),
        gather('Walk the dark side of Marrable’s rock at Irongrave and search it', 'kharuun', [thing('Open the old lamp housing', 'The lamp housing', at('kharuun', 'irongrave', 0), T.housing[0][1]), doc('A lesson slate', at('kharuun', 'irongrave', 2), T.slate[0][1])]),
        fight('Marrable’s hands have come back for the slate. Keep it', { zone: 'kharuun', at: at('kharuun', 'irongrave', 1), label: 'Irongrave', foes: [['thug', 2, 'Wrecker'], ['hookman', 1, 'Wrecker']],
          radio: ['Wrecker', 'That is our teacher’s slate. Put it down and walk off and we did not see you.'], radioWon: ['Mera', 'They knew the housing. One of them started to apologise to it, and stopped.'] }),
      ],
      () => [
        gather('Marrable knew Perr’s lamp. Find Perr in the Anchorage', 'city', [perr(at('city', 'anchorage', 0), weigh(T.confess, 'perr', T.perr))]),
        gather('Plan the darkening of Marrable’s seven lamps on the Zenith deck', 'space', [tova(zen(0), T.plan)], { extra: [{ name: 'Lio Fenn', at: zen(2), look: 'contact', coat: LIO, pages: [['Lio Fenn', 'If I go quiet, worry. I am not going to. Just so you know the rule.', 'I know the rule.']] }] }),
        course('Fly the line of false lamps so Mera can weld each shutter on Tova’s count', 'space', [sky('space', 3, -400, 0, 0), sky('space', 3, -150, 60, 280), sky('space', 3, 150, 0, -100), sky('space', 3, 420, -40, 220)], { radio: ['Tova', 'One. Show me your lamps. Heard: Perr. Heard: Mera. Heard: Lio. Heard: lead.'], label: 'False lamp' }),
        dogfight('Marrable’s boats are on the last lamps. Cover Mera’s cutter in the wreck field', { zone: 'space', at: sky('space', 3, 500, 0, -300), label: 'Wreck field', guard: { type: 'shuttle', name: 'Mera’s cutter', hull: 800 }, foes: [['scrapper', 3, 'Wrecker']],
          radio: ['Tova', 'Contacts coming through the old hulls. These are his own wrecks. Six. Show me lamps as you can.'], radioWon: ['Tova', 'Clear. Heard: Mera. Heard: lead. Lio shows at six. Heard.'] }),
        flyTo('Lio has stopped talking. Search behind the seventh lamp', 'space', sky('space', 3, 650, -60, 300), { label: 'Lio’s boat', r: 200, hold: 2, radio: ['Perr', 'Sorry. Sorry, someone tell me you can see Lio. I cannot hear him.'], pages: T.found }),
        gather('Bring Lio home and hear the count on the Zenith deck', 'space', [tova(zen(1), T.count), doc('Lio’s tin', zen(3), T.tin[0][1])], { extra: [{ name: 'Alis Denn', at: zen(0), look: 'varro', coat: ALIS, pages: [['Alis Denn', 'I have written to his barracks. They asked which Fenn. I told them the one who talked.', 'Send me the address.']] }] }),
      ],
      () => [
        gather('The Marigold is coming into a storm. Gather the section on the Zenith', 'space', [alis(zen(0), T.storm)], { extra: [{ name: 'Mera Pacht', at: zen(2), look: 'cobb', coat: MERA, pages: [['Mera Pacht', 'I have checked the tender’s welds. Twice. Once I would normally do three times. I slept.', 'Good.']] }] }),
        dash('Reach the Marigold before Marrable’s tender does', { zone: 'space', from: sky('space', 0), to: sky('space', 1), secs: 45, label: 'The Marigold', start: 'The pier mark', r: 180,
          radio: ['Tova', 'His tender is already burning for her. Go.'], radioWon: ['Alis', 'You are there first. She has seen your lamp and his, and she is looking twice.'], radioLost: ['Tova', 'He got there first. She has not turned yet. Back to the mark and go again.'] }),
        quiet('Sensors off. Sit nose to tail and be the lane, and do not move', { zone: 'space', at: sky('space', 1, 0, 0, -200), label: 'Your place in the line', secs: 12, r: 240, radio: ['Alis', 'Sensors off. Lamps up. Nobody moves. Short, short, long, and wait.'], pages: T.liner }),
        escort('Walk the Marigold down the line while Marrable’s boats come for your lamps', { zone: 'space', from: sky('space', 1), to: sky('space', 0), ship: { type: 'freighter', name: 'The Marigold', scale: 1.7, hull: 1800, shield: 400 }, speed: 30, label: 'The Marigold',
          waves: [[.25, [['scrapper', 2, 'Wrecker']], ['Tova', 'Two boats on the left. Lead, you are the only one free to move.']], [.6, [['scrapper', 2, 'Wrecker']], ['Mera', 'Two more. I will not weld for you, Teague. Put that down somewhere.']]],
          radio: { start: ['Alis', 'Here she comes. Nine hundred and six. Ride beside her.'], hurt: ['Alis', 'Marigold is holed aft. She is still steering. Get them off her.'], lost: ['Alis', 'She is stopped. Back to your place, we take it again.'], won: ['Tova', 'Marigold is past the last lamp. Heard: her captain.'] } }),
        ask('Corrin is calling, and Marrable is running. Answer them both', next => speak(T.corrin, () => decide('corrin', T.corrinChoice, () => speak(T.flight, () => decide('ending', T.ending, next))))),
        fork(() => (K.picked('ending') === 'marrable'
          ? duel('Run down Teague Marrable’s tender past the last lamp', { zone: 'space', at: sky('space', 4), foe: { name: 'Teague Marrable', ship: 'scrapper', hull: 260, shield: 90, yield: .35 }, radio: ['Teague Marrable', 'Past the last lamp it is only us, pilot. No one is watching which way you turn.'], radioLow: ['Teague Marrable', 'Enough. I am striking.'],
            pages: next => speak([...T.taken, ...T.epilogue], next) })
          : quiet('Hold your lamp until the last small boat is through', { zone: 'space', at: sky('space', 1, 0, 0, -200), label: 'Your place in the line', secs: 12, r: 240, radio: ['Alis', 'Twelve of them, all small, all slow. Do not move.'], pages: next => speak([...T.held, ...T.epilogue], next) }))),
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
      odessa: [['Alis says you held your place. Kip has drawn the whole line on my wall, all the lamps. I am pretending to be annoyed.', { ending: 'hold' }], ['Kip asked whether you left the line. I said yes. He asked who the Teal was. I did not know. I wish I had.', { ending: 'marrable' }]],
      brannik: 'Table by the door is kept for whoever is late. Your people asked. I said I do not do reservations. Then I did it.',
      hob: 'The outer stations got their filters. Somebody up there is asking your name. I gave them your tab.',
      jinx: [['That Corrin fellow told me about the tender while buying wicks. I had not asked. He seemed very rested.', { corrin: 'thanked' }], ['That Corrin fellow asked me how you tell someone their daughter is dead. I sell parts. I told him to go anyway.', { corrin: 'answered' }]],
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
