// Optional format-2 records for any registered orbit. No stored positions,
// rewards, or encounter entities; an unfinished encounter is rebuilt on return.
const plain = v => v && typeof v === 'object' && !Array.isArray(v);
const key = k => typeof k === 'string' && /^[a-z][a-z0-9-]{0,47}$/.test(k) && k !== 'constructor';
const own = (o, k) => plain(o) && Object.hasOwn(o, k) ? o[k] : undefined;
const valid = n => Number.isInteger(n) && n > 0 && n <= 4;

export function cleanOrbitalOps(source) {
  const out = {};
  if (!plain(source)) return out;
  for (const zone of Object.keys(source).slice(0, 64)) {
    if (!key(zone) || !plain(source[zone])) continue;
    const records = {};
    for (const id of Object.keys(source[zone]).slice(0, 128)) {
      const n = source[zone][id];
      if (key(id) && valid(n)) records[id] = n;
    }
    if (Object.keys(records).length) out[zone] = records;
  }
  return out;
}
// Standing dispatch runs: once a contract is settled, its desk offers one repeat run per UTC day.
// flags.orbitalRuns[zone][id] holds the day the run was last begun; the run's own stage lives in orbitalOps under `${id}-run`.
export function cleanOrbitalRuns(source) {
  const out = {};
  if (!plain(source)) return out;
  for (const zone of Object.keys(source).slice(0, 64)) {
    if (!key(zone) || !plain(source[zone])) continue;
    const records = {};
    for (const id of Object.keys(source[zone]).slice(0, 128)) {
      const d = source[zone][id];
      if (key(id) && Number.isInteger(d) && d > 0 && d < 1e7) records[id] = d;
    }
    if (Object.keys(records).length) out[zone] = records;
  }
  return out;
}
export function runDay(flags, zone, id) {
  const d = own(own(flags?.orbitalRuns, zone), id);
  return Number.isInteger(d) && d > 0 ? d : 0;
}
// Begins today's run once the story contract is settled; false if already begun today or the contract is not settled.
export function beginRun(flags, zone, contractId, runId, day) {
  if (!plain(flags) || !key(zone) || !key(runId) || !Number.isInteger(day) || day <= 0) return false;
  if (operationStage(flags, zone, contractId) !== 4 || runDay(flags, zone, runId) >= day) return false;
  const current = operationStage(flags, zone, runId);
  if (current > 0 && current < 4) return false; // an unfinished dispatch survives UTC rollover
  const ops = plain(flags.orbitalOps?.[zone]) ? flags.orbitalOps[zone] : null;
  if (ops) delete ops[runId];
  if (!advanceOperation(flags, zone, runId, 'accept')) return false;
  const runs = plain(flags.orbitalRuns) ? flags.orbitalRuns : (flags.orbitalRuns = {});
  if (!plain(own(runs, zone))) runs[zone] = {};
  runs[zone][runId] = day;
  return true;
}
export function operationStage(flags, zone, id) {
  const n = own(own(flags?.orbitalOps, zone), id);
  return valid(n) ? n : 0;
}
const STEPS = { accept: [0, 1], secure: [1, 2], recover: [2, 3], turnIn: [3, 4], collect: [0, 4] };
export function advanceOperation(flags, zone, id, action) {
  if (!plain(flags) || !key(zone) || !key(id) || !Object.hasOwn(STEPS, action)) return false;
  const [from, to] = STEPS[action];
  if (operationStage(flags, zone, id) !== from) return false;
  const records = plain(flags.orbitalOps) ? flags.orbitalOps : (flags.orbitalOps = {});
  if (!plain(own(records, zone))) records[zone] = {};
  records[zone][id] = to;
  return true;
}
// Engine cleanup flags a still-standing ship "removed"; changing orbit or
// respawning cannot win an encounter or make its cargo collectible.
export const encounterCleared = ships => ships.length > 0 && ships.every(e => !e.alive && !e.removed);
