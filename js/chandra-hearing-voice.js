// Original dialogue for the existing nine-stage Chandra hearing. The native
// campaign remains the sole progression authority; no new choice/state IDs.
const response = f => f?.response === 'publish' ? 'publish' : f?.response === 'mediate' ? 'mediate' : null;
const reform = f => f?.reform === 'review' ? 'review' : f?.reform === 'sunset' ? 'sunset' : null;
const byResponse = (f, publish, mediate, neutral) => response(f) === 'publish' ? publish : response(f) === 'mediate' ? mediate : neutral;
const byReform = (f, review, sunset, neutral) => reform(f) === 'review' ? review : reform(f) === 'sunset' ? sunset : neutral;

export function hearingLine(step, f) {
  switch (step) {
    case 4: if (!response(f)) return null; return byResponse(f,
      'Pel puts a letter beside the copy you published. “The vendor can answer a public receipt, and I expect them to. Four hundred households sent these terms: whatever happens to that account, keep the water coming. My neighbours should not have to depend on the vendor winning an argument.”',
      'Pel smooths the terms for the mediated hearing. “Our households asked for a chair at that table, not a favor from the vendor. Four hundred households helped write this: keep the water coming while the payment is disputed, and put that obligation in the account everyone can read.”',
      'Pel smooths a letter flat. “Four hundred households wrote this. Whatever becomes of the disputed receipt, keep the water coming. Record that obligation separately from the payment claim.”');
    case 5: if (!response(f)) return null; return byResponse(f,
      'Essa points to a low mark on the reservoir gauge. “Those published receipts can be read upstairs in Votive. This needle is the other account. Stop a disputed purchase and the water is still owed. Compare the seasonal readings before anyone claims a public document can fill the reserve.”',
      'Essa taps the gauge until the needle settles. “If a mediated settlement brings the money back, will it leave enough water for the households while the vendor repairs the pumps? That is a different account. Read the seasonal reserve and keep the two records separate.”',
      'Essa taps the gauge. “Stop a disputed purchase and the emergency water is still owed. Compare the seasonal reserve and keep the two records separate.”');
    case 6: if (!response(f)) return null; return byResponse(f,
      'Mara holds up the published receipt. “People can see the payment now. What protects the next one? Independent review checks each emergency purchase, but someone appoints and pays the reviewers. A sunset clause ends the temporary power on a public date, but someone must enforce it. Which obligation should I enter?”',
      'Mara joins the mediated account to the watershed reading. “A settlement can return money without correcting the next emergency purchase. Independent review checks each one, but adds an office that must answer to us. A sunset clause ends the temporary power on a public date, but somebody must act when it expires. Which obligation should I enter?”',
      'Mara puts the two accounts together. “Independent review checks emergency purchases, but creates an office that must answer to us. A sunset clause ends temporary power on a public date, but somebody must enforce it. Which obligation goes into the recommendation?”');
    case 7: if (!reform(f)) return null; return byReform(f,
      'Ren turns the empty chair toward you. “You chose independent review. My objection is simple: who appoints the reviewers, and can the people they review dismiss them? Keep the question beside the recommendation. I will sign that you made the choice honestly, without claiming you have already answered it.”',
      'Ren turns the empty chair toward you. “You chose a sunset clause. My objection is simple: who keeps the pumps running when the date arrives, if the Assembly has failed to agree? Keep the question beside your recommendation. I will sign that you made the choice honestly.”',
      'Ren turns the empty chair toward you. “I will sign that you made your recommendation honestly, without agreeing to all of it. Keep my objection beside it. Nobody loses a chair for dissenting.”');
    case 8: {
      if (!response(f) || !reform(f)) return null;
      const account = byResponse(f, 'The published receipt remains open to readers.', 'The mediated account must remain public once signed.', 'The disputed receipt remains on the record.');
      const safeguard = byReform(f, 'The review office is to answer for every emergency purchase, and Ren’s objection about appointments stays with the resolution.', 'The temporary authority gets an end date, and Ren’s objection about service after expiry stays with the resolution.', 'The proposed safeguard and Ren’s objection stay together.');
      return `Mara clips Ren’s objection to the recommendation. “${account} ${safeguard} The households will judge us by the next delivery, not today’s vote. Are these the terms we should ratify?”`;
    }
    default: return null;
  }
}

// Guidance follows existing markers. Never substitutes a new target or
// reveals the later delivery outcome before that separate story happens.
export function hearingObjective(step, f) {
  switch (step) {
    case 0: return 'Ask Mara at the Assembly about the duplicate pump payment.';
    case 1: return 'Speak to Senn at the Ministry; record both procurement receipts.';
    case 2: return 'Take the receipt to Ione at the Archive; certify only what the copy proves.';
    case 3: return 'Ask Neris at the Civic College whether to publish or mediate.';
    case 4: return 'Hear Pel at the Liaison Court: record the households’ water-service terms.';
    case 5: return 'Ask Essa at the museum garden to compare the seasonal reserve readings.';
    case 6: return 'Return to Mara at the Assembly; choose review or an expiry date.';
    case 7: return byReform(f, 'Hear Ren’s objection to reviewer appointments at the public witness table.', 'Hear Ren’s objection to service after expiry at the public witness table.', 'Hear Ren’s objection at the public witness table.');
    case 8: return 'Return to Mara at the Assembly to ratify the terms with the objection attached.';
    default: return null;
  }
}

export function hearingJournal(action, f) {
  switch (action) {
    case 'publish': return 'A Public Receipt: published the duplicate payment record; the claim remains separate from water provision.';
    case 'mediate': return 'A Public Receipt: requested a mediated hearing; the public account must retain the households’ service terms.';
    case 'review': return 'The Common Table: recommended independent review of emergency purchases.';
    case 'sunset': return 'The Common Table: recommended a public expiry date for temporary emergency authority.';
    case 'witness': return byReform(f,
      'The Open Ledger: Ren’s objection about the appointment of reviewers remains on the docket.',
      'The Open Ledger: Ren’s objection about service after expiry remains on the docket.',
      'The Open Ledger: Ren’s objection remains on the docket.');
    case 'ratify': return `The Votive assembly recorded the local reform and the public objection. ${byResponse(f, 'Public receipt.', 'Mediated account.', 'Disputed receipt.')} ${byReform(f, 'Independent review.', 'Sunset clause.', 'Safeguard on record.')} The next delivery remains to be checked.`;
    default: return null;
  }
}

export function accountabilityLead(site, f) {
  if (f?.step !== 9 || f.accountability) return '';
  if (site === 'archive' && reform(f) === 'review') return ' “The review docket is here. It still needs the independent countersignature you can witness.”';
  if (site === 'ministry' && reform(f) === 'sunset') return ' “The expiration belongs on the ministry calendar. The statutory date can be entered at this desk.”';
  return '';
}
