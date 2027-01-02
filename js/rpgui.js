// The character screen (hero, skills, gear, journal) and the role-playing part of the save.
import { G } from './core.js';
import { tutorialExercises } from './tutorial-exercises.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import * as R from './rpg.js';
import { DISCIPLINE_BY_ID } from './hush-disciplines.js';
import * as J from './journal.js';
import { deeds } from './deeds.js';
import './deeds-veyra.js';
import {codexMapRule,codexMapRows,codexMapWaypoint} from './codex-map.js';
import * as F from './factions.js';
import * as Rel from './relations.js';
import { applyStats, resetGrowth } from './player.js';
import { inventory, compare } from './invui.js';
import { SHIPBOARD_FIELD_KIT } from './prologue-state.js';
import { icon } from './icons.js';
import {surveyFinds} from './finds.js';
import { createEquipmentPreview } from './equipment-preview.js';
import { BLADE_FORMS, WORKSHOP_BLADE_FORMS, BLADE_ARCHETYPES, FRAME_ID, tierName, tierRoman } from './stillblade-forms.js';

export const rpgToSave = () => ({ rpg: R.rpgSave(), journal: J.journalSave() });
export function rpgFromSave(o) { R.rpgLoad(o?.rpg); J.journalLoad(o?.journal); resetGrowth(); }

const $ = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
const button = (parent, text, cls, key, fn) => { const b = $('button', cls, parent, text); b.type = 'button'; b.dataset.k = key; b.onclick = fn; return b; };
const cap = s => s[0].toUpperCase() + s.slice(1);

const TABS = { hero: 'Hero', factions: 'Factions', skills: 'Skills', gear: 'Gear', inventory: 'Inventory', journal: 'Journal' };
const PAGES = { codex: 'Codex', log: 'Log', achievements: 'Achievements', record: 'Record' };
const TREE = { blade: 'Blade', hush: 'Hush', gunhand: 'Gunhand', pilot: 'Pilot' };
const WHO = { kindling: 'The Kindling', dominion: 'The Dominion', syndicate: 'Sump syndicate', traders: 'Free traders' };
const SLOT = { blade: 'Keystone', grip: 'Grip', frame: 'Blade form', gun: 'Gun mod', visor: 'Visor', coat: 'Coat', boots: 'Boots', charm: 'Charm', rig: 'Ship rig', ship1: 'Ship bay 1', ship2: 'Ship bay 2', ship: 'Ship module',head:'Head / helmet',neck:'Neck',hands:'Hands',legs:'Legs',back:'Back',mainhand:'Main hand',offhand:'Off hand',ring:'Ring',relic:'Relic',utility:'Utility',primary:'Primary weapon',sidearm:'Sidearm',scattergun:'Scattergun',longbolt:'Longbolt' };
const slotName = k => SLOT[k] || cap(k);
const matchesSlot=(item,k)=>item.slot===k||(item.slot==='ship'&&(k==='ship1'||k==='ship2'));
const equippedSlot=(state,it)=>R.SLOTS.find(k=>state.equipped[k]===it.uid);
// powers thrown with cast, and anything a skill's line does not say
const CASTS = { sense: 'Rank 2 also shows things to find.', slow: 'Enemies, their shots and ships slow. You do not.', sway: 'Rank 1 turns troopers and thugs, rank 2 officers, rank 3 marksmen and shield troopers.', ward: 'Lasts until spent, or a few seconds.', mend: 'Heals you and Kindling fighters nearby.', pacify: 'Hitting one wakes it.', crush: 'One enemy, through any shield.', arc: 'Jumps between enemies standing close.' };
const WORDS = {
  hpMax: 'maximum health', hpRegen: 'health regained per second', dmgTaken: 'damage taken', bladeDmg: 'blade damage', chainDmg: 'chain cut damage',
  heavyCharge: 'heavy cut charge time', deflectWindow: 's deflect window', lungeRange: 'm lunge reach', finisherDmg: 'finisher damage', riposteDmg: 'riposte damage',
  focusMax: 'maximum focus', focusRegen: 'focus per second', focusCost: 'power cost', pushForce: 'push and pull strength', leapHeight: 'm leap height',
  heatCap: 'gun heat capacity', heatCool: 'gun cooling', sidearmDmg: 'sidearm damage', scatterDmg: 'scattergun damage', longboltDmg: 'longbolt damage',
  gunSpread: 'gun spread', pulseCharges: 'pulse charges', pulseRecharge: 'pulse recharge time', dashCooldown: 'dash cooldown', packTime: 'boost pack time',
  shipHull: 'ship hull', shipShield: 'ship shield', shipRegen: 'shield recovery', shipSpeed: 'ship speed', boostTime: 'ship boost time',
  shipLaserDmg: 'ship laser damage', missileDmg: 'missile damage', missileCount: 'missiles carried', lockTime: 'missile lock time',
  rollCooldown: 'barrel roll cooldown', skipCharge: 'skip spool time', lootMul: 'salvage found',
  senseRange: 'm sense range', slowTime: 's of slowed time', swayTime: 's of sway', wardHp: 'damage the shell takes', mendHeal: 'health mended',
  pacifyTime: 's of calm', crushDmg: 'crush damage', arcTargets: 'further arc jumps', arcDmg: 'arc damage',
};
const FLAGS = { deflectAim: 'Deflected bolts hit harder', finisher: 'Unlocks the finisher', riposte: 'Unlocks the riposte' };
export function effect(key, v) {
  if (FLAGS[key]) return FLAGS[key];
  const d = R.STATS[key], w = WORDS[key] || d?.desc || key, sign = v > 0 ? '+' : '';
  if (d?.mode === 'mul') return `${sign}${Math.round(v * 100)}% ${w}`;
  const n = `${sign}${Math.round(v * 1000) / 1000}`;
  return /^[sm] /.test(w) ? n + w : `${n} ${w}`;
}

