import { cleanSquadron } from './squadron.js';
import { cleanCorpseLoot } from './corpse-loot-state.js';
import { cleanMilitaryOperations } from './military-operations.js';
import { cleanStartingCredits } from './starting-credits.js';
import { cleanRaceRecord } from './pod-race-record.js';
import { cleanGolfRecord } from './mini-golf.js';
import { cleanMuster } from './open-muster-record.js';
import { cleanCapitalFleet, cleanCapitalLockers, cleanCapitalCrew, cleanCapitalStores } from './capital-state.js';
import { cleanCapitalCommand } from './capital-command.js';
import { cleanSimRecords } from './zenith-sim.js';
import { cleanElyndra } from './elyndra-data.js';
// Three save slots in localStorage, format 2: reading, checking, backups and recovery. Pure logic, no engine imports; main.js says what a save holds.
// Keep the format number at 2 and only add optional fields: builds already in use refuse any other number, and their players would lose the slot from view.
import { cleanMods, cleanFleet } from './fleet.js';
import { cleanGroundRecords, claimGround, groundRecord, ownedShips, grantShip } from './vehicle-state.js';
import { prologueCheckpoint } from './prologue-state.js';
import { cleanCinematicSeen } from './cinematic-state.js';
import { cleanVeyraCampaign, cleanUndergroundContinuation } from './veyra-campaign-state.js';
import { cleanConvergence } from './convergence-state.js';
import { cleanAct1 } from './act1-state.js';
import { cleanValech } from './valech-state.js';
import { cleanOrbitalOps, cleanOrbitalRuns } from './orbital-ledger.js';
import { cleanPower } from './flight-power.js';
import { EXPANDED_GEAR } from './item-families.js';
import { CONSUMABLES, PARTS, VALUABLES } from './catalog.js';

export const OLD = 'veyra-burning-1', SLOT = 'veyra-burning-2-slot', LAST = 'veyra-burning-2-last';
const SLOTS = [1, 2, 3], STASH = 160, key = n => SLOT + n, bak = n => SLOT + n + '-backup', hurt = n => SLOT + n + '-damaged';
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const TABLES = ['deeds', 'met', 'shop', 'chose', 'checks', 'drift', 'posts', 'homes', 'garage', 'cards', 'trials', 'silt', 'deeps', 'quests', 'econ', 'trip', 'contracts', 'ext', 'locker', 'merch', 'looks', 'granted', 'ug', 'fac', 'rel', 'arc', 'tips', 'kharuun', 'veyra', 'zenithSim', 'elyndra', 'act1', 'fracturedRoutes', 'convergence', 'turf', 'capitalLockers', 'capitalCrew', 'capitalStores', 'capitalCommand', 'road', 'stillblade']; // flags that hold a table: anything else there would break the code that writes to them
// A world's catalogue adds its own optional table here. clean(table) returns the
// table to restore; builds without that world keep the flag untouched.
const WORLD_TABLES = new Map();
export function registerSavedTable(name, clean) {
  if (typeof clean !== 'function' || TABLES.includes(name)) throw new Error(`Invalid or repeated saved table: ${name}`);
  TABLES.push(name); WORLD_TABLES.set(name, clean);
}

registerSavedTable('militaryOperations', cleanMilitaryOperations);
registerSavedTable('squadron', cleanSquadron);
registerSavedTable('flightPower', cleanPower);
registerSavedTable('corpseLoot',cleanCorpseLoot);

