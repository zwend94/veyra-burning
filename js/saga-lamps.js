// The Lamp Line: book VII of the Long Lane (docs/GALACTIC_SAGA.md). Corrin Rael darkens the middle lamp with a liner under it,
// is given the lanes by five worlds, and Harr Pell dies keeping one lamp lit. Picks: whether he hears the names now, whether to
// stand against the Warden or serve beside him, whether to tell Perr, who the pilot speaks to at supper, and the last lamp.
import { bookState, finished } from './saga-state.js';

// The last choice on Undermist changes what the relief crews can send. These
// are temporary encounter parameters, not player-owned fittings or rewards.
export function evenhandRelief(flags) {
  if (!finished(flags, 'company')) return null;
  switch (bookState(flags, 'company').picks.ending) {
    case 'given': return {
      briefing: 'Elais opened the post at Undermist. People read the names on the liner’s roll and one courier pilot volunteered to follow the boats.',
      launch: 'The Undermist post courier has come to cover us. Elais put the names on the channel, one at a time.',
      ally: 'Undermist Post Courier',
    };
    case 'taught': return {
      briefing: 'Oma Dell’s supper rota has sent a spare shield bank for the rescue boats. They signed for it together, and it is waiting at the relief berth.',
      launch: 'Oma’s rota sent a spare shield bank. We have fitted it to the rescue boats, not to your craft.',
      shield: 400,
    };
    case 'voted': return {
      briefing: 'Maud asked the lane-watch pilots to mark their own clear stretches, and read back each signature. The rescue boats can move faster on that marked corridor.',
      launch: 'Maud sent the separately signed lane marks. We can keep a little more speed along this clear stretch.',
      speed: 34,
    };
    default: return null;
  }
}