const CSS = `
.char { display: flex; align-items: center; justify-content: center; padding: 10px; background: color-mix(in srgb, var(--noir-background) 86%, transparent); }
.char .sheet { width: min(1100px, 100%); height: 100%; max-height: 760px; padding: 14px 18px; gap: 10px; }
.char .head { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; flex: none; }
.char .head h2 { font-size: 28px; color: var(--noir-job); }
.char .pts { font: 700 19px var(--cond); padding: 4px 12px; background: color-mix(in srgb, var(--noir-text) 10%, transparent); }
.char .pts.has { background: var(--noir-job); color: var(--noir-background); }
.char .head .btn { margin-left: auto; }
.char .tabs { display: flex; gap: 6px; flex-wrap: wrap; flex: none; }
.char .body { flex: 1; padding: 3px; overscroll-behavior: contain; }
.char h3 { font: 700 21px var(--cond); color: var(--noir-highlight); border-bottom: 1px solid color-mix(in srgb, var(--noir-text) 25%, transparent); margin-bottom: 8px; }
.char section { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.char .bar { grid-template-columns: 112px 1fr 64px; }
.char .span { display: grid; grid-template-columns: auto 1fr auto; gap: 8px; align-items: center; font: 600 14px var(--cond); }
.char .axis { position: relative; height: 10px; background: linear-gradient(90deg, var(--noir-hostile), color-mix(in srgb, var(--noir-text) 18%, transparent) 50%, var(--noir-navigation)); }
.char .axis i { position: absolute; top: -4px; width: 4px; height: 18px; margin-left: -2px; background: var(--noir-text); }
.char .trees { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; align-items: start; }
.char .card { padding: 9px 11px; background: color-mix(in srgb, var(--noir-raised) 45%, transparent); border-left: 3px solid color-mix(in srgb, var(--noir-text) 25%, transparent); display: flex; flex-direction: column; gap: 4px; }
.char .card b { display: flex; justify-content: space-between; gap: 8px; font-size: 18px; line-height: 1.15; }
.char .card p, .char .card small { font-size: 13px; }
.char .card small, .char .locked { color: var(--noir-muted); }
.char .card.got { border-left-color: var(--noir-job); }
.char .card .why { color: var(--noir-danger-text); }
.char .card .btn { align-self: flex-start; min-width: 96px; }
.char .btn[aria-disabled="true"] { opacity: .45; cursor: default; }
.char .list { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 8px; }
.char .r0 { border-left-color: var(--noir-text); } .char .r1 { border-left-color: var(--noir-navigation); } .char .r2 { border-left-color: var(--noir-highlight); } .char .r3 { border-left-color: var(--noir-rare); } .char .r4 { border-left-color: var(--noir-warning); }
.char .r1 b { color: var(--noir-navigation); } .char .r2 b { color: var(--noir-highlight); } .char .r3 b { color: var(--noir-rare); } .char .r4 b { color: var(--noir-warning); }
.char .acts { margin-top: 2px; }
 .char .paper-doll { flex:none;max-width:100%;min-width:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(150px,1.35fr) minmax(0,1fr);gap:8px;align-items:start; }
.char .doll-slots { display:grid;grid-template-columns:minmax(0,1fr);gap:5px;min-width:0; }
.char .doll-center { min-width:0;position:sticky;top:0; }
.char .doll-slot .btn {min-width:0;max-width:100%;white-space:normal;}
.char .doll-slot { min-width:0;padding:6px;gap:3px; }
.char .slot-select { display:flex;align-items:center;text-align:left;gap:5px;min-width:0!important;width:100%;min-height:44px;padding:5px; }
.char .slot-select span { min-width:0;overflow-wrap:anywhere; }
.char .slot-select small,.char .slot-select strong { display:block;line-height:1.12; }
.char .slot-select strong { font-size:14px; }
.char .slot-select .ico { width:20px;height:20px;flex:none; }
.char .empty-slot { font-size:22px;color:var(--noir-muted); }
.char .gear-preview { display:flex;flex-wrap:wrap;justify-content:center;gap:4px;min-width:0;background:radial-gradient(ellipse,#28354a,#111724 65%);border:1px solid var(--noir-line);border-radius:8px;padding:4px; }
.char .gear-preview canvas { display:block;min-width:0;max-width:100%;width:100%;height:clamp(170px,38vh,380px);touch-action:none; }
.char .preview-tip { width:100%;text-align:center;color:var(--noir-muted);font-size:12px; }
.char .gear-preview .gear-rotate { min-width:0;min-height:36px;font-size:12px;padding:3px 5px; }
.char .gear-live-stats { padding:6px;font-size:13px;min-width:0;overflow-wrap:anywhere; }
.char .gear-live-stats dl,.char .gear-live-stats dd,.char .gear-live-stats dt{min-width:0;max-width:100%;margin-left:0;}
.char .gear-live-stats .pair {min-width:0;grid-template-columns:minmax(0,1fr) auto;}
.char .card input{width:100%;max-width:100%;min-width:0;box-sizing:border-box;}
.char .card .row{display:flex;flex-wrap:wrap;min-width:0;max-width:100%;} .char .card .row b{overflow-wrap:anywhere;min-width:0;}
.char .doll-slot strong,.char .doll-slot small{overflow-wrap:anywhere;}
.char .gear-matches {padding:8px;border:1px solid var(--noir-line);background:color-mix(in srgb,var(--noir-raised) 35%,transparent);margin-bottom:12px;gap:8px;}
.char .gear-matches h3 {margin:0;overflow-wrap:anywhere;}
.char .gear-matches .row {display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;}
.char .gear-matches .btn {min-height:44px;}
.char .gear-matches .card.got {outline:1px solid var(--noir-job);}
.char .gear-matches .gear-count {color:var(--noir-muted);font-size:13px;}
@media(max-width:520px){.char .paper-doll {grid-template-columns:minmax(0,1fr) minmax(94px,1.1fr) minmax(0,1fr);gap:4px;} .char .doll-slot {padding:3px;} .char .slot-select{display:block;font-size:12px;padding:4px;} .char .slot-select strong{font-size:12px;} .char .slot-select .ico{width:17px;height:17px;} .char .gear-preview canvas{height:180px;}}
@media (max-width: 900px) { .char .trees { grid-template-columns: 1fr 1fr; } }
@media (max-width: 520px) { .char .trees { grid-template-columns: 1fr; } }
@media (max-height: 460px) { .char { padding: 4px; } .char .sheet { padding: 8px 12px; gap: 6px; } .char .head h2 { font-size: 22px; } }
`;

