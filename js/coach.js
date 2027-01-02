// Tips for a new player: each one shown when it first matters, in the words of the device in hand, and dropped once the
// player has shown they can do it. Pure logic: main.js says what is true now and what the player just did; G.flags.tips
// (saved) keeps 'done' for a tip shown and mastered or dismissed, or how many times it has been shown without either.
import { G } from './core.js';
import { aimKeyLabel } from './input.js';

const LIFE = 16;     // seconds a tip stays up when nothing ends it sooner
const AGAIN = 2;     // a tip that asks for something the player has not done yet comes back once more, later
const GAP = 1.2;     // seconds between one tip going and the next appearing
const GLANCE = 1.2;  // transient interaction prompts do not spend a full reminder
const PROXIMITY = new Set(['talk', 'board', 'lift', 'dock', 'land', 'shop']);
const K = (keys, pad, touch) => ({ keys, pad, touch });

// when(c): it matters now. done(c, seen): the player has shown it (seen holds what they did since the tip appeared).
// info: nothing to master, shown once. mark: an NPC to put a waypoint on. lit: touch controls to light (style.css).
export const TIPS = [
  { id: 'move', when: c => c.foot && c.city && c.story === 0 && c.step === 0, done: c => c.walked > 6,
    text: K([['W A S D', 'Walk'], ['Marker', 'Odessa is waiting at your ship']], [['Left stick', 'Walk'], ['Marker', 'Odessa is waiting at your ship']], [['Left thumb', 'Walk'], ['Marker', 'Odessa is waiting at your ship']]) },
  { id: 'look', when: c => c.foot && c.city && c.story === 0 && c.step === 0 && c.walked > 2, done: c => c.turned > 1.2,
    text: K([['Mouse', 'Look around']], [['Right stick', 'Look around']], [['Drag the right side', 'Look around']]), lit: 'look' },
  { id: 'talk', when: c => c.foot && c.near === 'talk', done: (c, s) => s.talk,
    text: K([['E', 'Talk']], [['X', 'Talk']], [['Use', 'Talk']]), lit: 'act' },
  { id: 'sprint', when: c => c.foot && c.city && c.story === 0 && c.step >= 1 && c.far > 30, done: c => c.ran > 1.2,
    text: K([['Shift', 'Hold to sprint']], [['RB', 'Hold to sprint']], [['Boost', 'Hold to sprint']]), lit: 'boost' },
  { id: 'board', when: c => c.foot && c.near === 'board', done: (c, s) => s.board || c.flying,
    text: K([['E', 'Board your ship'], ['H', 'Call it to you, anywhere']], [['X', 'Board your ship'], ['D-pad up', 'Call it to you, anywhere']], [['Use', 'Board your ship'], ['Ship', 'Call it to you, anywhere']]), lit: 'act call' },
  { id: 'saved', when: c => c.saved && c.foot && c.city && c.story === 0 && c.step === 3, info: true,
    text: () => [['Saved', 'Checkpoints and landings save your game'], ['Title screen', 'Continue picks up from here']] },
  { id: 'free', when: c => c.foot && c.city && c.story === 1 && c.step === 0, info: true,
    text: () => [['Story', 'Brannik at the Broken Compass, when you are ready'], ['Meanwhile', 'Nothing is timed. Ledger-9 has paid work; your repair kits are in Character and pack']] },
  { id: 'recovery', when: c => c.foot && c.city && c.story === 0 && c.step === 1 && c.near !== 'board', info: true,
    text: K([['Esc / P', 'Pause for Controls, Settings or Quit to title']], [['Menu', 'Pause for Controls, Settings or Quit to title']], [['Menu', 'Pause for Controls, Settings or Quit to title']]) },
  { id: 'lift', when: c => c.foot && c.near === 'lift', done: (c, s) => s.lift,
    text: K([['E', 'Use the lift to change levels']], [['X', 'Use the lift to change levels']], [['Use', 'Ride to another level']]), lit: 'act' },
  { id: 'drive', when: c => c.driving, info: true,
    text: K([['W / S', 'Drive or slow'], ['A / D', 'Steer'], ['E', 'Get out when stopped']], [['Left stick', 'Drive and steer'], ['X', 'Get out when stopped']], [['Left thumb', 'Drive and steer'], ['Speed slider', 'Set cruising speed'], ['Use', 'Get out when stopped']]), lit: 'thr act' },
  { id: 'dock', when: c => c.flying && c.near === 'dock', done: (c, s) => s.dock,
    text: K([['E', 'Dock when the prompt appears']], [['X', 'Dock when the prompt appears']], [['Dock', 'Dock when the prompt appears']]), lit: 'act' },
  { id: 'land', when: c => c.flying && c.near === 'land', done: (c, s) => s.land,
    text: K([['E', 'Set down when the landing prompt appears']], [['X', 'Set down when the landing prompt appears']], [['Land', 'Set down when the prompt appears']]), lit: 'act' },
  { id: 'map', when: c => c.foot && (c.story >= 1 || c.local), done: (c, s) => s.map,
    text: K([['M', 'Map: every place, and a route to it']], [['Back', 'Map: every place, and a route to it']], [['Map', 'Every place, and a route to it']]), lit: 'map' },
  { id: 'pack', when: c => c.foot && c.gifts, done: (c, s) => s.char,
    text: K([['I', 'Character and pack: your rewards are in it']], [['Guide', 'Character and pack: your rewards are in it']], [['Menu, then Character and pack', 'Your rewards are in it']]), lit: 'menu' },
  { id: 'standing', when: c => c.foot && c.standing, done: (c, s) => s.char, info: true,
    text: K([['I, then Factions', 'Who trusts you, and what it changes']], [['Guide, then Factions', 'Who trusts you, and what it changes']], [['Menu, then Character and pack', 'Factions: who trusts you, and what it changes']]) },
  { id: 'fight', when: c => c.foot && c.foe, done: c => c.dashed,
    text: K([['Left button', 'Fire'], ['Right button', 'Aim'], ['C', 'Dash: shots miss you'], ['Q', 'Swap gun']], [['RT', 'Fire'], ['LT', 'Aim'], ['B', 'Dash: shots miss you'], ['LB', 'Swap gun']], [['Fire', 'Shoot'], ['Aim', 'Steady'], ['Down', 'Dash: shots miss you'], ['Swap', 'Gun']]), lit: 'fire aim down' },
  { id: 'hurt', when: c => c.foot && c.hurt && c.medkits, done: c => !c.hurt,
    text: K([['B', 'Use a medkit']], [['D-pad left', 'Use a medkit']], [['1', 'Use a medkit']]) },
  { id: 'shop', when: c => c.foot && c.near === 'shop', done: (c, s) => s.shop,
    text: K([['E', 'Browse: buy, sell and compare prices']], [['X', 'Browse: buy, sell and compare prices']], [['Use', 'Browse: buy, sell and compare prices']]), lit: 'act' },
  { id: 'level', when: c => c.foot && c.points, done: c => !c.points,
    text: K([['I', 'Character → Skills'], ['Learn', 'Spend your skill point']], [['Guide', 'Character → Skills'], ['Learn', 'Spend your skill point']], [['Menu', 'Character and pack → Skills'], ['Learn', 'Spend your skill point']]), lit: 'menu' },
  { id: 'full', when: c => c.full, info: true,
    text: K([['M', 'Hold or pack full. Sell at any shop']], [['Back', 'Hold or pack full. Sell at any shop']], [['Map', 'Hold or pack full. Sell at any shop']]) },
  { id: 'jobs', when: c => c.foot && c.city && c.story >= 2, info: true, mark: 'ledger',
    text: () => [['Paid work', 'Ledger-9 on Halden Terrace has jobs between chapters']] },
  { id: 'side', when: c => c.foot && c.city && c.story >= 4, info: true, mark: 'marsh',
    text: () => [['Side job', 'Marsh in Canopy Gardens has a problem']] },
];
const BY = Object.fromEntries(TIPS.map(t => [t.id, t]));