// Builds from before the catalog drop the slots and pack items they do not know. They keep unknown flags, so those
// belongings are moved (never copied) into flags.ext when a save is made and moved back when it is played.
const NEW_SLOTS = ['visor','boots','charm','rig','frame','head','neck','hands','legs','back','mainhand','offhand','ring','relic','utility','primary','sidearm','scattergun','longbolt'], LEGACY_SLOTS=['blade','grip','gun','coat','ship1','ship2'], GEAR_IDS=new Set(EXPANDED_GEAR.map(g=>g.id)), NEW_IDS = new Set([...CONSUMABLES, ...PARTS, ...VALUABLES].map(d => d.id));
const list = v => (Array.isArray(v) ? v : []), newGear = g => NEW_SLOTS.includes(g?.slot)||GEAR_IDS.has(g?.id), newItem = e => NEW_IDS.has(e?.id);
const without = (a, test) => list(a).filter(e => !test(e)), only = (a, test) => list(a).filter(test);
// Returns a copy of snapshot o laid out for storage; o and the live state it points into are left alone
export function stow(o) {
  const r = o.rpgx?.rpg, h = o.flags?.homes, ext = {}, flags = { ...o.flags };
  let out = o;
  delete flags.ext;
  if (r) {
    ext.gear = only(r.inventory, newGear); ext.bag = only(r.bag, newItem);
    const moved=new Set(ext.gear.map(g=>g.uid));
    ext.equipped=Object.fromEntries([...NEW_SLOTS,...LEGACY_SLOTS].map(k=>[k,r.equipped?.[k]]).filter(([k,v])=>v!=null&&(NEW_SLOTS.includes(k)||moved.has(v))));
    if(list(r.loadouts).length)ext.loadouts=list(r.loadouts);
    ext.quick = list(r.quick); ext.buffs = list(r.buffs);
    const equipped = { ...r.equipped }; for (const k of NEW_SLOTS) delete equipped[k];for(const k of LEGACY_SLOTS)if(moved.has(equipped[k]))equipped[k]=null;
    const rpg = { ...r, inventory: without(r.inventory, newGear), bag: without(r.bag, newItem), equipped }; delete rpg.quick; delete rpg.buffs;delete rpg.loadouts;
    out = { ...o, rpgx: { ...o.rpgx, rpg } };
  }
  if (h) {
    ext.homeGear = only(h.gear, newGear); ext.homeBag = only(h.bag, newItem);
    flags.homes = { ...h, gear: without(h.gear, newGear), bag: without(h.bag, newItem) };
  }
  return { ...out, flags: { ...flags, ext } };
}
// Puts them back, in place. What no longer fits the pack (an older build may have filled it) goes to the locker.
export function unstow(o, cap, slotted = () => true) {
  const ext = o?.flags?.ext; if (!plain(ext)) return o;
  const r = o.rpgx?.rpg;
  if (r) {
    r.inventory = list(r.inventory).slice(); r.bag = list(r.bag).slice(); r.equipped = { ...r.equipped };
    const lock = plain(o.flags.locker) ? o.flags.locker : (o.flags.locker = {}); lock.gear = list(lock.gear); lock.bag = list(lock.bag);
    let used = r.inventory.length + r.bag.filter(slotted).length; // quest items take no slot
    let uid = Math.max(Number.isFinite(r.uid) ? r.uid : 1, ...r.inventory.map(g => (g?.uid | 0) + 1));
    const taken = new Set(r.inventory.map(g => g?.uid)), moved = new Map();
    for (const g of list(ext.gear)) {
      if (!plain(g)) continue;
      if (used >= cap) { lock.gear.push(g); continue; }
      const id = taken.has(g.uid) || !Number.isInteger(g.uid) ? uid++ : g.uid;
      moved.set(g.uid, id); taken.add(id); r.inventory.push({ ...g, uid: id }); used++;
    }
    for (const e of list(ext.bag)) { if (!plain(e)) continue; if (used >= cap) { lock.bag.push(e); continue; } r.bag.push(e); used++; }
    for (const [k, v] of Object.entries(plain(ext.equipped) ? ext.equipped : {})) if ((NEW_SLOTS.includes(k)||LEGACY_SLOTS.includes(k))&&moved.has(v)&&r.equipped[k]==null) r.equipped[k] = moved.get(v);
    if(Array.isArray(ext.loadouts))r.loadouts=ext.loadouts.map(l=>({...l,equipped:Object.fromEntries(Object.entries(plain(l?.equipped)?l.equipped:{}).map(([k,v])=>[k,moved.has(v)?moved.get(v):v]))}));
    if (ext.quick) r.quick = ext.quick; if (ext.buffs) r.buffs = ext.buffs;
    r.uid = Math.max(uid, ...[...taken].map(u => (u | 0) + 1));
  }
  const h = o.flags.homes;
  if (h) { // the stash is cut to size when it is opened, so what an older build left no room for goes to the locker too
    h.gear = list(h.gear).slice(); h.bag = list(h.bag).slice(); let used = h.gear.length + h.bag.length;
    for (const [from, to] of [[ext.homeGear, 'gear'], [ext.homeBag, 'bag']]) for (const e of list(from)) {
      if (used < STASH) { h[to].push(e); used++; continue; }
      const lock = plain(o.flags.locker) ? o.flags.locker : (o.flags.locker = {}); lock[to] = [...list(lock[to]), e];
    }
  }
  delete o.flags.ext;
  return o;
}