// ---------------------------------------------------------------- tabs
function meter(parent, label, k, text) {
  const row = $('div', 'bar', parent); $('span', '', row, label);
  $('i', 'fill', $('span', 'trk', row)).style.transform = `scaleX(${Math.max(0, Math.min(1, k))})`;
  $('span', 'val', row, text);
}
function axis(parent, left, right, v) {
  const row = $('div', 'span', parent); $('span', '', row, left);
  $('i', '', $('div', 'axis', row)).style.left = `${(v + 100) / 2}%`;
  $('span', '', row, right);
}
function pairs(parent, rows) { const dl = $('dl', '', parent); for (const [k, v] of rows) { $('dt', '', dl, k); $('dd', '', dl, v); } }

// what the points and worn pieces let the hero do, and how to use it
function moves(parent) {
  for (const t of R.techniques()) $('p', 'note', parent, `${t.name}${t.tier > 1 ? ', mastered' : ''}. ${t.how}`);
}
function hero(body) {
  const s = R.rpgState(), u = G.upgrades, cols = $('div', 'cols', body), a = $('section', '', cols), b = $('section', '', cols);
  $('h3', '', a, `Level ${s.level}`);
  $('p', 'note', a, R.specialisation().title);
  moves(a);
  meter(a, 'Experience', R.xpProgress(), s.level >= R.MAXLEVEL ? 'Max' : `${s.xp - R.xpFor(s.level)} / ${R.xpFor(s.level + 1) - R.xpFor(s.level)}`);
  $('h3', '', a, `Alignment: ${cap(R.alignName())}`);
  axis(a, 'Fury', 'Calm', s.align);
  $('h3', '', a, 'Standing');
  for (const f of R.FACTIONS) { $('span', '', a, `${WHO[f]}: ${R.standingName(f)} (${Math.round(s.standing[f])})`); axis(a, 'Hostile', 'Sworn', s.standing[f]); }
  $('h3', '', b, 'Ratings');
  const n = (k, base, dp = 0) => R.stat(k, base).toFixed(dp);
  pairs(b, [
    ['Health', n('hpMax', 100)], ['Damage taken', `${Math.round(R.stat('dmgTaken', 1) * 100)}%`],
    ['Stillblade cut', n('bladeDmg', 32)], ['Sidearm', n('sidearmDmg', 24 * (1 + .35 * u.blaster))],
    ['Scattergun', `${n('scatterDmg', 11 * (1 + .35 * u.blaster))} per pellet`], ['Longbolt', n('longboltDmg', 95 * (1 + .35 * u.blaster))],
    ['Dash cooldown', `${n('dashCooldown', 1.1, 2)} s`], ['Pulse charges', n('pulseCharges', 3)],
    ...(G.flags.hush ? [['Focus', n('focusMax', 100)], ['Focus per second', n('focusRegen', 2, 1)]] : []),
    ['Ship hull', `${Math.round(R.stat('shipHull', 1 + .2 * u.shield) * 100)}%`], ['Ship shield', `${Math.round(R.stat('shipShield', 1 + .4 * u.shield) * 100)}%`],
    ['Ship speed', `${Math.round(R.stat('shipSpeed', 1 + .14 * u.engine) * 100)}%`], ['Ship laser', n('shipLaserDmg', 11 * (1 + .3 * u.laser))],
  ]);
}

