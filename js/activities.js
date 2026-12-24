// Replayable activities beside the story: bounty warrants and the breakers' pit. missions.js passes its helpers in.
import { createBounties } from './bounties.js';
import { createArena } from './arena.js';

export function createActivities(H) {
  const hunt = createBounties(H), pit = createArena(H);
  return {
    jobs: { ...hunt.jobs, ...pit.jobs }, deeds: { ...hunt.deeds, ...pit.deeds },
    services: id => (id === 'cobb' ? pit.services() : null),
    board: () => hunt.board(pit.info),
  };
}