// Bring a save of any older format up to the current one, one version at a time; null if it is not a usable save
export function upgrade(o, ships) {
  if (!plain(o) || !Number.isFinite(o.story) || o.story < 0) return null;
  let s = { ...o, story: Math.floor(o.story) };
  if (!s.v) {
    s = { ...s, v: 2, step: 0 };
    // Format 1 predates Kharuun's Glass Expanse: its unscoped 'glass'
    // was Veyra's Glass Market. Record that historical scope at migration
    // rather than guessing among modern duplicate place IDs at spawn.
    if (s.last === 'glass' && s.lastZone == null) s.lastZone = 'city';
  }
  if (s.v !== 2) return null;
  const bad = (keys, ok) => keys.some(k => s[k] != null && !ok(s[k])), known = k => typeof k === 'string' && Object.hasOwn(ships, k);
  if (bad(['credits', 'paint', 'rep', 't', 'step', 'at'], Number.isFinite) || bad(['flags', 'upgrades', 'cargo'], plain) || bad(['owned'], v => Array.isArray(v) && v.every(known)) || bad(['ship'], known) || bad(['last'], v => typeof v === 'string')) return null;
  if ('lastZone' in s && (typeof s.lastZone !== 'string' || !s.lastZone || !s.last)) delete s.lastZone; // optional format-2 scope
  if (s.flags) { s.flags = { ...s.flags }; for (const k of TABLES) if (s.flags[k] != null && !plain(s.flags[k])) delete s.flags[k]; }
  cleanStartingCredits(s.flags, s.story);
  if (s.flags && Object.hasOwn(s.flags, 'convergence')) {
    const campaign = cleanConvergence(s.flags.convergence);
    if (campaign) s.flags.convergence = campaign; else delete s.flags.convergence;
  }
  if(s.flags&&Object.hasOwn(s.flags,'ressaRace'))s.flags.ressaRace=cleanRaceRecord(s.flags.ressaRace);
  if (s.flags && Object.hasOwn(s.flags,'braxtonGolf')) s.flags.braxtonGolf=cleanGolfRecord(s.flags.braxtonGolf);
  if (plain(s.flags?.zenithSim)) s.flags.zenithSim=cleanSimRecords(s.flags.zenithSim);
  if (s.flags && Object.hasOwn(s.flags, 'prologue') && !prologueCheckpoint(s)) delete s.flags.prologue;
  if (s.flags && Object.hasOwn(s.flags,'cinematicSeen')) { const seen=cleanCinematicSeen(s.flags.cinematicSeen); if(seen.length) s.flags.cinematicSeen=seen; else delete s.flags.cinematicSeen; }
  if (s.flags && Object.hasOwn(s.flags,'act1')) { const act = cleanAct1(s.flags.act1); if (act) { if (!s.flags.hush && s.story === 0) { delete act.awake; delete act.firstPush; if (act.awakeningStep === 2) act.awakeningStep = 1; } s.flags.act1 = act; } else delete s.flags.act1; }
  if (s.flags && 'veyraCampaign' in s.flags) {
    const campaign = cleanVeyraCampaign(s.flags.veyraCampaign);
    if (s.story >= 8 && s.flags.won && campaign) s.flags.veyraCampaign = campaign;
    else delete s.flags.veyraCampaign;
  }
  if (plain(s.flags?.arc) && 'valech' in s.flags.arc) {
    s.flags.arc = { ...s.flags.arc };
    const valech = cleanValech(s.flags.arc.valech);
    if (valech) s.flags.arc.valech = valech; else delete s.flags.arc.valech;
  }
  if (plain(s.flags?.ug)) s.flags.ug = cleanUndergroundContinuation(s.flags.ug);
  if (s.flags && Object.hasOwn(s.flags, 'orbitalOps')) s.flags.orbitalOps = cleanOrbitalOps(s.flags.orbitalOps);
  if (s.flags && Object.hasOwn(s.flags, 'orbitalRuns')) s.flags.orbitalRuns = cleanOrbitalRuns(s.flags.orbitalRuns);
  if (s.flags && Object.hasOwn(s.flags, 'capitalFleet')) s.flags.capitalFleet = cleanCapitalFleet(s.flags.capitalFleet);
  for(const [key,clean] of [['capitalCrew',cleanCapitalCrew],['capitalStores',cleanCapitalStores],['capitalCommand',cleanCapitalCommand]])if(s.flags&&Object.hasOwn(s.flags,key)){
    const rows=clean(s.flags[key],s.flags.capitalFleet,s.owned);if(Object.keys(rows).length)s.flags[key]=rows;else delete s.flags[key];
  }
  if(s.flags&&Object.hasOwn(s.flags,'capitalLockers')){
    const lockers=cleanCapitalLockers(s.flags.capitalLockers,s.flags.capitalFleet);
    if(Object.keys(lockers).length)s.flags.capitalLockers=lockers;else delete s.flags.capitalLockers;
  }
  if(plain(s.flags?.road)&&Object.hasOwn(s.flags.road,'muster')){const m=cleanMuster(s.flags.road.muster);s.flags.road={...s.flags.road};if(Object.keys(m).length)s.flags.road.muster=m;else delete s.flags.road.muster;}
  // Planet-local steps are consumed with strict comparisons. Repair only damaged
  // fields, keeping valid progress, optional ownership and unrelated keys intact.
  const localStep = (record, max, choices) => {
    const fixed = { ...record };
    if (!Number.isInteger(fixed.step) || fixed.step < 0 || fixed.step > max) fixed.step = 0;
    if (!choices.includes(fixed.choice)) delete fixed.choice;
    return fixed;
  };
  const kharuun = s.flags?.kharuun;
  if (plain(kharuun)) {
    const fixed = localStep(kharuun, 5, ['cut', 'rigged']);
    if (plain(kharuun.act2)) fixed.act2 = localStep(kharuun.act2, 6, ['deal', 'fight']);
    else delete fixed.act2;
    if (plain(kharuun.act3)) {
      const a = localStep(kharuun.act3, 6, ['local', 'shared', 'meter']);
      for (const k of ['evidence','samples']) if (a[k] != null && (!Number.isInteger(a[k]) || a[k] < 0 || a[k] > 7)) delete a[k];
      if (a.field != null && ![1,3,4].includes(a.field)) delete a.field;
      if (a.step===2 && a.evidence===7) a.step=3;
      if (a.step>=3 && a.evidence!==7) a.step=2;
      if (a.step>=5 && !a.choice) a.step=4;
      if (a.field===3 && a.samples!==7) a.field=1;
      if (a.field === 1 && a.samples === 7) a.field = 3;
      if (a.step!==6 || a.field!==4 || !['asked','drivers','keepers'].includes(a.lampPlan)) delete a.lampPlan;
      fixed.act3 = a;
    } else delete fixed.act3;
    if (fixed.act3?.step===6 && plain(kharuun.act4)) {
      const a=localStep(kharuun.act4,5,['audit','restitution','withdraw']);
      if (!Number.isInteger(a.receipts)||a.receipts<0||a.receipts>7)a.receipts=0;
      if(a.step>=2&&a.receipts!==7)a.step=1;
      if(a.step>=4&&!a.choice)a.step=3;
      fixed.act4=a;
    } else delete fixed.act4;
    if(fixed.act4?.step===5&&plain(kharuun.act5)){
      const a=localStep(kharuun.act5,4,['metered','brokered','freed']);
      if(!Number.isInteger(a.witnesses)||a.witnesses<0||a.witnesses>7)a.witnesses=0;
      if(a.step>=2&&a.witnesses!==7)a.step=1;
      if(a.step>=3&&!a.choice)a.step=2;
      if(a.step!==4||a.orbitReceipt!==true)delete a.orbitReceipt;
      if(a.step===4&&plain(a.side)){
        const side={};for(const id of ['glass','redscar','irongrave'])if(plain(a.side[id])){
          const r=a.side[id],step=[1,2,3].includes(r.step)?r.step:1,choice=[0,1].includes(r.choice)?r.choice:null;
          side[id]=step>1&&choice!==null?{step,choice}:{step:1};
        }a.side=side;
      }else delete a.side;
      fixed.act5=a;
    }else delete fixed.act5;
    if ('ground' in fixed) fixed.ground = cleanGroundRecords(fixed.ground);
    s.flags.kharuun = fixed;
    // The existing acquisition flag stays readable by earlier format-2 builds.
    if (fixed.rover === true) claimGround(s.flags, 'kharuun', 'dustrunner', 'rover');
    if (groundRecord(s.flags, 'kharuun', 'dustrunner')?.type === 'rover') fixed.rover = true;
  }
  if (plain(s.flags?.elyndra)) { const e=cleanElyndra(s.flags.elyndra); if ('ground' in e) e.ground=cleanGroundRecords(e.ground); s.flags.elyndra=e; }
  for (const [name, clean] of WORLD_TABLES) if (plain(s.flags?.[name])) { const e = clean(s.flags[name]); if (plain(e)) s.flags[name] = e; else delete s.flags[name]; }
  if (plain(s.flags?.veyra) && 'ground' in s.flags.veyra) s.flags.veyra = {...s.flags.veyra,ground:cleanGroundRecords(s.flags.veyra.ground)};
  for (const f of ['upgrades', 'cargo']) if (s[f]) s[f] = Object.fromEntries(Object.entries(s[f]).filter(([, v]) => Number.isFinite(v)));
  if ('heat' in s) { if (Number.isFinite(s.heat)) s.heat = Math.max(0, Math.min(5, s.heat)); else delete s.heat; } // wanted level: optional, and not worth losing a save over
  if ('hstep' in s && !(Number.isInteger(s.hstep) && s.hstep >= 0)) delete s.hstep; // calling checkpoint: optional
  { const j = s.job; // the running side job: optional; a bad one is dropped, never fatal
    if ('job' in s && !(plain(j) && typeof j.kind === 'string' && Number.isFinite(j.seed) && Number.isInteger(j.i) && j.i >= 0 && (j.pos == null || (Array.isArray(j.pos) && j.pos.length === 3 && j.pos.every(Number.isFinite))))) delete s.job; }
  s.owned = ownedShips(s);
  if (!s.owned.length && known('kestrel')) grantShip(s, 'kestrel', ships);
  s.ship ||= (s.owned.includes('kestrel') ? 'kestrel' : s.owned[0]);
  if (s.ship && !s.owned.includes(s.ship)) grantShip(s, s.ship, ships);
  s.mods = cleanMods(s.mods, s.flags); s.fleet = cleanFleet(s.fleet, s.owned, s.paint, s.mods); // fleets came later: older saves get one fitting per owned ship
  return s;
}

