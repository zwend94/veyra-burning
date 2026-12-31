// What a save remembers about the Spires: which lift passes are held and what the operation left behind. Optional table in
// flags.spires (Format-2 saves without it are unchanged). No DOM and no three.js, so tests read it directly.
import { G } from './core.js';
import { registerSavedTable } from './saves.js';

export const KEYS = ['visitor', 'command', 'span', 'vigil', 'vault'];
// facts the operation and later jobs set; every one is 1 or absent
export const FACTS = ['offered', 'cover_papers', 'cover_sway', 'cover_credits', 'cover_service', 'met_contact', 'seal_given', 'seal_taken', 'seal_swayed',
  'quiet_in', 'alarm', 'nightfall', 'informant_met', 'informant_freed', 'warden_exposed', 'warden_traded', 'warden_altered', 'warden_broken',
  'ledger', 'extracted', 'done',
  'file_a', 'file_b', 'file_c', 'index_read', 'spool_a', 'spool_b', 'spool_c', 'seal_lost', 'pass_given', 'pass_stolen', 'gate_open'];
const flag = v => v === 1 || v === true;
export function cleanSpires(t) {
  const out = {}, keys = {}, facts = {};
  for (const k of KEYS) if (flag(t.keys?.[k])) keys[k] = 1;
  for (const k of FACTS) if (flag(t.facts?.[k])) facts[k] = 1;
  if (Object.keys(keys).length) out.keys = keys;
  if (Object.keys(facts).length) out.facts = facts;
  if (Number.isInteger(t.shifts) && t.shifts > 0) out.shifts = Math.min(999, t.shifts); // later tower jobs done
  return out;
}
registerSavedTable('spires', cleanSpires);

const table = () => (G.flags.spires ||= {});
export const keyHeld = k => !!G.flags.spires?.keys?.[k];
export const grantKey = k => { if (KEYS.includes(k)) (table().keys ||= {})[k] = 1; };
export const fact = k => !!G.flags.spires?.facts?.[k];
export const setFact = k => { if (FACTS.includes(k)) (table().facts ||= {})[k] = 1; };
export const shifts = () => G.flags.spires?.shifts || 0;
export const countShift = () => { table().shifts = shifts() + 1; };
