// Veyra's deeds and the words for them: data over the records the game already keeps. No canon secrets here.
import { registerDeeds, recorded } from './deeds.js';

const PLACES = { halden: 'Halden', glass: 'the Glass Market', canopy: 'the Canopy', sump: 'the Sump', anchorage: 'the Anchorage', foundry: 'the Foundry', pier: 'the Pier', collegium: 'the Collegium', keelside: 'Keelside' };
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const veyra = (id, title, o) => ({ id, world: 'veyra', title, ...o });

// how a warrant ended, by district (each district posts one person)
const WARRANT = {
  force: ['took a warrant target in by force', 'Heard you brought your warrant in the hard way. Please do not do it near the glassware.', 'That is the warrant pilot. Walk wide.'],
  talk: ['talked a warrant target into coming quietly', 'They say your warrant walked in on their own feet. Saves me sweeping up.', 'You talked them in. Nobody lost a window.'],
  bribe: ['took a warrant target\'s money and walked away', 'Somebody paid not to be found. Cash up front at this counter, if it is all the same.', 'I heard your price. I will remember it if I ever need it.'],
  pay: ['settled a warrant target\'s debt and walked them in', 'You paid what somebody else owed. Do not let that get around, you will be mobbed.', 'You paid their way. Not many would.'],
};
// choices made in street encounters that leave a mark
export const STREET = {
  'wallet:returned': ['returned a fat wallet', 'The wallet went home, I hear. I am trying to believe it.', 'You gave the wallet back. My cousin still cannot talk about it.'],
  'wallet:kept': ['kept a dropped wallet', 'Keep your hands where the till can see them.', 'Finders keepers, is it. I will mind my pockets.'],
  'informer:kindling': ['took an informer\'s list to the Kindling', 'A list of names went to the right people. Sit, there is tea.', 'My neighbour was on that list. She sleeps at home again.'],
  'informer:sold': ['sold an informer\'s list to the Dominion', 'I sell to anyone. I do not sell anyone.', 'You sold names. I have one of those.'],
  'informer:wiped': ['wiped an informer\'s list', 'A slate full of names, gone blank. Terrible for business. Good.', 'No list, no knock on the door. Thank you.'],
  'toll:paid': ['paid a family\'s way past a toll', 'You paid the gangway for that family. The collectors are still laughing.', 'You paid for them when they could not.'],
  'toll:cleared': ['cleared the toll collectors off a gangway', 'No more toll on the gangway. My deliveries thank you.', 'We walk our own street again.'],
  'toll:shared': ['took a share of a gangway toll', 'What is your cut of my counter, then?', 'You took a share. We paid it.'],
};
const QUESTS = {
  'heist:burned': ['burned the ledgers', ['trader'], 'A lot of debts went up in smoke. Mine among them, I am told.'],
  'heist:sold': ['sold the ledgers', ['moth', 'trader'], 'Somebody sold the ledgers. Somebody can buy their own drinks.'],
  'rescue:den': ['backed the den against the house', ['lusk'], 'You chose a side below. The other side has a long memory and short arms.'],
  'rescue:seed': ['let the house keep its hold', ['moth', 'vessa'], 'Saltroot has a price again. Yours was part of it.'],
  'investigation:exposed': ['exposed the watered medicine', ['ngozi'], 'Clean medgel at the exchange. I check the seals twice now.'],
  'investigation:covered': ['covered up the watered medicine', ['ngozi'], 'I have started tasting my own medicine. Ask me why.'],
  'escort:market': ['sent the relief cargo to market', ['ngozi', 'cobb'], 'Cheap saltroot this week. I do not ask who went without.'],
  'escort:hungry': ['took the relief cargo to the hungry', ['moth', 'vessa'], 'People ate because of you. Some of them are customers.'],
  'rivalry:humbled': ['humbled your rival', ['cobb'], 'Your rival is drinking somewhere quieter these days.'],
  'rivalry:partner': ['went into partnership with your rival', ['cobb'], 'You two on one side. I am nervous and impressed.'],
  'rivalry:spared': ['spared your rival', ['cobb'], 'You let them walk. They tell it better than you would.'],
};
const ENDINGS = { council: 'a council', command: 'a command', accord: 'an accord' };

registerDeeds(flags => {
  const out = [];
  for (const [place, name] of Object.entries(PLACES)) {
    if (((flags.posts?.[place] | 0) & 7) === 7) out.push(veyra('freed.' + place, `You cleared the Dominion posts in ${name}.`, { place, rank: 3,
      counter: `No checkpoint between my stock and my door. I know who to thank.`, street: `You are the one who took the posts down. I slept through a whole night.` }));
    if (flags.turf?.held?.[place] > 0) out.push(veyra('held.' + place, `You held ${name} when the Dominion came back.`, { place, rank: 4,
      counter: `They came back for this street and you were standing in it.`, street: `I watched you hold the line. My children watched too.` }));
    const w = recorded('warrant.' + place, flags), lines = WARRANT[w?.value];
    if (lines) out.push(veyra('warrant.' + place, `In ${name} you ${lines[0]}.`, { place, rank: 2, counter: lines[1], street: lines[2] }));
  }
  for (const [key, lines] of Object.entries(STREET)) {
    const [kind, value] = key.split(':'), r = recorded('enc.' + kind, flags);
    if (r?.value === value) out.push(veyra('enc.' + kind, `You ${lines[0]}.`, { place: r.place, rank: 1, counter: lines[1], street: lines[2] }));
  }
  for (const [key, [did, about, line]] of Object.entries(QUESTS)) {
    const [kind, value] = key.split(':');
    if (flags.quests?.[kind] === value) out.push(veyra('quest.' + kind, `You ${did}.`, { place: 'nowhere', about, rank: 3, counter: line }));
  }
  const kin = plain(flags.arc?.kin) ? flags.arc.kin.end : null;
  if (ENDINGS[kin]) out.push(veyra('kindling', `After the raid, the Kindling is led by ${ENDINGS[kin]}.`, { place: 'halden', rank: 3,
    counter: `The Kindling settled on ${ENDINGS[kin]}. Your name came up, not always politely.`, street: `${ENDINGS[kin][0].toUpperCase() + ENDINGS[kin].slice(1)}, they say. You had a hand in that.` }));
  if (flags.arena?.cleared?.some?.(n => n > 0)) out.push(veyra('pit', 'You have won in the breakers\' pit.', { place: 'keelside', rank: 1,
    counter: `Pit winner. I will not be haggling loudly.`, street: `I had money on you. For once it was the right call.` }));
  return out;
});
