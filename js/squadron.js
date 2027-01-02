// The people in your fighters, and what is said before and after an action. A pilot belongs to one
// berthed craft (its ledger row id), so the name follows that craft until it is lost. Only the record is
// saved (flags.squadron); names come from the id. No engine imports, so this runs in a plain Node test.
const CALLS = ['Kite', 'Sable', 'Tallow', 'Wren', 'Anvil', 'Gannet', 'Rook', 'Juniper', 'Flint', 'Harrier', 'Moth', 'Quill', 'Brisk', 'Cinder', 'Lantern', 'Plover', 'Slate', 'Thistle', 'Vesta', 'Yarrow'];
const NAMES = ['Ada Renn', 'Bo Castell', 'Cai Morrow', 'Dessa Vane', 'Emre Holt', 'Fen Adair', 'Gita Sorn', 'Hal Brede', 'Iris Kolt', 'Jory Anse', 'Kesh Lior', 'Lio Marrin', 'Mirel Tace', 'Niko Vey', 'Oona Pask', 'Pell Garrow', 'Quin Ostra', 'Rhea Dunmore', 'Sef Alder', 'Tova Ilk'];
const RANKS = [[0, 'Ensign'], [3, 'Flyer'], [8, 'Lieutenant'], [16, 'Section leader']];
const MOST = 400;
const count = n => Number.isSafeInteger(n) && n > 0 ? Math.min(n, 1e6) : 0;

export function pilotOf(id) {
  const i = (count(id) || 1) - 1, turn = Math.floor(i / CALLS.length);
  return { callsign: CALLS[i % CALLS.length] + (turn ? ' ' + (turn + 1) : ''), name: NAMES[(i * 7 + turn) % NAMES.length] };
}
export const rankOfPilot = xp => RANKS.reduce((best, [at, label]) => xp >= at ? label : best, RANKS[0][1]);
export function cleanSquadron(value) {
  const out = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return out;
  for (const [id, r] of Object.entries(value).slice(-MOST)) {
    if (!/^[1-9]\d{0,9}$/.test(id) || !r || typeof r !== 'object') continue;
    out[id] = { sorties: count(r.sorties), wins: count(r.wins), xp: count(r.xp) };
  }
  return out;
}
export const recordOf = (records, id) => records[id] || { sorties: 0, wins: 0, xp: 0 };
// One action's flying added to the records. Who came home earns a sortie and experience (more for a win);
// a lost craft takes its pilot's line off the roster.
export function logAction(records, flew, lost, won) {
  const out = { ...cleanSquadron(records) }, rows = [];
  for (const id of new Set([...flew, ...lost])) {
    const pilot = pilotOf(id), was = recordOf(out, id);
    if ([...lost].includes(id)) { delete out[id]; rows.push({ id, ...pilot, lost: true, rank: rankOfPilot(was.xp) }); continue; }
    const now = { sorties: was.sorties + 1, wins: was.wins + (won ? 1 : 0), xp: was.xp + (won ? 3 : 1) };
    out[id] = now;
    rows.push({ id, ...pilot, lost: false, rank: rankOfPilot(now.xp), promoted: rankOfPilot(now.xp) !== rankOfPilot(was.xp), ...now });
  }
  return { records: out, rows };
}

const OBJECTIVES = {
  break: 'Leave no hostile ship able to fight.', protect: 'Bring at least half of the ships in your care to the mark.',
  stop: 'Let no more than half of their ships through.', seize: 'Disable the named ship, then board and take it.',
  hold: 'Keep the ship in your care alive until the clock runs out.', leave: 'Get your flagship to the mark.',
};
const HINTS = {
  break: 'Guns and hangars first cuts what comes back at you.', protect: 'Put fighters on Defend around the ships in your care.',
  stop: 'Aim at engines. A ship that cannot move cannot get through.', seize: 'Aim at engines and guns, not the hull.',
  hold: 'Hold close and keep the screens facing outward.', leave: 'You do not need to win. Keep moving.',
};
const title = s => s[0].toUpperCase() + s.slice(1);
const ships = list => list.map(([model, name]) => `${name} (${title(model)})`).join(', ');
// Pages for the briefing. force: { flag, rank, escorts: [names], pilots: [{ id, role }], records }
export function briefing(def, force) {
  const i = force.rank - 1, foes = def.foes[i] || [], reserve = def.reserve?.[i] || [];
  const intel = [
    'Objective: ' + OBJECTIVES[def.goal],
    'Advice: ' + HINTS[def.goal],
    'Enemy: ' + (foes.length ? ships(foes) : 'no warships expected') + (reserve.length ? '. Signals suggest more are held back.' : ''),
    ...(def.wards?.length ? ['In your care: ' + def.wards.map(w => w[1]).join(', ')] : []),
    ...(def.allies?.length ? ['Flying with you: ' + def.allies.map(w => w[1]).join(', ')] : []),
    'Yours: ' + [force.flag, ...force.escorts].join(', '),
  ].join('\n');
  const flight = force.pilots.length ? 'Squadron:\n' + force.pilots.slice(0, 12).map(p => {
    const who = pilotOf(p.id), r = recordOf(force.records, p.id);
    return `${who.callsign}, ${rankOfPilot(r.xp)} ${who.name}: ${p.role}`;
  }).join('\n') + (force.pilots.length > 12 ? `\nand ${force.pilots.length - 12} more` : '') : 'No fighters are aboard. Buy or berth some in Navigation.';
  return [def.brief, intel, flight];
}
// Pages for the debriefing. report: { won, why, seconds, sunk, foes, shipsLost, wards, wardsHome, pay, rows }
export function debriefing(def, report) {
  const clock = `${Math.floor(report.seconds / 60)}:${String(Math.floor(report.seconds % 60)).padStart(2, '0')}`;
  const summary = [
    report.won ? def.won : report.why || def.lost,
    `Result: ${report.won ? 'objective met' : 'objective failed'} after ${clock}.`,
    `Enemy ships put out of the fight: ${report.sunk} of ${report.foes}.`,
    `Your ships lost: ${report.shipsLost}.`,
    ...(report.wards ? [`Ships in your care that survived: ${report.wardsHome} of ${report.wards}.`] : []),
    `Payment: ${report.pay ? report.pay.toLocaleString('en-US') + ' cr' : 'none'}.`,
  ].join('\n');
  const flight = report.rows.length ? 'Squadron:\n' + report.rows.slice(0, 12).map(p => p.lost ? `${p.callsign}: craft lost`
    : `${p.callsign}: came home, ${p.sorties} sortie${p.sorties > 1 ? 's' : ''}${p.promoted ? ', promoted to ' + p.rank : ''}`).join('\n')
    + (report.rows.length > 12 ? `\nand ${report.rows.length - 12} more` : '') : 'No fighters flew.';
  return [summary, flight];
}
