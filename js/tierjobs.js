// Hazard and elite work: board jobs that open with level. Mixed enemies, a second objective, more pay
// and experience. Ordinary jobs and the campaign are not scaled. missions.js hands in its step factories.
import { G, pick } from './core.js';

export function createTierJobs(H) {
  const { kill, landAt, worth, posOf, off, around, CITY, PNAME } = H;
  const spot = (d, dx, dz) => off(posOf(d), dx, 0, dz);
  const wave = (text, d, at, looks, n, label) => kill(text, { cp: true, zone: 'city', range: 120, at, label, spawn: b => b.troops(looks, 'pirate', around(at(), n, 9), { mix: true }) });
  const flight = (text, id, at3, groups, label) => {
    const at = () => off(posOf(id), ...at3);
    return kill(text, { cp: true, zone: 'space', range: 1200, at, label, spawn: b => groups.flatMap(([type, n, name], i) => b.ships(type, 'pirate', n, off(at(), i * 140, i * 40, 0), { spread: 110, ...(name && { name }) })) });
  };
  const job = (tier, title, base, dist, xp, desc, steps) => ({ title, reward: worth(base, dist), xp, tier, desc, steps });

  const jobs = {
    hz_cull(r) {
      const d = pick(CITY, r);
      return job('hz', 'Hazard: clear the block', 700, 1200, 180, `An armed crew has dug in across ${PNAME[d]}, with plate shields and a marksman.`, () => [
        landAt(d, `Set down in ${PNAME[d]}`), wave('Break the shield line', d, () => spot(d, 0, 0), ['bulwark', 'trooper', 'trooper', 'marksman'], 5, 'Shield line'),
        wave('Their drones are coming up behind', d, () => spot(d, 30, 18), ['wisp', 'marksman', 'wisp'], 4, 'Reinforcements')]);
    },
    hz_strike(r) {
      const id = pick(['belt', 'sorrow', 'cinder'], r);
      return job('hz', 'Hazard: raider flight', 800, 2200, 180, `A raider flight with a gunship is working the lane near ${PNAME[id]}.`, () => [
        flight('Break up the flight', id, [500, 120, -300], [['scrapper', 4], ['halberd', 1, 'Raider gunship']], 'Raiders'),
        flight('Two more gunships answered the call', id, [-300, 200, 600], [['halberd', 2, 'Raider gunship']], 'Gunships')]);
    },
    el_siege(r) {
      const d = pick(CITY, r);
      return job('el', 'Elite: hold nothing back', 1500, 1200, 320, `A disbanded garrison company has taken ${PNAME[d]} and means to keep it.`, () => [
        landAt(d, `Set down in ${PNAME[d]}`), wave('Take the near post', d, () => spot(d, -24, 0), ['bulwark', 'trooper', 'marksman', 'bulwark'], 5, 'Near post'),
        wave('Take the far post', d, () => spot(d, 28, -16), ['wisp', 'marksman', 'trooper', 'bulwark'], 5, 'Far post'),
        wave('Finish the company', d, () => spot(d, 4, 28), ['bulwark', 'bulwark', 'marksman', 'wisp', 'trooper'], 7, 'The company')]);
    },
    el_tender(r) {
      const id = pick(['belt', 'sorrow'], r);
      return job('el', 'Elite: the raider tender', 1800, 2400, 320, `The ship that feeds the raiders is out past ${PNAME[id]}. It does not travel alone.`, () => [
        flight('Strip the escort', id, [-700, 150, 200], [['lancet', 4], ['halberd', 2, 'Raider gunship']], 'Escort'),
        flight('Gut the tender', id, [-900, 180, 420], [['freighter', 1, 'Raider tender'], ['lancet', 2]], 'Tender')]);
    },
  };
  const kinds = tier => Object.keys(jobs).filter(k => k.startsWith(tier + '_'));
  return { jobs, kinds };
}
