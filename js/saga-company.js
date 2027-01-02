// The Kept Company: book VI of the Long Lane (docs/GALACTIC_SAGA.md). Undermist stopped grieving by a vote, in a second winter
// with nineteen warm beds. Corrin Rael comes home rested and asks how it is done. Picks: whether the pilot hands in their own
// post, what Nem Rell does about a sister, whether to warn Corrin or trust him, and what the camp on Kharuun is given.
// The last muster changes the protection available to the civilian mail route.
// These are existing ship archetypes, all projections clean up with the same job bag.
// No new save field: the outcome is derived from the completed Book V record.
export function companyMailPlan(ending) {
  const guard = { type: 'shuttle', name: 'Tuesday mail boat', hull: 900, shield: 200 };
  const foes = [['scrapper', 3, 'Salvor']];
  const common = { guard, foes,
    radio: ['Salvor', 'Port refuses to put a guard aboard that hulk. The passenger committee refused protection as a group. We’ll take the mail boat as payment for last winter’s stores.'],
    radioWon: ['Harr Pell', 'Harr Pell, arriving with Mr Voss. Salvors departing. Mail boat intact. Did anyone aboard know they were under attack? They have sent us a pie.'] };
  if (ending === 'still') return { ...common, foes: [['scrapper', 2, 'Salvor']],
    radio: ['Tavri Elt', 'The listening watches counted three contacts. One turned back when the survey cutters hailed her. Two are moving on the mail boat. We are holding clear; they have not asked us to join a fight.'],
    radioWon: ['Harr Pell', 'Tavri’s watches gave the mail boat time to turn. She is safe. I have recorded all three contacts, including the one who left.'] };
  if (ending === 'war') return { ...common, allies: [['stiletto', 1, 'Senal lane escort']],
    radio: ['Ro Senal', 'I promised to keep the civilian line open. One escort for the mail boat, no boarding orders. Take her in and let people decide whether to leave the ship.'],
    radioWon: ['Harr Pell', 'Mail boat intact. Senal’s escort has returned to the lane. They are not staying to collect anything.'] };
  if (ending === 'noise') return { ...common, guard: { ...guard, shield: 320 },
    radio: ['Imka Rool', 'The buoy tenders fitted the mail boat with a spare shield bank after the last warning circuit. She can take a little more punishment, not forever. Move those salvors away from her.'],
    radioWon: ['Harr Pell', 'Mail boat safe. I am signing her new shield bank back to the maintenance pool. They asked that we all keep the return receipt.'] };
  return common;
}

