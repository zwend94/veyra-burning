// What Votive's people say when you stop and talk to them. Lines follow the
// saved record: the hearing, the pumps, the two personal accounts and how far
// each person trusts you. Logic and text only.
import { stage } from './relations.js';
import { cleanDelivery, threadOf, trusts } from './chandra-story-state.js';

const f = flags => (flags?.chandra && typeof flags.chandra === 'object' ? flags.chandra : {});
const delivery = flags => cleanDelivery(f(flags).delivery);
const vote = flags => (flags?.sevenbridge?.step === 2 ? flags.sevenbridge.motion : null);

export const PEOPLE = Object.freeze({
  assembly: { id: 'chandra-mara', first: 'Mara' }, ministry: { id: 'chandra-senn', first: 'Senn' },
  archive: { id: 'chandra-ione', first: 'Ione' }, university: { id: 'chandra-neris', first: 'Neris' },
  embassy: { id: 'chandra-pel', first: 'Pel' }, garden: { id: 'chandra-essa', first: 'Essa' },
  civic: { id: 'chandra-ren', first: 'Ren' }, market: { id: 'chandra-rill', first: 'Rill' },
  residence: { id: 'chandra-tovan', first: 'Tovan' }, lakecrest: { id: 'chandra-sallin', first: 'Sallin' },
  orchard: { id: 'chandra-yven', first: 'Yven' },
});

// How each hearing decision sits with people. Counted once, when it is made.
export const REACTIONS = Object.freeze({
  accept: { assembly: 4 },
  publish: { archive: 8, ministry: 6, embassy: -4, university: 2 },
  mediate: { embassy: 8, university: 4, archive: -4, market: 2 },
  review: { garden: 6, civic: 4, assembly: 2 },
  sunset: { assembly: 6, market: 4, garden: -2 },
  witness: { civic: 8 },
  restore: { assembly: 8, garden: 6, ministry: 4, embassy: 2 },
  commons: { embassy: 10, market: 8, garden: 4, assembly: -2 },
  recover: { ministry: 10, archive: 6, garden: -4, embassy: -4 },
  accept_pumps: { garden: -10, embassy: -6, assembly: -4, market: 4 },
});

