import { readConvergence } from './convergence-state.js';

const lines = [
  ['halden-spindle', 'city', 'halden', 'Lift Nine · Service notice', 'Spindle passengers can board at the Anchorage. Put your parcel on the floor before the cabin starts.'],
  ['halden-gate', 'city', 'halden', 'Across the terrace', 'The Compass left a lamp in the doorway. It stays lit until the last shift comes home.'],
  ['halden-public', 'city', 'halden', 'Halden arrivals desk', 'The witness account is open for public reading. Ask for the copy with the clerk’s name at the bottom.',
    flags => { const cv = readConvergence(flags); return cv.done.includes('cv_arrivals') && cv.picks.witness === 'public'; }],
  ['halden-won', 'city', 'halden', 'Terrace maintenance', 'The old Court speaker is wired to the service desk now. Still comes on too loud.',
    flags => [1, true].includes(flags?.won)],
  ['glass-stall', 'city', 'glass', 'Glass Market · Stall call', 'Rain covers, patched twice and tested this morning. I will show you both seams.'],
  ['foundry-shift', 'city', 'foundry', 'Ember Foundry · Shift bell', 'The ladle is crossing. Leave the bridge to the hot crew until the second bell.'],
  ['anchorage-berths', 'city', 'anchorage', 'Anchorage dispatch', 'Dry cargo on the outer pads. Walk your receipts in by the covered lane.'],
  ['sump-pipes', 'city', 'sump', 'Below the stair', 'When both pipes knock together, wait. If the little one goes on knocking by itself, tell the pump crew.'],
  ['sump-listener', 'city', 'sump', 'An old recording', 'Playback note. There is a gap in the tape. The witness has asked us to leave it where it is.',
    flags => [1, true].includes(flags?.hush) && [1, 2].includes(flags?.hushQ)],
  ['ashwater-pump', 'kharuun', 'ashwater', 'Ashwater · Well square', 'The afternoon allotment starts in the shade. Refill your own jug before you carry one out for someone else.'],
  ['ashwater-crews', 'kharuun', 'ashwater', 'Ashwater · Crew office', 'Three fittings on the board today. Read what each one is doing before you put a wrench to it.'],
  ['ashwater-ladle', 'kharuun', 'ashwater', 'The Last Ladle · Hatch', 'Pot is on until the lamps go out. Bring your own cup if you want it full.'],
  ['ashwater-line', 'kharuun', 'ashwater', 'Ashwater · West street', 'Hear that knock in the pipe? That is water. Two years of dry, and you learn to listen for it.',
    flags => flags?.kharuun?.step >= 5],
  ['irongrave-spares', 'kharuun', 'irongrave', 'Irongrave reclamation', 'The shelves on the west side hold parts someone has already measured. Ask before taking a matched pair.'],
  ['crownwater-record', 'elyndra', 'crownwater', 'Open Measure · Hall reader', 'The tide changed after the morning reading. Both entries will stay on the board.'],
  ['coast-reef', 'elyndra', 'shattered-coast', 'Coast watch', 'The reef marker will show its blue face at low tide. Read it from the quay.'],
  ['votive-witness', 'chandra', 'chandra-votive', 'Assembly of Tables · Clerk', 'The public seats are open. If you are here to give evidence, leave your name with the person who records objections.'],
  ['orchard-class', 'chandra', 'chandra-orchard', 'Orchard Rise · Field class', 'Bring both notebooks to the shore. Harvest observations in the small one, water observations in the large one.'],
  ['glassmere-court', 'habes', 'glassmere', 'Glassmere · Public gallery', 'An attendant can take you to the petitions register. You may read the public record before you offer your name.'],
  ['tessivar-tickets', 'habes', 'tessivar-quay', 'Tessivar Quay · Fare booth', 'If you paid the house and the boat separately, keep both receipts until you reach the terrace.'],
  ['zenith-spindle', 'space', 'zenith', 'Zenith Exchange · Passenger cabin', 'The lower lift serves the promenade and the Spindle cabin. Freight crews keep the upper lane clear.'],
  ['cinder-shift', 'space', 'cinder', 'Cinder Dock · Over the intercom', 'Put the tea down before you unclip the freight. We counted one cracked mug too many this morning.'],
  ['patience-deck', 'space', 'patience', 'Long Patience · Flight deck', 'Keep the side hatch clear. Returning crews sign in at the desk beside the hangar.'],
];
const byPlace = new Map();
for (const [id, zone, place, speaker, text, eligible] of lines) {
  const key = zone + '/' + place;
  const pool = byPlace.get(key) ?? [];
  pool.push(Object.freeze({ id, speaker, text, eligible, cue: speaker.includes('·') ? 'deckChime' : null }));
  byPlace.set(key, pool);
}

export const AMBIENT_STORY_LOCATIONS = Object.freeze([...byPlace.keys()]);

// Uses the current committed flags as read-only input. Leaving, combat, or
// a busy caption lane resets local dwell time, and save changes reset history.
export function createAmbientStories({ dwell = 16, gap = 60, repeat = 240 } = {}) {
  let flags, place, entered = 0, next = 0, last = null;
  const heard = new Map();
  return ({ now, flags: current, zone, id, available }) => {
    if (!Number.isFinite(now)) return null;
    if (flags !== current) {
      flags = current;
      place = last = null;
      next = now;
      heard.clear();
    }
    const key = available ? zone + '/' + id : null;
    if (place !== key) { place = key; entered = now; }
    const pool = key && byPlace.get(key);
    if (!pool || now < next || now - entered < dwell) return null;
    const eligible = pool.filter(line => (!line.eligible || line.eligible(flags)) && now - (heard.get(line.id) ?? -Infinity) >= repeat);
    const item = eligible.find(line => line.id !== last) ?? eligible[0];
    if (!item) return null;
    last = item.id;
    heard.set(last, now);
    next = now + gap;
    return item;
  };
}
