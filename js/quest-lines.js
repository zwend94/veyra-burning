// Quest dialogue: who gives each side quest, what they say when offering it or afterwards, and Vantry's later voice.
// Text only. quests.js keeps the outcomes, triggers and rewards; keys and identifiers here are what its logic reads.

// name, title, home, story-stage chat: newcomer, joined, deep in, after the win. These three have no body: they are voices.
export const NPC = {
  rilla: ['Rilla Vantry', 'Courier, self-described best', 'glass', 'Oh, were you wanting that job? Sorry. It has been delivered.', 'Amber pilot. Does the colour make you slower, or is that natural?', 'Everyone is shooting at everyone. My rates have never been better.', 'Peace is terrible for couriers. People walk places.'],
  anse: ['Teodor Anse', 'Clinic orderly', 'canopy', 'The dispensary is closed. It is closed even when it is open.', 'I don\'t ask who got hurt, or how. I count what\'s left.', 'We are short of everything except patients.', 'First quiet week in years. I counted the shelves twice for pleasure.'],
  prale: ['Assessor Prale', 'Dominion assessor', 'court', 'Everything you own is a number. I merely find out which.', 'Kindling property is Dominion property with a delay.', 'My ledgers are the only honest thing in this city. That is why they are locked.', 'I have been reassigned. To what, nobody has assessed.'],
};

// the giver, once it is over: [button, line, reply] by outcome
export const AFTER = {
  heist: ['lusk', 'Corvina Lusk', {
    burned: ['About those ledgers', 'You burned a fortune in my own stove. I was warm for a whole minute. I resent it.', 'You looked cosy.'],
    sold: ['How are the ledgers?', 'Earning. Half the city owes me now and the other half is queueing. Prices reflect my joy.', 'So I noticed.'] }],
  rescue: ['ferrin', 'Dob Ferrin', {
    den: ['How is the crew?', 'Dry. Hetty sends a pie. Lusk sends the bill for her cellar, to me, in red.', 'Keep the pie coming.'],
    seed: ['How is the crew?', 'Dry. The seed racks are not. Saltroot will be dear and Pardew says he is sorry about it.', 'He is worth a few roots.'] }],
  investigation: ['marsh', 'Marsh', {
    exposed: ['How is the medgel?', 'Full strength. Ngozi checks the transport wax and the clinic seal separately now, and charges less. The patients do not have to trust a permit ledger to know what they are buying.', 'Good.'],
    covered: ['How is the medgel?', 'Still thin. Still dear. The inspector sees a signed receipt, not a patient waiting for a full dose. You took the fee; I am growing what I can.', 'Wise.'] }],
  escort: ['ngozi', 'Ngozi', {
    market: ['How did the grain sell?', 'Briskly. Cobb and I dropped our saltroot prices, and my margin survived. A rare double.', 'Save me a loaf.'],
    hungry: ['About that grain', 'Gave it away. Gave! The Sump has soup, and Moth and Vessa have dropped their saltroot prices. I need to sit down.', 'You are sitting down.'] }],
  rivalry: ['jinx', 'Jinx', {
    humbled: ['Heard from Vantry?', 'She dropped her coolant run and took up sulking. She is very good at it. Professionally.', 'She will recover.'],
    partner: ['Heard from Vantry?', 'You two share a ledger now. She says you owe her lunch. I have it in writing.', 'I always pay lunch.'],
    spared: ['Heard from Vantry?', 'She told me you could have gloated and did not. She sounded ill about it.', 'Give her my regards.'] }],
};
export const OFFER = {
  quest_heist: ['lusk', 'Anything of the assessor\'s you fancy?', 'His ledgers. Everything he\'s seized, and everyone who owes him. Bring them back and we\'ll talk.'],
  quest_rescue: ['ferrin', 'You look worried. More than usual.', 'My crew are behind the bulkheads, and the water\'s coming in. Hurry. Politely, but hurry.'],
  quest_investigation: ['marsh', 'Something wrong with the clinic?', 'The clinic receives fewer supplies under the Dominion permits, and someone is watering down the medgel that does arrive. Speak to the seller, the carrier and the orderly; inspect the seal before you name anyone. The people in those beds need more than a rumour.'],
  quest_escort: ['ngozi', 'Why the long face?', 'One barge of grain, scrappers on the road to Halden, and a hungry week for the Halden stalls and the Sump kitchens. See it home; decide where it goes with the unloaders.'],
  quest_rivalry: ['jinx', 'Who keeps taking your best runs?', 'Rilla Vantry. Fast, rude, insured. Somebody should settle it, and I\'m only a marshal.'],
};
// Vantry's voice turns up on later work, in a tone set by how it ended
export const RIVAL = {
  humbled: 'Vantry here. Just listening in. Carry on, champion. Mind your paintwork.',
  partner: 'Partner. If there is lunch on this run, half of it is legally mine.',
  spared: 'Vantry. Heard you were working. I\'m not helping. I\'m just nearby, in case.',
};
