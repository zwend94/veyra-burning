import { indexManifests, isGalacticId } from './galactic-expansions.js';

const amount = value => Number.isSafeInteger(value) && value >= 0;
const positive = value => amount(value) && value > 0;
export const SKIP_STATE_VERSION = 1;

// Distances are fictional chart units; elapsed times are in simulated minutes.
export function createSkipDrive(geography, registry, corridors, hulls) {
  const edges = indexManifests(corridors, 'skip corridor');
  const ships = indexManifests(hulls, 'skip hull');
  const outgoing = new Map();
  for (const edge of edges.values()) {
    const { from, to, distance, toll, chart, pack, classes } = edge;
    if (!geography.isRegisteredOrbit(from) || !geography.isRegisteredOrbit(to) || from === to || !positive(distance) ||
        !amount(toll) || (chart != null && !isGalacticId(chart)) ||
        (pack != null && !registry.registered(pack)) ||
        (classes != null && (!Array.isArray(classes) || !classes.length || !classes.every(isGalacticId)))) throw new Error(`Invalid skip corridor: ${edge.id}`);
    if (!outgoing.has(from)) outgoing.set(from, []);
    outgoing.get(from).push(edge);
  }
  for (const ship of ships.values()) {
    if (!isGalacticId(ship.class) || !positive(ship.range) || !positive(ship.energyPerUnit) ||
        !positive(ship.unitsPerMinute)) throw new Error(`Invalid skip hull: ${ship.id}`);
  }

  const orbit = id => geography.get(id)?.kind === 'orbit';
  function calculate(edge, ship, knowledge) {
    if (!edge || !ship || !orbit(edge.from) || !orbit(edge.to) ||
        (edge.pack != null && !registry.accessible(edge.pack)) ||
        (edge.chart != null && !knowledge.has(edge.chart)) ||
        (edge.classes != null && !edge.classes.includes(ship.class)) || edge.distance > ship.range) return null;
    const energy = edge.distance * ship.energyPerUnit;
    if (!amount(energy)) return null;
    return { route: edge.id, from: edge.from, to: edge.to, energy,
      credits: edge.toll, minutes: Math.ceil(edge.distance / ship.unitsPerMinute) };
  }

  function recover(saved, fallback, hull, charts = []) {
    if (!orbit(fallback) || geography.get(fallback).pack != null) throw new Error('Skip recovery needs a base orbit');
    if (saved?.version !== SKIP_STATE_VERSION) return { orbit: fallback, resume: null };
    const edge = edges.get(saved.route);
    if (!edge || edge.from !== saved.origin || edge.to !== saved.destination || !orbit(saved.origin)) {
      return { orbit: fallback, resume: null };
    }
    const leg = calculate(edge, ships.get(hull), new Set(charts));
    if (!leg || saved.hull !== hull || !positive(saved.remaining) || saved.remaining > leg.minutes) {
      return { orbit: saved.origin, resume: null };
    }
    return { orbit: leg.from, resume: {
      version: SKIP_STATE_VERSION, route: leg.route, origin: leg.from, destination: leg.to, hull, remaining: saved.remaining,
    } };
  }

  return Object.freeze({
    begin(route, origin, hull, { energy, credits, charts = [] } = {}) {
      const leg = calculate(edges.get(route), ships.get(hull), new Set(charts));
      if (!leg || leg.from !== origin || !amount(energy) || !amount(credits) ||
          energy < leg.energy || credits < leg.credits) return null;
      return {
        state: { version: SKIP_STATE_VERSION, route, origin, destination: leg.to, hull, remaining: leg.minutes },
        debit: { energy: leg.energy, credits: leg.credits },
      };
    },
    advance(saved, minutes, fallback, hull, charts = []) {
      if (!amount(minutes)) throw new Error('Invalid skip elapsed time');
      const { orbit: origin, resume } = recover(saved, fallback, hull, charts);
      if (!resume) return { orbit: origin, state: null, arrived: false, elapsed: 0 };
      const elapsed = Math.min(minutes, resume.remaining);
      const remaining = resume.remaining - elapsed;
      return remaining ? { orbit: origin, state: { ...resume, remaining }, arrived: false, elapsed }
        : { orbit: resume.destination, state: null, arrived: true, elapsed };
    },
    leg(route, ship, charts = []) {
      return calculate(edges.get(route), ships.get(ship), new Set(charts));
    },
    // Shortest elapsed-time route, then least credits, then stable route IDs.
    // This is an estimate. The caller debits and commits each leg atomically.
    plan(from, to, hull, charts = []) {
      const ship = ships.get(hull);
      if (!ship || !orbit(from) || !orbit(to)) return null;
      const knowledge = new Set(charts);
      const initial = { at: from, legs: [], minutes: 0, credits: 0, energy: 0, key: '' };
      const best = new Map([[from, initial]]);
      const queue = [initial];
      const order = (a, b) => a.minutes - b.minutes || a.credits - b.credits || (a.key < b.key ? -1 : Number(a.key > b.key));
      while (queue.length) {
        queue.sort(order);
        const path = queue.shift();
        if (best.get(path.at) !== path) continue;
        if (path.at === to) {
          const { legs, minutes, credits, energy } = path;
          return { legs, minutes, credits, energy };
        }
        for (const edge of outgoing.get(path.at) ?? []) {
          const leg = calculate(edge, ship, knowledge);
          if (!leg) continue;
          const next = { at: edge.to, legs: [...path.legs, leg], minutes: path.minutes + leg.minutes,
            credits: path.credits + leg.credits, energy: path.energy + leg.energy, key: `${path.key}/${edge.id}` };
          if (![next.minutes, next.credits, next.energy].every(amount) ||
              (best.has(next.at) && order(best.get(next.at), next) <= 0)) continue;
          best.set(next.at, next);
          queue.push(next);
        }
      }
      return null;
    },
    // A saved in-flight charge is already paid. Recovery never debits it again.
    recover,
  });
}
