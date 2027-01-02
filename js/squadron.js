// The people in your fighters, and what is said before and after an action. A pilot belongs to one
// berthed craft (its ledger row id), so the name follows that craft until it is lost. Only the record is
// saved (flags.squadron); names come from the id. No engine imports, so this runs in a plain Node test.
const CALLS = ['Kite', 'Sable', 'Tallow', 'Wren', 'Anvil', 'Gannet', 'Rook', 'Juniper', 'Flint', 'Harrier', 'Moth', 'Quill', 'Brisk', 'Cinder', 'Lantern', 'Plover', 'Slate', 'Thistle', 'Vesta', 'Yarrow'];
const NAMES = ['Ada Renn', 'Bo Castell', 'Cai Morrow', 'Dessa Vane', 'Emre Holt', 'Fen Adair', 'Gita Sorn', 'Hal Brede', 'Iris Kolt', 'Jory Anse', 'Kesh Lior', 'Lio Marrin', 'Mirel Tace', 'Niko Vey', 'Oona Pask', 'Pell Garrow', 'Quin Ostra', 'Rhea Dunmore', 'Sef Alder', 'Tova Ilk'];
const RANKS = [[0, 'Ensign'], [3, 'Flyer'], [8, 'Lieutenant'], [16, 'Section leader']];
const SERIAL_MAX = 1e9, PAGE = 12;
export const ROSTER_PAGE_SIZE = PAGE;
const serial = n => Number.isSafeInteger(n) && n > 0 && n <= SERIAL_MAX ? n : 0;
const record = x => !!x && typeof x === 'object' && !Array.isArray(x);
const actionId = id => typeof id === 'string' && /^[A-Za-z0-9][A-Za-z0-9:_-]{0,79}$/.test(id);
const ids = xs => [...new Set(Array.isArray(xs) ? xs.filter(serial) : [])];
const cleanWitness = x => record(x) ? { flew: ids(x.flew), lost: ids(x.lost), ...(x.incomplete === true ? { incomplete: true } : {}) } : null;
const count = n => Number.isSafeInteger(n) && n > 0 ? Math.min(n, 1e6) : 0;

export function pilotOf(id) {
  const i = (serial(id) || 1) - 1, turn = Math.floor(i / CALLS.length);
  return { callsign: CALLS[i % CALLS.length] + (turn ? ' ' + (turn + 1) : ''), name: NAMES[(i * 7 + turn) % NAMES.length] };
}
export const rankOfPilot = xp => RANKS.reduce((best, [at, label]) => xp >= at ? label : best, RANKS[0][1]);
export function cleanSquadron(value) {
  const out = {};
  if (!record(value)) return out;
  for (const [id, r] of Object.entries(value)) {
    if (!/^[1-9]\d{0,9}$/.test(id) || !serial(Number(id)) || !record(r)) continue;
    out[id] = { sorties: count(r.sorties), wins: count(r.wins), xp: count(r.xp) };
  }
  const witness = {};
  if (record(value.witness)) for (const [id, row] of Object.entries(value.witness)) {
    if (!actionId(id)) continue;
    const clean = cleanWitness(row); if (clean) witness[id] = clean;
  }
  if (Object.keys(witness).length) out.witness = witness;
  const last = cleanDebrief(value.last); if (last) out.last = last;
  return out;
}
export const recordOf = (records, id) => records[id] || { sorties: 0, wins: 0, xp: 0 };
// One action's flying added to the records. Who came home earns a sortie and experience (more for a win);
// a lost craft takes its pilot's line off the roster.
export function logAction(records, flew, lost, won) {
  const out = { ...cleanSquadron(records) }, rows = [];
  const lostIds = new Set([...lost].filter(serial));
  for (const id of new Set([...flew, ...lostIds].filter(serial))) {
    const pilot = pilotOf(id), was = recordOf(out, id);
    if (lostIds.has(id)) { delete out[id]; rows.push({ id, ...pilot, lost: true, rank: rankOfPilot(was.xp) }); continue; }
    const now = { sorties: count(was.sorties + 1), wins: count(was.wins + (won ? 1 : 0)), xp: count(was.xp + (won ? 3 : 1)) };
    out[id] = now;
    rows.push({ id, ...pilot, lost: false, rank: rankOfPilot(now.xp), promoted: rankOfPilot(now.xp) !== rankOfPilot(was.xp), ...now });
  }
  return { records: out, rows };
}