// allegiances, what the next rank asks, and what levels and skill points open
function factions(body) {
  const s = R.rpgState(), cols = $('div', 'cols', body), a = $('section', '', cols), b = $('section', '', cols);
  $('p', 'note', a, F.members().length ? `Sworn to ${F.members().map(f => F.FACTION[f].short).join(' and ')}. At most two allegiances.` : 'Free agent: no allegiance. Jobs pay a tenth more once the war has found you.');
  for (const f of F.IDS) {
    const d = F.FACTION[f], card = $('div', `card${F.rankOf(f) ? ' got' : ''}`, a), head = $('b', '', card);
    card.tabIndex = 0; card.dataset.k = 'fac-' + f;
    $('span', '', head, d.name); $('span', '', head, F.rankOf(f) ? F.rankName(f) : 'Not a member');
    $('p', '', card, d.idea);
    $('small', '', card, `${cap(R.standingName(f))} (${Math.round(s.standing[f] || 0)}). Speak to ${d.repName}; found at ${d.seat}.`);
    if (F.rankOf(f)) {
      const want = F.needs(f);
      if (want.length) $('small', '', card, `For ${d.ranks[F.rankOf(f)]}: ${want.map(n => (n.key === 'arc' ? `${n.label} ${n.ok ? 'done' : 'not done'}` : `${n.label.toLowerCase()} ${n.have} of ${n.need}`)).join(', ')}.`);
      if (F.canPromote(f)) $('small', 'why', card, `Promotion waiting: report to ${d.repName}.`);
    } else { const why = F.joinBlock(f); $('small', why ? 'why' : '', card, why || `${d.repName} would sign you.`); }
    $('small', '', card, `From rank two: ${d.perkText[0].toLowerCase()}. From rank three: ${d.perkText[1].toLowerCase()}.`);
  }
  const sp = R.specialisation();
  $('h3', '', b, 'Specialisation');
  $('p', '', b, sp.title);
  moves(b);
  pairs(b, Object.keys(R.TREES).map(t => [TREE[t], `${R.treePoints(t)} points${R.hasSpec(t) ? `. ${R.SPEC_PERK[t]}` : ''}`]));
  $('p', 'note', b, `${R.SPECIALIST} points in a tree makes a specialist, ${R.MASTER} a master. ${R.HYBRID} in each of two makes a hybrid.`);
  const known = Rel.knownContacts();
  if (known.length) {
    $('h3', '', b, 'People across worlds');
    for (const world of new Set(known.map(c => c.world))) {
      $('p', 'note', b, world);
      pairs(b, known.filter(c => c.world === world).map(c => [c.name, Rel.STAGE_NAME[c.stage] + ' (' + (c.value > 0 ? '+' : '') + c.value + ')']));
    }
    button(b, 'Gifts and favors', 'btn small', 'contacts', () => { closeScreen?.(); import('./contacts.js').then(m => m.openContacts()); });
  }
  $('h3', '', b, 'Level unlocks');
  pairs(b, R.UNLOCKS.map(([level, what]) => [`Level ${level}`, `${what}${s.level >= level ? ' (open)' : ''}`]));
}

function skills(body, redraw) {
  if (!G.flags.hush) $('p', 'note', body, 'The Hush has not found you yet. Hush skills can be learned now but stay quiet until it does.');
  if (!G.flags.blade) $('p', 'note', body, 'You carry no stillblade yet. Blade skills wait for one.');
  const trees = $('div', 'trees', body);
  for (const [t, nodes] of Object.entries(R.TREES)) {
    const col = $('section', '', trees); $('h3', '', col, TREE[t]);
    for (const n of nodes) {
      const rank = R.rank(n.id), c = R.canLearn(n.id);
      const card = $('div', `card${rank ? ' got' : ''}`, col), head = $('b', '', card);
      $('span', '', head, n.name); $('span', '', head, `${rank}/${n.max}`);
      $('p', '', card, n.desc);
      if (CASTS[n.id]) $('small', '', card, `Cast power. ${CASTS[n.id]}`);
      const discipline = DISCIPLINE_BY_ID[n.id];
      if (discipline) $('small', '', card, `Cast power · ${discipline.cost} focus · ${discipline.cd}s rest. Later ranks strengthen the effect.`);
      const fx = Object.entries(n.fx).filter(([k]) => WORDS[k] || FLAGS[k]).map(([k, v]) => effect(k, v));
      if (fx.length) $('small', '', card, `Per rank: ${fx.join(', ')}`);
      const needs = [`level ${n.level}`, ...n.req.map(r => R.skill(r).name), ...(n.align ? [`${cap(n.align.side)} ${n.align.at}`] : [])];
      $('small', '', card, `Cost 1 point. Needs ${needs.join(', ')}.`);
      if (rank && !R.active(n.id)) $('small', 'why', card, 'Dormant: your alignment has moved');
      if (!c.ok) $('small', 'why', card, c.why);
      if (rank < n.max) button(card, 'Learn', 'btn small', 'learn-' + n.id, () => { const learned=R.learn(n.id); if (learned.ok) { tutorialExercises.observe(G.flags,'skill',learned); audio.sfx('win'); applyStats(); J.note(`Learned ${n.name}`); redraw(); } else audio.sfx('deny'); }).setAttribute('aria-disabled', !c.ok);
      else card.tabIndex = 0;
    }
  }
}

