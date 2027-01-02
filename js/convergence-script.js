// The Convergence: everything anybody says. Mechanics are in convergence.js.
// A page is [speaker, line, reply, when]. A reply is one button, or a list of [the player's words, that speaker's answer, what closes it].
// `when` keeps a line for a playthrough it is true of (fits, in convergence-state.js). Nobody speaks of what they could not know.
// The ship: the New Hope, 212 passengers and relief stores, signed in as arrived by five worlds in one week. It landed on none.
// Each world told one small lie for a decent reason. Together they made a ship that no port may admit, because it has already come.
//
// How they think, and so how they talk:
//   Odessa     by machines; says the feeling as a repair.            Wedge     by the clock; precise about everything except herself.
//   Hadda      by measure; hates to be thanked.                      Jayna     by who is watching; polite the way a careful person is.
//   Thumb      by evidence; frightened of being sure.                Dark      by consent; literal, gentle, will not be hurried.
//   Horne      by manners; has spent a life seeing power from below. Gargorian by the job; jokes when it is close to the bone.
//   Lore       by the roll; decides alone and wishes otherwise.      Solo      by the worst winter; right about the cost, wrong about who pays.
// Book I of the Long Lane (docs/GALACTIC_SAGA.md). Corrin Rael is kind, quick and honest about sums; Iva Rael uses short sentences,
// trims while she talks and never says a number; Marshal Sceld is courteous, never lies and is always early.
const O = 'Odessa', I = 'Wedge Antlers', H = 'Warden Hadda Roun', J = 'Jayna Blolo', T = 'Observer Andorstra Thumb', M = 'Clerk Maulgus Dark', A = 'Dock-steward Hal Horne', V = 'Landar Gargorian', B = 'Captain Kierten Lore', W = 'Kip Vaylen', CR = 'Corrin Rael', IV = 'Iva Rael', OS = 'Marshal Oriane Sceld', S = 'Comptroller Solo', Q = 'Envoy Quellan', R = 'Registrar Anwe';

export const TITLE = {
  cv_arrivals: ['The Ship That Arrived', 'Act I', 'Find a missing relief ship and the 212 people who were meant to find safety. Odessa’s apprentice Kip was aboard when it departed.'],
  cv_kharuun: ['Water, Signed For', 'Act II: Kharuun', 'Ashwater signed a false receipt for the ship. Learn why, and help the families it left without clean water.'],
  cv_elyndra: ['The Kept Observation', 'Act II: Elyndra', 'Crownwater logged a ship it never saw. Fly the tide marks and recover what it really heard.'],
  cv_chandra: ['A Head Count', 'Act II: Chandra', 'Chandra counted the passengers into a vote they never cast. Hear who lives on it, and help correct it.'],
  cv_habes: ['The Courtesy of the House', 'Act II: Habes', 'A House at Glassmere says it welcomed people who never landed. Find out what it did instead.'],
  cv_margin: ['The New Hope', 'Act III', 'The bearings end in the Lantern Drift. Follow the lamps to the ship and get her people to safety.'],
  cv_table: ['Terms at the Table', 'Act IV', 'She cannot sail until five worlds say what a closed file may not do. Put the question to them at Zenith.'],
  cv_lane: ['The Next Departure', 'Act V', 'The voyage is open until midnight. Fly her into Halden, take Kip home and name what was agreed.'],
};
export const CALL = [O, 'Pilot, it’s Odessa. You brought my ship home in one piece, and I owe you something hot for it. Now I need you to find another. A relief ship with 212 people aboard has missed its landing, and my apprentice Kip is with them. Come to the workshop, please.'];
export const OFFER = [
  [O, 'I had an apprentice, Kip Vaylen. Nineteen years old and all elbows, with the best hands for a coupling I have ever seen. He signed on to the New Hope to carry displaced people past Dominion control. Two hundred and twelve people were aboard, Kip among them, and a hold full of water filters.', [
    ['Went out where?'],
    ['You said “had”.', 'I heard it too, and I am leaving it. A machine that goes quiet isn’t broken, it’s only quiet. I told him that a hundred times over the bench. It turns out it is a poorer comfort than I made it sound.', 'Then where did he go?'],
    ['Why was a shipwright’s apprentice on a relief run?', 'He rebuilt a pump the quick way, and it worked. I told him working isn’t the same as right, and he sulked at me for a whole shift. Then he asked for leave that night, and I was cross enough to say yes. So here we are, and I am cross with myself.', 'Where was the ship going?']]],
  [O, 'Five worlds promised beds, water and a safe berth, and Halden was meant to be one of the stops. Five weeks ago Kip should have walked through that door with the rest. The arrivals board says they all did. I went down to the pad myself. No ship, and no passengers.', [
    ['So where is he?'],
    ['Boards are wrong all the time.', 'They are, and a wrong entry always has a shape. A slipped digit. A clerk who was up all night. This one is far too neat. When something fails that neatly, someone has been in there with a cloth.'],
    ['What do you think happened?', 'I think she’s still out there, and I think it because I want it badly. That is why I’m sending you and not going myself. I’d find whatever I went looking for, and I know it.']]],
  [O, 'Wedge Antlers keeps the arrivals desk just outside my workshop. Ask her who saw the New Hope land, and read the three notices yourself. You are the one who takes things where they are going and sees them arrive, and nobody else round here bothers with the second half. Five weeks is a long time on recycled air. Find Kip, and get those people somewhere they can breathe.', [
    ['I’ll look at the paper.'],
    ['And if the paper turns out to be right?', 'Then he’s home, and he’s not bothered to come and see me, and by the end of the week I will be glad of it. Go and look anyway.', 'I’ll look.'],
    ['You want him found, and I may only find out who lied.', 'I know the difference. Find the lie first. It’ll be sitting right on top of him.', 'I’ll look.']]]];

