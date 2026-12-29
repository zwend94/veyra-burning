// Words for contested districts (js/territory.js). `$` stands for the district's name.

// who speaks for each district that can be fought over. The Court is not one: once its garrison falls it stays fallen
export const KEEPERS = { halden: 'brannik', glass: 'quill', canopy: 'marsh', sump: 'pim', anchorage: null, foundry: null, pier: null, collegium: 'wenna', keelside: 'brisk', ward: 'mirel' };

export const ARRANGEMENTS = {
  watch: { t: 'A neighbourhood watch', note: 'Smaller counterattacks and more warning. Two of them keep a lamp out', set: 'Lamps, whistles and a rota. They will argue about the rota.' },
  market: { t: 'A free market', note: 'Goods there come cheaper. A richer target, and they will know it', set: 'No permits and no queue. Somebody is already selling awnings.' },
  cell: { t: 'A Kindling cell', note: 'Armed people fight beside you. The Dominion takes more interest', set: 'Two rifles and a kettle. The Dominion will hear about the rifles.' },
};

export const WARN = {
  none: '$. Violet coats are forming up outside it. Go and stand with them, or a post goes back to the Dominion.',
  watch: '$. The watch saw violet coats early. There is some time, not a lot of it.',
  market: '$. The Dominion has noticed how well the stalls are doing. They want it back.',
  cell: '$. Somebody asked after our rifles by name. They are coming in force.',
};
export const HELD = 'Held. $ is still ours, and somebody has put the kettle on.';
export const LOST = '$ lost a post. The rest is holding. It can be taken back when you are ready.';

export const OFFICERS = {
  go: { t: 'Let them go', note: 'Calm. They may not hurry back', said: 'I will report heavy resistance. I will report it slowly.' },
  kindling: { t: 'Hand them to the Kindling', note: 'The cells learn when the next one is coming', said: 'You will get nothing from me. Perhaps a timetable.' },
  orders: { t: 'Take their orders sheet', note: 'The next assault here arrives short', said: 'That is classified. It is also wrong about the stairs.' },
};

// what residents say, by what has happened to their street
export const TALK = {
  threat: ['Violet coats on the stairs since first light. Nobody is pretending to shop.', 'They are counting windows. I would like somebody to stop them.'],
  lost: ['The violet is back on one corner. We walk the long way round it.', 'They took a post. Not the street. We are telling each other that.'],
  held: ['You stood there with us. My aunt is still telling it, badly.', 'They came and they went home. I have decided that is normal now.'],
  watch: ['I have the late watch. I brought a whistle and a sandwich.', 'The watch saw a patrol turn round yesterday. They are unbearable about it.'],
  market: ['No permit, no queue. I bought two of something I did not need.', 'Prices are down and tempers are up. That is a market.'],
  cell: ['The cell drills behind the noodle stall. Quietly, for them.', 'There are rifles on our street now. I sleep better and worse.'],
};
export const KEEPER_SAYS = {
  threat: 'They are outside. I have put the good things away. Tell me you are staying.',
  lost: 'We lost a corner. We did not lose the street. Come and get the corner when you can.',
  watch: 'The watch is out. It is mostly retired people with strong opinions.',
  market: 'Trade is good. Too good. People who take things have noticed.',
  cell: 'Your amber friends moved in. They are polite. They eat a lot.',
  held: 'You held it. Sit. Nobody here is going to forget to thank you, so put up with it.',
};
