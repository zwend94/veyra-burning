// The fleet's order book: the same short menus from the wheel, from Navigation and from a fighter.
// A menu open at the helm holds the battle still, so orders can be given with care.
import { G } from './core.js';
import { observeCapitalPractice } from './tutorial-exercises.js';
import { FLEET_FORMATIONS, FLEET_ORDERS, FLEET_FOCUS, FIGHTER_ORDERS, FIGHTER_ROLES, capitalSupply, warRecord } from './capital-command.js';
import { FLEET_TEMPLATES, defenceFor } from './fleet-theatres.js';
import { warLine } from './fleet-war.js';
import { debriefing, pilotOf, rankOfPilot, recordOf, ROSTER_PAGE_SIZE } from './squadron.js';
import { helmDistance as km } from './capital-helm-ui.js';
import { className } from './fleet-panel.js';
import { deck } from './capital-frame.js';
import * as R from './rpg.js';
import { ui as screen } from './ui.js';
import { record } from './orbit-battles.js';
import { VEH } from './ships.js';

const FLAG_ORDERS = { hold: 'Keep her course', attack: 'Attack the marked target', patrol: 'Patrol the area', defend: 'Hold here', retreat: 'Withdraw' };
const SIDES = { kindling: 'The Kindling', dominion: 'The Dominion', crown: 'The Crown', pirate: 'The raiders' };
export function createFleetOrders({ fleet, helm, facility, ui, release = () => {}, takeHelm = () => false }) {
  const ready = () => !!fleet.flag && !G.prologueActive && !G.crossing && !ui.isOpen() && G.zone === facility.berth?.pl.zone && (helm.active || G.mode === 'fly' || (G.mode === 'foot' && deck.aboard));
  const say = (name, sub, text, opts, back = open) => { release(); ui.choose({ name, sub, text, opts: [...opts, back ? { t: 'Back', f: () => setTimeout(back, 0) } : { t: 'Close' }] }); };
  const go = f => () => setTimeout(f, 0), told = (ok, why) => { if (!ok) ui.toast(why, 'bad'); };
  const list = (table, now, f, back) => Object.entries(table).map(([key, t]) => ({ t, note: key === now ? 'Current' : '', f: () => { f(key); if (back) setTimeout(back, 0); } }));
  // Places the helm can steer for besides the orbit's own facilities.
  function courses() {
    const a = fleet.action, out = [], mark = fleet.mark;
    if (a && !a.result) out.push({ id: 'fleet-action', name: a.def.title, pos: a.def.goal === 'leave' ? a.mark : a.at, r: a.def.goal === 'leave' ? 1 : 900 });
    if (mark?.alive) out.push({ id: 'fleet-mark', name: mark.name, pos: mark.at, r: mark.r + 500 });
    const g = fleet.guard; if (g?.ships.some(v => v.alive)) out.push({ id: 'fleet-guard', name: g.def.name, pos: g.home, r: 1200 });
    return out;
  }
  function open() {
    if (!fleet.flag) return; const r = fleet.report(), a = fleet.action, s = capitalSupply(G), opts = [];
    if (a && !a.result) opts.push({ t: 'Set course for the action', note: a.def.title, off: G.mode === 'fly', f: go(sail) });
    else opts.push({ t: 'Actions in this orbit', note: `${fleet.offers().length} known`, f: go(actions) });
    if (r.board && !r.party) opts.push({ t: 'Board ' + r.board.name, note: `${r.flag.profile.boarders} hands`, f: () => { const b = fleet.board(); told(b.ok, b.why); } });
    if (r.wreck) opts.push({ t: 'Salvage the wreck of ' + r.wreck.name, f: () => fleet.salvage() });
    opts.push({ t: 'Mark a target', note: r.mark ? r.mark.name : 'None', off: !fleet.contacts().length, f: go(targets) }, { t: 'Aim at', note: FLEET_FOCUS[r.focus], f: go(focus) },
      { t: 'Escort orders', note: `${r.own.length - 1} sailing`, off: r.own.length < 2, f: go(escorts) }, { t: 'Formation', note: FLEET_FORMATIONS[r.form], off: r.own.length < 2, f: go(forms) },
      { t: 'Fighter orders', note: r.wings.all ? `${r.wings.up} of ${r.wings.all} flying` : 'No fighters', off: !r.wings.all, f: go(fighters) },
      { t: 'Flagship, while nobody steers', note: FLAG_ORDERS[r.order] || FLEET_ORDERS[r.order] || '', f: go(flagship) });
    const result=fleet.debrief, total=fleet.roster().total;
    if (result) opts.push({ t:'Debriefing', note:result.def.title, f:go(debrief) });
    if (total) opts.push({ t:'Squadron roster', note:`${total} pilot${total===1?'':'s'}`, f:go(squadron) });
    if (a && !a.result) opts.push({ t: 'Break off the action', note: 'Counts as a loss', f: () => fleet.abandon() });
    say('Fleet command', r.flag.name, `${className(r.flag)}, hull ${Math.round((r.flag.hullShare ?? 1) * 100)}%. Stores ${Math.round(s.now)} of ${s.room}.`, opts, null);
  }
  function sail() { if (!helm.active && !takeHelm()) return; helm.setCourse('fleet-action'); }
  function actions() {
    const guard = defenceFor(G.zone), toll = warRecord(G).toll[G.zone] || 0;
    say('Actions', 'Orbital war', (guard ? `${guard.name} guards this orbit${toll ? `, short of ${toll} ship${toll > 1 ? 's' : ''}` : ''}.` : 'Nobody guards this orbit.') + ' ' + warLine(G, G.zone, n => SIDES[n] || n),
      fleet.offers().map(({ def, won, why }) => ({ t: def.title, note: `${FLEET_TEMPLATES[def.kind].name}${won ? ` · won ${won}` : ''}${why ? ' · ' + why : ''}`, off: !!why, f: go(() => brief(def, won)) })));
  }
  function brief(def, won) {
    const [story,...pages]=fleet.brief(def);
    say(def.title, FLEET_TEMPLATES[def.kind].name, [won?`${def.done} ${story}`:story,...pages], [{ t: 'Begin', note: 'Your escorts sail with you', f: () => { const b = fleet.begin(def.id); if (!b.ok) return told(false, b.why); if (G.mode !== 'fly') setTimeout(sail, 0); } }], actions);
  }
  const pageOptions = (page,pages,openPage) => [
    ...(page > 0 ? [{t:'Previous page',f:go(()=>openPage(page-1))}] : []),
    ...(page+1 < pages ? [{t:'Next page',f:go(()=>openPage(page+1))}] : [])
  ];
  function debrief(page=0) {
    const d=fleet.debrief;if(!d)return;
    const pages=Math.max(1,Math.ceil(d.report.rows.length/ROSTER_PAGE_SIZE)),i=Math.min(pages-1,Math.max(0,page));
    say(d.def.title,'Debriefing',debriefing(d.def,d.report,i),pageOptions(i,pages,debrief));
  }
  function squadron(page=0) {
    const records=G.flags.squadron || {},list=fleet.roster(page);
    say('Squadron roster',`Page ${list.page+1} of ${list.pages} · ${list.total} pilots`,list.rows.map(p=>{
      const who=pilotOf(p.id),r=recordOf(records,p.id);
      return `${who.callsign}, ${rankOfPilot(r.xp)} ${who.name}: ${p.role} · ${p.ship}${p.stored?' (stored)':''}, ${r.sorties} sortie${r.sorties===1?'':'s'}, ${r.wins} won`;
    }).join('\n'),pageOptions(list.page,list.pages,squadron));
  }
  const targets = () => say('Mark a target', 'Fleet command', 'Marking is not firing. Ships on attack orders shoot at what you mark.', fleet.contacts().slice(0, 8).map(v => ({ t: v.name, note: `${className(v)} · ${km(v.at.distanceTo(fleet.flag.at))}${v === fleet.mark ? ' · marked' : ''}`, f: () => { fleet.setMark(v); if (!fleet.enemies().includes(v)) setTimeout(() => ask(v), 0); } })));
  const ask = v => say(v.name, className(v), 'She has done nothing to you. Firing on her brings the whole squadron down on us.', [{ t: 'Open fire', f: () => { fleet.engage(); fleet.setOrder('attack'); } }, { t: 'Only watch her' }], null);
  const focus = () => say('Aim at', 'Fleet command', 'Which part of the marked ship every gun goes for first.', list(FLEET_FOCUS, fleet.report().focus, fleet.setFocus));
  const forms = () => {
    const book=G.flags,berth=facility.berth;
    return say('Formation', 'Fleet command', 'How the escorts sail around the flagship.', list(FLEET_FORMATIONS, fleet.report().form, key=>{
      const before=fleet.report().form,ok=fleet.setForm(key);
      observeCapitalPractice(G,'fleet-formation',G.flags===book&&facility.berth===berth&&ok===true&&fleet.own.length>1&&before!==key&&fleet.report().form===key);
    }));
  };
  const escorts = () => {
    const book=G.flags,berth=facility.berth;
    return say('Escort orders', 'Fleet command', '', [{ t: 'All escorts', f: go(() => say('All escorts', 'Orders', '', list(FLEET_ORDERS, null, k => order(k,null,book,berth)), escorts)) }, ...fleet.own.slice(1).map(v => ({ t: v.name, note: `${className(v)}, hull ${Math.round((v.hullShare ?? 1) * 100)}% · ${FLEET_ORDERS[v.order]}`, f: go(() => say(v.name, 'Orders', '', list(FLEET_ORDERS, v.order, k => order(k,v.ref,book,berth)), escorts)) }))]);
  };
  function order(key, ref = null,book=G.flags,berth=facility.berth) {
    const rows=fleet.own.slice(1).filter(v=>ref==null||v.ref===ref),changed=rows.some(v=>v.order!==key);
    if (key === 'rally') fleet.rally(null); const ok=fleet.setOrder(key, ref); if (['attack', 'flank'].includes(key)) fleet.engage();
    observeCapitalPractice(G,'escort-order',G.flags===book&&facility.berth===berth&&ok===true&&changed&&rows.length>0&&rows.every(v=>v.order===key)&&['escort','defend','patrol','protect','reserve','rally','retreat'].includes(key));
  }
  const flagship = () => say('Flagship', 'Orders for the watch', 'What the watch does with the ship while you are away from the wheel.', list(FLAG_ORDERS, fleet.order, k => fleet.setOrder(k, fleet.flag.ref)));
  function fighters() {
    const decks = fleet.own.filter(v => v.wing.length);
    say('Fighter orders', 'Flight deck', '', [
      ...decks.map(v => ({ t: v.name, note: `${v.wing.filter(f => f.up).length} of ${v.wing.length} flying`, f: go(() => fighterDeck(v)) })),
      ...list(FIGHTER_ORDERS, fleet.flag.wingOrder, k => { fleet.setWing(k); if (k === 'attack') fleet.engage(); }),
    ]);
  }
  function fighterDeck(v) {
    say(v.name, 'Flight deck', 'Select a fighter to launch or recall it.', v.wing.map(f => {
      const personal = f.craft === G.ship;
      const note = personal ? 'Player aircraft' : f.out ? 'Deployed' : `Berthed · ${Math.round((f.hp ?? 1) * 100)}% hull`;
      return { t: f.craft ? VEH[f.craft].name : FIGHTER_ROLES[f.k].name, note, off: personal || f.out && !f.up, f: go(() => fighterOrder(v, f)) };
    }), fighters);
  }
  function fighterOrder(v, f) {
    const book=G.flags,berth=facility.berth;
    say(f.craft ? VEH[f.craft].name : FIGHTER_ROLES[f.k].name, v.name, '', [
      { t: f.up ? 'Recall' : 'Launch', f: () => {
        const returning=f.up,flight=returning?[...(fleet.wings?.up??[])].find(([,q])=>q.v===v&&q.rec.id===f.id)?.[0]:null,already=flight?.homing===true;
        const ok=returning?fleet.recallFighter(v.ref,f.id):fleet.launchFighter(v.ref,f.id);
        told(ok,'Flight operations are unavailable. Check the hangar and local fighter limit.');
        if(returning)observeCapitalPractice(G,'fighter-recall',G.flags===book&&facility.berth===berth&&fleet.own.includes(v)&&ok===true&&!!flight&&!already&&flight.homing===true);
        else observeCapitalPractice(G,'fighter-launch',G.flags===book&&facility.berth===berth&&fleet.own.includes(v)&&ok===true&&f.up===true);
      } },
    ], () => fighterDeck(v));
  }
  return { open, courses, ready, actions };
}