// ls: a localStorage; ships: the table of known hulls; title: chapter number to name
export function createSaves({ ls, ships, title = () => null, now = Date.now, accept = () => true }) {
  const observed = new Map();
  const raw = k => { try { return ls.getItem(k); } catch { return null; } };
  const put = (k, text) => { try { ls.setItem(k, text); return true; } catch { return false; } };
  const parse = text => { try { return JSON.parse(text); } catch { return null; } };
  const check = o => accept(o) ? upgrade(o, ships) : null, from = k => check(parse(raw(k)));
  const about = s => ({ chapter: s.story + 1, title: title(s.story, s), ...(prologueCheckpoint(s) ? { prologue: true } : {}), credits: s.credits || 0, at: s.at || 0 });
  const api = {
    check, parse: text => check(parse(text)),
    read: n => from(key(n)),
    // A slot is used, empty, or broken: something is there that cannot be read, and must not pass for empty
    list: () => SLOTS.map(n => {
      const text = raw(key(n)); if (text == null) return { n, used: false };
      const s = api.read(n); if (s) return { n, used: true, ...about(s) };
      const b = from(bak(n)); return { n, used: false, broken: parse(text)?.v > 2 ? 'newer' : 'damaged', backup: b && about(b) };
    }),
    last: () => { const n = parse(raw(LAST)); return SLOTS.includes(n) ? n : 1; },
    setLast: n => put(LAST, JSON.stringify(n)),
    recent() { const l = api.last(); return api.list().filter(s => s.used).sort((a, b) => b.at - a.at || (b.n === l) - (a.n === l) || a.n - b.n)[0]?.n || 0; },
    // Where a new game goes when the player was not asked: an empty slot, never a broken one while another will do
    free() { const l = api.list(); return l.find(s => !s.used && !s.broken)?.n || 0; },
    // A session can save only over the revision it opened or wrote. Raw
    // comparison also detects same-millisecond writes and restored backups.
    write(n, o) {
      if (!accept(o) || api.stale(n)) return false;
      const text = JSON.stringify({ ...o, at: now() });
      if (!put(key(n), text)) return false;
      observed.set(n, text);
      return true;
    },
    stale: n => observed.has(n) && raw(key(n)) !== observed.get(n),
    // Called before a slot is played or replaced: what is readable becomes the backup, what is not is set aside
    keep(n) {
      const text = raw(key(n)); observed.set(n, text);
      if (text != null) put(check(parse(text)) ? bak(n) : hurt(n), text);
    },
    restore(n) { const text = raw(bak(n)); if (!check(parse(text))) return false; const was = raw(key(n)); if (was != null && !api.read(n)) put(hurt(n), was); return put(key(n), text); },
    // The single save from before slots existed goes to slot 1, if nothing at all is there
    migrate() { if (raw(key(1)) != null) return; const s = from(OLD); if (s) put(key(1), JSON.stringify(s)); },
  };
  return api;
}
