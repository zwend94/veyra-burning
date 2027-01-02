// Original City Beneath dialogue. This module reads existing underground
// decisions only; it does not create story flags, grant rewards or gate routes.
const pick = (record, key, values, fallback) => Object.hasOwn(values, record?.[key]) ? values[record[key]] : fallback;

export function undergroundVoice(record, scene) {
  const u = record || {};
  switch (scene) {
    case 'tallant': return pick(u, 'leadsFirst', {
      hand: 'Tarrow handed you a bill, not an apology. Put his ledger beside these lamp tags. Where the names stop, the pump logs carry on. Read all three at Culvert Cross; I need something a lamp fitter can check.',
      choir: 'Saffi kept the ledger where people could hear it read. Now put it beside these lamp tags. Where the names stop, the pump logs carry on. Read all three at Culvert Cross; I need something a lamp fitter can check.',
    }, 'Put both ledgers beside these lamp tags. Where the names stop, the pump logs carry on. Read all three at Culvert Cross; I need something a lamp fitter can check.');
    case 'hand-parley': return pick(u, 'witness', {
      sprat: 'Your young witness knows the waterline better than my clerks. I still have to keep the cage open. If the Floor cannot hold the crossing, I can. We must be honest about what that costs.',
      records: 'You brought the papers without a young witness. Fine. My people know what the crossing costs. If the Floor cannot keep it open, I can, and I will name the price.',
    }, 'A lift is a border. If the Floor cannot keep the cage open, I can. I will name the price in the hearing.');
    case 'choir-parley': return pick(u, 'witness', {
      sprat: 'Sprat knows who waits at the lower cage. Hear them before anyone sells that crossing. The Hall cannot become a toll booth.',
      records: 'A witness can withhold a name and still be heard. Bring the numbers, then let the people who use the cage speak for themselves. The Hall cannot become a toll booth.',
    }, 'Hear the people who wait at the lower cage. The Hall cannot become a toll booth.');
    case 'annex-choice': return pick(u, 'parley', {
      floor: 'The public list is with the Floor. Let us not turn a rescue into another disappearance. The service aisle needs a quiet alarm; signed papers still need tolerance or cover; the intake has guards.',
      syndicate: 'Lusk sold you Brass Hand cover. That makes signed relief papers possible even with bad Dominion standing. The service aisle still needs a quiet alarm, and the intake still has guards.',
      kindling: 'Tace promised tools, not the Dominion stamp. The service aisle needs a quiet alarm; the signed papers still need tolerance or cover; the intake has guards.',
    }, 'There is a service aisle, signed relief papers if tolerance or cover permits, and a guarded intake. Which route do you accept?');
    case 'venn-evidence': return pick(u, 'evidence', {
      schedule: 'You brought the damper schedule, not the subject register. The times prove when the room was marked in use. They do not tell us who was in it or whether the door was open. That is why I kept separate records, although the office asked for only one.',
      subjects: 'You brought the subjects’ list. The names help a willing household locate its own record; they are not permission to publish everyone’s. I signed those forms as volunteers. I never wrote down what the alternative to signing was.',
      staff: 'You brought the staff roster. It identifies who signed in an office, not who gave every order. It includes my signature, which does not excuse me. I signed the forms as volunteers without recording what refusal would have cost.',
    }, 'The file says volunteers. A name, a room, a ration and a doctor. I recorded the signature, and not the alternative to signing.');
    case 'venn-followup': return pick(u, 'evidence', {
      schedule: 'Ask the lamp crews to compare their shift readings with these times. I recorded the signature, not the alternative to signing; the schedule cannot answer that for us.',
      subjects: 'Keep the names with the people concerned. A private witness can correct an entry without putting another household at risk. I recorded the signature, not the alternative to signing.',
      staff: 'A clerk can identify a signature and still dispute what was asked of her. Bring the roster to a hearing, not as a verdict. I recorded the signature, not the alternative to signing.',
    }, 'I should have recorded that choice. I recorded the signature. The reports do not have a field for the street.');
    case 'hessel-custody': return pick(u, 'venn', {
      release: 'Venn can tell a hearing what she signed. The echo is a separate record. Do not use one account to put words into the other. Walk the hall and come back.',
      detain: 'You held the archivist for a hearing. The echo cannot be ordered to support a future witness. Walk the hall and come back.',
    }, 'A human witness and a hall record are different things. Walk the hall and come back. The echo cannot decide who was right.');
    case 'pillar-choice': return pick(u, 'hearing', {
      share: 'The Floor can hear the method now. A copy is not a watch rota. Who takes the cold shift beside the feed when everyone else goes home?',
      seal: 'Hessel kept the method sealed. Somebody still has to take the cold shift beside the feed when everyone else goes home. Who answers for that watch?',
      sell: 'The broker can bargain with the method. The feed is still beside our beds. Who answers to the lamp crews when the watch changes?',
    }, 'Somebody has to guard a feed beside our beds. I want to know who answers to the lamp crews when the watch changes.');
    case 'lusk-vote': return pick(u, 'pillar', {
      floor: 'The Floor has the watch. The Hand is asking what its cover and crossings were worth. Let the meeting settle the public terms without selling another witness.',
      kindling: 'Tace has the watch. The Hand is asking what its crossings were worth. Let the meeting settle the public terms without selling another witness.',
      syndicate: 'The Hand has the watch. The Choir will ask who can hear the account without paying for a crossing. Let the meeting settle the public terms without selling another witness.',
    }, 'The Hand has called its debts. The Choir wants the notes copied. Let the meeting settle the terms without selling another witness.');
    case 'tallant-vote': return pick(u, 'witness', {
      sprat: 'Sprat helped name the missing. That does not make their whole family public property. These are the names people want read, not every name I have.',
      records: 'You kept Sprat out of the hearing. That does not turn the papers into consent. These are the names people want read, not every name I have.',
    }, 'These are the names people want read, not every name I have. A ledger is not a license to read it aloud.');
    case 'vessa-vote': return pick(u, 'dannet', {
      named: 'Dannet spoke in his own name. I put down what he said, not what anyone wanted him to say. The vote is on the page where the Floor can read it.',
      protected: 'The testimony is on the page without the lamp fitter’s name. I kept the protected line separate from the public vote. Keeping the name private did not remove the testimony from the record.',
    }, 'The vote is on the page where the Floor can read it. Someone who did not speak is still entitled to a place.');
    case 'lift-decision': return pick(u, 'spratWitness', {
      kept: 'The lookout brought the warning in time. That help was freely given; keeping the lift clear is a different promise. Who can use it after the last crew reaches home?',
      released: 'Sprat kept the page without owing us a watch. The last crew got through. Keeping the lift clear is a different promise. Who can use it tomorrow?',
    }, 'The last crew got through. Keeping the lift clear is a different promise. Who will be able to use it tomorrow?');
    case 'damper-decision': return pick(u, 'lift', {
      hold: 'You kept the lift public. Sound the hall and the damper dies, but water reaches the Footings. License it under public eyes and the listening chamber stays sealed. Or cut the supply link and accept the Syndicate border.',
      isolate: 'You isolated the Works feed, keeping local exits. Sound the hall and water reaches the Footings. A public license keeps the chamber sealed. Cut the supply link and accept the Syndicate border: that follows the separation you chose.',
      yield: 'You negotiated last passage for the crew. A supervised license follows that bargain, or you can sound the hall knowing the Footings take the water. Cutting the supply link leaves the Floor under the Syndicate border.',
    }, 'Sound the hall and the damper dies, but the Footings take the water. License it under the Floor’s eyes and the listening chamber stays sealed. Or cut the supply link and let the Floor stand apart under the Syndicate’s border.');
    case 'vessa-final': return pick(u, 'dannet', {
      named: 'Dannet’s own words stay beside the decision. People may dispute the decision, but they cannot take his words away.',
      protected: 'The decision is public. The witness’s name is not. I will keep that boundary even when somebody comes to argue.',
    }, 'I have put the decision beside the names. Someone will come back to argue. Good. There are people left to come back.');
    case 'sprat-page': return pick(u, 'witness', {
      sprat: 'I helped read the ledgers. That did not put me on your payroll, or give Tallant my mother’s name to use. Let me see the page before anyone else decides.',
    }, 'The tram tag has my mother’s name. The lift ledger has mine. Tallant is about to staple them together. I would like to see what he is stapling.');
    default: return null;
  }
}