// What a fight leaves in your purse, your hold and other people's opinion of you.
export function fleetReward(e) {
  if (e.pay) { G.credits += e.pay; if (e.kind === 'won') screen.banner(e.def.title, `${e.pay.toLocaleString()} cr`); }
  if (e.kind === 'won') { for (const [f, n] of Object.entries(e.def.stand || {})) R.stand(f, n); R.addXp(R.XP.job * 2, e.def.title); if (e.def.sky) record(e.def.sky, 'won', true, false); }
  else if (e.kind === 'lost' && e.def.sky) record(e.def.sky, 'lost', false, false);
  else if (e.kind === 'sunk') { R.addXp(R.XP.subsystem * e.rank); if (e.faction === 'dominion') { R.stand('dominion', -1); R.stand('kindling', 1); } }
  else if (e.kind === 'salvage') { const got = [['plating', 1 + e.rank], ['scrap', 3 + e.rank * 2]].map(([m, n]) => { const k = R.addMaterial(m, n); return k ? `${k} ${R.MATERIALS[m].toLowerCase()}` : ''; }).filter(Boolean), cash = 350 * e.rank ** 2; G.credits += cash; screen.toast(`${e.name}: ${[...got, cash.toLocaleString() + ' cr'].join(', ')}.`, 'good'); }
}