export default K => {
  const { at, sky, off, still, speak, person, doc, thing, weigh, decide, picked, talkCity, gather, ask, flyTo, reachZone, escort, quiet, hold, dogfight, dash, fork, fits } = K;
  const who = (name, look, coat) => (place, run) => person(name, place, look, coat, run);
  const by = (name, look, coat) => (place, pages) => ({ name, at: place, look, coat, pages });
  const ELAIS = ['Elais Torne', 'trader', 0x5a6a6a], NEM = ['Nem Rell', 'tobin', 0x7a6a4a], OMA = ['Oma Dell', 'ames', 0x6a5a4a], DESSA = ['Dessa Rell', 'ngozi', 0x8a7a5a];
  const HEW = ['Hew Castor', 'marsh', 0x5a5a50], MAUD = ['Maud Sennet', 'hale', 0x6a5040], HARR = ['Harr Pell', 'ossel', 0x3f4f68], PERR = ['Perr Voss', 'rusk', 0x4a6078];
  const CORRIN = ['Corrin Rael', 'tobin', 0x5f6b7a], IVA = ['Iva Rael', 'mirel', 0x3f6f73];
  const elais = who(...ELAIS), nem = who(...NEM), oma = who(...OMA), hew = who(...HEW), maud = who(...MAUD), harr = who(...HARR), corrin = who(...CORRIN), iva = who(...IVA);
  const garden = i => at('habes', 'quiet-isle', i), mess = i => at('habes', 'emberwell', i);
  const camp = i => at('kharuun', 'ashwater', i), stores = i => at('kharuun', 'wells', i), flats = i => at('kharuun', 'redscar', i);
  const hull = (place, name, scale = 4) => b => { const e = still(b, 'barge', off(place(), 0, 60, -420), name); if (e) e.group.scale.setScalar(scale); };

  const T = {
    // ------------------------------------------------ chapter 1
    ames: [
      ['Purser Ames', 'Ames here. Nine years overdue, two hundred and three passengers aboard Undermist, and the tow is standing by. Every passenger has refused passage home. Their families have petitioned the port council to compel it. The council sent the tow.'],
      ['Purser Ames', 'I wrote to each passenger. One answer came back, signed “all of us”. We are now being asked to issue two hundred and three identical refusals. I cannot do that on the strength of one signature.', [['Has anyone been aboard?', 'Several. The mail boat on Tuesdays. Also a claims agent, who sent his resignation from the dining deck and asked us not to forward anything.', 'Cheerfully?'], ['Perhaps they are happy', 'They say so at length. I have had happy passengers. They still complain about the towels.', 'I see.']]],
      ['Purser Ames', 'A traveller called Elais Torne has letters and permission to ask for individual consent. The port patrol will wait for our report, but only until the next mail boat. I need you to find out why nobody answers alone.', 'I will take Elais.'],
      ['Elais Torne', 'Elais. Forty-four letters. I only agreed to carry them because the woman asking was crying on my loading ramp. One thing. I will not read anybody’s aloud. If that is wanted, find somebody else.', 'Nobody is asking that.']],
    approach: [
      ['Oma Dell', 'Welcome, little ship! We heard your call before you finished it. Two bunks made, soup in ten minutes. Oma Dell, I’m by the receiver this watch. Any allergies?', [['We have only come to deliver post', 'Of course you have, love. Deliver it on a full stomach. Our lower ring has its own landing. Follow the lamps down.', 'Following.'], ['Who is “we”?', 'Us. Two hundred and three of us. I am only the one who happens to be by the radio. We take turns.', 'Two hundred and three.']]],
      ['Elais Torne', 'She said “we heard” before I gave my name. Does everybody answer the receiver?'],
      ['Elais Torne', 'She knows exactly how many we are. But she did not ask whether we planned to stay. I should have been glad she had a bed made.', 'Land and see.']],
    welcome: [
      ['Oma Dell', 'There you are. We cleared the passage and removed the doors. Guests should not have to ask to enter. Bunk five is yours, warm pipe underneath. Now, dear, tell us your name.'],
      ['Oma Dell', 'One custom before you unpack: guests place their letters in the hold. We keep them unburned and unopened. The arrival rota already has a place for each of you, and none of us needs to be alone.', [['Why?', 'When somebody reads privately, even at our table, they disappear into the words. One winter people disappeared and did not come back. We made a promise then.', 'What winter?'], ['And the forty-four in the tin?', 'They go with the others, safe and dry. If anyone asks for theirs they may have it. Ask them. We shall not stop you.', 'I will ask.']]],
      ['Oma Dell', 'Nothing is seized. You can say no to me. The whole table will wonder why, of course, but it will make room. Eat first.', 'I will think.']],
    hewLock: [
      ['Hew Castor', 'I work the lock. I went out once, five years back. Sat in the lock a night, read my sack, took the mail boat home. Buried my wife’s ashes. Did everything right.'],
      ['Hew Castor', 'Then I chose to return. I actually liked being outside. That frightened me. When the council sent the tow, I was one of the ones who refused it.', [['Is anything keeping you?', 'No bolt. Watch the wheel turn. The people at the table will stand up when you go, though. Some will follow to make sure you are not alone.', 'I believe you.'], ['Would you talk anyone else out?', 'No. Nor in. I just hold the lamp.', 'That seems fair.']]]],
    rota: [['The rota board', [['The rota', 'SLEEP, three shifts. EAT, together. WASH, in pairs. SIT WITH, a name beside every name, changed weekly so nobody gets tired of anybody. At the foot, in chalk: if you find yourself by yourself, say so, somebody will come. It is no trouble.'], ['Elais Torne', 'Six years I have eaten standing at my stove. Somebody has put my name down to sit with at seven o’clock. It is already chalked.']]]],
    elaisFirst: [
      ['Elais Torne', 'Six people came when I called one name. The man answered, “We’re glad she thinks of us.” I told him she meant him. He said they agreed. He could not seem to hear the difference.'],
      ['Elais Torne', 'I tried to make one of them disagree with me. They answered together. Then somebody asked what Joren liked for breakfast and suddenly I was telling forty strangers about his crooked grin. I have not said his name over food since the funeral.', [['Did it help?', 'Enormously. That is what I do not like.', 'Stay watchful.'], ['You can stop', 'I know. I did not. I went on for half an hour.', 'You needed to.']]]],
    letters: ['Oma Dell', 'Well, love? What is in your pocket is yours. I only ask.', [
      ['surrendered', 'Hand in your own letter with the rest', 'While you are under their roof, live as they do', [['Oma Dell', 'Thank you. See, I am writing your name on it, and the date. Nobody will open it, and you may have it back with one word. Most people forget the word.'], ['Elais Torne', 'You gave yours in. That was your own letter, not the mail. Who wrote it?', 'Iva Rael.'], ['Elais Torne', 'Her brother is the one missing with every lamp lit? ...Well. You will sleep tonight, anyway.']]],
      ['carried', 'Keep your own letter in your pocket', 'Someone outside expects to be heard', [['Oma Dell', 'Then carry it, and no hard looks from anybody, I will see to that. But if you read it, read it where one of us is near.'], ['Elais Torne', 'Good. One of us still has a pocket. I was starting to feel outnumbered.'], ['Oma Dell', 'Only for now, dear. Soon it won’t feel like being outnumbered.']]]]],
    aloneCarried: [
      ['Dessa Rell', 'There you are! We saw you by yourself. Cocoa. We brought two, so you would not think one of us was waiting.'],
      ['Dessa Rell', 'Is that a letter? We can sit while you read it. Or hum, if you like humming.', [['I wanted to be alone', 'Yes. We felt like that too, at first. It passes.', 'Does it?'], ['Sit, then', 'Lovely. We will not look.', 'Thank you.']]],
      ['', 'Iva’s letter is four lines. “No lamp yet. I have put the kettle where he can reach it. Noem says eat. Write when you get there, even if it is nothing.”', 'Write tonight.']],
    aloneGiven: [
      ['Dessa Rell', 'There you are! By yourself, after handing in and everything. We brought cocoa.'],
      ['Dessa Rell', 'People often do this the first night. They feel about in their pocket. We have all done it.', [['I was not feeling for anything', 'No, of course. Your hand just likes it there.', 'Hm.'], ['What did she write?', 'We do not know, love. That is rather the point. Drink it while it is hot.', 'Right.']]],
      ['Elais Torne', 'I timed you. Four minutes and ten seconds before somebody found you. I managed two.']],
    // ------------------------------------------------ chapter 2
    supper: [
      ['Harr Pell', 'Report, in order. Mr Voss and I have arrived. Mr Voss has mended a lamp that was not broken. I have been fed twice. The stew is very good. I have written down the recipe, which I did not intend.'],
      ['Perr Voss', 'Sorry. Their lamps are lovely. Every one trimmed by a different person, and they all burn the same height. I have never seen that. I do not think I like it.'],
      ['Harr Pell', 'He has given me the dry side of the cabin and kept the drip. He believes I have not noticed. For the report: I have noticed.', [['Are you two a couple?', 'That is not a line I am prepared to write. He has a drawer. Write what you like.', 'A drawer.'], ['You look well', 'I slept until the second bell. I have not done that since I was a clerk.', 'Good.']]],
      ['Harr Pell', 'Sor writes that the school in Halden has put a fish in the classroom and nobody will admit to feeding it. Sor Pell. My child. I have not said it on a channel before. I seem to be saying things here.', 'Tell me about Sor.'],
      ['Harr Pell', 'Argumentative. Draws ships with too many windows. I write on Sundays, and Sor answers if there is news, and if there is no news Sor answers at greater length.', 'Keep writing.'],
      ['Harr Pell', 'You asked me what I wanted to do. I have wanted this: a seat at a table where no one expects a count. It is nice. I shall not stay.', null, { 'fleet.harr': 'asked' }],
      ['Harr Pell', 'You told me to come over. These people do not tell anyone anything. They only hope, at you, until you do it. I know which I find harder to refuse.', null, { 'fleet.harr': 'told' }]],
    supperOma: [
      ['Oma Dell', 'More? Yes you will. Now, that boy of the Commander’s. Lamps and sorrys. We like him enormously.'],
      ['Oma Dell', 'You were sent by the port council, weren’t you? They want us registered at separate addresses. We cannot meet that condition honestly. Tell us how you would answer them, and there will be pudding.', [['What if someone at home needs them?', 'We keep their letters. The families on the other side want us back on their decks, even if we die there. I can’t make them see that we were ill. Would you choose their claim over our health?', 'That is not nothing.'], ['Are you a person or a committee?', 'I am Oma, and I had a son. But if a port official asks what Oma wants, I have to consider what the others want. I cannot find the old answer without them.', 'A son?'], ['You are very good at this', 'I have had nine years of clever visitors. They are all very thin when they arrive.', 'Pudding, then.']]]],
    nemDishes: [
      ['Nem Rell', 'Dry, I’ll wash. We do it in pairs. I came aboard in spring to fetch my sister home. That’s her there with the ladle. Doesn’t she look well?'],
      ['Nem Rell', 'Our mother died in the winter. It was the last letter I opened before I handed in the tin. Dessa doesn’t know. Her share is in a sack downstairs, I expect, with a black edge.'],
      ['Nem Rell', 'I’ve been meaning to say. It hasn’t weighed on me. Does she need to hear it, do you think? We’re having dumplings.', [['Does it weigh on you now?', 'I keep looking and there’s nothing there. I know I used to be the sort who’d be on the floor. We’ve wondered where she went.', 'We?'], ['Why have you not told her?', 'She’d cry. They’d all come and hold her. She’d be fine by Sunday. So what would it have been for?', 'Let me think.']]],
      ['Elais Torne', 'Nem. Missing someone is owed to them. You owe her that. Your mother, I mean.'],
      ['Nem Rell', 'Yes. We think that’s a lovely way to put it. Careful with that plate.']],
    dessa: [['Dessa Rell', 'Nem came to fetch me! Isn’t that sweet. I said, fetch me to what? Mum writes once a month. She is always the same. I expect she is saying the same things downstairs.', 'I expect so.']],
    breach: [['Hew Castor', 'Seal’s going on hold two! The cold has got into the old weld. Manual wheel’s at the far end. Run, before the whole store vents and takes the wall with it.']],
    holdLog: [['The second winter', [
      ['The log', 'DAY 3. Heat lost, all decks but the sick bay. Nineteen beds. One hundred and eighty-eight aboard. Sleep in turns, three to a bed, shifts of three hours. O. Dell to draw up the list.'],
      ['The log', 'DAY 40. Mail boat. Read at supper by the steward. Some letters put by for a better day.'],
      ['The log', 'DAY 61. M. Aske read hers in bunk, alone, on her shift. Found outside the sick bay lock. DAY 77, two more. By thaw, nineteen. None of cold.'],
      ['The log', 'THAW. Question put: stop the post, and nobody to be alone, for one winter. Ayes 151. Noes 14. Carried.'],
      ['Elais Torne', 'For one winter.']]]],
    sacks: [['The sacks', [
      ['', 'Sacks, floor to roof, dry, dated, roped in rows. Nothing has been opened and nothing has been burned. Year one fills a wall. Year five, half a wall. Year nine is three sacks by the door.'],
      ['Elais Torne', 'They get smaller. People give up writing. Or they die, and there is nobody to tell the hold.']]]],
    omaHold: [
      ['Oma Dell', 'No, love. Nobody drugged us. Nobody locked us in. They wanted a culprit to subpoena and sent you to find one. The vote was ours. It is the second vote we have not dared to hold.'],
      ['Oma Dell', 'Nineteen beds and nineteen gone. People ask if that is a sum. It is not. It is only two nineteens. I drew the bed list, and I did the reading at supper, and I chose which letters went in the drawer.', 'You chose.'],
      ['Oma Dell', 'Somebody had to. A man’s brother dead, I read that out, forty arms round him. A wife gone off with the baker, that I put by. I was right more often than not. When I was wrong he was alone with it at four in the morning.', [['And now?', 'Nothing goes in a drawer now. The people upstairs no longer have to say who may read. Nobody can accuse us of choosing the wrong one, because none of them are read.', 'Fair to whom?'], ['Why not ask them again?', 'The families are threatening to seize the ship. They think one public declaration can undo nine years. What happens if we ask, somebody says yes, and her next letter puts her outside the lock?', 'Maybe not.']]],
      ['Oma Dell', 'So that is why nobody goes. A tow means arriving, arriving means home, and home means reading nine years at once. Would you?', 'I do not know.']],
    nemAsk: [
      ['Nem Rell', 'You’ve seen downstairs. I came in this morning and nobody was doing the pans and I stood with one of her letters in my hand, unopened, a long time. We don’t usually.'],
      ['Nem Rell', 'I won’t drag anyone to the lock. I want that said. But you came from outside, so you say what outside would say.']],
    nem: ['Nem Rell', 'So what do I do about my sister?', [
      ['home', 'Tell Dessa, and offer to take her home', 'Her mother was hers. She should have the choosing', [['Nem Rell', 'Dessa. Put the ladle down. Mum died. In the winter. I’ve known since spring and I’ve been washing up.'], ['Dessa Rell', 'Mum writes once a month. ...She did write. Who’s been writing to her? Has she been waiting? Nem, was she waiting for me?'], ['Oma Dell', 'We are here. Come on, all of us.'], ['Dessa Rell', 'No. Please. Not all. Just Nem.']]],
      ['happy', 'Let her have her supper. Nothing can be mended now', 'The news would only hurt, and she asked for none of it', [['Nem Rell', 'No. I didn’t think so. Mum would say, is she eating, and she is. Look at her.'], ['Elais Torne', 'Your mother would say: does she know.'], ['Nem Rell', 'Maybe. We’ll think about it at thaw. There’s no hurry, is there? That’s the nice part.'], ['Dessa Rell', 'What are you two whispering? Come and taste this. It needs salt. Mum always said it needs salt.']]]]],
    lockNight: [ // after `home`
      ['Dessa Rell', 'Don’t go. You needn’t talk. They wanted to send seven of themselves and I said no, and they looked so hurt.'],
      ['Dessa Rell', 'Page two. She had the roof done. Page three, her hands. I want to hit something. I haven’t wanted to hit anything in two years. Is that the same as feeling better?', [['Not yet', 'No. All right. But it’s mine.', 'It is.'], ['It is yours, anyway', 'Yes. Nobody else can have this one. I don’t know why I like that.', 'Stay with it.']]],
      ['Nem Rell', 'We are... I am. I am going to take her home on the next boat. I came to fetch her and I very nearly forgot what the word was.']],
    washing: [ // after `happy`
      ['Nem Rell', 'Thank you for not making a thing of it. See, the next pair’s coming. I’m on sit-with for the old man in bunk twelve.'],
      ['Elais Torne', 'I wrote her name down. Your mother’s. Somebody outside the hold ought to have it.', 'Keep it.'],
      ['Nem Rell', 'That’s kind. We won’t ask you for it.']],
    // ------------------------------------------------ chapter 3
    wick: [
      ['Tova Hern', 'A tender is answering on Perr’s old signal. Short, short, long, and wait. I have not heard it in eleven weeks. I am saying only what I hear: it says Second Wick.'],
      ['Corrin Rael', 'Hello! Is that you? Good. I have been aiming at this for a while. I am out of fuel, out of tea, and in very good spirits. Have I missed much?', [['Corrin. Where have you been?', 'It was longer for me. ...Is Iva eating?', 'Longer?'], ['Everyone thought you were gone', 'Yes, I suppose they would. It was longer for me, you see. Is Iva eating?', 'Ask her.']]],
      ['Corrin Rael', 'You waited for me at the edge. I could not see you, of course, that was rather the point of you. I knew, though, and it was company.', null, { 'lull.corrin': 'waited' }],
      ['Corrin Rael', 'You took them home. I watched the whole line go and not one stopped to look. Exactly right. I was so pleased with you.', null, { 'lull.corrin': 'left' }]],
    wickIn: [['Harr Pell', 'Tender in tow. For the report: Mr Rael is singing. Mr Voss is crying and apologising for it. I am writing neither down.']],
    home: [
      ['Corrin Rael', 'Give me a cloth, I’m not sitting while people scrub. No, I know the rota, I read it on the way in. I have put myself on. I hope that was not forward.'],
      ['Iva Rael', 'He has done all the pans.'],
      ['Iva Rael', 'He is brown. He is rested. He asked after Noem’s knees. I had a speech and I have not used it.', [['You look happy', 'I am. Shut up. I am.', 'Good.'], ['Has he said where?', 'Longer for him. That is all. Then he asked for the salt.', 'Give him time.']]],
      ['Corrin Rael', 'And here is the pilot, who kept my sister company, I hope. Or wrote. Somebody has to write to her, she pretends not to care.', null, { 'company.letters': 'carried' }],
      ['Iva Rael', 'I wrote to you. No answer. Ames says they keep post here. You gave it in?', 'I did. I am sorry.', { 'company.letters': 'surrendered' }]],
    homeHarr: [
      ['Harr Pell', 'Sor has sent a drawing. Note: it is of you, pilot, from my description. You have four arms. I did not describe four arms.'],
      ['Perr Voss', 'Sorry. One of the arms is me helping. I was consulted.'],
      ['Harr Pell', 'Sor also says the school fish has died and there has been a ceremony, and asks when I am coming. I shall answer: the thaw. I have put a date on it. Perr is coming too. That is also new.', [['He is coming to meet Sor?', 'I asked him. He said sorry, then yes, then asked what one brings a child. Stop smiling.', 'I cannot.'], ['Is that wise, on this ship, opening that?', 'It had a dead fish in it. I cried a little and it was mine. Then I ate.', 'Good.']]]],
    homeOma: [['Oma Dell', 'What a lovely man. Asked if he might help, and then helped, and then asked how my back was. We would keep him tomorrow.']],
    drawer: [
      ['Corrin Rael', 'The rota is beautiful. Who sits with whom, changed weekly, so no one can get tired. Do you let people choose? No. No, choosing would leave somebody last.'],
      ['Oma Dell', 'That is it exactly. You are the first who has seen it.'],
      ['Corrin Rael', 'The drawer interests me. You looked at each letter for a few seconds, decided what the whole room could bear, and decided who must not hear. Was there a register of those you withheld?', 'He is asking about the drawer.'],
      ['Oma Dell', 'The second. If arms would help, I read it. If nothing would help, it went in the drawer till spring.'],
      ['Corrin Rael', 'Yes. That is how I’d have sorted it. Did anyone ever ask to see what was in there?', 'Listen.'],
      ['Oma Dell', 'Nobody. My own is at the bottom. My son’s hand on the front. I could not ask of them what I would not.'],
      ['Corrin Rael', 'Oma, you held authority without needing to announce it. People were safe because they trusted your judgment. Did they ever insist on knowing what else you had decided?', 'Did they?'],
      ['Oma Dell', 'They knew somebody was, love. They did not want to know who. It was a great rest to them.'],
      ['Corrin Rael', 'Freedom from having to make the wrong decision. I had not considered that a kindness before. Thank you. Shall I dry those?']],
    harrNight: [
      ['Harr Pell', 'Report, in order, very low. I watched him interview the steward. He asked how the rota worked, then who controlled the post, then how nobody challenged the choices. The last answer pleased him most. That is what I would put in a report.'],
      ['Harr Pell', 'Sceld could make an occupied camp sound exactly like a relief ward. I served nine years recording what people had agreed to after the orders had already been written. I heard that tone again.', [['He is only curious', 'So was she. She was curious about blankets.', 'He is not her.'], ['You noticed it too', 'I noticed Iva notice it. She has stopped trimming that lamp and is just holding the scissors.', 'I saw.']]],
      ['Harr Pell', 'He darkened the tender and you made him answer for it. He takes that from you. Will you say something, or shall it wait?', null, { 'lanterns.corrin': 'answered' }],
      ['Harr Pell', 'He darkened the tender and you thanked him, and Iva says he has slept on that ever since. Be careful what you give him to sleep on.', null, { 'lanterns.corrin': 'thanked' }],
      ['Harr Pell', 'You stood beside him at Quiet Isle and took Asthe’s lesson once, I am told. You know how quiet it can get in there. Is he quiet like that?', 'Very like.', { 'school.class': 'took' }]],
    corrinAsk: ['Harr Pell', 'What do we do about him?', [
      ['warned', 'Warn him: tell him how it sounds when he asks that way', 'A friend should hear it from a friend, early', [['Corrin Rael', 'How I ask. Hm. You think I am drawing something up.'], ['Corrin Rael', 'I am studying a community that survived conditions nobody else could endure. Should I ignore what works because another commander misused a similar principle? No, but I hear you. I will try to ask differently.'], ['Iva Rael', 'He thanked you. He thanked you exactly the way you would thank someone for a sweater.'], ['Harr Pell', 'He heard it. Report: he also wrote nothing down. He does not need to.']]],
      ['trusted', 'Trust him. He has only just come home', 'A man is allowed to be curious without being watched', [['Harr Pell', 'Very well. He is your friend. I will not write it down.'], ['Harr Pell', 'I shall merely remember it, in order.'], ['Iva Rael', 'You trust him. Good. I did too, this morning.'], ['Iva Rael', 'It was the word “rest”. He said it twice. Leave it. Go to bed.']]]]],
    afterWarn: [
      ['Corrin Rael', 'Can’t sleep? I can, that’s the marvel. You were right to say it. I do like a thing that works. I always did. Lanes, lamps.', 'This is not a lamp.'],
      ['Corrin Rael', 'No. A lamp never asks you to leave it alone. I’ll remember. Will you bring me to this camp? I should like to see what they ask for.']],
    afterTrust: [
      ['Iva Rael', 'He is at the board, copying the rota. Neatly. With a margin.'],
      ['Iva Rael', 'He says it is for Noem’s kitchen. Noem’s kitchen is Noem. It is a very long list.', [['Shall I ask him?', 'You decided. Leave him.', 'All right.'], ['Are you still glad?', 'He is here. Ask me another day.', 'I will.']]]],
    // ------------------------------------------------ chapter 4
    campCall: [
      ['Maud Sennet', 'Maud Sennet. I keep the board for the Orrel camp. Orrel’s air plant stopped in one night. Eleven hundred and forty got here. Every one of us has somebody on this board.'],
      ['Maud Sennet', 'People stop eating. They sit with the letters from the search office. We buried sixteen last month and no one was physically ill. The regional council threatens to cut the camp’s supplies unless every resident registers individually. Your ship offered a collective register. Will it work?', [['It has a price', 'Everything does. Is it dearer than sixteen a month?', 'I do not know yet.'], ['Ask them; I only fly', 'You flew them here. Do not tell me you are only the pilot.', 'Very well.']]],
      ['Oma Dell', 'Of course, dear. Pair them tonight. Bring the post here. We already made a rota for the first families. There will be no more missing signatures.'],
      ['Elais Torne', 'She will, too.']],
    campSide: [
      ['Corrin Rael', 'Sixteen a month, about two hundred a year. The council wants one signature at a time; the steward has a method that might save them before the register is complete. I want you to hear the figures before you decide.', 'Someone should ask them.'],
      ['Corrin Rael', 'Tavri’s watches kept those people safe by waiting for a reply. On Undermist Oma found a quicker way: she could answer for everyone. I wonder which practice the Five will be willing to fund.', null, { 'lull.ending': 'still' }],
      ['Corrin Rael', 'Senal’s escort could clear the mail lane. It cannot choose whose letters should be read. Oma has done something a fleet cannot do, and I am curious how she obtained that authority.', null, { 'lull.ending': 'war' }],
      ['Corrin Rael', 'Imka’s warning circuit held a lane without knowing what every vessel carried. Yet Oma says the only way to hold a room is to know what everybody can endure. I would like to learn where that difference begins.', null, { 'lull.ending': 'noise' }],
      ['Corrin Rael', 'You see, that is what you’d say. I love that about you.', null, { lean: 'asks' }],
      ['Corrin Rael', 'You’ve done the sum too. I watched you. It’s not a nasty sum.', null, { lean: 'counts' }]],
    campIva: [
      ['Iva Rael', 'He has been round every tent. They like him. One woman gave him her letter to keep.'],
      ['Iva Rael', 'At the passage they wanted to be asked. You taught half the reach to hold still. These ones have nothing left to hold.', 'They can still be asked.', { 'lull.ending': 'still' }],
      ['Iva Rael', 'After the breaking at the anchorage they buried more than they counted on. These are some of the ones who came away.', 'I know.', { 'lull.ending': 'war' }],
      ['Iva Rael', 'The buoy line held the Lull off. It did not hold off a failed air plant. Lamps do not do everything.', 'No.', { 'lull.ending': 'noise' }]],
    board: [['The missing board', [['The board', 'ORREL. Slips pinned four deep. Most are faded to nothing. A few are new this morning, with the pins still shining. Near the top, in careful print: BEN HADDON, SEEN AT THE LOCK. PLEASE. PLEASE SOMEBODY SAY.']]]],
    rush: [
      ['Harr Pell', 'Raiders on the west track. The council’s escort never arrived after the collective register dispute. They are after blankets and flour. The camp has no watch; we are it.'],
      ['Perr Voss', 'Sorry. Elais is going tent to tent, getting them up in pairs. One to hold the lamp and one to shout. It is working.'],
      ['Harr Pell', 'They are up. Look. Nobody asked them to feel better first.']],
    stormCall: [['Maud Sennet', 'Ben Haddon got a letter off the boat. His daughter’s name, from the search office. He read it in his blankets and walked out, and the dust wall is coming up. Please. Go.']],
    sit: [
      ['Ben Haddon', 'Don’t take me back to them. They’ll be kind. They’ll be all round me.'],
      ['Ben Haddon', 'Her name was Pia. She was six. She called the air plant the big cough. You can sit there. Just you. Don’t say anything good.', [['I am listening', 'All right. All right. She had a front tooth that came in sideways.', 'Go on.'], ['(Say nothing)', 'Yes. That’s it. That’s the right thing.', '...']]],
      ['Ben Haddon', 'The wind’s dropping. I’m hungry. Isn’t that a rotten thing. I’m actually hungry.', 'Come and eat.']],
    last: [
      ['Oma Dell', 'You sat with him. One body, not forty. It did him good, I won’t say it didn’t. And how many of you are there, love? There are eleven hundred of them.'],
      ['Elais Torne', 'Forty-four letters, and the rest in the hold. I have mine too. Joren’s sister writes. I have not opened them in six years and I did it on my own, without a vote.'],
      ['Elais Torne', 'I opened one last night. She had been asking me to supper. Every spring. I could have had a table.', [['Are you sorry?', 'Yes. Also I am going. Both. Nobody told me you could have both at once.', 'Good.'], ['Will you stay here?', 'I want to. Oh, I do. Ask me after this.', 'I will.']]],
      ['Oma Dell', 'Come home with us, pilot. You carry people about and nobody carries you. There is a bunk with the pipe under it.', [['It is a good bunk', 'It is. It will be there. I am not in a hurry.', 'Thank you.'], ['Someone is waiting for me', 'Then they are lucky, and I hope they are well. You’d not know till you read, would you?', 'No.']]],
      ['Nem Rell', 'Dessa is at home. She sent a letter for you. Care of the ship, so it’s in the sack. I brought it up anyway.', null, { 'company.nem': 'home' }],
      ['Nem Rell', 'I told Dessa last night. About Mum. Not because of anything. It came up out of me over the washing and it wouldn’t go back.', 'Go to her.', { 'company.nem': 'happy' }],
      ['Corrin Rael', 'You warned me, so I will say it where you can hear it. I think it should be taught. I shan’t push. I am only telling you, which I hope counts.', null, { corrin: 'warned' }],
      ['Corrin Rael', 'You know best. I mean that. Whatever you say, I will help carry it out.', null, { corrin: 'trusted' }]],
    ending: ['Maud Sennet', 'The council offers supplies if the camp signs separately. Undermist offers supplies if we sign together. Our people say they will do whatever you decide. I wish they would not. What are we given?', [
      ['given', 'Give Undermist its post, and teach the camp nothing', 'Grief belongs to the person it was sent to', [['Oma Dell', 'All of it? To all of them? Then give me mine first. I will not have them open theirs while mine is under the string.'], ['Oma Dell', 'They have had the baby, he says. She must be eight by now. They named her for me. Oh. Oh, sit me down. No. Just one of you.'], ['Elais Torne', 'It will be loud on those decks till summer. Some will not eat. I will go back and sit with whoever asks, one at a time.'], ['Maud Sennet', 'So we get nothing. Then stay a week and show us how you sit. That is not a custom. That is only staying.']]],
      ['taught', 'Teach the camp the custom, post and all', 'People are dying now, and comfort is medicine', [['Oma Dell', 'Pairs tonight, a rota tomorrow. I will bring the collective account to the council and sign for the stores. Bring me your sacks, love. Nothing is burned, and you can have them back with a word.'], ['Maud Sennet', 'Ben ate twice. So did the Lusa twins. I have not buried anyone this week. And I find I have not been to the board.'], ['Elais Torne', 'New slips stopped going up on the third day. The old ones are curling. Somebody on another world is still asking after every one of those names.'], ['Corrin Rael', 'Look how they sleep. Look at their faces. It worked, pilot. It simply worked.']]],
      ['voted', 'Open the post, and have each person vote again, aloud', 'They agreed to one winter, and no one asked twice', [['Oma Dell', 'Each one? Standing up, with the sack at their feet? That is cruel, love. ...It is also what we did the first time, only hungry.'], ['Oma Dell', 'Every thaw, then. We send the council each person’s answer, including the noes. Whoever says yes may keep the custom another winter. I will say mine first. No. I will open it.'], ['Elais Torne', 'Fifty-eight said no and took their letters. A hundred and forty-odd said yes, still. They are allowed. They said it with their own mouths.'], ['Maud Sennet', 'Then that is what we will have. One winter, and somebody makes me say it again. Who keeps the sacks?', 'You choose.']]]]],
    supperEnd: [
      ['Harr Pell', 'Final report. Camp has a watch. Flour, sufficient. Mr Voss has strung lamps between the tents and somebody has found a fiddle.'],
      ['Harr Pell', 'I am dancing. Note this once. He is extremely bad at it and keeps apologising to my boots.'],
      ['Perr Voss', 'Sorry. Sorry. She’s laughing. Listen. I didn’t know she did that for so long.'],
      ['Harr Pell', 'Thaw is five weeks. I have told Sor five weeks. Write it on your hand, pilot, and remind me if I find something else to do.', 'I will remind you.']],
    supperCorrin: [
      ['Corrin Rael', 'Five worlds have asked about that buoy line since I got back. Somebody has to answer them, I suppose. After supper.', null, { 'lull.ending': 'noise' }],
      ['Corrin Rael', 'Ro Senal wrote to me. He mourns very thoroughly now. He says you sat with him. He says it was the worst and best night.', null, { 'lull.senal': 'mourned' }],
      ['Corrin Rael', 'Ro Senal wrote to me. He still has guns and nobody to sit with. I thought I might go and see him.', null, { 'lull.senal': 'refused' }],
      ['Iva Rael', 'He is helping with the dishes.'],
      ['Iva Rael', 'I used to tell him off for leaving them. I would like to tell him off.']],
  };

  return {
    script: T,
    offer: [
      ['Purser Ames', 'A sister ship of ours has been found. Undermist. Nine years waiting for a tow, and every passenger declines it. As a purser I find that most upsetting.'],
      ['Purser Ames', 'They are not held. They are not ill. They write to say they are very happy, and they sign it “all of us”. Would you ask them why?'],
      ['Purser Ames', 'The survey watches have been reporting silent approaches since the muster. I asked them for the mail route, not for anyone to tell the passengers what to think.', null, { 'lull.ending': 'still' }],
      ['Purser Ames', 'Senal left one escort on the civilian lane after the muster. I accepted the protection, not the captain’s authority. Please make that distinction when you are aboard.', null, { 'lull.ending': 'war' }],
      ['Purser Ames', 'The warning-buoy crews have spare shield banks. Imka offered one to our mail boat. We signed for equipment, not for another collective refusal.', null, { 'lull.ending': 'noise' }],
      ['Purser Ames', 'Please take towels. I have been told they are short.', 'I will ask.']],
    chapters: [
      () => [
        talkCity('ames', 'Ask Purser Ames about the sister ship that will not be towed', next => speak(T.ames, next)),
        flyTo('Fly Elais and the tin of post out to Undermist and answer her steward', 'habes-orbit', sky('habes-orbit', 3), { r: 280, hold: 3, label: 'Undermist', scene: hull(sky('habes-orbit', 3), 'Undermist'), radio: ['Elais Torne', 'There. Every window lit. Nine years adrift and not one window dark. Who pays for that much oil?'], pages: T.approach }),
        reachZone('Follow Oma Dell’s lamps down to Undermist’s garden deck', 'habes'),
        gather('Meet Oma Dell and the people of the garden deck, and hear what is asked of guests', 'habes', [
          oma(garden(0), T.welcome), hew(garden(1), T.hewLock), doc('The rota board', garden(2), T.rota[0][1]), elais(garden(3), T.elaisFirst)]),
        gather('Tell Oma Dell whether your own letter from Iva goes in the hold', 'habes', [oma(garden(0), weigh([['Oma Dell', 'Ames sends word you have post of your own. A lady’s hand, very upright. It came in with the Tuesday boat.'], ['Elais Torne', 'That is from Iva Rael. You said she was waiting for her brother.', 'She is.']], 'letters', T.letters))], { extra: [by(...ELAIS)(garden(3), [['Elais Torne', 'Do what you like. I am not handing in anything. I said that at noon and I have said it twice since.', 'And three times now.']])] }),
        quiet('Sit by yourself at the far end of the mess deck, if anyone will let you', { zone: 'habes', at: mess(4), label: 'An empty bench', foot: true, secs: 9, r: 7, radio: ['Elais Torne', 'Good luck. Do not move about; they hear a restless person through two walls.'],
          get pages() { return picked('letters') === 'carried' ? T.aloneCarried : T.aloneGiven; } }),
      ],
      () => [
        fork(() => {
          const outcome = fits({ done: 'lull' }) && ['still', 'war', 'noise'].find(ending => fits({ 'lull.ending': ending }));
          return dogfight('Defend Undermist’s mail boat on the lane the muster left behind', {
            zone: 'habes-orbit', at: sky('habes-orbit', 3, 400, 40, 200), label: 'The mail boat', ...companyMailPlan(outcome),
          });
        }),
        gather('Take a place at supper with Harr and Perr, and put your worries to Oma', 'habes', [harr(mess(0), T.supper), oma(mess(1), T.supperOma)], { extra: [by(...PERR)(mess(2), [['Perr Voss', 'She let me call her Harr at table. Sorry. You did not need to know that. I needed to say it.', 'I am glad.']]), by(...ELAIS)(mess(3), [['Elais Torne', 'Somebody cut my bread for me. I let them.']])] }),
        gather('Do the washing up with Nem Rell, who came aboard to fetch a sister', 'habes', [nem(mess(1), T.nemDishes)], { extra: [by(...DESSA)(mess(3), T.dessa), by(...ELAIS)(mess(4), [['Elais Torne', 'Listen to how Nem says it.']])] }),
        dash('The cold hold seal is failing: reach the wheel before the store vents', { zone: 'habes', foot: true, from: mess(4), to: mess(3), secs: 22, label: 'Seal wheel', start: 'Hold hatch', radio: T.breach[0], radioWon: ['Hew Castor', 'Holding. You shut it. Look what is behind you, then, seeing you are here.'], radioLost: ['Hew Castor', 'Too slow, she has sprung again. Back to the hatch.'] }),
        gather('Read the second winter in the cold hold, and hear Oma Dell out', 'habes', [doc('The second winter', garden(1), T.holdLog[0][1]), doc('The sacks', garden(2), T.sacks[0][1]), oma(garden(0), T.omaHold)], { extra: [by(...HEW)(garden(4), [['Hew Castor', 'I stack them. Tuesdays. I read the names on the front and no further.']])] }),
        gather('Tell Nem Rell what an outsider would do about Dessa and their mother', 'habes', [nem(mess(1), weigh(T.nemAsk, 'nem', T.nem))], { extra: [by(...ELAIS)(mess(4), [['Elais Torne', 'I know what I would say. I am not the one Nem asked.']])] }),
        fork(() => (picked('nem') === 'home'
          ? gather('Dessa has gone to the lock with her mother’s letters: sit with her, just you', 'habes', [person('Dessa Rell', garden(4), DESSA[1], DESSA[2], T.lockNight)], { extra: [by(...HEW)(garden(1), [['Hew Castor', 'She asked for the lamp and the step. I said they were hers.', 'Thank you, Hew.']])] })
          : gather('Finish the drying up with Nem, and see what is left of the worry', 'habes', [nem(mess(1), T.washing)], { extra: [by(...ELAIS)(mess(4), [['Elais Torne', 'It is a good supper. That is what is wrong with it.']])] }))),
      ],
      () => [
        flyTo('Tova hears a tender calling Second Wick: go out and find who is flying her', 'habes-orbit', sky('habes-orbit', 1), { r: 260, hold: 3, label: 'Second Wick', radio: ['Tova Hern', 'Pilot. Come out on this bearing. I will not say the name until I have heard the voice.'], pages: T.wick }),
        escort('Escort Corrin’s empty-tanked tender in to Undermist past the salvors', { zone: 'habes-orbit', from: sky('habes-orbit', 1), to: sky('habes-orbit', 1, 1700, 100, -500), speed: 28, ship: { type: 'shuttle', name: 'Second Wick', hull: 1300, shield: 260 },
          waves: [[.35, [['scrapper', 2, 'Salvor']], ['Corrin Rael', 'Oh, hello. These gentlemen think I am abandoned. Would you disabuse them? Gently if you can.']]],
          radio: { start: ['Corrin Rael', 'Lead on. I have missed following somebody.'], hurt: ['Corrin Rael', 'She’s holed. Not to worry. I’ve had far longer to get used to her than you’d think.'], lost: ['Tova Hern', 'I have lost her lamp. Come back to the mark and we try again.'], won: T.wickIn[0] } }),
        gather('Welcome Corrin to supper, with Iva, Harr and the whole mess deck', 'habes', [corrin(mess(0), T.home.slice(0, 1)), iva(mess(1), T.home.slice(1)), harr(mess(2), T.homeHarr), oma(mess(3), T.homeOma)], { extra: [by(...PERR)(mess(4), [['Perr Voss', 'He asked me about the lamps here. All one height. He said, “How restful.” Sorry. I cannot stop thinking about it.']])] }),
        quiet('Keep still by the dark galley and hear what Corrin asks Oma Dell', { zone: 'habes', at: garden(4), label: 'Behind the rota board', foot: true, secs: 9, r: 7, radio: ['Harr Pell', 'He has taken Oma a cup of tea. Stand where the board hides us. Do not shift your weight.'], pages: T.drawer }),
        gather('Answer Harr Pell: warn Corrin about how he asks, or trust him', 'habes', [harr(garden(0), weigh(T.harrNight, 'corrin', T.corrinAsk))], { extra: [by(...IVA)(garden(2), [['Iva Rael', 'I was glad at supper.', 'And now?'], ['Iva Rael', 'Now I am holding scissors.']])] }),
        ask('Before the night shift, hear what has come of what you told Harr', next => speak(picked('corrin') === 'warned' ? T.afterWarn : T.afterTrust, next)),
      ],
      () => [
        reachZone('Carry Oma and Elais to the Orrel camp on Kharuun, which has asked to be taught', 'kharuun'),
        gather('Hear Maud Sennet ask for the custom, among the tents and the missing board', 'kharuun', [maud(camp(0), T.campCall), doc('The missing board', camp(1), T.board[0][1]), corrin(camp(2), T.campSide), iva(camp(3), T.campIva)], { extra: [by(...ELAIS)(camp(4), [['Elais Torne', 'Their tents are a yard apart and every one of them is by themselves.']])] }),
        hold('Raiders want the camp’s flour: hold the stores while Elais raises the tents', { zone: 'kharuun', at: stores(0), label: 'The stores', secs: 45, r: 16, allies: [['officer', 2, 'Camp watch']], radio: T.rush[0],
          waves: [[4, [['baton', 3, 'Raider']], T.rush[1]], [22, [['baton', 2, 'Raider'], ['hookman', 1, 'Raider']], ['Raider', 'Stay in your blankets, you lot. It is what you are good at.']]],
          radioWon: T.rush[2] }),
        dash('Ben Haddon has walked out with a letter: reach him before the dust does', { zone: 'kharuun', foot: true, from: flats(3), to: flats(2), secs: 18, label: 'Ben Haddon', start: 'Camp edge', radio: T.stormCall[0], radioWon: ['Harr Pell', 'You have him. Report: do not bring him in. The wall is on us. Get down beside him.'], radioLost: ['Maud Sennet', 'I have lost sight of him. Start again from the edge.'] }),
        quiet('Sit with Ben Haddon, one person and no more, until the wind drops', { zone: 'kharuun', at: flats(2), label: 'Beside Ben', foot: true, secs: 14, r: 6, radio: ['Elais Torne', 'Do not fetch anybody. Do not be helpful. Just do not leave.'], pages: T.sit }),
        gather('Hear Oma and Elais out, then tell Maud Sennet what the camp is given', 'kharuun', [maud(camp(1), next => speak([...T.last, ['Maud Sennet', 'You brought Ben in hungry. All right. Now the whole camp.']], () => decide('ending', T.ending, next)))], { extra: [by(...OMA)(camp(0), [['Oma Dell', 'Go and tell Maud, love. I have said my piece and I will say it again over supper.']]), by(...NEM)(camp(2), [['Nem Rell', 'We came to help. I mean I did.']]), by(...ELAIS)(camp(3), [['Elais Torne', 'Whatever you say, say it to their faces.', 'I will.']])] }),
        gather('Stay for the camp’s first supper with lamps, and see your friends', 'kharuun', [harr(stores(0), T.supperEnd), corrin(stores(1), T.supperCorrin)], { extra: [by(...IVA)(stores(2), [['Iva Rael', 'Look at those two. Fool boy. Good woman. Eat something.']])] }),
      ],
    ],
    endings: { given: 'The post opened', taught: 'The custom carried', voted: 'One winter at a time' },
    log: [
      [['Undermist has had its doors taken off and nobody eats alone. New arrivals are asked to hand in their letters. I handed in Iva’s. Elais Torne handed in nothing, and keeps saying so.', { letters: 'surrendered' }], ['Undermist has had its doors taken off and nobody eats alone. New arrivals are asked to hand in their letters. I kept Iva’s in my pocket. It was very hard to find a place to read it.', { letters: 'carried' }]],
      [['In the second winter there were nineteen warm beds. Nineteen people read letters alone and went outside, and the rest voted to stop the post for one winter. Oma Dell chose what was read. Nem told Dessa about their mother.', { nem: 'home' }], ['In the second winter there were nineteen warm beds. Nineteen people read letters alone and went outside, and the rest voted to stop the post for one winter. Oma Dell chose what was read. Nem let Dessa keep her supper.', { nem: 'happy' }]],
      [['Corrin came home after eleven weeks, rested and kind, and says it was longer for him. He asked how Oma chose whose grief was read. Harr did not like how he asked. I told him so.', { corrin: 'warned' }], ['Corrin came home after eleven weeks, rested and kind, and says it was longer for him. He asked how Oma chose whose grief was read. Harr did not like how he asked. I trusted him.', { corrin: 'trusted' }]],
      [['The Orrel camp asked to be taught. I gave Undermist back its post instead, all of it, and left the camp to be sat with. Harr danced. She has told Sor five weeks.', { ending: 'given' }], ['The Orrel camp asked to be taught, and was. They eat and sleep, and have stopped going to the missing board. Harr danced. She has told Sor five weeks.', { ending: 'taught' }], ['The post is open and each person on Undermist says yes or no aloud at every thaw. The camp will have the same. Harr danced. She has told Sor five weeks.', { ending: 'voted' }]],
    ],
    greets: {
      ames: [['I have received two hundred and three separate complaints from Undermist. Separate. I have never been happier.', { ending: 'given' }], ['Undermist now signs its letters “all of us” from two addresses. I am at a loss as to filing.', { ending: 'taught' }], ['Undermist has booked a tow, cancelled it, and booked it again for after the thaw vote. A proper passenger at last.', { ending: 'voted' }]],
      jinx: [['Somebody has been buying two cups of everything and drinking one. Says it is so the other does not look like it is waiting.', { done: 'company' }]],
      odessa: [['That Rael man borrowed a ledger of mine. Returned it with columns added. Very neat columns.', { corrin: 'trusted' }], ['That Rael man came in and asked whether I minded him asking questions. I said yes. He laughed and asked anyway, but slower.', { corrin: 'warned' }]],
      brannik: [['There is a table for one by the door. Lately people ask for it and then ask if they may be left there. I leave them there.', { done: 'company' }]],
    },
    bonds: {
      letters: { surrendered: [['sg-oma', 10]], carried: [['sg-elais', 8]] },
      nem: { home: [['sg-nem', 15], ['sg-oma', -4]], happy: [['sg-oma', 8], ['sg-nem', -4], ['sg-elais', -6]] },
      corrin: { warned: [['sg-elais', 4]], trusted: [['sg-oma', 4]] },
      ending: { given: [['sg-elais', 15], ['sg-oma', -6]], taught: [['sg-oma', 20], ['sg-elais', -12]], voted: [['sg-elais', 10], ['sg-nem', 8], ['sg-oma', 4]] },
    },
  };
};