const RETURN = Object.freeze({
  bell: Object.freeze({
    vessa: 'The damper is gone. I am keeping the missing names separate from the flood tallies. One loss must not be used to hide another.',
    dessa: 'The water came up to the lamp cages. The crews talk about a new watch at every shift. Destroying the Works did not finish their work.',
    sprat: 'The bell carries a long way down here. A lamp fitter told me the water was up again. That is not a story I want somebody to write in my place.',
    lusk: 'You ended a source of business. Every lift crew still needs oil and a way out, and they know exactly who will offer them terms.',
  }),
  treaty: Object.freeze({
    vessa: 'The Floor has a seat in the count. I keep the license and the public vote together; the witness names remain whatever their owners permitted.',
    dessa: 'They have to read the Floor seat into the record every time the damper moves. My crew listens for the turn at each watch.',
    sprat: 'A hearing has a chair for people down here now. I want the person in it to ask the people who use the cage, not just the person who owns it.',
    lusk: 'Public oversight is a term of trade now, not a favor. I expect everyone to remember what each signature buys.',
  }),
  floor: Object.freeze({
    vessa: 'The Floor made its own count. Paying to cross a border must not become paying to be counted. I keep the two lists separate.',
    dessa: 'Local exits still run. The Hand keeps the border, not my responsibility to the next lamp crew. We have plenty to disagree about.',
    sprat: 'The old lift still runs if you know who to ask. I know people on both sides. I hope the toll clerk learns their names too.',
    lusk: 'The Syndicate holds the crossing as promised. The Floor stands apart. I will hear any argument about the price at my own table.',
  }),
});

export function undergroundGreeting(record, contact) {
  if (record?.ch !== 12 || !Object.hasOwn(RETURN, record.ending)) return null;
  const lines = RETURN[record.ending];
  if (!Object.hasOwn(lines, contact)) return null;
  // No page disclosure or new promise on legacy saves that lack this choice.
  if (contact === 'sprat' && record.spratWitness === 'released') return lines[contact] + ' I kept my page, and I do not owe anyone a lookout shift.';
  if (contact === 'sprat' && record.spratWitness === 'kept') return lines[contact] + ' I helped on my own terms, and I still choose when I help.';
  return lines[contact];
}
