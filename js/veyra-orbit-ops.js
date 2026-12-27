// Veyra keeps its existing orbit, faction story and Long Patience dock.
import { facilityAccess } from './access.js';
import { V3 } from './core.js';
import { createOrbitalOperations } from './orbital-activities.js';

export const patienceYard = { mule: { factor: .85, access: { faction: 'kindling', minRank: 2, minStanding: 20 } } };
export const veyraOperations = createOrbitalOperations({
  zone: 'space',
  dock: 'patience',
  counter: p => V3(p.pos.x - 8, p.y, p.pos.z - 65),
  desk: 'Patience dispatch',
  contract: { id: 'loose-ledger', name: 'Loose Ledger', p: [-3750, 1100, -3400] },
  sites: [
    { id: 'karrow-seam', name: 'Outer Karrow Seam', p: [-7000, 740, 3550], verb: 'Core the Outer Karrow Seam', material: 'ore', units: 3, xp: 40, discovery: 'The visible ore sits outside the busiest rocks and traffic.' },
  ],
  access: s => facilityAccess({ faction: 'kindling', minRank: 1 }, s),
  wing: true,
  reward: { credits: 1150, xp: 145, faction: 'kindling', standing: 4 },
  briefing: 'A salvage crew took the wrong ledger off Old Sorrow. One of our pilots has the trail. Clear the lane and bring the canister to the carrier.',
});