// First words: who you are to them, before anything about the case.
const HELLO = {
  assembly: ['“You again, or you for the first time? Either way the bench is free.”', '“Good. Somebody who reads the second page.”', '“Sit. I kept the chair with four legs.”'],
  ministry: ['Senn looks up from a column of figures without losing the place with one finger.', '“Ah. I have stopped pretending to be busy when you come in.”', '“Come in. Shut the door, or do not. I have nothing left to say quietly.”'],
  archive: ['“If it is not catalogued, I have not got it. If it is, do not lick your fingers.”', '“I pulled a file before you asked. Do not make that into anything.”', '“Your request slip is already filled in. All but your conclusion.”'],
  university: ['“Visitor, student or complainant? The chair is the same.”', '“I was hoping somebody would argue with me today.”', '“I have been saving a bad question for you.”'],
  embassy: ['“The envoy is in. The envoy is also tired. You get both.”', '“Friend of the lake households, or close enough. Sit.”', '“My neighbours ask after you. I tell them you have not sold anything yet.”'],
  garden: ['“Mind the low bed. It is the only thing here that grew this season.”', '“You can read the gauge yourself. I trust you with that much.”', '“I was about to walk the waterline. Walk it with me, in your head at least.”'],
  civic: ['“Here to witness, or to be witnessed?”', '“I saved your objection from last time. You did not make one. I left room.”', '“There you are. I disagree with something you are about to do.”'],
  market: ['“Looking is free. Leaning on the cups is not.”', '“The porters say you are all right. They do not say that about weather.”', '“Sit on the crate. It has held better people.”'],
  residence: ['“Stairs are on the left. The left one creaks.”', '“I put the kettle on when I hear your boots.”', '“You look like somebody who has not eaten. I am not asking.”'],
  lakecrest: ['“Welcome to Lakecrest. We are smaller than we argue.”', '“Come and see the garden. It has had a vote of its own.”', '“The residents have stopped asking me who you are.”'],
  orchard: ['“If you stand there you are in my light and my data.”', '“Perfect, hold this. Level. More level.”', '“I have put you in the acknowledgements. Spell your name for nobody.”'],
};
// The line that shows they remember. The newest matter wins.
const REMEMBER = {
  assembly: x => {
    const d = delivery(x), t = threadOf(x, 'mara');
    if (t.at === 3) return t.choice === 'own' ? '“I signed my own name. They have not found a rule against it yet, though two people are looking.”' : '“You read my words as if they were yours. Nobody interrupted. I have been thinking about why.”';
    if (d.outcome) return { restore: '“Their people are on the shore with our inspector. I go down at noon to make sure both are still speaking.”', commons: '“The co-operative met in a porter’s kitchen. They have already overruled the Assembly once. I was delighted.”', recover: '“The money is back. The terraces are brown. I read both figures into the minutes.”', accept: '“The water runs. It runs thin. I will not call that finished, whatever the docket says.”' }[d.outcome];
    if (f(x).step === 9 && d.at === 0) return '“The replacement pumps are on the water. Ask me about them before somebody signs for them unread.”';
    if (d.at > 0 && d.at < 4) return '“Nothing goes in the minutes about those pumps until you bring it to me.”';
    if (f(x).reform === 'review') return '“The review office wants a fourth desk. Oversight has an appetite.”';
    if (f(x).reform === 'sunset') return '“I have the expiry date circled. I circle it again every week, to be sure it is the same week.”';
    return '';
  },
  ministry: x => {
    const t = threadOf(x, 'senn'), d = delivery(x);
    if (t.at === 3) return t.choice === 'open' ? '“I am a free auditor now. The pay is dreadful. I sleep.”' : '“Every payment gets two signatures. The second is from someone who does not like me much. It is ideal.”';
    if (d.outcome === 'recover') return '“Every credit of the second payment, back in the account. I checked it twice. Then a third time, for pleasure.”';
    if (f(x).response === 'publish') return '“My name is in the published record. People read it at me on the tram.”';
    if (f(x).response === 'mediate') return '“The mediators were kind to me. I keep waiting to find out what that cost.”';
    return '';
  },
  archive: x => {
    if (threadOf(x, 'senn').choice === 'open') return '“Senn’s account is filed under Senn’s own name. In thirty years I have had four of those.”';
    if (delivery(x).outcome === 'accept') return '“The pumps were accepted as delivered. I have filed that exactly as written. Including the word accepted.”';
    if (f(x).response === 'publish') return '“Readers keep coming for your receipt. Some of them put it back in the right box.”';
    if (f(x).response === 'mediate') return '“The mediated copy arrived late and whole. Late I can forgive.”';
    return '';
  },
  university: x => {
    if (delivery(x).outcome === 'commons') return '“My students want to study your co-operative. I have asked them to carry a crate first.”';
    if (f(x).immersion?.academy?.choice) return '“We still do not know what the margin means. I have never had a better term.”';
    return f(x).reform ? '“Your recommendation is now an examination question. Nobody has got full marks.”' : '';
  },
  embassy: x => {
    const d = delivery(x);
    if (d.outcome) return { restore: '“My neighbours go down to the shore to watch the vendor work. They take food. It unnerves the vendor.”', commons: '“Tuesday is my night on the pump rota. I am an envoy. I own one pair of bad boots.”', recover: '“I told the households the money came back. They asked me to water the beans with it.”', accept: '“Thin water is water. That is what I was told to say, and I said it, once.”' }[d.outcome];
    return f(x).response === 'mediate' ? '“You gave the households a table to sit at. We have not forgotten the chair.”' : '';
  },
  garden: x => {
    const d = delivery(x);
    if (d.outcome) return { restore: '“Gauge is rising. Slowly, the way true things do.”', commons: '“The porters read the gauge at dawn and argue about the reading. I have never been happier.”', recover: '“Low-water mark, lowest in nine years. It will recover. Say that with me, please.”', accept: '“Two-thirds. I write two-thirds every morning, so nobody can say they forgot.”' }[d.outcome];
    return f(x).reform === 'review' ? '“The reviewers asked for my readings. All of them. I wept a little.”' : '';
  },
  civic: x => {
    if (delivery(x).outcome) return '“I have entered an objection to your pump remedy. It was a fair one. Both of them were.”';
    if (f(x).immersion?.hearing?.choice === 'evening') return '“The late sitting had eleven people and a dog. The dog was not called.”';
    if (vote(x)) return '“Sevenbridge borrowed a stranger to break a tie. I have views. They are written down.”';
    return f(x).step >= 8 ? '“I signed that you made your recommendation honestly. Do not make me regret the adverb.”' : '';
  },
  market: x => {
    if (delivery(x).outcome === 'commons') return '“My cousins have keys to the pump house now. Keys! They carry them on the outside.”';
    if (vote(x)) return { close: '“Lake barges are full of Sevenbridge tile-hands looking for work. We are finding them some.”', hours: '“Sevenbridge sends its tiles at dusk now. The porters have had to learn a new supper.”', keep: '“Filter tiles cost more. I sell them with a straight face.”' }[vote(x)];
    return f(x).immersion?.hearing?.choice ? '“The porters talk about the hearing as if they invented it.”' : '';
  },
  residence: x => {
    if (delivery(x).outcome === 'accept') return '“The top flats fill the bath in the night now, when the pressure is up. I hear every one.”';
    if (delivery(x).outcome) return '“Somebody left a loaf on the stairs with your name on it. The card says pumps.”';
    return f(x).step === 9 ? '“People ask me if you live round here. I tell them it depends who is asking.”' : '';
  },
  lakecrest: x => (f(x).immersion?.culture?.choice ? '“The exhibition came and nobody stole anything. We were almost offended.”' : f(x).liaison === 'done' ? '“Your copy of the reform is on the hall door, under glass, with a thumbprint.”' : ''),
  orchard: x => (delivery(x).outcome ? '“The orchard drinks from the same reservoir. Whatever you did at that landing, the pears know.”' : f(x).liaison === 'done' ? '“Three students have already found an error in the watershed copy. A good one.”' : ''),
};
// Questions. `trust` topics open once they count you as an ally.
const T = (key, t, regard, text, when, trust) => ({ key, t, regard, text, when, trust });
export const TOPICS = {
  assembly: [
    T('about', 'Where did you grow up?', 6, () => '“Under the reservoir, in the low-water wards. You could tell the hour by which taps still ran. I learned to read off a water bill, because it was the only thing in the house with numbers on it.”'),
    T('case', 'What do you think happens next?', 4, x => f(x).step < 4 ? '“Either we show people the receipt or we show them the refund. I have never seen this building manage both on the same day.”' : f(x).step < 9 ? '“The Assembly will adopt something. The question is whether anyone opens it again afterwards.”' : delivery(x).at < 4 ? '“The pumps. Everyone has voted, and not one terrace is wetter for it.”' : '“Another receipt. There is always another receipt.”'),
    T('trust', 'What would you change, if you were not the clerk?', 4, () => '“I would let people speak in their own names without asking a clerk to carry it in. Which is a strange thing for a clerk to want. Do not repeat it where it can be minuted.”', null, true),
  ],
  ministry: [
    T('about', 'Why accounts?', 6, () => '“Because a column either adds or it does not. I liked that. I had not understood that somebody decides what goes into the column.”'),
    T('case', 'How did the second payment get through?', 4, x => f(x).step < 2 ? '“With a countersignature. Mine. Ask me again when you have looked at both slips; I will have found the nerve.”' : '“It arrived at the end of a quarter, marked urgent, for a flood pump. Who holds up a flood pump?”'),
    T('trust', 'Are you all right?', 4, () => '“No one has asked. I have rehearsed an answer for some other question. Give me a moment. No. But I am at my desk, which is where the problem is.”', x => f(x).step >= 3, true),
  ],
  archive: [
    T('about', 'Do you read everything you keep?', 6, () => '“I read the inconvenient pages. The convenient ones have plenty of friends.”'),
    T('case', 'What does the record actually prove?', 4, x => f(x).step < 3 ? '“That two slips exist. Anything past that is somebody’s opinion, and I do not file those.”' : '“A signature, a date and an undeclared family interest. It proves what it proves. People keep asking it to do more, and it keeps declining.”'),
    T('trust', 'Has anyone asked you to lose a file?', 4, () => '“Twice. Once politely. I catalogued the polite request.”', null, true),
  ],
  university: [
    T('about', 'What do you actually teach?', 6, () => '“How to be wrong in public and survive it. The syllabus calls it civic method.”'),
    T('case', 'Where would you push on my reasoning?', 4, x => f(x).response === 'publish' ? '“You trusted strangers to read carefully. Sometimes they will. What is your plan for the other times?”' : f(x).response === 'mediate' ? '“You trusted a room to stay honest with the door shut. Who holds the key to the minutes?”' : '“You have not decided anything yet. It is the only time you will be beyond criticism. Enjoy it.”'),
    T('trust', 'Did you ever lose a case you should have won?', 4, () => '“A student of mine did. They had the proof and no room to be heard in. I teach about rooms now.”', null, true),
  ],
  embassy: [
    T('about', 'Who are you really speaking for?', 6, () => '“Four hundred households above the lake. They disagree about everything except that someone should go and say so. I drew the short straw, twice.”'),
    T('case', 'What do the households want?', 4, x => delivery(x).at === 4 ? '“To stop needing an envoy. Failing that, water on the top terraces.”' : '“Not a culprit. A pump. If you can get both, bring both; if you can get one, you know which.”'),
    T('trust', 'Is it hard, going home without an answer?', 4, () => '“The first question is at the tram stop. I have learned to get off one early and walk.”', null, true),
  ],
  garden: [
    T('about', 'How long have you watched the reservoir?', 6, () => '“Twenty-two seasons. The water has been wrong about me more often than I have been wrong about it.”'),
    T('case', 'Is the emergency reserve really that thin?', 4, () => '“Thin, and honest. One failed pump in a dry month and the top terraces queue with buckets. I have the photographs of the last time. Nobody likes them.”'),
    T('trust', 'What frightens you?', 4, () => '“Not drought. Drought announces itself. A pump that runs, just, and lets everyone believe there is time.”', null, true),
  ],
  civic: [
    T('about', 'Why be a witness?', 6, () => '“Somebody once told the Assembly I had agreed with them. I had not. I have been in this chair since to stop it happening to anyone else.”'),
    T('case', 'What is your objection today?', 4, x => f(x).reform === 'review' ? '“Who reviews the reviewers. It is an old objection. It keeps being right.”' : f(x).reform === 'sunset' ? '“A date is not a safeguard. It is a day on which somebody has to be paying attention.”' : '“That we are all in such a hurry to be finished.”'),
    T('trust', 'Do you ever agree with anyone?', 4, () => '“Often. It does not take up much room in the minutes.”', null, true),
  ],
  market: [
    T('about', 'How is business?', 6, () => '“Cups sell. Cups break. It is the one honest economy on this planet.”'),
    T('case', 'What are the porters saying?', 4, x => delivery(x).at === 1 ? '“That nine crates is a lot of word for what came off that barge. Ask me for their count and I will send somebody.”' : '“That hearings are at noon and barges are at dawn, and whoever planned that was asleep for both.”'),
    T('trust', 'Who do the porters trust?', 4, () => '“Whoever lifts the other end. You would be surprised how far up the Assembly you can get without meeting one.”', null, true),
  ],
  residence: [
    T('about', 'Have you looked after this building long?', 6, () => '“Long enough to know the pipes by voice. That one says it is Tuesday. That one says it needs a washer.”'),
    T('case', 'What do the residents make of it all?', 4, x => f(x).step < 9 ? '“They ask if the water will change. Nobody has asked them anything else.”' : '“They have taken sides, and then borrowed sugar from the other side. It will be fine.”'),
    T('trust', 'What do you hear at night?', 4, () => '“The pumps. When one labours, the whole stair knows before the Assembly does. Old building, honest building.”', null, true),
  ],
  lakecrest: [
    T('about', 'What is it like, being the delegate?', 6, () => '“People bring me their fence disputes and call it diplomacy. Some days it is.”'),
    T('case', 'Does Votive listen to Lakecrest?', 4, () => '“When we send a copy, not a complaint. Paper with a receipt on it gets upstairs.”'),
  ],
  orchard: [
    T('about', 'What are you studying?', 6, () => '“Why one row of pears does well on bad water. If it is the pears, wonderful. If it is my measurements, I will never speak of it.”'),
    T('case', 'Can the annex check the public figures?', 4, () => '“We already are. Students will do anything to prove an official wrong. I find that renewable.”'),
  ],
};