export default K => {
  const { G, at, sky, off, still, speak, person, doc, thing, weigh, decide, picked, talkCity, gather, ask, flyTo, reachZone, course, escort, quiet, hold, dogfight, dash, duel, fork } = K;
  const who = (name, look, coat) => (place, run) => person(name, place, look, coat, run);
  const by = (name, look, coat) => (place, pages) => ({ name, at: place, look, coat, pages });
  const CORRIN = ['Corrin Rael', 'tobin', 0x5f6b7a], IVA = ['Iva Rael', 'mirel', 0x3f6f73], NOEM = ['Noem Vaska', 'brisk', 0x5a4a58];
  const HARR = ['Harr Pell', 'ossel', 0x3f4f68], PERR = ['Perr Voss', 'rusk', 0x4a6078], TOVA = ['Tova Hern', 'jinx', 0x5a6f4a];
  const ISOLT = ['Isolt Sarr', 'quellan', 0x5a3a44], RO = ['Ro Senal', 'cassius', 0x3a3a3a], MAUD = ['Maud Sennet', 'hale', 0x6a5040];
  const corrin = who(...CORRIN), iva = who(...IVA), noem = who(...NOEM), harr = who(...HARR), perr = who(...PERR), tova = who(...TOVA);
  const isolt = who(...ISOLT), ro = who(...RO), maud = who(...MAUD);
  const tallow = i => at('space', 'tallow-transfer', i), dock = i => at('space', 'cinder', i), deck = i => at('space', 'zenith', i);
  const rooms = i => at('space', 'patience', i), hall = i => at('city', 'concord', i), shelf = i => at('city', 'collegium', i);
  const camp = i => at('kharuun', 'ashwater', i), first = i => at('habes', 'lanthorn', i);
  // the middle lamp, and what hangs under it
  const middle = sky('chandra-orbit', 1);
  const hulk = (place, name, scale = 4) => b => { const e = still(b, 'barge', off(place(), 0, 80, -420), name); if (e) e.group.scale.setScalar(scale); };

  const T = {
    // ------------------------------------------------ chapter 1
    odessa: [
      ['Odessa', 'She came in at five with the middle lamp’s wick wrapped in a cloth. She put it on my bench and asked for a glass and a good light. Then she just stood there.'],
      ['Iva Rael', 'The middle lamp went out last night. The liner Evenhand was under it. She went onto the Knuckles.', [['Did it fail?', 'Lamps fail slowly. They gutter. I have trimmed that one since I was small.', 'And this one?'], ['Where is Corrin?', 'At the lamp house. Making lists. He is very calm.', 'Is that bad?']]],
      ['Iva Rael', 'It did not fail. I want to be wrong. Go and take people off her, and then come to the dock and tell me I am.', 'I will go.'],
      ['Odessa', 'The Commander and her lamp boy are already out. Her thaw leave is in my ledger, nineteen days off. She asked me to remind whoever flew.', 'I promised I would.']],
    wreck: [
      ['Isolt Sarr', 'Evenhand to any boat. Purser Sarr. Forward half is on the rock, aft half is turning. Six hundred and twelve aboard. I have a manifest and a pencil, and I am going down it.'],
      ['Harr Pell', 'Report, in order. Two hundred and nine in boats. The aft section is sealed by deck. Some of the seals held. Listen for knocking. Cold the drive and be still or you will hear only yourself.', 'Cold it is.']],
    knock: [
      ['Perr Voss', 'There. Three, and three, and three. Sorry. Somebody is using a shoe.'],
      ['Isolt Sarr', 'Deck four, aft stores. That is the nurses and the school party. I put them there for the quiet. Please take them first.', [['We are on them', 'Good. I will tick them as they come. Do not let anybody shout, it wastes the air.', 'Ticking.'], ['How long have they got?', 'I can work it out. I would rather you were already going.', 'Going.']]],
      ['Harr Pell', 'Fifty-eight off deck four. Deck five is not knocking. I will not write that it is empty. I will write that it is not knocking.']],
    purser: [
      ['Isolt Sarr', 'Five hundred and sixty-five ticked. Forty-seven not. I have checked twice. I am a purser. I do not lose people, and I have lost forty-seven.'],
      ['Isolt Sarr', 'She was steering by your middle lamp. Dead on the line. Then there was no line. We had the lamp house in the glass the whole way, with somebody at its window. They could see us.', 'They could see you?'],
      ['Harr Pell', 'Two warships from Senal’s scouts are also on the Knuckles, a mile behind her. He is coming up this lane with a war fleet. I suggest that somebody notice that.']],
    wick: [
      ['Wick from the middle lamp', [
        ['Iva Rael', 'Look. A fed wick burns round. This one is flat on both sides. Something closed on it while it was lit.'],
        ['Perr Voss', 'Pinched. Sorry. There is a damper on the feed line, worked from the lamp house at Cinder Dock. It is for trimming.'],
        ['Iva Rael', 'Pinched. Held shut. From this room. I know who has the key to this room, because I have the other.']]]],
    lamphouse: [
      ['Iva Rael', 'When we were small, he wanted to know why it was not dimmer at night, to save oil. My mother said a lamp is a promise.'],
      ['Iva Rael', 'He said, to whom. She said to whoever is looking. He said, then we should know how many are looking. She laughed. I did not.', [['Are you sure it was him?', 'I am sure. I have been sure since the glass. I wanted you to make me wait.', 'I am sorry.'], ['What will you say to him?', 'Nothing yet. I will trim. If I say it now it comes out as a shout.', 'Trim, then.']]]],
    listAsk: [
      ['Isolt Sarr', 'On the short band. I have the forty-seven. He is at the lamp house and he has the channel open. I mean him to hear them. You flew them off, so I ask you first.'],
      ['Isolt Sarr', 'I can read them to him now, while he can still be reached. Or I take them to the families first and he waits for them. I cannot do both in that order.']],
    names: ['Isolt Sarr', 'Which is it to be?', [
      ['read', 'Read them to him now, on the open channel', 'He should hear what he spent while he can be reached', [['Isolt Sarr', 'Amaya Furrow, six. Hollis Grane, sixty. Jonet Sprague, a nurse, on deck five. Wil and Rilla Mott, who were married on the second night out. I will not hurry.'], ['Corrin Rael', 'Sprague with a u? Thank you. Forgive me, do go on. ...Forty-seven. That is what I had. I had forty-seven before you began.'], ['Iva Rael', 'He did not ask her to stop. He did not ask her anything. He took it down.']]],
      ['spared', 'Take them to the families first. He can wait', 'The dead belong to their own people before an argument', [['Isolt Sarr', 'Yes. A mother should not get it off a radio because I was angry. I will go cabin by cabin at Tallow. It will take two days and I will not sleep.'], ['Corrin Rael', 'Purser, I have your manifest already. May I have the forty-seven as well? I should like to write to each. No hurry. Tell them I will write.'], ['Iva Rael', 'He said no hurry. He used to run to a thing like this.']]]]],
    confess: [
      ['Corrin Rael', 'Iva. Pilot. I shan’t make you prove it. I pinched it. I had Evenhand in the glass for a quarter of an hour, and Senal’s scouts behind her, steering by her wake.'],
      ['Corrin Rael', 'If I hailed her, they heard me and went round. So I did not hail her. Two scouts on the rock, and Senal will sit there counting before he dares come on. Those days are what forty-seven bought.', [['You chose them', 'I did. Somebody did, the moment those scouts came up behind her. I would rather it was someone who would tell you.', 'You did not tell them.'], ['You could have asked someone', 'There was Iva, asleep. I let her sleep. She would have said no, and then it would have been her forty thousand.', 'Her forty thousand?']]],
      ['Corrin Rael', 'At the passage you heard me say I did not wait for your answer. I thought that was rather a brave thing. I find it is much easier the second time.', null, { 'lull.corrin': 'waited' }],
      ['Corrin Rael', 'You took them home when I asked nothing of you. I watched. You saw what had to be done and did it. I have been leaning on that ever since.', null, { 'lull.corrin': 'left' }],
      ['Corrin Rael', 'I shall sleep tonight, I am afraid. You should know that, since last time you wanted it from me.', 'I hear it.', { 'lanterns.corrin': 'answered' }],
      ['Corrin Rael', 'You thanked me once, for the Marigold. I am not asking for that. I only noticed I was waiting for it.', 'You will not get it.', { 'lanterns.corrin': 'thanked' }]],
    // ------------------------------------------------ chapter 2
    office: [
      ['Envoy of the Five', 'Five worlds, in session, grant Corrin Rael the lanes as Warden, for one emergency: the lamps, the pickets, the movement of every hull, until the fleet is turned or the visit has passed.'],
      ['Corrin Rael', 'I told them about the Evenhand before they voted. All of it, forty-seven. One delegate wept. Then she voted for me, because her town is on the far end of the lane.'],
      ['Corrin Rael', 'Forty thousand, two hundred in the two outer towns. If Senal fires into the visit, it sweeps wide and takes both. You have seen what it does. Tell me somebody else can be quicker.', [['Ask them what they want', 'I did. They want to live. They sent a very long letter about it. I have answered every line.', 'Every line?'], ['Ask Senal to stop', 'I have, five times. He is very polite. He says he has a house and nobody in it, and what have I got?', 'And what have you?']]],
      ['Harr Pell', 'Report, for the pilot only. The instrument has no end date. It says “until the visit has passed”. A visit that comes every forty days does not pass.', 'He wrote that?'],
      ['Harr Pell', 'He wrote it. In a very good hand.']],
    harrAsked: [['Harr Pell', 'I came over to you because you asked me and did not tell me. He has not asked me anything this week. He has rostered me.', null, { 'fleet.harr': 'asked' }], ['Harr Pell', 'You told me to come over, and I did. I know the sound of being arranged. It is pleasant. It is very well arranged.', null, { 'fleet.harr': 'told' }]],
    senalSide: [
      ['Ro Senal', 'You found us. Good. Come no closer than that, I have nervous boys on the guns. You will have heard I lost two scouts and nineteen people on the Knuckles.'],
      ['Ro Senal', 'I kept my cold passage, the one I gave you. It did what it did. That was one. I am not giving a second to a thing that will be back in forty days.', 'You gave one.', { 'lull.senal': 'mourned' }],
      ['Ro Senal', 'You told me to my face my war would kill every ship there. You may be right. I told you I would not be chased off it. Here I am, unchased.', 'I remember.', { 'lull.senal': 'refused' }],
      ['Ro Senal', 'They came wider after we broke them, and they are wider now. I mean to meet them past the last lamp, in a wall. Once and properly.', null, { 'lull.ending': 'war' }],
      ['Ro Senal', 'Stillness. My wife stood still for nothing; she was never taught. Now you want the whole reach stiller and stiller for ever. I will not.', null, { 'lull.ending': 'still' }],
      ['Ro Senal', 'Your buoy line is failing in two places. I have seen it. A thing that rings and rings will not hold. I will go and hit what it is meant to frighten.', null, { 'lull.ending': 'noise' }]],
    convoy: [
      ['Corrin Rael', 'Pilot, the grain convoy. Two raiders will come from your port quarter in about ninety seconds, and two more when they see you turn. Do not turn. I have them.'],
      ['Corrin Rael', 'Now turn. There. You see? Nobody hurt. I did it from a desk with a cup of tea, and I do believe it was the best escort you will fly.'],
      ['Harr Pell', 'Order acknowledged. He also turned back the Marten ferry, sixty aboard, for want of a clearance. It will take the long way round, two days, without heating.']],
    camp: [
      ['Maud Sennet', 'Warden’s order came at the fourth bell. All camps on the lane to be moved inland, so the boats are free. We have until morning. Ben is packing. His daughter’s things take no room.'],
      ['Maud Sennet', 'It is a sensible order. I have read it through and I cannot fault it. Nobody asked us. Is that a fault?', [['Yes, it is', 'Then say so to him. He will answer it kindly and we shall still move.', 'I will try.'], ['Not today', 'No. Today it is sensible. It is the tomorrows I am thinking about.', 'So am I.']]],
      ['Maud Sennet', 'Your two hundred and three used to say “we are taking care of you” and mean it. This paper says it too.', 'I see it.', { 'company.ending': 'taught' }],
      ['Maud Sennet', 'You gave Undermist its post and left us to be sat with. This one does not sit with anybody. It moves them.', null, { 'company.ending': 'given' }],
      ['Maud Sennet', 'Every thaw we are to say yes or no to the custom, out loud. Nobody has given us a day to say no to this.', null, { 'company.ending': 'voted' }]],
    wardenAsk: [
      ['Corrin Rael', 'Sit. I have twelve minutes, which I find I can give you. You have seen the convoy and the camp. Both sides of it, I hope.'],
      ['Corrin Rael', 'You count. I have watched you: you do it on your fingers when you think nobody is looking. You are the one person on this lane who understands the sum, and I should like you beside me.', 'And if the sum is wrong?', { lean: 'counts' }],
      ['Corrin Rael', 'You ask people. It is lovely. I used to think it slow, now I think it is just a different luxury. Somebody has to hold the thing while you go round asking.', 'And who holds you?', { lean: 'asks' }],
      ['Corrin Rael', 'I cannot read you. You count some days and ask on others. Good. Then you will see what a great relief it is to do neither and simply decide.', 'For whom?', { lean: 'even' }],
      ['Corrin Rael', 'Somebody has to be willing. I used to say it with a lump in my throat. I say it now with nothing there at all, and it goes better.', 'That frightens me.']],
    warden: ['Corrin Rael', 'So. Will you fly for me?', [
      ['opposed', 'No. Say it openly: you have no right to this', 'Somebody has to say no where everyone can hear it', [['Corrin Rael', 'Thank you. No, truly. It is good to have it said. I will put it in the minutes, so that the Five can read it, which is more than you would do.'], ['Corrin Rael', 'You may keep your ship. I shan’t ground you. I only ask that you not get between my lamps and what they are doing.'], ['Iva Rael', 'You said it to his face. Good. Say it again tomorrow.']]],
      ['served', 'Yes. Fly beside him, and watch him closely', 'Somebody should be near enough to say stop, and be heard', [['Corrin Rael', 'Oh, good. Good. I will give you the night routes. You will find they are very well made. Argue with any of them; I like it.'], ['Harr Pell', 'He will like it. He will write it down and he will not change a line. I served nine years with someone kind. Watch what he asks you to count.'], ['Iva Rael', 'You will be close. He will like that. Do not let him like it too much.']]]]],
    rounds: [['Corrin Rael', 'Three lamps to check, pilot. I like the round done by somebody who looks. Fly it, and tell me anything that looks odd. Anything at all. I mean that.']],
    grounded: [['Maud Sennet', 'The Warden’s picket holds our boat at the pad. No clearance. Ben’s sister is on the other end, with the only bed for him. Can you take us past?']],
    // ------------------------------------------------ chapter 3
    timetable: [
      ['Harr Pell', 'Report, in order. Sit. This morning’s order of the day. You will think it is very good. It is very good.'],
      ['Harr Pell', 'Twelfth of the month. Cinder Dock: soup for nineteen hundred from the seventh bell. Eight surgeons, rested. Blankets, warmed. Hot water for children. Search boats held until the seventh, so their crews are fresh.'],
      ['Harr Pell', 'There are no nineteen hundred due at Cinder Dock. There is Senal’s main body, nineteen hundred aboard, crossing the Knuckles at a quarter past six, under the middle lamp.'],
      ['Harr Pell', 'He is preparing to rescue the people he intends to wreck.', [['It could be a precaution', 'A precaution does not tell the boats to wait three quarters of an hour. That is for the crews to be fresh. That is how I was trained.', 'By her.'], ['He would be saving them', 'Those he can reach. Sceld saved nearly everyone. The word nearly did all the work.', 'I see.']]],
      ['Harr Pell', 'She once ordered nine thousand blankets before anyone knew why. I counted them in. I know the handwriting of somebody who has already decided. It is warm and it is tidy.'],
      ['Harr Pell', 'The thousandth night was mine to count. I will not count another one.']],
    count: [
      ['Tova Hern', 'Nineteen hundred and twelve blankets. I counted them by hand, in two piles. I heard the quartermaster say the twelve are for spares.'],
      ['Tova Hern', 'I have heard eight surgeons answer to the roster. I have heard nobody say why. I am saying only what I heard.', 'You did well.']],
    cinderDoc: [['The surgeons’ roster', [['The roster', 'EIGHT, REST FIRST. No leave from the sixth bell. Below, in a different ink: it is important that nobody be tired. C.R.']]]],
    evening: [
      ['Harr Pell', 'One fiddle at the camp, one dance, extremely bad. I have the note. I wish to record that I would do it again.'],
      ['Perr Voss', 'Sorry. She is telling you about my feet. She has been telling everyone. I do not mind.'],
      ['Harr Pell', 'Perr, I need tonight with the pilot. Go and put a wick in somewhere, and I will be home by the second bell.'],
      ['Perr Voss', 'You will not. You say that when you have a list. All right. I will leave the lamp on.', 'Leave it on.']],
    plan: [
      ['Harr Pell', 'He has gone. Report, in order. I am going to the middle lamp tonight. I will cut his wire to the damper and hold the wick by hand. As Senal’s ships pass I will hail them by name and ask them to stop.'],
      ['Harr Pell', 'Ask. Not tell. I know the difference now, because of a pilot.', 'You told me to come.', { 'fleet.harr': 'told' }],
      ['Harr Pell', 'You asked me once, on a day I did not expect to be asked anything. I am doing the same to nineteen hundred strangers.', null, { 'fleet.harr': 'asked' }],
      ['Harr Pell', 'The second drawer of our cabin. A letter to Sor, dated for the thaw. Sor’s drawings, with too many windows. I told you once that he has a drawer. He gave me half of it. It is the better half.'],
      ['Harr Pell', 'At the camp I asked you to remind me, if I found something else to do. I have found it. Go on.', [['It is nineteen days to the thaw', 'Seventeen. You have been busy. Thank you for keeping it.', 'Go to Sor, then.'], ['You told me to remind you', 'I did. Yes. I am reminded, properly, and I am still going.', 'Then let me come.']]],
      ['Harr Pell', 'Do not tell Perr tonight. He would come, and he would be right to, and I cannot hold a lamp and him both. One night. I am asking.']],
    harrPick: ['Harr Pell', 'Will you wait a night for me?', [
      ['told', 'No. Tell Perr now, and let him choose', 'It is his drawer too, and his to decide', [['Harr Pell', 'Very well. You are within your rights, and so is he. I shall be cross with you in the morning, and I would like to be.'], ['Perr Voss', 'What? Sorry. What? Alone? Take the tug. No, take the pilot’s ship, it is faster. Where is my coat.'], ['Harr Pell', 'He has his coat on inside out. Report: I am leaving now, so that you are chasing me rather than talking me round.']]],
      ['waited', 'Yes. Wait the night, as she asks', 'She has asked, plainly, and she knows the cost', [['Harr Pell', 'Thank you. I will keep the short band open to you, and only you. You may talk. I may not answer.'], ['Harr Pell', 'If I stop halfway through, say something. Anything. Perr knows the trick. Now you do.'], ['Harr Pell', 'Good night, pilot. You carry people. Carry this one to the morning.']]]]],
    lampWait: [['Tova Hern', 'Her lamp is on and her bed is made. I can hear Mr Voss asleep through the wall. I have not woken him. Should I?', [['She asked for a night', 'Then I have heard that. I will sit on the step with you and not say anything.', 'Thank you.'], ['Let him sleep', 'All right. I am writing down the time. He will ask me.', 'He will.']]]],
    chaseEnd: [['Harr Pell', 'Perr. I hear your drive. You are too far, love. Stay off the lamp house. Stay where I can hear you.']],
    report: [
      ['Harr Pell', 'Final report, in order. One. The lamp is lit. Two. Thirty-nine hulls past, main body warned and standing off. None on the Knuckles.'],
      ['Harr Pell', 'Three. Mr Rael called twice and asked me to come out. He was courteous. Then he said that he was emptying the tank, and that it takes the air of this house with it, and how long.'],
      ['Harr Pell', 'Four. I am holding the inner valve shut, so the wick still has oil. It is very cold. I am not going to give the figure; Tova has not heard it.'],
      ['Harr Pell', 'Five. Recommendation. Put a person at every lamp. Let each one say their name. A lamp can be put out from a desk. A name has to be heard.'],
      ['Harr Pell', 'Six. Sor Pell. The thaw. Tell Sor that I had the date, and I meant', 'Perr.', { harr: 'told' }],
      ['Harr Pell', 'Six. Sor Pell. The thaw. Tell Sor that I had the date, and I meant', 'Harr. Say something.', { harr: 'waited' }],
      ['Perr Voss', 'Lamps. Sorry. A wick should be trimmed square, love, not on the slant, and you let it stand a minute after, you never let it stand, I keep telling you, stand it a minute.', null, { harr: 'told' }],
      ['', 'You find that you are talking. About the fiddle, and the dry side of the cabin, and the school fish. You go on for some minutes after there is nothing on the band.', null, { harr: 'waited' }],
      ['Tova Hern', 'Lamp out at four forty-nine. Harr Pell, not heard.']],
    corrinTells: [
      ['Corrin Rael', 'It is Corrin. Before anybody else gets to it, I want to be the one. She was in the house when I opened the vent. I told her first. I asked her to come out, twice, and she said no both times, very politely.'],
      ['Corrin Rael', 'I could have stopped. The main body would have crossed and fired, and the sweep takes the towns. Forty thousand, two hundred. Against one. I am sorry. I did not count her lightly. I counted her once.', [['You knew who she was', 'I did. Perr mends my lamps. I have sat at her table. It made no difference to the figure, and I have looked very hard for where it should have.', 'You looked.'], ['Say her name', 'Harr Pell. There. It is only a name, and I can say it. That is rather the trouble, is it not.', 'It is.']]],
      ['Corrin Rael', 'You will have heard her first item. The main body was already standing off when I opened it. She had done it by asking. I did not know that. So it bought nothing at all.'],
      ['Corrin Rael', 'I am sorry it was you who had the short band. I would have liked it to be somebody who did not have to hear it.', null, { harr: 'waited' }],
      ['Corrin Rael', 'Perr will not speak to me. Quite right. We have mended a great many lamps side by side, and I could not think of one thing to say to him that was not a number.', null, { harr: 'told' }],
      ['Corrin Rael', 'Not the same as Nan Ostler. I slept badly, over her. I shall sleep quite well tonight, and I thought you should hear that, as I seem to be the sort of man who tells you things.']],
    wennaLeaf: [
      ['Iva Rael', 'I came to read something. I found it in Wenna’s book. A loose leaf, in his hand.'],
      ['Iva Rael', 'You read it on the dock with him. You have heard it.', 'I remember it.', { done: 'seat' }],
      ['Iva Rael', 'I have never read his notes. He wrote in every margin. This was at the back, on its own.', 'Read it.', { not: { done: 'seat' } }],
      ['Iva Rael', '“You will be tired, so this is short. I have been cross with every one of them for sitting down, and tonight I can’t manage it. Somebody was hurting in front of them, there was no time to ask the whole ward, and they did not wait for someone better.”', 'Is there more?'],
      ['Iva Rael', '“They were wrong about the stone. At least they were willing. Leave the leaf as it is, and go and eat something. I will see to the lamp.”'],
      ['Iva Rael', 'He wrote that before the passage. Before the lanes. He wrote it, and then he went to see to the lamp.', [['He was kind, then', 'He is kind now. That is what you cannot put your boot into.', 'Then what?'], ['He meant it for whoever sat', 'He meant it about them. He has stopped noticing that he is one.', 'Somebody should tell him.']]],
      ['Iva Rael', 'Eat something. He said so. I am not doing it for him.']],
    // ------------------------------------------------ chapter 4
    noem: [
      ['Noem Vaska', 'Wash your hands, sit, you look like a wet sock. First Lamp. Both of them learned their wicks at that window. I laid four: her, you, me and the boy.'],
      ['Noem Vaska', 'The boy’s chair. It will be empty or it won’t. I am not going to lay five and pretend.', 'Is Harr’s...?'],
      ['Noem Vaska', 'No. Hers is by the stove. She was to have it at the thaw, with that child of hers in it. Perr is not coming. He cannot sit at a table yet, and I will not make him.'],
      ['Noem Vaska', 'I have been asked who I would choose. I have been asked by a woman from the Warden’s office with a pad. I said I choose dumplings. Eat.']],
    supper: [
      ['Iva Rael', 'He is on the path.'],
      ['Noem Vaska', 'Then he has washed his hands. I taught him that much. In you come, love. Sit. Do not tell me you cannot stay.'],
      ['Corrin Rael', 'I have twenty minutes. That smells wonderful. I am very glad you did not give my chair away. Hello, pilot. I knew you would be here.'],
      ['Corrin Rael', 'Ro heard her, you know. The Commander. He is standing off at the end of the lane and arguing with his captains. At the next bell he goes by the last lamp, with everyone behind him.'],
      ['Corrin Rael', 'And down it come the towns. Boats and ferries, running from a visit that is not there yet. Both on one line in the dark, past the Teeth. So I shall have to see to the last lamp.', 'Again.'],
      ['Corrin Rael', 'I will not pretend with you. In there, when I was away, I saw the lane dark from end to end and forty thousand in it, and nobody to say where the rocks were, because everyone had stopped to ask each other. I am not going to let that happen.'],
      ['Corrin Rael', 'You were kind about me when I warned you off. You tried to tell me how I was asking. I did try to ask worse.', null, { 'company.corrin': 'warned' }],
      ['Corrin Rael', 'You trusted me, the night I came home. I want you to know it was not wasted. I used it.', null, { 'company.corrin': 'trusted' }],
      ['Corrin Rael', 'The open post was your doing. All that loud grief, one mouth at a time. I watched it. I thought how much could be spared by somebody who chose.', null, { 'company.ending': ['given', 'voted'] }],
      ['Corrin Rael', 'The camp sleeps. You did that with your two hundred and three. You see it can be done for a great many people at once.', null, { 'company.ending': 'taught' }]],
    supperAsk: ['Noem Vaska', 'More bread. You two, say something to him before he eats and goes.', [
      ['brother', 'Speak to your friend: come home and sit down', 'The man at the table is still the man who counted out wicks for her', [['Corrin Rael', 'I am sitting down. I am sitting beautifully. You mean stop. Pilot, I can’t, and I would tell you if it hurt to say that.'], ['Noem Vaska', 'He used to cry over a broken lamp glass. Look at him. Eating.'], ['Corrin Rael', 'I used to cry over a lot of things. Nobody was better for it. May I have the salt?'], ['Iva Rael', 'He heard you. He has nowhere to put it.']]],
      ['warden', 'Speak to the Warden: your count is wrong, and here', 'He has made himself an officer, and an officer can be answered', [['Corrin Rael', 'Good. Lay it out. The five worlds, the ferries, the towns. You have my whole attention, which is a great compliment.'], ['Corrin Rael', 'You say: Senal might not fire. That is a real objection. I have it down as one in three. You say: the voices would hold him. I have that as one in two. It is still not forty thousand to nothing.'], ['Corrin Rael', 'Harr Pell thought the voices would hold. She may have been right. I did not have time to find out, and neither did she.'], ['Iva Rael', 'He answered you. He did not get angry. He does not get angry now.']]]]],
    washing: [
      ['Noem Vaska', 'Stand there. Dry. Don’t talk, you will talk at me and I am not fit for it.'],
      ['Noem Vaska', 'She used to stand where you are, and he used to stand where I am, and they fought over the cloth until one of them bled. Then he would cry and give it to her.'],
      ['Noem Vaska', 'He did not take the cloth tonight. He did not even look to see if she wanted it.', [['She noticed', 'Of course she did. She is her mother all over. Sees everything, says a third.', 'Of those three.'], ['Would you hide him?', 'Under this floor, with a blanket, until I died. And if he asked me to hide him from her, I would say no and give him a sandwich.', 'A sandwich.']]]],
    searchers: [['Warden’s officer', 'Noem Vaska? Keys to the lamp house, by order. The keeper’s daybooks too. Nobody is under arrest. Nobody is to be hurt. Kindly stand back from the door.']],
    doorOut: [['Noem Vaska', 'I told them she went to the dock. She is under the table with the daybooks. I have not lied to an officer since I was a girl. It was lovely.']],
    pickets: [['Ro Senal', 'My pickets have orders to hold the lane. My boys will hold it against anyone. If you want me, you will come through them, and I want you to.']],
    roTalk: [
      ['Ro Senal', 'You got through. Sit. Somewhere. She sat there with the lamp house at her back and read my captains’ names. Every one of them. Told them to stop. Asked, I should say.'],
      ['Ro Senal', 'She said my wife’s name. She did not have to. Then she stopped halfway through something about a child, and I have had my captains in this room since.', [['She asked you to stop', 'She did. I have been asked things before. I have never been asked while somebody was running out of air to do it.', 'Will you?'], ['He turned off her lamp', 'I know. And if I am wrong, he was right, and I will have to live in a room where that is true.', 'You might not.']]],
      ['Ro Senal', 'I told my captains the next bell. You may have the one after. If somebody can hold that lane with names, I will look at it. If it is only a lamp, I will go.', 'It will be names.'],
      ['Ro Senal', 'You ate my bread. I remember that kind of thing. I do not promise. I wait.', null, { 'lull.senal': 'mourned' }],
      ['Ro Senal', 'You refused me to my face, and I have thought about it more than anything anyone agreed with.', null, { 'lull.senal': 'refused' }]],
    // ------------------------------------------------ chapter 5
    brief: [
      ['Perr Voss', 'Her last recommendation. Sorry. I have it written on my arm. A person at every lamp, saying their own name. I will take the third one. I cannot look at the first.'],
      ['Tova Hern', 'Fifteen lamps to the last. I have heard twelve volunteers. I am not saying fifteen until I have heard three more.'],
      ['Isolt Sarr', 'You have heard one. I will read at the eighth. I have a great many names to hand.', 'Thank you.']],
    briefSides: [
      ['Ro Senal', 'I am lending boats to your lamps. Nine boats of mine, unarmed. The rest wait. Do not thank me until you hear me say what I wait for.'],
      ['Iva Rael', 'He will be at the lamp.']],
    course: [['Perr Voss', 'Boats going on their marks, nose to tail, lamps lit. We did this once in a storm. Sorry. You were the lane. Go round them and see they are spaced.']],
    wickAsk: [['Corrin Rael', 'Pilot, you have set a very pretty line. I cannot put out a person, you know. That is clever. I can put out the last lamp, and then they are all very well and there is nowhere to go.']],
    second: [['Corrin Rael', 'I shan’t shoot at you. I will only keep my ship between you and the lamp house, and you may knock holes in her until you are satisfied.']],
    holed: [['Corrin Rael', 'There. That is her steering gone. You think that settles it. It does nothing, I’m afraid. She still goes in a straight line, and I had her pointed at Earshot before we began.']],
    afterDuel: [
      ['Corrin Rael', 'You have holed her very neatly. I am not hurt. Are you? Good. Because you cannot keep me off that landing by breaking things, and I think you know it.'],
      ['Tova Hern', 'I heard the tender come down on the Earshot pad. I heard one man get out. I am not saying anything else.']],
    switchArrive: [
      ['Corrin Rael', 'Stand aside, pilot. I shan’t push you. I have never pushed anybody in my life; it was always done from a desk.'],
      ['', 'You stand in front of the switch and hold still, as Tavri taught: a stop, made where he can see it. He waits. It is the one thing you have given him that he has no answer to in a hurry.']],
    switchWords: [
      ['Corrin Rael', 'Oh. That is Carrick Deep, is it not? Stay stopped and nothing is tidied. That is very good. I learnt to rest in it. You are using it to make me wait.'],
      ['Tova Hern', 'Lamp one. Tova Hern. Lamp two. Aro. Lamp three. Perr Voss. Sorry. That is me, I have just said sorry on a channel. Lamp four. Sim, I have the hat.'],
      ['Corrin Rael', 'They are saying their names. All of them. ...You think I can’t hear a name and still close it. I heard hers.', 'You heard it once.'],
      ['Iva Rael', 'Cor.'],
      ['Iva Rael', 'Look at me. Not the pilot.'],
      ['Corrin Rael', 'I am looking. You have your angry mouth. Say it, Vee. All of it, you never say all of it.'],
      ['Iva Rael', 'Did you ask her?'],
      ['Corrin Rael', 'I asked her to come out.'],
      ['Iva Rael', 'That is not asking. You know the difference. You taught it to me. Over Father’s cups.'],
      ['Corrin Rael', 'I did, didn’t I? ...I find I cannot feel the difference any more. I remember that there was one. Vee, if it were you in that house, I would still have to give you the number.', 'Don’t.'],
      ['Iva Rael', 'Don’t say it.'],
      ['', 'He closes the great shutter while she is speaking. It jams on the old glass, and the lens cracks from rim to rim with a small clean sound. The lamp burns on behind it, split in two.'],
      ['Corrin Rael', 'Well. I broke it. That was the only one of those. Never mind. It still burns. Somebody will have to be willing, one way or another.']],
    clock: [
      ['Tova Hern', 'Senal’s first hull is at the third lamp. Ninety seconds to the Teeth. Town boats coming down: two hundred and twelve lamps I can see. Somebody decide.'],
      ['Corrin Rael', 'You have the key. I have said what I think. I shan’t stop your hand; I have seen what you do with it.'],
      ['Iva Rael', 'Ask them? No time. You choose. I will trim.']],
    ending: ['Tova Hern', 'Ninety seconds. What happens to the last lamp?', [
      ['lit', 'Keep it lit, cracked and all, with the voices', 'A lamp that might go out is worse than no lamp', [['Tova Hern', 'Lamp lit. The first hulls slow. Some slow to hear their own names read back to them. Thirty-one of them do not.'], ['Ro Senal', 'Thirty-one of mine went past me. Past me. I shouted them their names. It is loud out there now. Both towns are sweeping.'], ['Iva Rael', 'The town boats are through.'], ['Tova Hern', 'Heard: three hundred and eight not answering. I will not say dead until somebody says it to me. Not forty thousand.'], ['Corrin Rael', 'Three hundred and eight. You see, that is what it cost to be asked. It may have been worth it. I am not able to tell.']]],
      ['out', 'Put it out. He was right about the fleet', 'Forty thousand sleep tonight if somebody is willing', [['Tova Hern', 'Out. Senal’s lead hulls are on the Teeth. So is the grain ferry at the back of the town line, too late to turn. I heard her skipper. I will not repeat it.'], ['Ro Senal', 'All ships, stop. Stop. You cannot fight a thing you cannot see. ...Nobody fires. Nobody.'], ['Tova Hern', 'Heard: one hundred and eighteen not answering. The sweep has not moved. Both towns are asleep.'], ['Corrin Rael', 'There. Done. It is done, and I was right. ...Why is it not lighter? It was supposed to be lighter.'], ['Iva Rael', 'Nobody will steer by it again.']]],
      ['false', 'Send a false line and warn the boats by name', 'Spend your own safety before you spend strangers', [['Iva Rael', 'I will send it. Mind your hands.'], ['Tova Hern', 'False line is up, and her voice on it, naming the town boats. They are turning off. Half Senal’s hulls are turning with them. The rest hold to hear the names.'], ['Ro Senal', 'It is coming to the noise. To the lamp house. Iva, you are the loudest thing in the sky.'], ['Corrin Rael', 'Give me the key, Vee. No. I am not asking. I am telling you, I am afraid. Somebody has to hold the line open and you have a kettle to put on.'], ['Iva Rael', 'He took it from my hand.']]]]],
    after: {
      lit: [['Noem Vaska', 'He gave the Five their seal back. Said the visit had passed, for this round. Then he asked for the middle lamp, by hand, for the winter. They gave it him.'], ['Iva Rael', 'I took him oil. He trimmed it very well. Near the thaw he did not answer. He was in the chair by it. The wick was square. He was not cold yet.'], ['Iva Rael', 'I sat with him till it was. I did not count.']],
      out: [['Tova Hern', 'Second Wick went out to the dark end of the lane at night, with her own small lamp lit, for late ships. I heard her drive for an hour. Then I heard it stop.'], ['Iva Rael', 'He had fuel to come home. He used it to keep that lamp burning.'], ['Iva Rael', 'When it went small, I did not call. I wanted him to be asked nothing.']],
      false: [['Tova Hern', 'I heard the false line run all night, his voice and then only the pattern. At dawn there was a space in the row beside the lamp house, the width of a man.'], ['Iva Rael', 'I do not know if he stood in it. I did not look long.'], ['Iva Rael', 'He read the names. Every name, and hers at the end. He knew the spellings.', null, { names: 'read' }], ['Iva Rael', 'He did not read them. He said the families had them, and he would not take them back.', null, { names: 'spared' }]],
    },
    perrLast: [
      ['Perr Voss', 'Sorry. This was in his coat, the one he left on Noem’s hook. A child’s hair ribbon, red, and a button stitched on for a face. He had it in the inside pocket.'],
      ['Perr Voss', 'When he was mending lamps with me he told me somebody there gave it to him. In the place where it was longer. Then he asked for the salt. Sor and I are going to find out whose it was.', [['Sor, after the thaw?', 'I have written. The drawer is packed. I will take the letter myself, and I will not read it, I will hold it by the edges.', 'Go gently.'], ['Do you want company?', 'Yes. Sorry. I want it very much. Not for the telling. For the corridor, after.', 'You will have it.']]]],
    thaw: [
      ['Noem Vaska', 'I laid three. Iva, you, me. Perr’s is on the stove, he will not sit. Eat it.'],
      ['Noem Vaska', 'Thaw starts tonight. Somebody has to tell Sor. Somebody who knows how she reports.', null, { harr: 'told' }],
      ['Noem Vaska', 'Thaw starts tonight. You had the last of her. Write it down the way she said it. In order.', null, { harr: 'waited' }],
      ['Iva Rael', 'Write it. Start with the date. Sor will want the date.', 'I will write it.'],
      ['Iva Rael', 'You stood beside him and said no. That helped me, more than I let on.', null, { warden: 'opposed' }],
      ['Iva Rael', 'You flew for him. You were the one who could have stopped him from inside. Do not carry it all.', null, { warden: 'served' }],
      ['Iva Rael', 'I have the key to the tower. I will keep it. I do not know what for yet.', null, { ending: ['lit', 'out'] }],
      ['Iva Rael', 'He hung the key on its hook. Before he went. I will keep it. I do not know what for yet.', null, { ending: 'false' }]],
  };

  return {
    script: T,
    offer: [
      ['Odessa', 'Iva Rael is standing at my bench with a lamp wick in a cloth. She has not sat down since five this morning.'],
      ['Odessa', 'The middle lamp went out last night with the liner Evenhand under it, six hundred aboard. Iva says it did not fail.'],
      ['Odessa', 'She asked for the pilot who carries people. Are you coming?', 'I am coming.']],
    chapters: [
      // ------------------------------------------------ A Quarter of an Hour
      () => [
        talkCity('odessa', 'Meet Iva Rael at Odessa’s bench and see the middle lamp’s wick', next => {
          const relief = evenhandRelief(G?.flags);
          speak(relief ? [...T.odessa, ['Odessa', relief.briefing, 'Tell Isolt we are coming.']] : T.odessa, next);
        }),
        flyTo('Fly to the Knuckles under the middle lamp and hail the liner Evenhand', 'chandra-orbit', middle, { r: 280, hold: 3, label: 'Evenhand', scene: hulk(middle, 'Evenhand'), radio: ['Harr Pell', 'Lamp house is dark. Liner is on the rock. Come on the near side.'], pages: T.wreck }),
        quiet('Cold the drive and listen for knocking in Evenhand’s sealed decks', { zone: 'chandra-orbit', at: sky('chandra-orbit', 1, 0, 0, -260), label: 'Aft section', secs: 8, r: 240, radio: ['Isolt Sarr', 'If you hear knocking, note the deck.'], scene: hulk(middle, 'Evenhand', 3), pages: T.knock }),
        (() => {
          const relief = evenhandRelief(G?.flags), call = 'Boats away. I am counting heads on each one.';
          return escort('Bring the deck four boats clear of the Knuckles to the relief line', { zone: 'chandra-orbit', from: middle, to: sky('chandra-orbit', 1, -1200, 80, 1100), speed: relief?.speed ?? 28,
            ship: { type: 'freighter', name: 'Deck four boats', hull: 1500, shield: relief?.shield ?? 280 },
            ...(relief?.ally ? { allies: [['stiletto', 1, relief.ally]] } : {}),
            waves: [[.35, [['scrapper', 3, 'Salvor']], ['Harr Pell', 'Salvors, come to strip the liner. They have not noticed there are people in the boats. Make them notice.']]],
            radio: { start: ['Isolt Sarr', relief ? call + ' ' + relief.launch : call], hurt: ['Isolt Sarr', 'Boat two is holed. Someone is holding a coat over it.'], lost: ['Harr Pell', 'Boats stopped. Back to the mark and take them again.'], won: ['Harr Pell', 'Boats in. Fifty-eight. Deck five is still not knocking.'] } });
        })(),
        gather('Read the wick at Cinder Dock with Iva and Perr, at the lamp house', 'space', [thing('Look at the wick under the glass', 'The wick', dock(1), next => speak(T.wick[0][1], next)), iva(dock(0), T.lamphouse)], { extra: [by(...PERR)(dock(2), [['Perr Voss', 'The damper was oiled last week. Sorry. I oiled it. Corrin asked me to.', 'Did he say why?']])] }),
        gather('Hear Isolt Sarr at Tallow Transfer and settle who gets the names', 'space', [isolt(tallow(0), next => speak([...T.purser, ...T.listAsk], () => decide('names', T.names, () => speak(T.confess, next))))], { extra: [by(...TOVA)(tallow(2), [['Tova Hern', 'I heard forty-seven. I will not say it again until she gives me the names.', 'Wait for her.']])] }),
      ],
      // ------------------------------------------------ Warden of the Lanes
      () => [
        gather('Attend the Five Worlds at Concord Hall as they name Corrin Warden', 'city', [person('Envoy of the Five', hall(0), 'quellan', 0x6a5a5a, next => speak(T.office, next)), harr(hall(1), next => speak(T.harrAsked, next))], { extra: [by(...CORRIN)(hall(2), [['Corrin Rael', 'Don’t look like that. I had a very long list of people to refuse it to first.', 'Did they refuse?']])] }),
        flyTo('Go and hear Ro Senal, who is coming up the lane with a war fleet', 'space', sky('space', 2), { r: 280, hold: 4, label: 'Senal’s fleet', scene: hulk(sky('space', 2), 'Long Patience', 5), radio: ['Ro Senal', 'Slow down. Show me your lamp.'], pages: T.senalSide }),
        escort('Escort the Warden’s grain convoy, taking his warnings on the band', { zone: 'space', from: sky('space', 0), to: sky('space', 0, -1500, 100, 800), speed: 30, ship: { type: 'freighter', name: 'Grain convoy', hull: 1700, shield: 350 },
          waves: [[.3, [['scrapper', 2, 'Raider']], T.convoy[0]], [.6, [['stiletto', 1, 'Raider'], ['scrapper', 1, 'Raider']], T.convoy[1]]],
          radio: { start: ['Corrin Rael', 'Follow my numbers and nothing will happen to you.'], hurt: ['Corrin Rael', 'You turned late. No matter. Hold that.'], lost: ['Corrin Rael', 'My fault. I had you too near the rear. Back to the mark.'], won: T.convoy[2] } }),
        reachZone('Take the Warden’s order down to the Orrel camp on Kharuun', 'kharuun'),
        gather('Hear Maud Sennet read the order, then answer the Warden', 'kharuun', [maud(camp(0), T.camp), corrin(camp(2), weigh(T.wardenAsk, 'warden', T.warden))], { extra: [by(...IVA)(camp(4), [['Iva Rael', 'He is very good.', 'He is.'], ['Iva Rael', 'That is the trouble.']])] }),
        fork(() => (picked('warden') === 'served'
          ? course('Walk the three lamps for the Warden, and report anything odd', 'space', [sky('space', 1), sky('space', 1, 700, 60, -500), sky('space', 1, 200, -40, -1200), sky('space', 0)], { label: 'Lamp', radio: T.rounds[0] })
          : dash('Take Maud’s boat past the Warden’s picket before the gate closes', { zone: 'space', from: sky('space', 1), to: sky('space', 1, 1500, 80, -900), secs: 45, label: 'Past the picket', start: 'The camp boat', radio: T.grounded[0], radioWon: ['Maud Sennet', 'We are through. Somebody is shouting a clearance number at us, very politely.'], radioLost: ['Maud Sennet', 'They closed it. Back to the boat and try again.'] }))),
      ],
      // ------------------------------------------------ Harr Pell Goes Alone
      () => [
        gather('Join Harr at the Zenith and hear her work out the Warden’s timetable', 'space', [harr(deck(0), T.timetable)], { extra: [by(...PERR)(deck(2), [['Perr Voss', 'She has been at that paper for an hour. Sorry. She has drawn a line under one word.', 'Which?'], ['Perr Voss', 'Fresh.']])] }),
        gather('Check her claim at Cinder Dock: count the blankets and read the roster', 'space', [tova(dock(0), T.count), doc('The surgeons’ roster', dock(1), T.cinderDoc[0][1])], { extra: [by(...ISOLT)(dock(3), [['Isolt Sarr', 'They asked if I would help at Cinder Dock on the twelfth. Who for? They said, casualties.', 'Say no.']])] }),
        gather('Sit up with Harr on her last evening and answer what she asks of you', 'space', [harr(deck(1), next => speak([...T.evening, ...T.plan], () => decide('harr', T.harrPick, next)))], { extra: [by(...PERR)(deck(3), [['Perr Voss', 'She has polished her boots. She only does that for visitors. Sorry. I don’t know why I noticed.', 'Keep noticing.']])] }),
        fork(() => (picked('harr') === 'told'
          ? dash('Race Perr to the middle lamp before the tank is opened', { zone: 'chandra-orbit', from: sky('chandra-orbit', 0), to: middle, secs: 45, label: 'Middle lamp', start: 'Perr’s tug', radio: ['Perr Voss', 'Sorry. She has already gone. Faster, please, faster.'], radioWon: T.chaseEnd[0], radioLost: ['Perr Voss', 'We lost her lamp behind the rock. From the start, please.'] })
          : quiet('Keep her cabin lamp lit and wait out the night on the short band', { zone: 'space', at: deck(4), label: 'Her window', foot: true, secs: 14, r: 7, radio: ['Harr Pell', 'Lamp house reached. Wire cut. I will report when there is something to report.'], pages: T.lampWait }))),
        ask('Hear Harr’s final report on the channel, and then Corrin', next => speak([...T.report, ...T.corrinTells], next)),
        gather('Find Iva in Wenna’s library, where she reads her brother’s note', 'city', [iva(shelf(0), T.wennaLeaf)], { extra: [by('Wenna', 'wenna', 0x7a5a3a)(shelf(2), [['Wenna', 'She asked for the loose leaf and a chair. I gave her the chair. She has not used it.', 'Thank you.']])] }),
      ],
      // ------------------------------------------------ Noem’s Table
      () => [
        reachZone('Go down to First Lamp on Habes, where Noem Vaska raised both Raels', 'habes'),
        gather('Sit down to Noem’s supper, laid for four, with an empty chair', 'habes', [noem(first(0), T.noem), corrin(first(2), weigh(T.supper, 'corrin', T.supperAsk))], { extra: [by(...IVA)(first(1), [['Iva Rael', 'She made his soup.', 'She did.']])] }),
        quiet('Dry the dishes beside Noem at the window without saying a thing', { zone: 'habes', at: first(3), label: 'The sink', foot: true, secs: 9, r: 7, radio: ['Noem Vaska', 'Here, take the cloth.'], pages: T.washing }),
        hold('Hold Noem’s door while Iva gets the keeper’s daybooks out of sight', { zone: 'habes', at: first(4), label: 'The back door', secs: 40, r: 15, allies: [['officer', 2, 'Lane neighbour']], radio: T.searchers[0],
          waves: [[4, [['baton', 3, 'Warden guard']], ['Warden guard', 'Kindly stand back. We have a paper.']], [20, [['baton', 2, 'Warden guard'], ['officer', 1, 'Warden guard']], ['Noem Vaska', 'You can have my paper when you have wiped your boots.']]],
          radioWon: T.doorOut[0] }),
        dogfight('Break through Ro Senal’s pickets to reach him at the end of the lane', { zone: 'space', at: sky('space', 2, 300, 60, -300), label: 'Pickets', foes: [['halberd', 2, 'Picket'], ['stiletto', 2, 'Picket']], radio: T.pickets[0], radioWon: ['Ro Senal', 'They have struck. My boys say you did not shoot to kill. I noticed. Come aboard.'] }),
        gather('Board the Long Patience and ask Ro Senal to wait one bell', 'space', [ro(rooms(0), T.roTalk)], { extra: [by(...PERR)(rooms(2), [['Perr Voss', 'He has her report written out. Sorry. All six items. He has left room at the bottom.', 'For what?']])] }),
      ],
      // ------------------------------------------------ Someone Has to Be Willing
      () => [
        gather('Gather at Cinder Dock and put Harr Pell’s recommendation into force', 'space', [perr(dock(0), next => speak(T.brief, next)), ro(dock(1), T.briefSides)], { extra: [by(...ISOLT)(dock(2), [['Isolt Sarr', 'I will say mine last at my lamp. Sarr. I have been saving it.', 'Good.']])] }),
        course('Lay the lamp boats nose to tail down the lane to the last lamp', 'chandra-orbit', [sky('chandra-orbit', 1, 0, 0, 300), sky('chandra-orbit', 1, 800, 80, -200), sky('chandra-orbit', 1, 1500, -40, -800), sky('chandra-orbit', 2), sky('chandra-orbit', 0)], { label: 'Lamp mark', radio: T.course[0] }),
        duel('Stop Corrin’s tender, Second Wick, reaching the last lamp', { zone: 'chandra-orbit', at: sky('chandra-orbit', 2), foe: { name: 'Second Wick', ship: 'shuttle', hull: 320, shield: 110, yield: .35 }, radio: T.second[0], radioLow: T.holed[0], pages: next => speak([...T.wickAsk, ...T.afterDuel], next) }),
        reachZone('Follow Corrin back to Veyra, where the last lamp stands on Earshot', 'city'),
        quiet('At the Earshot lamp, stand still between Corrin and the last switch', { zone: 'city', at: at('city', 'earshot', 1), label: 'Before the switch', foot: true, secs: 12, r: 7, radio: T.switchArrive[0], pages: [T.switchArrive[1], ...T.switchWords] }),
        ask('Decide what the last lamp does, with Senal’s hulls ninety seconds out', next => speak(T.clock, () => decide('ending', T.ending, next))),
        gather('Come home to First Lamp, where the table is laid for those who are left', 'habes', [noem(first(0), next => speak([...T.after[picked('ending') || 'lit'], ...T.thaw], next)), perr(first(1), T.perrLast)], { extra: [by(...IVA)(first(2), [['Iva Rael', 'Eat.']])] }),
      ],
    ],
    endings: { lit: 'The lamp kept lit', out: 'The lamp put out', false: 'The false light' },
    log: [
      [['The middle lamp was put out from the lamp house. Forty-seven died on the Evenhand. Corrin says he had her in the glass for a quarter of an hour. Isolt Sarr read him the names.', { names: 'read' }], ['The middle lamp was put out from the lamp house. Forty-seven died on the Evenhand. Corrin says he had her in the glass for a quarter of an hour. Isolt Sarr took the names to the families first.', { names: 'spared' }]],
      [['Five worlds made Corrin Warden of the Lanes until the visit has passed, and it comes every forty days. He is very good at it. I told him openly he had no right to it.', { warden: 'opposed' }], ['Five worlds made Corrin Warden of the Lanes until the visit has passed, and it comes every forty days. He is very good at it. I fly for him, and watch.', { warden: 'served' }]],
      [['Harr Pell read a kind timetable and went to the middle lamp. I told Perr. She stopped halfway through her final report, and Perr talked about wicks. Corrin told me forty thousand against one.', { harr: 'told' }], ['Harr Pell read a kind timetable and went to the middle lamp. I waited the night, as she asked. She stopped halfway through her final report, and I talked. Corrin told me forty thousand against one.', { harr: 'waited' }]],
      [['Noem laid four places. I spoke to my friend. Ro Senal waits one bell at the end of the lane. Corrin says he saw it dark from end to end, in there.', { corrin: 'brother' }], ['Noem laid four places. I spoke to the Warden. Ro Senal waits one bell at the end of the lane. Corrin says he saw it dark from end to end, in there.', { corrin: 'warden' }]],
      [['We put a voice at every lamp. Corrin cracked the last lens. I kept it lit. Thirty-one hulls fired and three hundred and eight are not answering. Corrin kept the middle lamp by hand and died beside it. Sor has to be told.', { ending: 'lit' }], ['We put a voice at every lamp. Corrin cracked the last lens. I put it out. A hundred and eighteen are not answering and both towns are asleep. Corrin went out to the dark end of the lane and did not come back. Sor has to be told.', { ending: 'out' }], ['We put a voice at every lamp. Corrin cracked the last lens. Iva sent a false line, and Corrin took the key from her and held it open until morning. There is a space the width of a man. Sor has to be told.', { ending: 'false' }]],
    ],
    greets: {
      odessa: [['Iva came and bought a new damper for the middle lamp. She asked for one that cannot be worked from anywhere but the lamp.', { done: 'lamps' }]],
      brannik: [['That Pell woman had a tab here. One cup, Sundays. I have closed it out, and I am not asking anyone for the money.', { done: 'lamps' }]],
      jinx: [['Lamp boats go past at night now, one at a time, saying their names out loud. My sister says it is daft. She waves.', { ending: 'lit' }], ['Nobody is buying wicks. Who needs a wick for a lamp nobody will steer by?', { ending: 'out' }], ['A woman comes in for lamp keys. Cuts them herself at my bench. Never tells me how many.', { ending: 'false' }]],
      quellan: [['The Five have asked that the office of Warden be struck out. It will take two years, because three of them would like it kept in a drawer.', { warden: 'opposed' }], ['The Five have asked whether someone who served the Warden would advise them. I said you would rather not. Was that right?', { warden: 'served' }]],
      wenna: [['Iva returned the loose leaf. She had it in a clean envelope, and she had written on it: Eat something.', { done: 'lamps' }]],
    },
    bonds: {
      names: { read: [['sg-isolt', 8], ['sg-corrin', -4]], spared: [['sg-isolt', 12], ['sg-iva', 4]] },
      warden: { opposed: [['sg-iva', 12], ['sg-corrin', -12]], served: [['sg-corrin', 12], ['sg-harr', -6]] },
      harr: { told: [['sg-perr', 15], ['sg-harr', -4]], waited: [['sg-harr', 12], ['sg-perr', -10]] },
      corrin: { brother: [['sg-noem', 12], ['sg-corrin', 6]], warden: [['sg-iva', 8], ['sg-noem', -4]] },
      ending: { lit: [['sg-ro', 8], ['sg-iva', 8]], out: [['sg-ro', -15], ['sg-tova', -6]], false: [['sg-iva', 12], ['sg-noem', 8]] },
    },
  };
};