function gear(body, redraw,view) {
  const s = R.rpgState(), changed = () => { applyStats(); G.api.save?.(); redraw(); };
  $('h3','',body,'Equipment');
  const setSlot=k=>{view.slot=view.slot===k?null:k;view.gearScroll=view.slot?'gear-match-heading':'slot-'+k;redraw();};
  if(view.slot&&!R.SLOTS.includes(view.slot))view.slot=null;
  if(view.slot){
    const slot=view.slot,owned=s.inventory.filter(it=>matchesSlot(it,slot)),current=R.equippedItem(slot);
    const matches=$('section','gear-matches',body);matches.id='gear-matches';matches.setAttribute('aria-label','Compatible '+slotName(slot)+' items');
    const row=$('div','row',matches),heading=$('h3','',row,'Compatible items: '+slotName(slot));heading.dataset.k='gear-match-heading';heading.tabIndex=0;
    button(row,'Show all','btn small','clear-slot',()=>setSlot(slot));
    const count=$('p','gear-count',matches,`${owned.length} owned · ${owned.filter(it=>!R.unmet(R.ITEMS[it.id]?.req)).length} meet requirements · ${current?'Equipped: '+current.name:'Slot empty'}`);count.setAttribute('aria-live','polite');
    if(!owned.length)$('p','note',matches,'No compatible owned items for this slot.');
    else gearItems($('div','list',matches),[...owned].sort((a,b)=>(b.uid===current?.uid)-(a.uid===current?.uid)),s,view,changed);
  }
  const doll=$('div','paper-doll',body),left=$('div','doll-slots',doll),center=$('div','doll-center',doll),right=$('div','doll-slots',doll);
  const showSlot=(parent,k)=>{
    const it=R.equippedItem(k),card=$('div','doll-slot card r'+(it?.rarity??0),parent),b=button(card,'','btn slot-select','slot-'+k,()=>setSlot(k));
    b.setAttribute('aria-pressed',view.slot===k);b.setAttribute('aria-label',slotName(k)+': '+(it?.name||'Empty'));
    if(view.slot===k)b.setAttribute('aria-controls','gear-matches');
    if(it)b.appendChild(icon(R.def(it.id)));else $('span','empty-slot',b,'◇');
    const a=$('span','',b);$('small','',a,slotName(k));$('strong','',a,it?.name||'Empty');
    $('small','gear-count',card,s.inventory.filter(item=>matchesSlot(item,k)).length+' owned');
    if(it){$('small','',card,cap(R.RARITY[it.rarity])+' · '+R.itemQuality(it));button(card,'Unequip','btn small','off-'+k,()=>{R.unequip(k);changed();});}
  };
  const shipSlots=['rig','ship1','ship2'],leftSlots=['head','visor','neck','coat','hands','legs','boots'];
  for(const k of leftSlots.filter(k=>R.SLOTS.includes(k)))showSlot(left,k);
  if(!view.preview)view.preview=createEquipmentPreview();center.appendChild(view.preview.element);view.preview.sync();
  const stats=$('div','gear-live-stats',center);
  pairs(stats,[['Health',Math.round(R.stat('hpMax',100))],['Focus',Math.round(R.stat('focusMax',100))],['Protection',Math.round(100*R.stat('dmgTaken',1))+'%'],['Blade',R.stat('bladeDmg',32).toFixed(1)]]);
  const rightSlots=['back','mainhand','offhand','ring','charm','relic','utility','blade','grip','frame','gun','primary','sidearm','scattergun','longbolt'];
  for(const k of [...rightSlots,...R.SLOTS.filter(k=>!leftSlots.includes(k)&&!shipSlots.includes(k)&&!rightSlots.includes(k))].filter(k=>R.SLOTS.includes(k)))showSlot(right,k);
  $('h3','',body,'Ship fittings');const fits=$('div','list',body);
  for(const k of shipSlots.filter(k=>R.SLOTS.includes(k)))showSlot(fits,k);

  $('h3','',body,'Loadouts');
  const panel=$('div','card',body),label=$('label','',panel,'Save a named configuration');
  const input=$('input','',label);input.maxLength=32;input.placeholder='My loadout';input.setAttribute('aria-label','Loadout name');
  const msg=$('p','note',panel,view.loadoutMsg||'');
  button(panel,'Save configuration','btn','save-loadout',()=>{const q=R.saveLoadout(input.value);view.loadoutMsg=q.ok?'Configuration saved':q.why;if(q.ok){tutorialExercises.observe(G.flags,'loadout',q);changed();}else msg.textContent=q.why;});
  for(const v of s.loadouts){const row=$('div','row',panel);$('b','',row,v.name);
    button(row,'Apply','btn small','apply-loadout-'+v.name,()=>{const before={...R.rpgState().equipped},q=R.applyLoadout(v.name);view.loadoutMsg=q.ok?'Configuration applied':q.why;if(q.ok){if(R.SLOTS.some(k=>before[k]!==R.rpgState().equipped[k]))tutorialExercises.observe(G.flags,'apply-loadout',q);changed();}else msg.textContent=q.why;});
    button(row,'Remove','btn small','remove-loadout-'+v.name,()=>{R.removeLoadout(v.name);changed();});
  }
  if(R.stat('scanRange')>0)button(panel,'Survey nearby cargo','btn','survey-cargo',()=>{const q=surveyFinds();view.loadoutMsg=q.ok?q.msg:q.why;msg.textContent=view.loadoutMsg;});
  if(G.flags.hush){const current=R.equippedItem('relic')||R.equippedItem('blade');if(current&&R.ITEMS[current.id]?.attune)$('small','',panel,'Attunement '+R.attunementRank(current)+'/3 · meditate at the Tacet sanctuary as your level grows.');}
  for(const set of R.equipmentSets())$('small','',panel,set.family.replaceAll('_',' ')+' · '+set.count+'/3 · '+(set.active?'active':'potential')+' · '+Object.entries(set.fx).map(([k,v])=>effect(k,v)).join(', '));

  if (G.flags.blade) stillbladeWorkshop(body, redraw);
  const room = R.cargoRoom();
  $('h3', '', body, `Materials. Hold ${R.holdSize() - room}/${R.holdSize()}`);
  const mats = Object.entries(R.MATERIALS).filter(([k]) => G.cargo[k]);
  if (mats.length) pairs($('div', 'card', body), mats.map(([k, name]) => [name, String(G.cargo[k])]));
  else $('p', 'note', body, 'No parts. Fights and jobs leave them behind; Odessa, Quill and Grist work them.');
  $('h3', '', body, `Stash: ${s.inventory.length} pieces. Pack ${R.packUsed()}/${R.CAP}`);
  if(view.slot){button(body,'Show all stash items','btn small','stash-all',()=>setSlot(view.slot));return;}
  if (!s.inventory.length) return $('p', 'note', body, 'Nothing here yet. Keystones, grips, gun mods, coats and ship modules you come by will be kept here.');
  gearItems($('div','list',body),s.inventory,s,view,changed);
}