const nonnegative = n => Number.isFinite(n) && n >= 0 ? n : 0;
function cleanDebrief(value) {
  if (!record(value) || !actionId(value.id) || !record(value.report) || typeof value.report.won !== 'boolean') return null;
  const r = value.report, seen = new Set(), rows = [];
  for (const p of Array.isArray(r.rows) ? r.rows : []) {
    if (!record(p) || !serial(p.id) || seen.has(p.id)) continue;
    seen.add(p.id);
    const rank = RANKS.some(([, name]) => name === p.rank) ? p.rank : rankOfPilot(count(p.xp));
    rows.push({ id:p.id, ...pilotOf(p.id), lost:p.lost === true, rank, ...(p.lost === true ? {} : {
      sorties:count(p.sorties), wins:count(p.wins), xp:count(p.xp), promoted:p.promoted === true }) });
  }
  return { id:value.id, report:{ won:r.won, why:typeof r.why === 'string' ? r.why.slice(0,300) : '',
    seconds:nonnegative(r.seconds), sunk:count(r.sunk), foes:count(r.foes), shipsLost:count(r.shipsLost),
    wards:count(r.wards), wardsHome:count(r.wardsHome), pay:nonnegative(r.pay), rows,
    ...(r.incomplete === true ? {incomplete:true} : {}), ...(r.resumed === true ? {resumed:true} : {}) } };
}
export const lastDebrief = value => cleanDebrief(value?.last);
// The same optional saved squadron table owns per-linked-action witness and latest
// completed report. A pre-feature checkpoint cannot certify missing history.
export function resumeWitness(value, id, resumed, deployed = []) {
  const prior = resumed && cleanWitness(value?.witness?.[id]);
  return { flew:new Set([...(prior?.flew || []), ...deployed].filter(serial)), lost:new Set(prior?.lost || []),
    incomplete:!!(resumed && (!prior || prior.incomplete)) };
}
export function keepWitness(value, id, witness) {
  if (!actionId(id)) return value;
  const table = record(value) ? value : {};
  const byAction = record(table.witness) ? table.witness : (table.witness = {});
  byAction[id] = cleanWitness({flew:[...witness.flew], lost:[...witness.lost], incomplete:witness.incomplete});
  return table;
}
export function completeWitness(value, id, witness, won, report) {
  const log = logAction(value, witness.flew, witness.lost, won), table = log.records;
  if (table.witness) { delete table.witness[id]; if (!Object.keys(table.witness).length) delete table.witness; }
  const last = cleanDebrief({id,report:{...report,won,rows:log.rows,incomplete:witness.incomplete}});
  if (last) table.last = last;
  return table;
}
// Page across existing kit wing arrays without allocating a DOM/list for every
// commissioned craft. The ledger itself remains unchanged and unbounded.
export function pilotPage(kits, index = 0) {
  const total= kits.reduce((n,k)=>n+(k.wing?.length||0),0), pages=Math.max(1,Math.ceil(total/PAGE));
  const page=Math.min(pages-1,Math.max(0,Number.isSafeInteger(index)?index:0)), start=page*PAGE, rows=[];
  let skip=start;
  for (const kit of kits) {
    const wing=kit.wing||[];
    if (skip>=wing.length) { skip-=wing.length; continue; }
    for (let i=skip;i<wing.length&&rows.length<PAGE;i++) rows.push({ ...wing[i], ship:kit.ship, stored:!!kit.stored });
    skip=0;if(rows.length===PAGE)break;
  }
  return {page,pages,total,rows};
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
  const pilotTotal = force.pilotTotal ?? force.pilots.length;
  const flight = force.pilots.length ? 'Squadron:\n' + force.pilots.slice(0, PAGE).map(p => {
    const who = pilotOf(p.id), r = recordOf(force.records, p.id);
    return `${who.callsign}, ${rankOfPilot(r.xp)} ${who.name}: ${p.role}`;
  }).join('\n') + (pilotTotal > PAGE ? `\nand ${pilotTotal - PAGE} more` : '') : 'No fighters are aboard. Buy or berth some in Navigation.';
  return [def.brief, intel, flight];
}
// Pages for the debriefing. report: { won, why, seconds, sunk, foes, shipsLost, wards, wardsHome, pay, rows }
export function debriefing(def, report, page = 0) {
  const pages=Math.max(1,Math.ceil(report.rows.length/PAGE)), index=Math.max(0,Math.min(pages-1,Number.isSafeInteger(page)?page:0));
  const clock = `${Math.floor(report.seconds / 60)}:${String(Math.floor(report.seconds % 60)).padStart(2, '0')}`;
  const summary = [
    report.won ? def.won : report.why || def.lost,
    `Result: ${report.won ? 'objective met' : 'objective failed'} after ${clock}.`,
    `Enemy ships put out of the fight: ${report.sunk} of ${report.foes}.`,
    `Your ships lost: ${report.shipsLost}.`,
    ...(report.resumed ? ['Ship totals reflect the resumed encounter segment; earlier hull outcomes may be incomplete.'] : []),
    ...(report.wards ? [`Ships in your care that survived: ${report.wardsHome} of ${report.wards}.`] : []),
    `Payment: ${report.pay ? report.pay.toLocaleString('en-US') + ' cr' : 'none'}.`,
  ].join('\n');
  const flight = (report.incomplete ? 'Earlier sortie history is incomplete; listed pilots are the recorded witness only.\n' : '') + (report.rows.length ? 'Squadron:\n' + report.rows.slice(index*PAGE, (index+1)*PAGE).map(p => p.lost ? `${p.callsign}: craft lost`
    : `${p.callsign}: came home, ${p.sorties} sortie${p.sorties > 1 ? 's' : ''}${p.promoted ? ', promoted to ' + p.rank : ''}`).join('\n')
    + (pages > 1 ? `\nPage ${index+1} of ${pages} · ${report.rows.length} recorded pilots` : '') : report.incomplete ? 'No sorties recorded in the witnessed segment.' : 'No fighters flew.');
  return [summary, flight];
}