// ---------------------------------------------------------------- Act I
export const ARRIVALS = {
  ines: [
    [I, 'Arrivals desk. The New Hope? The board says she landed at Berth 6. I can show you the entry, sure enough. I cannot show you a ship.', [
      ['Did you see her land?', 'I saw the entry. I am very good with entries. Ask me about an actual ship and I go vague on you, very politely.'],
      ['What would it cost you to disagree with it?', 'This desk, to begin with. Then whoever got it next would agree twice as hard, having watched what happened to me. A great deal of this city runs on the last person’s fright.'],
      ['I am not here to get you into trouble.', 'People always say that on their way to it. Still, thank you. Most of them do not bother to say it at all.']]],
    [I, 'Start with the berth notice, then the relief receipt and the clearing notice from Mas Eyesley. All three are posted outside the glass. If those people came ashore, one of those papers ought to tell you where they went.', 'I’ll read all three.']],
  copies: [
    ['Berth copy', [['Berth copy, Halden', 'NEW HOPE. Arrived 04:10. Berth 6. Passengers 212. Fees paid.\n\nBerth 6 has a tree growing in it.', 'Nobody has parked there in years.']]],
    ['Relief copy', [['Relief copy, Halden', 'NEW HOPE. Arrived 11:30. Stores received in full. Contribution credited to the city.\n\nSame day. Seven hours later. It would appear she arrived twice.', 'Received by whom?']]],
    ['Clearing copy', [['Clearing copy, Mas Eyesley', 'NEW HOPE. Delivery DISPUTED by four other ports, each reporting arrival. Dispute settled. Voyage CLOSED. No further landing permitted under this name.\n\nSigned, A. Solo, Comptroller.', 'Settled, without asking the ship.'],
      ['Clearing copy, the back', 'Carried by hand, Halden to Mas Eyesley, one sealed satchel, flat fee. Received in good order.\n\nThe carrier’s mark is yours. You remember the run. You did not look inside, because couriers do not.', 'That is my mark.']]]],
  confess: [
    [I, 'You have read them, and now you have gone quiet on me. It was me. I wrote the first one.', [
      ['Why?'],
      ['How do I know which was first?', 'The berth copy, at ten past four. I remember the time particularly well, because I made it up.', 'Why, though?'],
      ['You could have let me walk away.', 'I very nearly did. In my head you had already got as far as the stairs.', 'So why did you write it?']]],
    [I, 'She was an hour out, on the radio, close enough that I could hear her kettle going. The lower decks needed their filters this season, and if she came in before the quarter closed they would have them. After it closed, they would wait for the next one. So I wrote her in. It was only an hour.', [
      ['You did it for the lower decks.', 'I did. I have leaned on that reason so hard it has started to give way. Nobody aboard was asked what my good reason was worth to them.'],
      ['If a rule stops you doing good, break the rule.', 'I thought so too. And I was right about the rule, I still am. But there are two hundred and twelve people nobody will let in. You can be quite right about the rule and wrong about the Tuesday.'],
      ['You falsified a landing.', 'Yes. I had been calling it “anticipating”. Your word is shorter, and I expect it is the one that will stick.']]],
    [I, 'Four other desks logged arrivals that never happened, and the clearing house settled the matter by closing the voyage. So the ship has a scrap ticket where a berth should be. At every port a clerk sees a finished delivery, and nobody has to decide about 212 people waiting to land.', [
      ['Did none of you know about the others?', 'Not one of us. If it had been a plot, somebody would have checked the arithmetic. We were all being kind, separately and in a hurry.', 'And when she came here?'],
      ['Who carried the file to Mas Eyesley?', 'You did. I handed the satchel to a pilot who never asked what was in it, which is exactly what you want from a courier. I have thought about your face a great deal since.', 'Then I will carry something back.'],
      ['Who turned her away from Halden?', 'I did. I had to, because it was my own entry I was enforcing. I used my good voice. She thanked me for my time.', 'You will have to say all of this again, on the record.'],
      ['A clerk with a conscience could have opened the gate.', 'A clerk with a conscience shut it, and I have been looking for the moment I stopped being the first one. There is no such moment. It is the same clerk all the way along.', 'Would you say that to somebody who matters?']]]],
  witness: ['Wedge Antlers', 'The clearing notice will not reopen on its own. A statement from the clerk who wrote the first false arrival would help. The public salvage bulletin also gives a fresh emergency beacon for the New Hope’s tender in Veyra orbit. How much of Wedge’s testimony will you put on record?', [
    ['public', 'Say it out loud, under your own name', 'Her named statement supports Halden’s later agreement, but exposes her own role', [
      [I, 'My own name. Right. It has been a long while since anybody asked me for that. I’ll sign. Take the tender coordinates from the public salvage bulletin too. The tender’s emergency beacon is still transmitting in Veyra orbit. They’ve classified it as scrap under the closed voyage. Someone has already claimed the boat.', [
        ['Thank you, Wedge.'],
        ['You can still say no.', 'I know. That is what makes it worth writing down. If I were made to, it would only be another entry in the book.', 'Then write it.'],
        ['The next clerk will see what became of you.', 'Oh. Yes. I had been thinking of that as a reason not to.', 'Think of it the other way.']]]]],
    ['limited', 'Write it down. Only the delegates will read it', 'Delegates receive her statement privately; the public record does not name her', [
      [I, 'Sealed. I can do sealed. I will press very hard with the pen so it holds. The public salvage bulletin has the tender coordinates; that part need not go under seal. Its emergency beacon is still transmitting in Veyra orbit, but the closed voyage makes it a scrap claim. Get there before the claimants do.', [
        ['That will do.'],
        ['It is a half measure. I know that.', 'Half is a great deal more than I had at breakfast.', 'That will do.']]]]],
    ['hidden', 'Say nothing. I never met you', 'Protect her identity; rely on the three documents without her testimony', [
      [I, 'You are kind. I am not certain that was the right thing to be, for you. Take the copies. Take all three. And the public salvage bulletin. Nobody needs my name to follow the tender’s emergency beacon in Veyra orbit. The boat has a scrap claim against it; hurry.', [
        ['Look after yourself.'],
        ['Kindness is what got us here, you mean.', 'I was trying not to say so. You meant it well, and so did I.', 'Look after yourself.']]]]]]],
  tender: [
    ['Tender recorder', 'If you’ve found this boat, don’t waste time looking inside. We sent it out as a marker. Kip Vaylen, second mechanic, doing everything else aboard the New Hope. At the time I’m recording, all 212 of us are still on the ship.', 'Go on, Kip.'],
    ['Tender recorder', 'Air’s holding. We carry water to the old people now. Every port tells us we’re somebody else’s arrival. Our next recorded stop after Halden was Ashwater on Kharuun. Ask at their well before trusting another berth notice. The Captain heard of a place for ships that can’t be found on a chart. We’re going to look for it. Please find us.', 'Where, Kip?'],
    ['Tender recorder', 'If you know a woman at Halden with amber paint under her nails, tell her the number two coupling held. Tell her I did it the slow way. Don’t say it like it’s a big thing. She’ll know.', 'She will want to hear that.']],
  route: ['Odessa', 'The slow way. So he lived to launch that boat, and I am glad of it. Now let me say it plain. Five worlds shut the file on 212 people so nobody had to decide about them, and your mark is on the satchel that shut it.\n\nNo port will take her without a record it can use. Anwe can hold a public hearing. Quellan can work the ports in private. Which door?', [
    ['hearing', 'File it in the open, with Registrar Anwe', 'Open a public inquiry at the Concord; the disputed voyage becomes visible', [
      [O, 'In the open. Good. You carried it shut without looking, so now carry it open, and do look. Whoever tidied this did it because nobody was watching. Mind you, they’ll be watching you now.', 'Let them.']]],
    ['joint', 'Compare copies quietly, with Envoy Quellan', 'Ask the Legation to gather the ports privately before any public agreement', [
      [O, 'Quiet, then. You carried it shut, so walk it round the back and open it there. I don’t love a shut door. But I’ve got more out of a frightened customer in the back office than I ever did across the counter.', 'That is the idea.']]]]],
  hearing: [
    [R, 'You wish to record that a ship which arrived has not arrived. There is no form for that. I have looked, and I looked for some time, because I wanted there to be one.', [
      ['Make one.', 'I have. It is form one, and you are its first user. I would ask you not to fold it.'],
      ['Then the forms are the problem.', 'The forms are the only reason we know anything. A bribe leaves nothing in a drawer. This left three copies, and I would not throw out the drawer.'],
      ['Does it matter what we call it? They are out there.', 'It matters because they are out there. A ship with no name for its trouble has nothing to be let out of. I have made a form, and it is form one.']]],
    [R, 'Wedge’s signed statement can be filed with her name. I will put the records beside it, so the public can see she was not the only desk at fault.', 'File both.', { witness: 'public' }],
    [R, 'The statement is sealed. I will put the disputed voyage on the board, but not the clerk’s name. The delegates can consult her testimony when they sit.', 'Keep it sealed.', { witness: 'limited' }],
    [R, 'I have three records and no statement from their author. That is enough to open the dispute, but not enough to name a clerk. We will start with what the papers prove.', 'Use the records.', { witness: 'hidden' }],
    [R, 'Each of the five ports has claimed this arrival, which is why I need four corrections besides Halden’s record. Ask each port to withdraw its false receipt and bring me the reason for it. One correction will not open the landing gate, but together they can.', [
      ['Then I will go and ask.'],
      ['You could simply rule against them.', 'I could. They would obey, and each would go on believing the other four were the guilty ones. I have seen what grows out of that, and it has flags.', 'Then I will go and ask.'],
      ['And if one of them will not give a reason?', 'Then that is what we record: “Asked. Would not say.” You would be surprised how few people can bear to be written down that way.', 'Then I will go and ask.']]],
    [R, 'Begin at Ashwater on Kharuun. They signed second. I’ll post that the voyage is disputed. Ask Warden Roun why her water delivery is marked complete, and what the New Hope left behind.', 'Kharuun, then.']],
  joint: [
    [Q, 'Four years I have waited for the Assembly to hear me, and you have been in this room four minutes and brought me a scandal. Sit down. The tea is honest on this side of the table.', [
      ['Five ports. One ship.'],
      ['Four years? Why do you stay?', 'Because the day I leave, they will say Kharuun was offered a hearing and did not take it. I am not waiting, you understand. I am simply being an inconvenience in one place.', 'Then here is a better one. Five ports, one ship.'],
      ['I need help, not theatre.', 'You are speaking to a diplomat, and the two are kept in the same cupboard. But very well. Show me.', 'Five ports. One ship.']]],
    [Q, 'There is a named witness. I will tell the other ports what she has acknowledged, and I will not send them a convenient person to blame.', 'Show them the whole file.', { witness: 'public' }],
    [Q, 'I see the seal on her statement. The delegates may read it in confidence. If they want a name for their public complaints, they can start with mine.', 'Keep it private.', { witness: 'limited' }],
    [Q, 'No witness attached. I will show the other ports the three records, and not guess who wrote them. They have plenty of their own signatures to answer for.', 'Start with the evidence.', { witness: 'hidden' }],
    [Q, 'Five signatures, all for the same ship. I know these desks. One port may have been trying to feed a town, and another trying to fund a clinic. We need them to correct the records themselves, or the ship will still be refused. Ask what they were trying to save.', [
      ['Shame is a poor foundation.', 'It is a very good foundation and a poor house. People must be got out of it before winter, and that will be your part.'],
      ['People like that ought to be shouted at.', 'Ought, yes. I shouted for my whole first year. I was right every day of it, and I have the whole lot in a box somewhere. Which do you want, to be right or to get the ship through?', 'The ship.'],
      ['And if they lie to me as well?', 'Then notice what the lie is protecting. It is more often a person than a purse. Begin there.']]],
    [Q, 'Start with my own people: Warden Roun at Ashwater, Kharuun. Ask her about the missing water delivery, and follow the ship’s trail from there. I will find us a table once the ports have heard what happened.', 'Kharuun, then.']],
  away: ['Mas Eyesley', 'To the pilot at the drifting tender. That voyage is closed, and you are reading a closed file. There is no penalty for this. We merely note it.'],
  salvors: ['Salvor', 'Closed ship, closed boat. That makes it scrap, love, and we’ve got the ticket for it. Off you go.'],
};
// ---------------------------------------------------------------- Act II
export const KHARUUN = {
  hadda: [
    [H, 'So you are the one asking. Quellan sent word, and she used an adjective I would not have chosen. Forty drums. Yes, I signed. Look in the cistern before you say anything clever.', 'It is half empty.', { route: 'joint' }],
    [H, 'It is on a public board now, I hear. My name, up on a wall in the city. Well. Forty drums, and yes, I signed for them. Look in the cistern before you say anything clever.', 'It is half empty.', { route: 'hearing' }],
    [H, 'It was a quarter. The contract pays in two halves. They send the second forty when you sign for the first, and the first came late. So I signed. The second came, and we drank it. That is the whole of the crime.', [
      ['I would have signed too.', 'Would you? You have ship’s water. Do not be sorry at me. Be useful.'],
      ['You signed for something you did not have.', 'I did. I measure this water twice a day, and I have never once written down a drop that was not there. Then I wrote down forty drums. I know precisely what I did. I could tell you the weight of it.'],
      ['Who writes a contract like that?', 'Somebody with a tap. It is not malice. They sat in a room and asked what would stop us cheating. It never came up that we might be thirsty.']]],
    [H, 'The New Hope came down two days later. The landing clerk used my signature to refuse her berth. Those passengers needed shelter, and we sent them back into the sky. I heard her leave. I haven’t slept properly since.', [
      ['Did she leave anything?'],
      ['You did not turn her away. The clerk did.', 'With my name on it. When a bucket has a hole in it, I do not go and shout at the water.', 'Did she leave anything?'],
      ['Why not call her back?', 'And say what? “We lied, come down”? Then the second forty is theft, and I have a town that has already drunk it. I stood by the radio until it got light. Standing there is not the same as using it.', 'Did she leave anything?']]],
    [H, 'Before she left, something came down near the wreck east of the gate, and you should see it before you judge us. I think it was relief supplies. Find out whether they’re meant for the displaced families below the well wall.', 'I will go and look.']],
  picker: ['Picker', 'Finders. It fell, we found it. That’s the law out here, and there are more of us than there are of the law.'],
  pod: [
    ['Drop pod', 'A crash pod, let go on purpose and low, by somebody who knew exactly how low was too low. Twelve water filters, packed in blankets.\n\nA note: FOR ASHWATER. YOU LOOKED THIRSTY. K. V.', 'They had only just been sent away.'],
    ['Drop pod', 'Under the note, in a different hand, larger: AND IF THERE ARE STILL FAMILIES IN THE LEE OF THE WELL WALL, THEM FIRST. KIERTEN LORE, MASTER.', 'Twelve.']],
  jorren: [
    [J, 'I’m Jayna. Nineteen of us ran from a dry claim. We’ve been sleeping under the well wall because we’re not on the water register. We need clean drinking water, not pity. I hope you can help without making things worse.', [
      ['You do not have to say that to me.', 'I know. But you’ll go from here to the Warden, and by supper it’ll be known what the wall people said. Nobody’s been unkind. They look at their feet.'],
      ['What do you do for water?', 'We buy it from people who are on the book. It’s the same water. It only costs more once it’s been somebody’s.'],
      ['Nineteen people could make a good deal of noise.', 'And be nineteen people who made a noise, camped beside the only well there is. I’ve thought about it. I think about it most nights. It’s a good thought to have, and a bad one to be seen having.']]],
    [J, 'My daughter waved at the New Hope. She thought somebody had finally noticed us. Was she right?', [
      ['Perhaps it was. The Captain’s note asks for you first.', 'Us? No. Give me a moment. I’d got quite used to it the other way round.', 'Take your time.'],
      ['What would you ask for, if asking were safe?', 'The filters get us through today. A place on the water register means we can drink clean water tomorrow without begging. Please ask the Warden for both.', 'I will remember that.'],
      ['There are twelve filters, and a town that is short.', 'I know how it adds up. I only ask that whoever does the sum comes here and does it out loud.', 'That seems fair.']]]],
  girl: [
    ['Jayna’s girl', 'Did you come down on the shiny one? Mam says you found its supplies. Does that mean we can stay?', [
      ['No. I am looking for it.', 'It went that way. I waved with both arms, so they’d know it wasn’t by accident.'],
      ['I came on a small one with a dent.', 'That sounds like ours. We sold it for food before we got here. Is it hard to keep a small ship in the air?']]]],
  weigh: [
    [H, 'Twelve filters. I have had them on the scale. In the cistern they clean what the whole town drinks. Under the wall they keep nineteen people who are not my responsibility, and I have said that sentence so often that it has gone smooth.', [
      ['Whose responsibility are they?', 'That is the trouble with it. There is no name in the gap. If I write mine there, then it is mine for the next nineteen, and the nineteen after them. A well has a bottom. I have seen it.'],
      ['Why not write them in the book and share the shortage?', 'Because everybody in that book was promised something when they went in. If I thin the promise, I ought to put it to them. And I have not asked, because I think they would say yes, and then I have no excuse at all for the waiting.'],
      ['The Captain’s note is clear enough.', 'The Captain was in the air. Everything is very clear from the air. I do not say the note is wrong.']]]],
  choice: [H, 'Twelve donated filters, and two ways to spend them. Give them to the displaced families and register their water rights, or fit them at the town cistern and share the supply. Which do you want me to do?', [
    ['families', 'The families first. Then write them in the book', 'Families gain clean water and registration; the town waits longer', [
      [H, 'In the book. You do not ask for small things. Give me the pen before I think better of it. Blolo. B, L, O, L, O.', [
        ['And the signature?'],
        ['The town will ask you why.', 'They will. I shall say we were nineteen short in the count, and that nobody had noticed. It has the advantage of being so.', 'And the signature?']]]]],
    ['cistern', 'The cistern. Everybody drinks from it, or nobody does', 'Shared cistern takes priority; families remain unregistered', [
      [H, 'That is the sensible thing, and I have done a great deal of it this year. I will see they get the overflow.', [
        ['And the signature?'],
        ['Overflow is not a place in the book.', 'No. I heard it as I said it. You have made your choice, and I shall keep to it. You need not also make me comfortable.', 'And the signature?']]]]]]],
  after: [
    [H, 'Withdrawn. There. “The Warden signed for what she had not got.” They will charge the second forty back to us, and we will pay it slowly, and be rude about it while we do.', [
      ['What would Ashwater want from a table?', 'A door that is always open, not one that opens when somebody remembers us. And we keep our own book. The last people to borrow it wanted to know which of our claims were nearly dry.', 'I will tell them.'],
      ['Would you sign for something you have not seen, again?', 'Ask me in a dry year, and I will tell you I would like to say no. I would have liked to say it the first time. Tell your table we want a door that is always open, and our own book.', 'I will tell them.']]],
    [H, 'Three more have signed: Crownwater, Votive Capital and the House at Glassmere. Take them in any order. She flew toward Elyndra, if that helps you choose. Get every name taken back and there is nothing left holding her file shut.', 'Thank you, Warden.']],
};
export const ELYNDRA = {
  iva: ['Iva Rael, lamp lane', 'Pilot. The marks to the buoy are my lamps. Take them in order. Don’t clip the second, I’ve only just trimmed it.'],
  keeper: [[IV, 'Iva Rael. I keep the lane lamps. My brother keeps the outer ones. Hold this. No. The other end.', [
    ['Did you see a ship go by?', 'Saw lights. Slow ones. Didn’t write anything down. Wasn’t asked to guess.', 'Thank you.'],
    ['What makes a good keeper?', 'Trim it. Look at it. Don’t say it’s lit from your chair.', 'I will remember that.']]]],
  still: [IV, 'You heard it too, then. I was out trimming when it happened. My lamps burned right through. I could not hear my own knife. I don’t care for that, and I won’t pretend otherwise.', 'Neither do I.'],
  tove: [
    [T, 'You are from Ashwater, by the dust on your boots. So you have seen what one signature can do. You are looking for the ship, which is worse than being from it. Good morning.', [
      ['You logged her as arrived.', 'I logged “a vessel of that description, inbound”. It was read as arrived, and I knew it would be. I have been hiding behind the word “description” for five weeks, and it is a very small word.'],
      ['Why is it worse?', 'A passenger would only be angry. You will want to know how it happened, and I shall have to find out while I talk to you.']]],
    [T, 'For eleven thousand nights this tower has not missed a vessel it expected. I did not see her. I saw cloud. I had the pen in my hand, and I wrote down what I was sure was behind it.', [
      ['You believed it. That is not a lie.', 'I have tried that one on. A lie at least knows where the truth is, and it has to walk round it. I did not know there was anything to walk round. I find that more frightening.'],
      ['You were right, though. She was up there.', 'Yes. That is what is so horrible. I was right, and I did not know it. If the cloud had been empty, I would have written the very same line in the very same hand.'],
      ['Eleven thousand nights is a great deal to carry.', 'It is my teacher’s, and hers, and hers. Nobody ever told me not to break it. They only told me how long it was.']]],
    [T, 'It is now a very good record with one guess in it, and I cannot tell from the page which line is the guess. There is a tide buoy that would know better. It passes its tape by lamp to any ship flying the marks. Would you?', [
      ['I will fly the marks.'],
      ['Why trust the buoy more than yourself?', 'Because it wanted nothing. I do not say it is wiser. It simply had no evening planned.', 'I will fly the marks.'],
      ['What if the tape makes it worse?', 'Then I shall be wrong about something that really happened, which would be a considerable step up.', 'I will fly the marks.']]]],
  buoy: [
    ['Tide buoy', '02:14. Engine note, large, slow. It does not descend.\n02:31. Voices, relayed. A roll is being called. It goes on for some time. Everybody answers.\n02:52. Heading out. Bearing for Habes, and for the bright mist beside it.', 'They called the roll. They were checking.'],
    ['Tide buoy', '02:53 to 02:53 and twelve seconds. Nothing.\n\nNot quiet. Nothing: no sea, no wind, no hiss of tape. Then the sea again, as if somebody had taken a hand off it.', 'What was that?']],
  hushYes: 'You have stood in a quiet before. That one had you in it. This has nothing in it at all, and you do not write an answer down.',
  hushNo: 'You play it again. Your own breathing seems loud. You find you have stopped doing it.',
  weigh: [
    [T, 'She passed and never landed. I have the bearing. The tape did not stop, though. The spool turned the whole time, and it recorded twelve seconds of something that made no sound. I shall write “not accounted for”, and draw a line under it.', [
      ['You are not going to guess?', 'I have given up. It is going badly. I have had four theories since you sat down, and I liked every one of them.'],
      ['Somebody must know what does that.', 'Somebody will certainly say so, and loudly. I should want to see what they wrote down before they knew what they hoped to find.']]],
    [T, 'The Open Measure publishes its corrections. That is the whole of what we are. But you are not the only one who can read, and there is a salvage ticket out on that ship.', [
      ['Then the truth can get them killed.', 'It can. I was brought up to think a record harms nobody, that it only sits there. It was somebody with a very safe desk who taught me that.'],
      ['If you hide this, what will you hide next?', 'Quite. The second one is always easier to excuse, because by then you have a form for it. I have no answer. I had hoped you might be cross enough to supply one.'],
      ['Who gets to decide what is dangerous to know?', 'At the moment, one tired person who has already been wrong this month. I do not say that to be modest. It is what worries me about the arrangement.']]]],
  choice: [T, 'It will go up tonight, one way or the other. I should like it not to be only my hand on it.', [
    ['open', 'Publish it all. A correction with a hole in it is another lie', 'The record is whole. Salvors can read a bearing too', [
      [T, 'All of it. Yes. I had rather hoped you would say something easier. I will put my name at the bottom, where anyone can find it.', [
        ['And the arrival?'],
        ['I will reach them before the salvors do.', 'Understand that I shall write down whether you did.', 'And the arrival?']]]]],
    ['sealed', 'Correct the arrival. Keep the bearing sealed until they are safe', 'The ship stays hidden. The record says that something is missing', [
      [T, '“Withheld, with reason, until a named day.” That is allowed, though hardly anybody uses it. People mistake it for hiding.', [
        ['And the arrival?'],
        ['What makes it different from hiding?', 'The date. Somebody who is hiding a thing never tells you when to come back and shout at them.', 'And the arrival?']]]]]]],
  after: [
    [T, 'Struck. One line, ruled through, and still readable underneath. You may be wrong here. You may not have been right all along. The tower’s count begins again tonight, at one.', [
      ['It is a good number.', 'It is the first one I have been able to vouch for in person.'],
      ['Eleven thousand nights, gone.', 'No, they are all still there. They have only stopped being a reason to me.']]],
    [T, 'Ask the other ports too. When every name is withdrawn, follow the bearing into the mist. And when you have your table, tell them what we would sign. A copy in every hand, so that no single desk can be sure on everybody’s behalf. And a day when it ends. I no longer trust a thing that says forever.', 'I will tell them.']],
};
export const CHANDRA = {
  maren: [
    [M, 'Welcome to Votive Capital. You are going round the ports about the New Hope. We are one. Our relief measure passed by four votes, and if you are here to ask how, I would like to sit down first.', [
      ['Two hundred and twelve residents who are not here.'],
      ['Take your time.', 'Thank you. I have taken five weeks, in fact. I only wanted to be sitting down for the last of it.', 'Two hundred and twelve residents who are not here.']]],
    [M, 'The measure needed a tenth of the ward present. We were short, because the people it would help were out working. The ship was bound for this ward, and due by nightfall. I counted them as in the room. They were nearly in the room.', [
      ['The quorum was the unjust part.', 'I believe that. A rule that asks for the presence of tired people will mostly be kept by rested ones. But I did not argue it. I solved it, which is a different thing to have done.'],
      ['You decided what they would have said.', 'Yes. It is worse than that, if I may. I did not decide it. I did not notice there was anything to decide. I needed a number, and they were one.'],
      ['Nobody was harmed by it.', 'I said so too, for about a week. Then I learned that no other port would take them, because we had.']]],
    [M, 'It paid for pumps, a night clinic and a school roof. All standing. You can touch the roof. Do not take my word for it. There are three people out there who live on that vote. Ask them whether I should take it back.', [
      ['I will ask them.'],
      ['Why not decide it yourself?', 'Because I would decide in my own favour, one way or the other. Either I was right, or I am very brave. I would sooner it were about the roof.', 'I will ask them.']]]],
  voices: [
    ['Hester Noll', 'mirel', 0x6a4e58, [
      ['Hester Noll, night clinic', 'You’re the one asking about the vote. I had my boy in that clinic six nights ago, at three in the morning. Strike it, and they lock that door at dusk. I’d like you to know his name. It’s Tam.', [
        ['Is Tam all right?', 'He’s eating like a dock crew. That’s what I’m telling you. That’s what the vote is. It’s him being a nuisance.'],
        ['I am not here to shut your clinic.', 'Nobody ever is. It’ll be shut by someone with tears in their eyes. I’d rather have the clinic, if it’s all the same.'],
        ['Would you have voted for it, if they had asked?', 'I was on shift. That’s the whole joke, isn’t it. I’d have needed the night off to vote for the nights.']]],
      ['Hester Noll, night clinic', 'And I’ll tell you the other thing, since you’ve not hurried me. It sits wrong. They used people to do it. People with no say. I know how that feels. I’ve been the people.', [
        ['So what should happen?', 'I don’t know. I want the door open, and I want it to be mine to open. You’re going to tell me I can’t have both this week.'],
        ['You can be grateful and angry at once.', 'I can be grateful and angry and late for work all at once. Mind how you go.']]]]],
    ['Old Carrow Finn', 'marsh', 0x51614d, [
      ['Old Carrow Finn, pump keeper', 'Four votes! I’ve seen a wall go up on one. Leave it be, the water is running. What would they say, those passengers? “Turn it off”? Nobody in the history of the world has ever said turn it off.', [
        ['Has anybody asked them?', 'Now that is a low sort of question. No. Nobody’s asked them.'],
        ['So a good result excuses it?', 'Excuses it! I’m eighty-one. I’ve watched people do right by the book and leave a street dry for a year, and sleep like babies. Show me the page where it says that was better.'],
        ['You would feel differently if it had gone against you.', 'It has gone against me. Twice. I sulked, and then I dug a well. All right. The second time, I’d have liked to be told.']]],
      ['Old Carrow Finn, pump keeper', 'I suppose they’d like to be asked. I would. I’d say yes, mind, and then complain about it. That’s what the asking is for. It means you’ve a right to complain.', [
        ['That is better than most of the law on it.', 'Don’t write it down. I’ll have to go to a meeting about it.'],
        ['I suppose they would.']]]]],
    ['Ysolt Penn', 'oriel', 0x3f5670, [
      ['Ysolt Penn, ward auditor', 'It is my job to find this kind of thing. I found it on the second day. I have been carrying it about ever since, like a hot dish, looking for somewhere to put it down.', [
        ['Why did you not report it?', 'I walked past the school on my way to do it. It was raining, and they were dry. I stood there until I had missed the office.'],
        ['You are supposed to be the one who does not flinch.', 'I am. I had thought it was a matter of character. It turns out nobody had ever put a roof in front of me.']]],
      ['Ysolt Penn, ward auditor', 'If it can be done once for a good reason, the next clerk will have a reason too, and a worse roof. I would rather lose the roof than the count. Ask me again when it rains.', [
        ['That is honest.'],
        ['Rules are kept so that people have roofs.', 'Yes, and they are the reason anybody believes you when you say there is a roof. I go round it every night. I have worn a groove in the floor.'],
        ['Would you say that to Hester Noll’s face?', 'I did. She made me a cup of tea, and I have never felt so thoroughly answered.']]]]]],
  weigh: [
    [M, 'So you have heard them. I should admit that I listened from the stair. I did not think I ought to, and then I did anyway.', [
      ['They do not agree with each other.', 'No. I found that restful. I had been imagining one large voice, and it always took whichever side I dreaded.'],
      ['You already know what is right.', 'I know two things that are right, and they cannot both be done by Thursday. It is a far more ordinary trouble than I had supposed.'],
      ['Which way would you lean, if I were not here?', 'Toward whichever hurt me more. I do not think that is a principle. It only looks like one from the inside.']]],
    [M, 'I read that the tower at Crownwater has struck out its own line and left it showing. I have been thinking about that ruler all morning.', 'So has the tower.', { done: 'cv_elyndra' }]],
  choice: [M, 'The Assembly will take my correction in whatever words I bring it in. I have written it out twice.', [
    ['count', 'Let the measure stand, and write down that it was borrowed', 'The clinic stays open. 212 people were spoken for', [
      [M, '“Borrowed.” From people who did not know they were lending. I will put that in. It will be read out every year until somebody pays it back.', [
        ['And their arrival?'],
        ['Can a thing like that be paid back?', 'I do not know. But a debt is at least a relation between two people. Until now I have only ever kept accounts with myself.', 'And their arrival?']]]]],
    ['voices', 'Strike the count. They can speak for themselves when they land', 'The relief pauses until a true vote. Nobody is counted unasked', [
      [M, 'Then the clinic shuts at dusk. I will go and tell Hester Noll myself. No, I will not send a letter. It ought to be a person.', [
        ['And their arrival?'],
        ['She will not forgive you.', 'She is not obliged to. I should think less of the whole idea if she were obliged.', 'And their arrival?']]]]]]],
  after: [
    [M, 'Withdrawn, by the clerk who entered it. I have given up the pen for a month. They were quite kind about it. One of them asked whether the ship was all right. In five weeks it was the first time anybody had asked.', [
      ['It is what I am trying to find out.'],
      ['Nobody asked? Not once?', 'We asked whether the vote was valid. We asked it eleven times, and I have the minutes to prove it.', 'I will find out how they are.']]],
    [M, 'At your table, Chandra will ask for two things. First, that the record be held in more than one place. Second, that whoever watches the desks is changed often. Finish your round. Every port that takes its name back brings her a little nearer a berth.', 'I will tell them.']],
};
export const HABES = {
  hail: [V, 'That’s far enough, Kestrel. You’re the one going port to port asking after a closed ship. Nothing personal. I’ve flown this lane twice a week for a month, and I’d like to go on doing it without company.'],
  low: [V, 'All right! All right. Guns cold. You’re better than the paper said, and I read the paper twice.'],
  yield: [
    [V, 'Landar Gargorian. I fly for Mas Eyesley. I close things. People don’t enjoy meeting me, and I’ve stopped taking it to heart.', [
      ['What is out here that wants closing?', 'Nothing. That’s what it says on my sheet. “Nothing at this location, keep it that way.” You’d be amazed what they’ll pay a man to guard nothing.'],
      ['Do you ever ask what is in the files?', 'First year, I asked. Second year, I read them and didn’t ask. This year I’ve taken to not reading them, and wouldn’t you know it, I’ve started dreaming the things.'],
      ['You are a hired gun with a filing cabinet.', 'Ha. Yes. The cabinet’s the dangerous part. I’ve been shot at for the gun, but nobody’s ever thought to shoot at the cabinet.']]],
    [V, 'Ask the house with its crest on it. I’m paid to turn people back, and I’ve now been paid and beaten in the same morning. What happens next is rather up to you.', [
      ['It is.'],
      ['You could simply stop working for them.', 'I could. Then they send Brask, and Brask reads the sheet, and Brask does what’s on it. You’ve not met Brask. I’m what it looks like when you’re lucky.', 'So it is up to me.']]]],
  spare: ['Landar Gargorian', 'The ring-wing is leaking light from two places, and one more pass would do it. There are crates lashed behind the seat. Bread, by the look of them. An odd thing for a man who closes files to carry.', [
    ['spared', 'Go home, Gargorian. Get that seal looked at', 'Calm. He will remember it', [
      [V, 'You could have had the ship. Huh. If you find what you’re looking for, come in slowly, with your lamps on. Don’t ask me how I know.', [
        ['Fly safe.'],
        ['Who is the bread for?', 'What bread? It’s ballast. It’s ballast with a crust on it. Slowly, I said. Lamps on.', 'Fly safe.']]]]],
    ['driven', 'Put a last burst across his nose and send him running', 'Fury. He will not be back, for either side', [
      [V, 'Message received, and several of them. I had deliveries to make, you know. Somebody is going to go short.', [
        ['Go.'],
        ['You chose who you fly for.', 'I did. I’d been trying to choose a bit less, on the quiet. Never mind. You weren’t to know.', 'Go.']]]]]]],
  dead: [V, 'Ejecting! That was a good ship. That was a really good ship, and there was bread in it!'],
  aster: [
    [A, 'Good day. You have a hole in your wing, and you are asking about the New Hope. I shall answer the second. She docked at Tessivar Quay with full honours, under our crest.', [
      ['Did she?', 'No, and how refreshing. In five weeks you are the first person to leave the question mark on.'],
      ['Is that what you are obliged to say?', 'It is what I am dressed to say. One moment. There, I have taken off the glove.']]],
    [A, 'The crest was already painted, you see. One does not paint a crest on a ship that then fails to arrive. It would have been remarked upon. So her arrival was… observed, in advance, as a courtesy.', [
      ['A lie, then.', 'In this town we should say “a kindness to the facts”. I have served here for forty years, and I could not tell you the day I stopped hearing the difference.'],
      ['Who was it a courtesy to?', 'Do you know, I had to go away and think about that for a day. To the painter, possibly.'],
      ['And Lady Tessivar approved this?', 'Lady Tessivar was told it had gone beautifully. That is how it is done. Nobody at the top is lied to. They are merely never brought anything heavy.']]],
    [A, 'She did come, later. But the harbour had already held the reception, and there was nothing left to receive her with. I believe there had been a cake.', [
      ['You turned them away because the party was over.', 'I bowed, as well. I should like that put in the account. I bowed to two hundred and twelve people, and then I closed the gate.'],
      ['What did you say to the Captain?', '“The House regrets.” The Captain said, “I expect it does.” I have thought about very little else since.']]],
    [A, 'Two of the papers still exist: the reception book, and the painter’s bill. You had better see them. I find I should like somebody to.', 'I will see them.']],
  papers: [
    ['Reception book', [['Reception book, Tessivar', '“Received, with every honour, the New Hope and her two hundred and twelve.” Forty guests have signed. The space for the Master’s signature is empty. Somebody has drawn a small neat line through it, so that it would look finished.', 'Nobody asked where the Master was.']]],
    ['Painter’s bill', [['Painter’s bill', 'One house crest, starboard bow, applied in orbit at the owner’s convenience.\n\nUnder it, a joiner’s hand: “The people at the windows waved. I did not know what to do so I waved.”', 'He saw them.']]]],
  weigh: [
    [A, 'You will want it withdrawn. I can do that. The shame is mine, and quite portable. But there is what the House does next. Lady Tessivar offers a launch, crewed and provisioned, to go wherever that ship is. It would carry the crest. Everything we do carries the crest.', [
      ['Help that wants applause is not help.', 'I used to think so. Then I noticed who can afford to think so. The bread is the same bread, pilot. It is what comes afterwards that is different: the anniversary, the portrait, and being asked whether one is still grateful.'],
      ['Why does it need a crest at all?', 'Because if it is not seen, next year somebody will ask what it was for, and there will be no next year. Vanity is a poor sort of engine. I have kept this House running on it for decades.'],
      ['What would you want, if you were aboard?', 'Bread, first. And then, an hour after the bread, not to have been photographed eating it. I am afraid I want both. People do.']]]],
  choice: [A, 'I am permitted to carry one answer back, and I should prefer it to be yours. They have already heard all of mine.', [
    ['crest', 'Take the launch. Hungry people do not read crests', 'Real help, soon. The House will expect to be seen helping', [
      [A, 'Quite so. I shall have the bread put aboard before anybody sits down to design a menu for it.', [
        ['And the arrival?'],
        ['And no speeches.', 'I can promise you no speeches until they have eaten. I know the limits of my office to an inch.', 'And the arrival?']]]]],
    ['plain', 'Send the bread, and leave the crest on the quay', 'No name on it, no debt after. The House will be slower to come', [
      [A, 'Unmarked. How very… I do not think that has ever been done. I shall say it was my idea. It will finish me, and I shall enjoy it.', [
        ['And the arrival?'],
        ['You would be risking your place.', 'I have had my place for forty years. I am beginning to suspect it had me.', 'And the arrival?']]]]]]],
  after: [
    [A, 'Withdrawn. “The House regrets that it welcomed an absence.” I am rather proud of that wording. At the table we shall ask for a standing passage, and for a house of good name to keep the watch.', [
      ['Your House, by any chance?', 'It had crossed our minds. But think about it before you laugh. We are looked at from morning to night. That does not make one good. It does make one careful, and I have known good people who were not.', 'I will tell them.'],
      ['Why should anybody trust a house after this?', 'They should not. They should be able to dismiss it. Nobody has ever put that in writing, and I have been waiting for somebody to ask me why.', 'I will tell them.']]],
    [A, 'As for where she is: our old pilots will not take a ship through the bright mist, the Lantern Drift. They say it swallows a signal. Once the other ports have taken back their names, I should look there.', 'The Lantern Drift.']],
};
// ---------------------------------------------------------------- Act III
export const MARGIN = {
  lamps: ['A lane lamp, a long way off any lane. Its keeper’s tag says it belongs somewhere else.', 'A second, moved with care. Somebody has floated a soup tin out to it on a line and scratched NEARLY on the side.', 'A third, lit, and under it a small amber light, the colour of a Halden workshop. Somebody aboard has been answering.'],
  corrin: [
    [CR, 'Pilot, before you ask: those lamps are mine. Corrin Rael. I moved three of them off station to light the way in here, and I left the Ferry lane dark for one night. Three lamps, one night. Seventeen boats use that lane, and I asked none of them first.', [
      ['Why did you do it?', 'I heard a ship calling a roll in the mist, and every desk said she had landed. There was no time to hold a meeting. Someone has to be willing.', 'And the other lane?']]],
    [IV, 'Ask them first.', 'He is listening.'],
    [CR, 'My sister. She is right, usually, and rather slower than I am. The Ferry lane lamp is still out. You are nearer to it than I am.', 'I hear you.']],
  lamp: ['Corrin Rael', 'The lane is still dark, and the ship is in front of you. What do you say to him first?', [
    ['relit', 'Which lane? It gets seen to first', 'Put the dark lamp right before anything else is said', [
      [CR, 'Ferry lane, third marker. Strike it twice. There. It’s taken. Nobody came through while it was out; I have been watching the board and feeling sick. Thank you for not saying it was all right.', 'Now the ship.'],
      [IV, 'Lit. I see it.', 'Good.']]],
    ['thanked', 'Thank you. It found them', 'He took the risk, and it is why you are here', [
      [CR, 'Oh. I had a whole defence ready. Thank you. It did find them, didn’t it? I’ll go and light the Ferry lane now, and I’ll tell the boats what I did, every one of them.', 'Now the ship.'],
      [IV, 'Tell them tonight.', 'He will.']]]]],
  brume: [
    [B, 'Unknown ship. You came in slowly, with your lamps on. That is either good manners or a very patient robbery. This is Kierten Lore, master of the New Hope. We are not here. I have it in writing.', [
      ['Odessa sent me.'],
      ['I have four of your five receipts withdrawn.', 'Have you. I had stopped imagining that anybody would go and ask. I am going to need a minute, and I shall spend it checking my instruments.', 'Odessa sent me.'],
      ['What would you like it to be?', 'Ask me again when I have slept. Manners, if there is a choice in it.', 'Manners. Odessa sent me.']]],
    [W, 'Odessa? Odessa from Halden? Did she get the part about the coupling?', [
      ['She got the bit about the coupling.'],
      ['She said, “All right.” Twice.', 'Twice? Oh, no. She only says it twice when it’s bad. Tell her I’m eating. Don’t tell her what.', 'I will tell her you are eating.']]],
    [B, 'Two hundred and twelve came aboard, and now there are two hundred and thirteen, because the Annick baby could not wait for a port. Nobody has died. I would like that written down somewhere, by somebody, because it was not easy.', [
      ['How have you lived?'],
      ['You could have forced a landing.', 'I had the approach laid in, at Chandra. There were children on the pad, waving. If I am wrong about a wind, I kill the people who came out to meet us. So I went round. People have told me since that it was principle. It was arithmetic.', 'How have you lived since?'],
      ['Did you never want to tell them all what you thought of them?', 'Every door. But I had two hundred people listening to how I took it, and if the master shouts, the ship is finished. So I said thank you, and I went and shouted in the laundry.', 'How have you lived since?']]],
    [B, 'We carry filters. We have the air. And twice a week a man in a ring-wing leaves bread on the line and never says a word. He closed our file himself, I found out. Landar Gargorian. I have not yet decided what I think of him.', [
      ['He shot at me.', 'Then he was worried for us, or he was being paid. I have wondered whether he always knows which.'],
      ['I let him go home.', 'I am glad. I would rather not owe my bread to a man I never got to be angry with.'],
      ['Feeding you does not undo it.', 'No. But a great many people had done nothing to us at all, and none of them came. I find I cannot do that sum either.']], { varrow: 'spared' }],
    [B, 'We carry filters. We have the air. And twice a week a man in a ring-wing left bread on the line and never said a word. He closed our file himself, I found out. Landar Gargorian. He has not come this week.', [
      ['That was me. I drove him off.', 'I see. No, I see. You were shot at, and nobody had told you. That is what the whole of this has been, pilot. Nobody had told somebody.'],
      ['He was working for the people who closed you out.', 'He was. And he brought bread. I have had a month to make those two things into one man, and I had nearly got there.']], { varrow: 'driven' }],
    [B, 'I have five contacts on the glass, pilot, and none of them is bread.', 'Get everybody away from the windows.']],
  salvor: ['Salvor', 'There she is, sold as seen. Strip her lamps first, lads. They say a man called Marrable buys lamps, any lamp, and asks nothing. Nobody’s met him. He pays.'],
  varrow: [V, 'Slowly, I said, with your lamps on. And you listened, which I did not expect. Move over, Kestrel. I am about to be dismissed.'],
  house: ['Tessivar launch', 'New Hope, this is the launch Good Opinion, with the bread. Nobody told us there would be shooting. We are staying anyway.'],
  after: [
    [B, 'They have gone. There is a hole in the laundry, and nobody was in it. I have been a master for thirty years, and I have never been so fond of a laundry.', 'What do you need?'],
    [B, 'They came straight to us, off a published bearing. I have read the notice. It was a very honest notice. I should like to meet whoever wrote it and be civil, and I should like some time first.', [
      ['I told Thumb to publish it.', 'Then I am being civil to you, and this is what it looks like. I do not say you were wrong. I say that you were not in the laundry.', 'What do you need?'],
      ['It also got the lie struck out.', 'It did. I have been trying to hold both all morning. One of them has a draught coming through it.', 'What do you need?']], { elyndra: 'open' }],
    [B, 'I have thirty who are ill. Old, mostly. The refuge at Chandra would take thirty sick travellers tonight, no names asked. But then I am a ship of a hundred and eighty-three, and every desk will say: look, they are arriving. It is mending itself.', [
      ['Or?'],
      ['Then let them say it. People get well.', 'Thirty do. And the hundred and eighty-three become the ones who could not have been so badly off after all. I have watched it happen to a town. It was the kind ones who did it.', 'What is the other way?'],
      ['You are bargaining with sick people.', 'Yes. I wanted somebody to say that out loud. I have been calling it solidarity in my head, and it does sound better that way.', 'What is the other way?']]],
    [B, 'Or we all stay, all of us, on one roll, until five worlds have to look at the number. The thirty have voted, and they say stay. I do not know that I should let them.', [
      ['It was their vote to make.', 'It was. But I called the vote, on my own ship, with me standing there. I have given orders for thirty years, and I am not sure they can hear me ask a question.'],
      ['A captain is allowed to overrule a vote.', 'Allowed, yes. Everybody who turned us away was allowed.'],
      ['What does your nurse say?', 'That three of them will not be brave for a month. She did not say which three. I did not ask, so that I would not have to look at them.']]]],
  choice: [B, 'Nobody else is going to say it for me, so I am asking the one person who came all this way.', [
    ['berth', 'Take the thirty off tonight. A number is not worth a person', 'They are treated now. The desks will call it progress', [
      [B, 'Thank you. I wanted somebody else to overrule them, because I was not brave enough to do it myself. Kip, get the warm boat ready. Do it the slow way.', [
        ['I will get you your table.'],
        ['Blame me, if they are angry.', 'They will be furious. I shall do no such thing. I may even enjoy it, because it will mean they are well enough to be furious.', 'I will get you your table.']]]]],
    ['hold', 'They voted. Stay on one roll, and I will be quick', 'Two hundred and thirteen, together. The sick wait', [
      [B, 'Then we hold. I will tell them it was close. Be quick, pilot. I have said that to a good many people this month, but you are the first who came back to be told it.', [
        ['Then I will get you your table.'],
        ['If anybody gets worse, do not wait for me.', 'I had already decided that. I am glad not to have had to hide it from you.', 'Then I will get you your table.']]]]]]],
  medkit: 'Send your spare medkit across first',
  gift: [B, 'A medkit. An actual medkit. The nurse is crying. She says to tell you she is not.', 'Tell her I believe it.'],
};
// ---------------------------------------------------------------- Act IV
const Y = 'Maelin Tor', Z = 'Caldreth';
export const TABLE = {
  open: [
    ['Zenith steward', 'Five chairs, one table, and no flag. The Exchange has asked me to say that it takes no position. It has, however, sent up soup.', 'Then let us start.'],
    ['Zenith steward', 'I am to remind the delegates that whatever is agreed binds only the worlds that sign it. I am to remind the pilot that you are not a delegate. They have asked you to put the questions, because you are the only person here whom all five have apologised to.', [
      ['They did not all apologise.', 'I have catered a great many conferences. Those were apologies.'],
      ['Questions, then. Not answers.', 'The distinction is noted. It never survives the first course.']]]],
  // name, look, coat, what they have to say; every seat's last page says what they want
  seats: {
    veyra: [I, 'tamsin', 0x39576a, [
      [I, 'I am the delegate for Halden. I know it. They asked for somebody who understood the file, and I was the only one who put a hand up.', [
        ['You are the best person for it.', 'I am the most relevant person for it. I have been trying to keep those two apart.'],
        ['The one who began it should not judge it.', 'I asked them that, and they said, who else has read it? I do not think that is a good answer. I think it is how most things get their judges.']]],
      [I, 'It is odd, being known for it. A man on the stairs shook my hand, and a woman on the same stairs would not. I thought they were both being fair.', 'What would you sign?', { witness: 'public' }],
      [I, 'They have my statement, sealed. Four people at this table know, and they are being very careful with the soup. I had not thought how loud that would be.', 'What would you sign?', { witness: 'limited' }],
      [I, 'Nobody here knows it was me. I keep being complimented on my grasp of the file, and it is a little hard to bear.', 'What would you sign?', { witness: 'hidden' }],
      [I, 'A short agreement that ends unless it is renewed, watched by desks that take turns. I know what I am like at the end of a quarter. Do not build a thing that needs me to be better than that. And if I say it was me, I want it to count that I said so.', 'I will remember.']]],
    kharuun: [H, 'wenna', 0x8a5b38, [
      [H, 'I have never been this high up, and I do not care for it. The soup is thin.', [
        ['Who is minding the well?', 'Jayna Blolo. She measures twice and does not talk to the bucket. I may not get it back.', 'And what will Ashwater sign?'],
        ['You could have sent a letter.', 'I sent a signature once. Look where that got us.', 'And what will Ashwater sign?']], { kharuun: 'families' }],
      [H, 'I do not care for being this high up. The soup is thin, and they sent it back for being thin. Can you credit that? They sent back water with an onion in it.', [
        ['How are the people under the wall?', 'Getting the overflow. You will notice I said it before you could.', 'And what will Ashwater sign?'],
        ['You could have sent a letter.', 'I sent a signature once. Look where that got us.', 'And what will Ashwater sign?']], { kharuun: 'cistern' }],
      [H, 'A door that is always open. They will tell you a year is safer, because you can look at it again. The people who say so have never been what was being looked at.', [
        ['A promise nobody can revisit is a trap too.', 'For whoever is making it, yes. I have not often been on that side. I will think about it. I will not think about it for long.'],
        ['And who reads your book?', 'We do. If a man from the city can read which claims are dry, then he knows which ones to buy.']]],
      [H, 'So: always open, and our own book, kept by us, at our well. And do not tell me about need unless you saw to the people under my wall.', 'I will remember.']]],
    elyndra: [T, 'ilse', 0x4b8d86, [
      [T, 'The new count is going well. Clear skies, every night. I wrote “clear”, and then I went outside to check. My assistant has begun bringing me a coat.', [
        ['Do you trust yourself again?', 'No, and I am sleeping much better. It was the trusting that kept me up.'],
        ['You cannot check everything.', 'No. So one ought to write down which things one has not checked. It makes for a longer page, and a more truthful one.']]],
      [T, 'I heard they were found by our notice. I have written down the hour at which it was read, and the hour at which they were fired on. The two are very close together.', 'Nobody died.', { elyndra: 'open' }],
      [T, 'A copy in every hand, and a day on which it ends. If five people hold the page, then four of them can tell the fifth she is tired. And that nobody publishes what will get a person killed. I used to think the last one was obvious.', 'I will remember.']]],
    chandra: [M, 'anwe', 0x7a5a8c, [
      [M, 'I am on leave from the pen. I have been allowed a pencil.', [
        ['How is the ward?', 'The clinic has been shut at night since we spoke. Hester Noll brings Tam to sit with me on the step. She has not forgiven me. She says it is simply where the light falls.', 'And what will Chandra sign?'],
        ['Can one person speak for a whole world?', 'I do not think so. I have a list of forty things they told me, and eleven are about parking. I mean to be a rather narrow window.', 'And what will Chandra sign?']], { chandra: 'voices' }],
      [M, 'Still on leave from the pen. They have let me keep a pencil.', [
        ['How is the ward?', 'Well, and warm, and a little ashamed. The minute was read out for the first time. People looked at the ceiling. It is a very good ceiling. We paid for it.', 'And what will Chandra sign?'],
        ['Can one person speak for a whole world?', 'I should not think so. I have a list of forty things they told me, and eleven of them are about parking. I mean to be a rather narrow window.', 'And what will Chandra sign?']], { chandra: 'count' }],
      [M, 'Copies in more than one place. Watchers who are changed before they grow comfortable. I was not a bad clerk. I was a clerk whom nobody had disagreed with for six years.', [
        ['New people make new mistakes.', 'They do. They make them in the open, because they have not yet learned where one puts things.'],
        ['You are building a system out of your own guilt.', 'Yes. I did wonder. But then I thought, whoever designs a stair ought to be somebody who has fallen down one.']]],
      [M, 'And never again a count of people who were not asked. I should like that one read aloud, if there is time. If there is not, I should like it noted that there was not.', 'I will remember.']]],
    habes: [A, 'cassius', 0x2f5d6b, [
      [A, 'Lady Tessivar sends her regrets, her regards, and me. I am the cheapest of the three.', [
        ['Does she know what you did with the crest?', 'She has been told that it was tasteful. I believe she suspects me of an idea.', 'And what will the House sign?'],
        ['I would sooner have you than either.', 'You are very kind. I shall leave it out of my report. They would only wonder what I had said.', 'And what will the House sign?']], { habes: 'plain' }],
      [A, 'Lady Tessivar sends her regrets and her regards, and sends me as well. I am the cheapest of the three.', [
        ['Your launch stayed and faced the shooting.', 'It did. Nobody had told it to. There was a crest on the side, you see, and a crew who had to be seen under it. I have been turning that over ever since. It is not what I should have chosen to learn.', 'And what will the House sign?'],
        ['I would still sooner have you than either of them.', 'You are very kind. I shall leave it out of my report. They would only wonder what I had said.', 'And what will the House sign?']], { habes: 'crest' }],
      [A, 'A standing promise, and a house of good name to keep it. Everyone here is afraid of a powerful friend. I should only ask them who mends the lamps in the third year, when nobody is ashamed any longer.', [
        ['A house can grow used to being needed.', 'It always does. I have watched it at close quarters, holding the tray. It is why I should want it in writing that they may be dismissed.'],
        ['Then pay for the lamps, and keep out of the watch.', 'I put that to them. There was a pause. I have known shorter winters.']]],
      [A, 'We should also like to be thanked. I know how that sounds. I have asked for a great deal worse with a straighter face.', 'I will remember.']]],
  },
  // Two travellers from far outside the five worlds, allowed in by an owner decision (CONTRACT.md). Nobody has to talk to them, nothing depends on them, and
  // neither explains anything about this world: each has one good question and one thing wrong with their own answer. Remove this list and they are gone.
  visitors: [
    [Y, 'oriel', 0x77684f, -11, 9, [
      [Y, 'Do not get up; I am not a delegate. My order was asked to observe. The Jedi are asked to observe a great deal, chiefly by people who would like it to look as though something is being done.', [
        ['What have you observed?', 'That there is nobody here to fight. I was a little disappointed, and then I was rather disturbed that I had been.'],
        ['Why does a Jedi care about a relief ship?', 'We are taught not to care about one ship. We are taught to care about ships. I have been sitting here trying to recall who explained the difference to me, and whether he had ever been on one.'],
        ['If you are not helping, you are in the way.', 'That is very nearly what my teacher said about you. Not you personally. Pilots.']]],
      [Y, 'Every one of these people did harm because they were fond of somebody. A town, a ward, a record. I was raised to believe that is precisely how it happens. Hold nothing too tightly, and your hand stays steady.', [
        ['And who brought them bread, while you were steady?', 'Nobody from my order. Yes. I have been asking myself whether there was letting go, in there, or simply being elsewhere. They feel the same from inside. I had not known that until this week.'],
        ['You may be right. Some of them would say so.', 'One of them did, over the soup. And then they told me they would do it again, for the same people, and slower. I have no doctrine for “slower”. I think I shall take it home with me.'],
        ['A steady hand can still sign the wrong paper.', 'Ours has. There was a village; the Council was entirely calm about it. I have never once been frightened by an angry man in the way I was by those minutes.']]],
      [Y, 'If you speak to Caldreth, over there, you will find him persuasive. He is at his best when he is describing us.', [
        ['Is he wrong about you?', 'Not as often as I should like. He is wrong about what follows.'],
        ['You two travel together?', 'We arrive together. It saves each of us wondering where the other one is.']]]]],
    [Z, 'fennimore', 0x3a2328, 11, 9, [
      [Z, 'A Sith, yes. You may put your hand back where it was. If I had come to take this table, I should not have come on a day when it was serving soup.', [
        ['Then why did you come?', 'To see whether they would beg. They have not. Two of them have been rude to me. I am having a delightful time.'],
        ['I have heard what your kind do.', 'It will have been accurate, I expect. Ask who told you, all the same, and what they did about it, and how long they meditated beforehand.'],
        ['What does a Sith want with five clerks?', 'I collect the moment at which a frightened person finds out that the rule was only somebody’s handwriting. Five of them had it with a pen in the hand, and went straight back to being frightened. Such a waste.']]],
      [Z, 'Two hundred people went politely from door to door and were refused by their inferiors. Your Captain had engines, mass and a grievance. One landing, without leave, and it is over in an afternoon. She chose to be good instead. It nearly killed them.', [
        ['She had children on the landing pad to think of.', 'Yes, that is what I should have said, in her place, if I had been afraid. You notice that I do not know that she was. It irritates me. I had her down as a simpler woman.'],
        ['And the next ship to land by force would not be hers.', 'No. It would be mine. There, you have put your finger on it, and quicker than most. Freedom for whoever is strongest is a very fine thing, right up until one meets him. I have met him. I had to call him master.'],
        ['Some of that is true.', 'Most of it is true. That is what is the matter with it. Do go carefully; people have agreed with “some” of me before, and I have outlived all but one of them.']]],
      [Z, 'Now they will write a treaty, so that nobody need ever be brave again. It will work very nicely. And in thirty years there will be a desk, and a clerk, and a ship outside.', [
        ['Then somebody will have to be brave again.', 'Hm. Without a master, or a grievance, or anything in it for them. I do not believe in that. I came a very long way in order not to believe in it at close range.'],
        ['What did wanting everything get you?', 'Everything, for a time. Nobody warns you how quiet it gets. Go on to your clauses, pilot. Tor is watching us, and I should hate to be seen giving an honest answer.']]]]],
  ],
  sohl: [
    [S, 'Aurel Solo. I closed your ship. I thought it only proper to come and be looked at.', [
      ['Two hundred and thirteen people.'],
      ['You sold them for scrap.', 'I issued a ticket on a closed hull. Yes. It is the sentence I had to stop using before I could come here. I sold them for scrap.', 'Two hundred and thirteen people.'],
      ['Nobody made you come.', 'No. It has been some time since I did a thing nobody had put in my diary. I went to the wrong floor twice.', 'Then look. Two hundred and thirteen people.']]],
    [S, 'The satchel that shut it came by hand, and the mark on it is yours. I do not raise that to share the blame. I should like one person here to know what it is to have carried it.', 'I know.'],
    [S, 'Nineteen years ago I left a voyage open. One dispute, honestly kept, and no desk would ship until it was settled, because who would pay? Forty-one days, and it was winter at the high camps.', 'And after?'],
    [S, 'I went up and counted them. So now I close things. I have closed eleven thousand, and I have not had to count again since.', [
      ['How many were there?', 'Sixty-three. You are the first person to ask me that and not “was it your fault”. I had an answer ready for the other one.'],
      ['You stopped counting. That is not the same as nobody dying.', 'No. It is not. I arranged matters so that there would be nobody whose job it was to tell me. I thought of that as efficiency. I do not think I shall be able to go on thinking of it as that.'],
      ['Sixty desks failed them. You made it one man’s sin.', 'You are generous. It is also more convenient than you suppose. If it is my sin, then I am the one who must never let it happen again, and look how much a man can sign with that in his pocket.']]],
    [S, 'I knew she was flying. I sent bread. I am aware of what that sounds like. If I reopen one, I must reopen all of them, and I did not know how to do that and keep the grain moving. I still do not.', [
      ['We are about to find out.'],
      ['You chose the many over the few.', 'Every time. It is a perfectly sound rule. It has only the one fault, which is that I was always the person who decided which was which.', 'Not any more.'],
      ['You could have asked for help.', 'I had made myself the one place where questions stopped. One gets a great many letters. None of them says, “And how are you managing?”', 'They might, now.']]]],
  sceld: [
    [OS, 'Forgive me, I am early for the vote and I cannot stay for it. Oriane Sceld. I have no seat here and I want none. I have beds for two hundred and thirteen people, medics, and water. Tonight. No terms, no paper, and no thanks required.', [
      ['What do you get by it?', 'They are not out there. That is what I get. I would tell you if there were more to it than I have said, and one day there may be more to say.', 'I see.'],
      ['Did anybody ask them?', 'Not yet. I have found that people who are asked often stay where they are until it is too late to move them. I offer beds. I do not pretend that is the same as asking.', 'I see.']]],
    [OS, 'One question, and then I will go. On your tide tape, during the silence: did the spool keep turning?', [['It did', 'Yes. Thank you. That was the one thing I needed to know.', 'Why does it matter?']]]],
  sceldChoice: ['Marshal Oriane Sceld', 'She is waiting by the lift with her gloves on. What do you say to her offer?', [
    ['thanked', 'Thank her. A bed is a bed', 'The offer stands for whoever wants it', [
      [OS, 'You are welcome. The berths will be held whether or not anyone comes. I shall not count who does not.', 'Safe journey.'],
      [B, 'I heard. She offered, and did not ask. I liked her better than I meant to, and that worries me. I will read it out to the ship, and they can put their hands up.', 'Do that.']]],
    ['refused', 'No beds. Nobody has asked them', 'The offer is turned down for people who are not in the room', [
      [OS, 'Then I shall keep the beds made. I do not take it unkindly. You will not always have this much time to be particular.', 'Safe journey.'],
      [B, 'I heard. You said no for a ship you are not on. I would have said it too. Next time, let me be the one. I have been practising.', 'Next time.']]]]],
  clauses: [
    ['passage', 'First clause: passage', 'How long is a port bound to let a ship land, whatever its papers say?', [
      ['standing', 'Always. No closing date', 'Kharuun and Habes want this. It can never lapse, or be put right by lapsing', [
        [H, 'Good. Then nobody has to be liked once a year in order to get a drink of water.', 'Thumb does not look happy.'],
        [T, 'I am not. If we have got it wrong, we have now got it wrong for people who are not born. But I have written down who said so, and that it was said kindly.', 'Next clause.']]],
      ['temporary', 'For one year, and then ask again', 'Veyra and Elyndra want this. It must be argued for every time', [
        [T, 'A date. Thank you. I can be brave for a year. I have never known how anybody does it for longer.', 'The Warden has something to say.'],
        [H, 'I do. Every year, then, somebody from the lee of a wall must come up in that lift and be convincing. You might make the soup thicker for them.', 'Next clause.']]]]],
    ['custody', 'Second clause: the record', 'Who keeps the list of what has come, and who was aboard?', [
      ['copies', 'A copy at every port', 'Elyndra and Chandra want this. No one desk can be sure for everybody', [
        [M, 'Then the next time I am sure of something, four strangers will be in a position to be puzzled. I find that I am looking forward to it.', 'Warden?'],
        [H, 'Five people reading my book now. I shall write smaller.', 'Next clause.']]],
      ['local', 'Each world keeps its own book', 'Kharuun wants this. Nobody reads your ledger but you', [
        [H, 'Our own book. And if you want to know what is in it, you may come and ask. I will put the kettle on, and look at you.', 'Clerk Dark?'],
        [M, 'I only wonder who would have caught me. I do not say it is wrong. I should like it to be a question that people go on asking.', 'Next clause.']]]]],
    ['oversight', 'Third clause: the watch', 'And when a desk lies for a good reason, who is there to notice?', [
      ['rotating', 'Each world takes a turn, and then hands it on', 'Veyra and Chandra want this. Slow, clumsy, hard to own', [
        [I, 'It will be dreadful. Every year somebody new will not know where anything is. They will have to ask. I think that is the part that works.', 'Hal Horne?'],
        [A, 'The House had hoped to be indispensable. I shall tell them that they have been spared it.', 'Then those are the terms.']]],
      ['house', 'One trusted house, paid for and answerable', 'Habes wants this. It would work well, for as long as it worked', [
        [A, 'You do us an honour. I should like you all to watch us extremely closely. I say that as somebody who does the dusting.', 'Wedge?'],
        [I, 'They will be good at it. That is what bothers me. I was good at it.', 'Then those are the terms.']]]]]],
  yes: {
    veyra: 'Halden signs. In ink. With the time on it, the real time.',
    kharuun: [['Ashwater signs. I have read it twice and cannot find the trick in it. Jayna Blolo read it too, and found a comma.', { kharuun: 'families' }], ['Ashwater signs. I have read it twice and I cannot find the trick in it.']],
    elyndra: 'The Measure signs, and notes that it was present when it did so.',
    chandra: 'Chandra signs. I counted the room first. Everybody in it is in it.',
    habes: 'The House signs. I have been asked to say “graciously”. I have now said it.' },
  no: {
    veyra: 'Halden will not sign this one. I would only be writing something in early again.',
    kharuun: [['No. You did right by my wall, and I have not forgotten it. It is still a good paper for somebody else’s well.', { kharuun: 'families' }], ['No. It is a good paper for somebody else’s well.']],
    elyndra: 'We cannot sign. We will write down that we did not, and why, and that you were civil.',
    chandra: 'Chandra declines. I would have to tell people that they had agreed, and they have not.',
    habes: 'The House regrets. It does so very well. For my own part, I regret it rather more, and with less polish.' },
  sohlYes: [
    [S, 'It is untidy. It has people in it at every step. If it fails, it will fail where somebody can see. I had not thought of that as a virtue.', 'Will you reopen her?', { signs: ['veyra', 'kharuun', 'elyndra', 'chandra', 'habes'] }],
    [S, 'Not every one of them has signed, and yet they are all still sitting there, arguing about the soup. In my experience people who have finished with each other go home. I may have been closing things too early.', 'Will you reopen her?', { not: { signs: ['veyra', 'kharuun', 'elyndra', 'chandra', 'habes'] } }],
    [S, 'I have. I did it while you were talking. The salvors hold a ticket until midnight, and they do not take Mas Eyesley’s word for things. I taught them not to. She will have to be flown in.', [
      ['Then we fly her in.'],
      ['Come and see it.', 'I think I had better. I have never seen one arrive.', 'Then we fly her in.']]]],
};
// ---------------------------------------------------------------- Act V
export const LANE = {
  muster: [B, 'New Hope, under way, on a voyage reopened till midnight. I have not said that in a while. Halden approach: we are two hundred and some souls, one laundry with a hole in it, and we are coming in by the front door.'],
  roll: {
    'Halden pilot': 'Halden pilot, on your left. We brought a ladder, in case the berth still has a tree in it.',
    'Ashwater tug': [['Ashwater tug. Jayna Blolo’s girl is on the other set. She’d like you to know she’s waving.', { kharuun: 'families' }], ['Ashwater tug. I tow things. If something tries to stop her, I tow that as well.']],
    'Survey cutter': 'Survey cutter, observing. We may observe quite closely.',
    'Civic pilot': 'Civic pilot. I took a vote. It was unanimous. There’s only me.',
    'Tessivar launch': [['Launch Good Opinion. We have been shot at once already, and were rather good at it.', { habes: 'crest' }], ['Launch Good Opinion. We have been asked not to scratch the paint. We shall see.']],
    'Landar Gargorian': 'Gargorian. Unemployed since midnight. I’ve never flown better.' },
  wave1: ['Salvor', 'We’ve a ticket till midnight. It says scrap. It doesn’t say how many friends it allows.'],
  wave2: ['Salvor', 'Second crew, in, in! She’s slow and she’s full of filters!'],
  hurt: [B, 'We are hit. We are still a ship. Carry on.'],
  lost: [B, 'Too many. We are falling back into the mist. Get your breath, pilot. We will come again.'],
  won: [B, 'Halden, I can see your lamps. I can see people. There are a great many people. Is that for us?'],
  annick: [
    ['Sela Annick', 'You’re the pilot. This is Nobody. That’s not her name; it’s what the desk put down. Born between ports, with no place of arrival. The clerk started crying and went to find a different pen.', [
      ['What is her real name?', 'We’ve been arguing about it for a month. My mother wants Hope. I said, on this ship? She’d be one of nine.'],
      ['Does it make you angry?', 'I was angry at about the second world. By the fourth I was mostly tired. Ask me again when I’ve sat on something that isn’t moving. I expect it’ll all come back.']]],
    ['Sela Annick', 'They tell me we voted for a school roof on Chandra. I’d never heard of it. I’d have voted for it, that’s what gets me. They could’ve called us on the radio. We weren’t doing anything.', [
      ['There will be a real vote now.', 'So I hear. I might go. I’ve got opinions about that roof now.']], { chandra: 'voices' }],
    ['Sela Annick', 'They tell me we voted for a school roof on Chandra, and that it’s written down that we were never asked. I’d have voted for it, that’s what gets me. They could’ve called us on the radio. We weren’t doing anything.', [
      ['They read it out every year, now.', 'Good. I hope it’s raining when they do.']], { chandra: 'count' }]],
  wick: [
    [W, 'You’re the pilot. You’re shorter than on the radio. I’m Kip. I’ve been holding this spanner since Elyndra, and I don’t think I can put it down.', [
      ['There is somebody here who will take it off you.'],
      ['You kept that ship flying.', 'I kept a coupling and two pumps flying. The Captain kept the ship flying. She used to come down and ask me how the number two was, every night, like it was a person who was poorly. I think it was so I’d have somebody to tell.', 'There is somebody here who wants to hear it.'],
      ['Were you frightened?', 'No. Yes. It’s not like they say. You’re frightened, and then the pump goes, so you fix the pump, and then you’re frightened with greasy hands.', 'There is somebody here for you.']]],
    [O, 'You’re thin. You’re late. You’re five weeks late. Did you really do the number two the slow way?', 'He did. I saw it.'],
    [W, 'I kept thinking you’d check.', '…'],
    [O, 'I am checking. It’s holding. Come and eat something, you daft boy.', 'I will leave you to it.']],
  before: [
    [I, 'They are nearly all off now. I have been writing them in one at a time, as they come through the door. It takes ages, and it is wonderful. I ask their names, and they tell me.', [
      ['How many so far?', 'A hundred and sixty here. Thirty are already ashore on Chandra, and I have their names on a separate sheet. That makes a hundred and ninety on the original roll. I will not count anybody twice.'],
      ['Would you still have written that first line?', 'I have thought about it with every name. I would still want the filters on the lower decks. I would want it so much that I would go and find somebody to tell me no.']], { rescue: 'berth' }],
    [I, 'They are nearly all off now. I have been writing them in one at a time, as they come through the door. It takes ages, and it is wonderful. I ask their names, and they tell me.', [
      ['How many so far?', 'A hundred and ninety. An old man went round and came in twice. He said he had liked it.'],
      ['Would you still have written that first line?', 'I have thought about it with every name. I would still want the filters on the lower decks, and I would want them so badly that I would go and find someone to tell me no.']], { not: { rescue: 'berth' } }],
    [I, 'The Captain read my name off the statement and looked at me, and I thought, here it is. Then she asked if I had been sleeping. I would honestly have preferred the other thing.', 'It will pass.', { witness: 'public' }],
    [I, 'I told the Captain. Nobody made me. You had kept me out of it so carefully, and she said good morning to me, and I could not carry it past her. I am still at the desk. She says she has not finished being cross, and I am to keep the kettle on.', 'That took some doing.', { witness: ['hidden', 'limited'] }]],
  mine: [I, 'One more thing before you name it. The clearing copy has your mark on the back, from the night you carried it shut. I have written under it: brought in, by the same hand. I put the real time.', 'Leave both there.'],
  lanes: [
    [B, 'Two hundred and thirteen people know your name. Some of them know it wrong. If you ever call for a ship, mine is slow, but it comes.', 'I will remember that.'],
    [CR, 'Pilot, the lamps are lit all the way down the long lane. I counted. The Ferry lane too, and first, because of you.', 'Keep them that way.', { lamp: 'relit' }],
    [CR, 'Pilot, the lamps are lit all the way down the long lane. I counted. I have told the Ferry lane boats what I did, and one of them is still not speaking to me.', 'Keep them lit.', { lamp: 'thanked' }],
    [CR, 'Pilot, the lamps are lit all the way down the long lane. I counted. I thought you would want to know, having flown it.', 'Keep them lit.', { not: { lamp: ['relit', 'thanked'] } }],
    [IV, 'You know the lanes now. Somebody will want you on them. Odessa will call. Answer.', 'I will.']],
  ask: ['Wedge Antlers', 'The table wants one last thing from you, since you are the only one who went to all five. What do we call what we have got?'],
  endings: {
    charter: ['The Common Passage Charter', 'One promise, signed by several, watched by turns', 'It is signed by those who would sign, and it binds nobody else. Every landing now takes a little longer, because somebody has to look at it. On Kharuun they call it the Slow Door. They mean it kindly, most days.'],
    tables: ['Five Local Tables', 'No centre. Five worlds that agree to read each other’s receipts', 'There is no office, no seal and no Comptroller. There are ten separate agreements, and they do not quite match. When two of them disagree, somebody has to fly there and talk. It turns out that this is what was missing.'],
    service: ['The Bounded Service Compact', 'A year of guaranteed landings, and then ask again', 'It covers passage, water and repair, and it covers them for one year. The date is painted on every arrivals board in letters as high as the desk. Already people have started arguing about it. That was the idea.'],
    stewards: ['The Renewed Stewardship', 'A house of good name keeps the watch, and can be dismissed', 'The berths are repaired within the month. The lamps are new. There is a small crest on every one of them, and a public book beside it where anybody may write a complaint. On the first day, somebody writes that the crest is too big.'],
    open: ['Unratified, but Open', 'Nothing agreed. The door stays open anyway', 'The table rises without a name for it. The refusals are written down, with reasons, and a date to sit again. That night three ships land at Halden without papers in order, and three desks let them in. Nobody signed anything. They just looked up.'],
  },
  // each ending, and somebody who is not sure about it
  close: {
    charter: [[H, 'It is a proper promise, and it will want feeding, like anything proper. The first time it is inconvenient, I want to see who is still holding their end. I will be holding mine, and looking.', 'So will I.']],
    tables: [[M, 'Ten agreements. I have drawn them out, and they look like something a child does with string. If a small world is left out of one, nobody in particular will have done it. I shall go round and ask. I have the time, and a pencil.', 'Keep the pencil.']],
    service: [[A, 'One year. We have never done anything for one year. The House thinks in portraits, but I observe that everyone has been unusually polite since the date went up.', 'It may even last.']],
    stewards: [[T, 'They will do it well. I shall read the complaints book every month, and I shall grow anxious in the month when there are none.', 'Write that in it.']],
    open: [[S, 'You have no treaty, no fund and no office. By every rule I know, the grain ought to have stopped on Tuesday. I went down to look. It had not. I am too old to find that reassuring, but I did stay for some time.', 'Look again next Tuesday.']],
  },
  last: [
    [S, 'I have been to see Berth 6. They are leaving the tree. I have begun on the other eleven thousand. The first was a grain ship, and she is a restaurant now. They gave me lunch.', [
      ['Only ten thousand nine hundred and ninety-nine to go.'],
      ['And if one of them does not end so well?', 'Some will not. I have bought a notebook. I think it is the only honest thing I have ever bought.', 'Then start with the next one.']]],
    [B, 'We sail in the spring. Same run, five stops. This time I am going to make every one of them come outside and wave.', 'I will wave.']],
};
export const LOG = {
  cv_arrivals: 'Five ports each closed the file on 212 people so as not to have to decide about them, and you carried the satchel that shut it. Kip Vaylen’s tender recording proves they were alive when it was sent. Next lead: Warden Roun at Ashwater, Kharuun.',
  cv_kharuun: 'Warden Roun withdrew the false receipt after the Ashwater water allocation. The ship continued toward Elyndra; Crownwater may have recorded its passage.',
  cv_elyndra: 'Crownwater corrected its arrival entry. The tide buoy recorded a full roll call and a bearing toward Habes. Its missing twelve seconds remain unexplained.',
  cv_chandra: 'Votive Capital withdrew its false arrival after hearing the ward residents. The New Hope’s passengers had been counted toward a relief vote without their consent.',
  cv_habes: 'House Tessivar withdrew its claimed welcome. The pilots’ account of the Lantern Drift and Crownwater’s flight record point to the ship’s hiding place.',
  cv_margin: 'Found the New Hope in the Lantern Drift. Its roll had grown from 212 to 213 with the Annick baby; no passenger had died. The ports must still agree a safe route home.',
  cv_table: 'Five delegates met at Zenith to negotiate passage, shared records and oversight. Comptroller Solo reopened the voyage. The New Hope still needs an escort into Halden.',
  cv_lane: 'The New Hope finally landed at Halden Terrace. Kip returned to Odessa and the five worlds’ decisions remain on record.',
};
// Follow-through for the two later picks; a save from before them has neither and notes nothing
export const PICK_LOG = {
  lamp: { relit: 'Corrin Rael left the Ferry lane dark for one night to light the way to the New Hope. You saw it relit before anything else.', thanked: 'Corrin Rael left the Ferry lane dark for one night to light the way to the New Hope. You thanked him: it found them.' },
  sceld: { thanked: 'Marshal Sceld offered beds for all 213 and asked whether the tape kept turning. You thanked her.', refused: 'Marshal Sceld offered beds for all 213 and asked whether the tape kept turning. You turned the beds down.' },
};
export const CODEX_ROWS = [
  { id: 'cv_margin', cat: 'places', title: 'The New Hope', text: 'A relief ship that arrived at five worlds in a single week, according to five worlds. Its passengers were not consulted.' },
  { id: 'cv_settling', cat: 'factions', title: 'Mas Eyesley', text: 'A clearing house. It closes disputed deliveries so that trade can go on. Eleven thousand closed, none reopened. Visitors may read any file. Most of them are one page.' },
];
// What people in the city say once it is over; the first that is true of this playthrough
export const AFTER = {
  odessa: [
    ['He’s asked for the warm boat’s drawings. Says thirty people got off a ship alive in it, and he wants to know why it pulls left. I’ve never been so proud. Don’t tell him.', { rescue: 'berth' }],
    ['He’s reorganised my spanners. By size. They used to be sorted by temperament.']],
  quellan: [
    ['My appointment has been brought forward. The Assembly will hear Kharuun as a signatory. I have had to throw away four years of excellent bitterness and write something useful.', { signs: 'kharuun' }],
    ['My appointment has been brought forward. Four years to the day. Ashwater would not sign, and so now they are curious about us. I ought to have tried refusing them years ago.']],
  anwe: [
    ['A clerk came in and corrected her own entry this morning. In front of the queue. She said that somebody at Arrivals had done it and was still alive. I gave her form one.', { witness: 'public' }],
    ['Form one has been used again. I have had to print more. I cannot describe how it feels.']],
};