function gearItems(list,items,s,view,changed){
  for (const it of items) {
    const on=equippedSlot(s,it),current=!!on&&(!view.slot||on===view.slot),card=$('div',`card r${it.rarity}${current?' got':''}`,list);
    card.dataset.gearUid=it.uid;
    const title=$('b','',card);if(view.slot)title.appendChild(icon(R.def(it.id)));$('span','',title,it.name);
    $('small', '', card, `${cap(R.RARITY[it.rarity])} · ${R.itemQuality(it)} ${slotName(it.slot).toLowerCase()}${current?', equipped here':on?', equipped in '+slotName(on):''}`);
    const weapon=R.ITEMS[it.id]?.weapon;if(weapon)$('small','',card,`Tier ${weapon.tier} · ${cap(weapon.variant)} ${weapon.family}`);
    const bays = it.slot === 'ship' ? (['ship1', 'ship2'].includes(view.slot) ? [view.slot] : ['ship1', 'ship2']) : [];
    if (bays.length) {
      if (on && bays.some(bay => bay !== on)) $('small', '', card, `Fitted in bay ${on === 'ship1' ? 1 : 2}. Moving it leaves that bay empty.`);
      for (const bay of bays) compare(card, it, effect, on === bay, bay);
    }
    else compare(card,it,effect,!!on);
    if (R.ITEMS[it.id]?.signature) $('small', '', card, 'Signature: ' + R.ITEMS[it.id].signature);
    if (it.desc) $('small', '', card, it.desc);
    const why = R.unmet(R.ITEMS[it.id]?.req);
    if (why) $('small', 'why', card, why);
    const receipt = $('small', view.gearReceipt?.uid === it.uid && view.gearReceipt.bad ? 'why' : '', card, view.gearReceipt?.uid === it.uid ? view.gearReceipt.text : '');
    receipt.hidden = !receipt.textContent; receipt.setAttribute('aria-live', 'polite');
    const finish = (ok, text) => {
      view.gearReceipt = { uid: it.uid, text, bad: !ok };
      if (ok) changed();
      else { receipt.textContent = text; receipt.hidden = false; receipt.className = 'why'; audio.sfx('deny'); }
    };
    const acts = $('div', 'acts', card);
    if (on) button(acts, it.slot === 'ship' ? `Unequip bay ${on==='ship1'?1:2}` : 'Unequip', 'btn small', 'item-' + it.uid, () => { const removed = R.equippedItem(on)?.uid===it.uid && R.unequip(on); finish(removed, removed ? 'Took off ' + it.name : 'Equipment unavailable'); });
    const wear = (target, label, key) => button(acts, label, 'btn small', key, () => {
      const blocked = R.unmet(R.ITEMS[it.id]?.req);
      if (blocked) return finish(false, blocked);
      const fitted = R.equip(it.uid, target);
      if (fitted) tutorialExercises.observe(G.flags,'equip',{ok:true});
      finish(!!fitted, fitted ? `Equipped ${it.name} · ${slotName(fitted)}` : 'Equipment unavailable');
    }).setAttribute('aria-disabled', !!why);
    if (bays.length) {
      for (const bay of bays) if (on !== bay) wear(bay, `Fit bay ${bay === 'ship1' ? 1 : 2}`, `item-${it.uid}-${bay}`);
    } else if (!on) wear(view.slot||undefined, 'Equip', 'item-' + it.uid);
  }
}

// Stillblade workshop: frames (tier and statistics), blade hue and the live
// preview above it. Purchases happen at the benches named on each locked entry.
function stillbladeWorkshop(body, redraw) {
  const form = R.currentBladeForm(), inv = R.rpgState().inventory;
  $('h3', '', body, 'Stillblade workshop');
  const panel = $('div', 'card', body);
  $('b', '', panel, `${form.name} \u00b7 Tier ${tierRoman(form.rarity)} ${tierName(form.rarity)}`); $('p', '', panel, form.desc);
  const p = form.profile, pct = v => (v >= 1 ? '+' : '\u2212') + Math.abs(Math.round((v - 1) * 100)) + '%';
  $('small', '', panel, `Light ${pct(p.lightDmg)} dmg, ${pct(p.lightTime)} time \u00b7 Heavy ${pct(p.heavyDmg)} dmg \u00b7 Reach ${pct(p.reach)} \u00b7 Deflect ${pct(p.deflect)} \u00b7 Chain ${p.chain}`);
  const fx = R.equippedItem('frame')?.fx || {}; if (Object.keys(fx).length) $('small', '', panel, 'Frame bonus: ' + Object.entries(fx).map(([k, v]) => effect(k, v)).join(', '));
  $('small', '', panel, !R.equippedItem('frame') ? 'Shared Blade skill tree. Equip a frame to practise its own form.' : `Form mastery ${R.bladeMasteryRank(form)}/3 \u00b7 practice ${R.bladeMastery(form)}/180`);
  $('h3', '', panel, 'Frames');
  const frames = $('div', 'tabs', panel);
  for (const f of BLADE_FORMS) {
    const own = inv.find(i => i.id === FRAME_ID(f)), on = form.id === f.id && !!R.equippedItem('frame');
    const b = button(frames, `${tierRoman(f.rarity)} \u00b7 ${f.name}`, 'btn small', 'blade-frame-' + f.id, () => { if (own && R.equip(own.uid)) { audio.sfx('ui'); G.api.save?.(); redraw(); } });
    b.setAttribute('aria-pressed', on); b.setAttribute('aria-disabled', !own);
    b.title = own ? tierName(f.rarity) + (on ? ', equipped' : '') : `Not owned: Tier ${tierRoman(f.rarity)}, level ${f.level}. Odessa's bench, a Stillblade parts merchant or the Zenith outfitter.`;
  }
  $('h3','',panel,'Workshop frame designs');
  $('small','',panel,'Eight construction families each have four tiers. Assemble a frame at Odessa’s physical bench or buy it at the Zenith outfitter; existing frames remain usable.');
  for(const a of BLADE_ARCHETYPES){
    const group=$('details','card',panel);group.dataset.bladeArchetype=a.id;
    if(form.archetype===a.id)group.open=true;
    $('summary','',group,a.name);$('p','',group,a.desc);
    const choices=$('div','tabs',group);
    for(const f of WORKSHOP_BLADE_FORMS.filter(f=>f.archetype===a.id)){
      const own=inv.find(i=>i.id===FRAME_ID(f)),selected=form.id===f.id&&!!R.equippedItem('frame');
      const why=own?R.unmet(R.ITEMS[own.id]?.req):'Not owned: level '+f.level+'; Odessa’s bench or Zenith outfitter.';
      const b=button(choices,'Tier '+tierRoman(f.rarity),'btn small','blade-design-'+f.id,()=>{if(own&&!R.unmet(R.ITEMS[own.id]?.req)&&R.equip(own.uid)){audio.sfx('ui');G.api.save?.();redraw();}});
      b.setAttribute('aria-pressed',selected);b.setAttribute('aria-disabled',!!why);b.title=why||f.desc;
    }
  }
  $('h3', '', panel, 'Blade hue');
  const paints = $('div', 'tabs', panel);
  for (const paint of R.bladePalette()) {
    const b = button(paints, paint.name, 'btn small', 'blade-color-' + paint.id, () => { const before=R.currentBladeColor().id;if (R.selectBladeColor(paint.id)) { if(before!==R.currentBladeColor().id)tutorialExercises.observe(G.flags,'appearance',{ok:true}); audio.sfx('ui'); G.api.save?.(); redraw(); } });
    b.setAttribute('aria-disabled', !paint.owned); b.setAttribute('aria-pressed', paint.selected);
    b.style.borderColor = '#' + paint.color.toString(16).padStart(6, '0');
    if (!paint.owned) b.title = hueSource(paint);
  }
  $('small', '', panel, 'Hue is cosmetic and independent of frame tier and functional resonance crystal. Locked hues: see the tooltip for where to earn or buy them.');
  $('small','',panel,'Crystal (keystone): '+(R.equippedItem('blade')?.name||'None')+' · Hilt: '+(R.equippedItem('grip')?.name||'None')+'. Craft at Odessa’s bench, equip using Gear, improve owned pieces at Equipment workshop.');
}
const hueSource = c => c.src === 'bench' ? `Bench: ${c.at} tunes it for ${c.cost} cr, level ${c.level}${c.hush ? ', after hearing the Hush' : ''}`
  : c.src === 'reserved' ? 'Associated with the Silencers. No ordinary source yet' : c.src === 'mastery' ? 'Reward: reach mastery rank 3 with any frame' : "Tollo's first-ribbon lesson";