let cur = null, left = 0, wait = 0, seen = {};
const state = () => (G.flags.tips ||= {});
const open = t => { const v = state()[t.id]; return v !== 'done' && (v | 0) < (t.info ? 1 : AGAIN); };
const close = (t, master) => { const s = state(); if (master || t.info) s[t.id] = 'done'; cur = null; wait = GAP; };
const words = (t, device) => { const rows = typeof t.text === 'function' ? t.text() : t.text[device] || t.text.keys; return device === 'keys' ? rows.map(([k,v]) => [k === 'Right button' && v === 'Aim' ? 'Right button / ' + aimKeyLabel() : k, v]) : rows; };

// The tip to draw now, or null: { id, keys: [[key, what]...], lit }
export function coachTick(dt, c, device = 'keys') {
  if (G.hints === false) { cur = null; return null; }
  if (cur) {
    left -= dt;
    if (cur.done?.(c, seen)) close(cur, true);
    else if (left <= 0 || !cur.when(c)) {
      // Walking past the edge of an interaction can open and immediately
      // lose its prompt, even twice before arriving. Do not exhaust the
      // saved two-reminder allowance for a tip too brief to read. Mastery,
      // dismissal and full-duration reminders still use the original rules.
      if (left > LIFE - GLANCE && PROXIMITY.has(cur.id) && !cur.when(c)) {
        const s = state();
        if (s[cur.id] !== 'done') s[cur.id] = Math.max(0, (s[cur.id] | 0) - 1);
      }
      close(cur, false);
    }
  }
  if (!cur && (wait -= dt) <= 0) {
    for (const t of TIPS) if (open(t) && t.when(c)) { if (t.done?.(c, {})) { state()[t.id] = 'done'; continue; } cur = t; break; }
    if (cur) {
      const s = state(); if (s[cur.id] !== 'done') s[cur.id] = (s[cur.id] | 0) + 1;
      left = LIFE; seen = {}; if (cur.mark) c.mark?.(cur.mark);
    }
  }
  return cur ? { id: cur.id, keys: words(cur, device), lit: cur.lit || '' } : null;
}
// The player did something a tip can be waiting for: talk, board, shop, map or char (the character screen)
const LEARNS = { talk: ['talk'], board: ['board'], shop: ['shop'], lift: ['lift'], dock: ['dock'], land: ['land'], map: ['map'], char: ['pack', 'standing'] };
export function coachDid(what) { seen[what] = 1; const s = state(); for (const id of LEARNS[what] || []) s[id] = 'done'; }
// The player closed the tip: it is not shown again
export function coachDismiss() { if (cur) close(cur, true); }
export function resetCoach() { cur = null; left = 0; wait = 2.5; seen = {}; }
// A save from before these tips, already past the opening, has nothing to learn from them
export function veteran() { if (!G.flags.tips && (G.story >= 1 || G.flags.won)) G.flags.tips = Object.fromEntries(TIPS.map(t => [t.id, 'done'])); }
export const tipIds = () => TIPS.map(t => t.id);
export const tipById = id => BY[id];