// After the ending: what each decision came to, in the words of whoever had to live with it. One letter per decision
export const LETTERS = {
  rescue: {
    berth: [B, 'The thirty are mending. The nurse on Chandra has their names pinned up by the kettle, all thirty, spelled right. I went to see. I had thought I would have to argue for that.', [
      ['Give them my best.', 'They will ask what your worst is like. They are feeling much better.', 'Safe sailing.'],
      ['Did the desks call it progress?', 'Two did. The third sent a clerk to ask how the other hundred and eighty-three were. I nearly fell over. I made him tea.', 'Safe sailing.']]],
    hold: [B, 'We lost nobody. I have written that sentence four times to see whether it changes. Thirty people were ill on my ship because they voted to be, and they would like you to know they would vote again.', [
      ['I believe it.', 'So do I. I have asked them not to tell me again.', 'Safe sailing.'],
      ['Would you call that vote again?', 'No. I would ask them one at a time, sitting down, with the door open. I have had some weeks to design it.', 'Safe sailing.']]] },
  kharuun: {
    families: [J, 'We’re in the well book now. Not as guests. There’s a column for people who carry water, and we’re in it, because we do. I was short with a man at the pump on Tuesday. Nobody looked at their feet. He was short with me back.', [
      ['Good column.'],
      ['How is your girl?', 'She’s told everybody the ship was for us. I’ve stopped correcting her. I’ve seen the note.', 'She was right.']]],
    cistern: [H, 'The cistern runs clear. Blolo’s people drink from it like everybody else, one cup behind everybody else. I notice it every morning. I am working on the cup.', [
      ['Keep noticing.'],
      ['Noticing does not fill it.', 'No. I have put them on the agenda. It is a long agenda, and I have moved them up it with my own thumb.', 'Keep your thumb there.']]] },
  elyndra: {
    sealed: [T, 'I published the correction, and beside it a line saying what I had left out and why. Two colleagues have resigned over it. Nine have asked how to do the same.', [
      ['Nine is a start.', 'It is also what frightens me. I have asked all nine what date they would put on it. Three of them had not thought of a date.', 'Then ask them again.'],
      ['Were the two who resigned wrong?', 'I do not think so. I wrote to say that. One of them wrote back to correct my punctuation, which I have decided to take as warmth.', 'It sounds like warmth.']]],
    open: [T, 'Every figure is public. Somebody used one to find her, and you were there. I have not decided whether that makes me right or only lucky. I have published that too.', [
      ['Of course you have.'],
      ['Lucky, I think.', 'Thank you. Everybody else has been kind about it, and it was beginning to interfere with the record.', 'Any time.']]] },
  chandra: {
    voices: [M, 'The ward voted again, with no count to lean on. It took nine hours, and an old man fell asleep on the bell. They voted for the beds by eleven. Nobody was borrowed.', [
      ['Nine hours well spent.'],
      ['What if they had voted the other way?', 'I had my coat on for it. I had worked out what I would say to Hester Noll. I still have it. It is the best thing I have written, and I hope nobody ever reads it.', 'Keep it somewhere safe.']]],
    count: [M, 'The beds are open. The minute beneath the vote says who was counted and never asked. Schoolchildren copy it out for handwriting. I did not plan that part.', [
      ['I like that part.'],
      ['Has anybody aboard asked to be paid back?', 'One man. He would like a bench with a view of the pumps. We had a vote about it. He came, and he voted against the bench. He said it was a matter of principle.', 'Build him the bench.']]] },
  habes: {
    crest: [A, 'The House has hung a picture of its launch in the lane. It is a flattering picture. I had the painter put your Kestrel in the corner. He charged extra, and this time I read the bill.', [
      ['Frame it.'],
      ['Were they made to be grateful?', 'There was to be a luncheon. I mislaid the invitations. I have never mislaid anything before, and it was remarked upon, and I find that I slept very well.', 'Mislay the next one, too.']]],
    plain: [A, 'A lady asked me who sent the bread. I said I could not say. She said that she had heard it was good bread. In this town, that is very nearly a revolution.', [
      ['Nearly.'],
      ['Are you still in your place?', 'I am, to my surprise. It appears that nobody could dismiss me without saying what for.', 'Long may it last.']]] },
  lamp: {
    relit: [CR, 'I have started a book. Every time I move a lamp I write who I asked. The first page has one entry and it says nobody, with your name under it as the person who made me look.', [
      ['Keep writing.', 'I will. I am finding that I move fewer lamps.', 'Good.']]],
    thanked: [CR, 'You thanked me, and I have been living on it. Seventeen boats; sixteen were decent about it. The seventeenth had a sick child aboard and had waited for daylight. The child is well. I check.', [
      ['I am glad.', 'So am I. I would do it again. I wanted you to have that from me and not from somebody else.', 'I hear you.']]] },
  sceld: {
    thanked: [OS, 'Some of your passengers have written to ask about the beds. I answer each of them myself. I have not pressed anyone. I have noted which of them cannot leave things behind.', [
      ['Why note that?', 'It is what I study. You would be surprised what people will stay for.', 'Would I?']]],
    refused: [OS, 'The beds are still made. I mention it only because I said I would keep them, and I do what I say.', [
      ['I believe you.', 'You should. It is the most inconvenient thing about me.', 'Goodbye, Marshal.']]] },
  varrow: {
    spared: [V, 'I got the seal looked at. Turns out I like flying toward people. It pays terribly. If you ever hear something behind you and it’s me, wave.', [
      ['I will wave.'],
      ['Have you spoken to Captain Lore?', 'She came and found me. She said “Thank you for the bread,” and then she said the other thing. In that order. I’d been hoping for one or the other.', 'It had to be both.']]],
    driven: [V, 'You put a burst across my nose. I’ve been telling everyone it was four ships. I’m off salvage for a while. Don’t read anything into it.', [
      ['Four ships. Understood.'],
      ['I did not know about the bread.', 'No. I could’ve said. I had my hand on the radio and I thought, a man like me, who’d believe it? So that’s the two of us.', 'That is the two of us.']]] },
};