const canLocate=()=>!G.prologueActive&&G.player?.alive===true&&typeof G.api?.openMap==='function';
function localCodexWaypoint(id,rows=codexMapRows(G.zone,G.places)){
  return canLocate()?codexMapWaypoint(J.CODEX[id],G.zone,rows,J.unlocked(id)):null;
}
function journal(body, redraw, view, {locate}) {
  const pages = $('div', 'tabs', body);
  for (const [k, name] of Object.entries(PAGES)) button(pages, name, 'btn seg', 'page-' + k, () => { view.page = k; redraw(); }).setAttribute('aria-pressed', view.page === k);
  const card = (parent, title, text, cls = '') => { const c = $('div', 'card' + cls, parent); c.tabIndex = 0; $('b', '', c, title); if (text) $('p', '', c, text); return c; };
  if (view.page === 'codex') {
    const known = deeds(G.flags);
    $('h3', '', body, 'What they say about you');
    if (!known.length) $('p', 'note', body, 'Nothing yet. What you do out there will be noticed.');
    else { const list = $('div', 'list deeds', body); for (const d of known) card(list, d.title, d.counter || d.street || ''); }
    let localRows;
    for (const [id, name] of Object.entries(J.CATEGORIES)) {
      const got = J.entries(id), all = Object.values(J.CODEX).filter(e => e.cat === id).length;
      $('h3', '', body, `${name} ${got.length}/${all}`);
      if (!got.length) { $('p', 'note', body, 'Nothing recorded yet.'); continue; }
      const list = $('div', 'list', body); for (const e of got) {
        const c=card(list,e.title,e.text);
        if(canLocate()&&codexMapRule(e,G.zone)){
          localRows??=codexMapRows(G.zone,G.places);
          if(localCodexWaypoint(e.id,localRows))button(c,'Locate on map','btn small','codex-locate-'+e.id,()=>locate(e.id))
            .setAttribute('aria-label','Locate '+e.title+' on map');
        }
      }
    }
  } else if (view.page === 'log') {
    const log = J.log().reverse();
    if (!log.length) $('p', 'note', body, 'Nothing has happened that you would admit to yet.');
    for (const l of log) card(body, l.when, l.text);
  } else if (view.page === 'achievements') {
    const list = $('div', 'list', body);
    for (const a of [...J.ACHIEVEMENTS].sort((p, q) => J.achieved(q.id) - J.achieved(p.id))) { const got = J.achieved(a.id); card(list, a.name, a.desc, got ? ' got' : ' locked'); $('small', '', list.lastChild, got ? 'Earned' : 'Locked'); }
  } else {
    const c = $('div', 'card', body); c.tabIndex = 0; pairs(c, J.stats().map(s => [s.label, s.text]));
  }
}

