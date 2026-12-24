// Tips said once each, at the moment they are needed, in the words of whatever the player is holding. G.flags.tips keeps what has been said.
import { G } from './core.js';
import { device } from './hints.js';

const SHOWN = 12;   // seconds of play a tip stays up, unless what it asks for is done
const keys = (k, pad, touch) => () => ({ keys: k, pad, touch })[device()];
// first one wanted wins; `go` runs once, when the tip first shows
const TIPS = [
  { id: 'fight', want: c => c.foot && c.foe, keys: keys([['Left button', 'Fire'], ['Right button', 'Aim'], ['C', 'Dash'], ['Q', 'Swap gun']], [['RT', 'Fire'], ['LT', 'Aim'], ['B', 'Dash'], ['LB', 'Swap gun']], [['Fire', 'Shoot'], ['Aim', 'Steady'], ['Down', 'Dash'], ['Swap', 'Gun']]) },
  { id: 'hurt', want: c => c.foot && c.hurt && c.medkits, keys: keys([['B', 'Use a medkit']], [['D-pad left', 'Use a medkit']], [['Medkit button', 'Heal']]) },
  { id: 'level', want: c => c.foot && c.points, keys: keys([['I', 'Spend your skill point']], [['Start', 'Character and pack: spend your skill point']], [['Menu', 'Character and pack: spend your skill point']]) },
  { id: 'full', want: c => c.full, keys: keys([['M', 'Hold or pack full. Sell at any shop']], [['Back', 'Hold or pack full. Sell at any shop']], [['Map', 'Hold or pack full. Sell at any shop']]) },
  { id: 'jobs', want: c => c.city && c.story >= 2, keys: () => [['Paid work', 'Ledger-9 at Halden Terrace has jobs']], mark: 'ledger' },
  { id: 'side', want: c => c.city && c.story >= 4, keys: () => [['Side job', 'Marsh in Canopy Gardens has a problem']], mark: 'marsh' },
];

let cur = null, left = 0;
export const resetCoach = () => { cur = null; };
// c says what is true now; returns the tip to draw, or null
export function coachTick(dt, c) {
  const said = (G.flags.tips ||= {});
  if (cur && ((left -= dt) <= 0 || !cur.want(c))) cur = null;
  if (!cur) {
    cur = TIPS.find(t => !said[t.id] && t.want(c)) || null;
    if (cur) { said[cur.id] = 1; left = SHOWN; if (cur.mark) c.mark(cur.mark); }
  }
  return cur ? cur.keys() : null;
}