export const tier = (site, flags) => { const s = stage(PEOPLE[site].id, flags); return s === 'friend' || s === 'confidant' ? 2 : s === 'ally' ? 1 : 0; };
export function greeting(site, flags) {
  const q = PEOPLE[site];
  if (!q) return '';
  const cold = stage(q.id, flags) === 'estranged' ? q.first + ' answers the greeting and nothing more.' : HELLO[site][tier(site, flags)];
  return [cold, REMEMBER[site]?.(flags)].filter(Boolean).join(' ');
}
export function topics(site, flags) {
  if (!PEOPLE[site]) return [];
  return TOPICS[site].filter(q => (!q.when || q.when(flags)) && (!q.trust || trusts(PEOPLE[site].id, flags)));
}
// Neris's asides while they are your field adviser.
export function adviser(flags, moment) {
  if (f(flags).adviser !== true) return '';
  const line = {
    landing: 'Look before you conclude. Each check answers one question and no other.',
    hearing: 'Stade will answer what you ask. Ask what only an honest vendor could answer.',
    remedy: 'There is no clean one here. Decide who you are prepared to disappoint, and tell them yourself.',
    senn: 'An account under one’s own name costs more than a confession. Let Senn choose knowing that.',
    mara: 'Protection and a voice are not the same gift. Ask Mara which is wanted.',
  }[moment];
  return line ? `\n\nNeris, at your shoulder: “${line}”` : '';
}