// ---------------------------------------------------------------- screen
let screen = null, styled = false, closeScreen = null;
// opts: {tab}; historicalInventory exposes only the existing read-only pack review.
export function openCharacter(onClose, opts) {
  if (screen) return;
  if (!styled) { styled = true; $('style', '', document.head, CSS); }
  const historical=opts?.historicalInventory===true;
  if(!historical)J.check();
  const availableTabs=historical?{inventory:TABS.inventory}:TABS;
  const view = { tab: availableTabs[opts?.tab] ? opts.tab : historical?'inventory':'hero', page: 'codex', filter: 'all' }, t0 = performance.now();
  let historicalReviewed=false;
  const el = screen = $('div', 'screen char', document.getElementById('ui'));
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Character');
  const box = $('div', 'plate sheet', el), head = $('div', 'head', box);
  $('h2', '', head, historical?'Ivo Serrat · Field kit':'Carnivorous');
  const pts = $('span', 'pts', head); pts.setAttribute('aria-live', 'polite');if(historical)pts.hidden=true;
  const close = () => {
    if (screen !== el) return; view.preview?.dispose();view.preview=null;screen = null; removeEventListener('keydown', onKey, true); el.remove();
    if (!ui.isOpen()) document.body.classList.remove('modal');
    if(historical)onClose?.({inventoryFiltered:historicalReviewed});else onClose?.();
  };
  button(head, 'Close', 'btn small primary', 'close', close); closeScreen = close;
  const locate=id=>{
    if(screen!==el||!canLocate()||!codexMapRule(J.CODEX[id],G.zone))return;
    const waypoint=localCodexWaypoint(id);
    if(!waypoint)return;
    close();
    // Same native waypoint shape used by the map's Set waypoint action.
    // Opening the map never grants travel or changes the player's position.
    G.waypoint=waypoint;G.api.openMap();
  };
  const tabs = $('div', 'tabs', box), body = $('div', 'body', box);
  const find = k => [...box.querySelectorAll('[data-k]')].find(e => e.dataset.k === k);
  const draw = () => {
    if(view.tab!=='gear'&&view.preview){view.preview.dispose();view.preview=null;}
    const key = document.activeElement?.dataset?.k, top = body.scrollTop;
    if(!historical){const n=R.rpgState().points;pts.textContent = `${n} skill point${n === 1 ? '' : 's'}`; pts.classList.toggle('has', n > 0);}
    for (const b of tabs.children) b.setAttribute('aria-pressed', b.dataset.k === 'tab-' + view.tab);
    body.textContent = '';
    ({ hero, factions, skills, gear, journal, inventory })[view.tab](body, draw, view, { effect, locate,...(historical?{historicalKit:SHIPBOARD_FIELD_KIT}:{}) });
    // A native Gear or Consumables filter selection records the review,
    // even when returning to All. Inventory never constructs historical mutators.
    if(historical)historicalReviewed ||= view.filter==='gear'||view.filter==='use';
    body.scrollTop = top;
    if(view.gearScroll&&view.tab==='gear'){
      const anchor=find(view.gearScroll);view.gearScroll=null;
      if(anchor){anchor.scrollIntoView({block:'start',inline:'nearest'});anchor.focus({preventScroll:true});}
    }else if (key) (find(key) || find('tab-' + view.tab))?.focus({ preventScroll: true });
  };
  const show = tab => { if(!availableTabs[tab])return;view.tab = tab; view.msg = ''; view.armed = null; body.scrollTop = 0; draw(); };
  for (const [k, name] of Object.entries(availableTabs)) button(tabs, name, 'btn seg', 'tab-' + k, () => show(k));
  const turn = d => { const k = Object.keys(availableTabs), t = k[(k.indexOf(view.tab) + d + k.length) % k.length]; show(t); find('tab-' + t).focus(); };

  const focusables = () => [...box.querySelectorAll('button,input,[tabindex="0"]')].filter(e => e.offsetParent !== null);
  const move = d => { const l = focusables(), i = l.indexOf(document.activeElement); l[i < 0 ? 0 : (i + d + l.length) % l.length]?.focus(); };
  const press = () => { const a = document.activeElement; if (a && box.contains(a)) a.click(); else move(1); };
  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    e.stopPropagation();
    if (e.target.tagName === 'INPUT' && !/^(Tab|Escape|Enter|NumpadEnter|ArrowUp|ArrowDown)/.test(e.code)) return; // typing in the search box
    if (!/^(Tab|Arrow|Space|Enter|NumpadEnter|Escape|KeyI$)/.test(e.code)) return;
    e.preventDefault();
    if (e.repeat && !/^(Tab|Arrow)/.test(e.code)) return;
    if (e.code === 'Escape' || e.code === 'KeyI') close();
    else if (e.code === 'Tab') move(e.shiftKey ? -1 : 1);
    else if (e.code === 'ArrowDown' || e.code === 'ArrowRight') move(1);
    else if (e.code === 'ArrowUp' || e.code === 'ArrowLeft') move(-1);
    else press();
  }
  addEventListener('keydown', onKey, true);
  // a touch that opened the screen must not also press something on it
  el.addEventListener('click', e => { if (performance.now() - t0 < 180) { e.stopPropagation(); e.preventDefault(); } else if (e.target.closest('button')) audio.sfx('ui'); }, true);

  // gamepad: buttons act on release, so none is still held when play resumes
  let was = null; const held = new Set();
  const pad = () => {
    if (screen !== el) return; requestAnimationFrame(pad);
    const p = [...(navigator.getGamepads?.() || [])].find(g => g); if (!p) return;
    const b = i => !!p.buttons[i]?.pressed, ax = p.axes;
    const now = { prev: b(12) || b(14) || ax[1] < -.6 || ax[0] < -.6, next: b(13) || b(15) || ax[1] > .6 || ax[0] > .6, a: b(0), b: b(1), lb: b(4), rb: b(5) };
    const old = was || now; was = now;
    for (const k in now) {
      if (now[k] && !old[k]) { held.add(k); if (k === 'prev') move(-1); else if (k === 'next') move(1); }
      else if (!now[k] && held.delete(k)) { if (k === 'a') press(); else if (k === 'b') return close(); else if (k === 'lb') turn(-1); else if (k === 'rb') turn(1); }
    }
  };
  requestAnimationFrame(pad);

  document.body.classList.add('modal');
  draw(); find('tab-' + view.tab).focus({ preventScroll: true });
}
