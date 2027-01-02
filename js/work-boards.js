// Where local-work.js happens: the doors on the Concord Road, the pump and the four tanks, the reef beds, the petition stand and the
// court table. Each world's things are placed the first time the player is there, on clear ground by that place's own arrival point,
// released when the player leaves that world, and drawn only from nearby. The screens are the shared sheet. Nothing here has a collider: they are small, and never on a route.
import { G, V3, THREE, Kit } from './core.js';
import { zoneRoot, solid, groundAt } from './world.js';
import { P } from './player.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { $, button, openSheet } from './sheet.js';
import { note, CODEX, unlock, unlocked } from './journal.js';
import { grant } from './commerce.js';
import { surfaceFor } from './universe.js';
import { FIELD_STUDIES, studyStatus, studySubmission } from './wildlife-studies.js';
import { addXp } from './rpg.js';
import { dayKey } from './contracts.js';
import * as W from './local-work.js';

for (const d of Object.values(FIELD_STUDIES)) CODEX[d.accepted] = {id:d.accepted,cat:"places",title:d.title,text:d.brief};
const PLACES = [
  ...W.STOPS.map(id => ({ kind: 'stop', id, zone: 'city', place: id })),
  { kind: 'pump', id: 'ashwater', zone: 'kharuun', place: 'ashwater' }, { kind: 'pump', id: 'wells', zone: 'kharuun', place: 'wells' },
  ...Object.keys(W.TOWNS).map(id => ({ kind: 'tank', id, zone: 'kharuun', place: id })),
  ...W.BEDS.map((_, i) => ({ kind: 'bed', id: i, zone: 'elyndra', place: 'shattered-coast' })),
  { kind: 'stand', id: 'petition', zone: 'chandra', place: 'chandra-votive' },
  { kind: 'table', id: 'court', zone: 'habes', place: 'glassmere' },
  ...Object.values(FIELD_STUDIES).map(d=>({kind:'wildlife',id:d.zone,zone:d.zone,place:d.place})),
];
export const sites = []; // {kind, id, zone, place, pos, group, live, handle}
const built = new Set();
let round = null, roundOwner = null, now = 0, fieldBoard = null;
// The timed delivery is transient. Saved goodwill lives in flags, but an
// unfinished route must not survive loading a new flags object (even the same slot).
export function roundNow() {
  if(round&&roundOwner!==G.flags){round=null;roundOwner=null;}
  return round;
}
export const fieldStudyBoard = () => fieldBoard;

// ---------------------------------------------------------------- finding room
export function clearSpot(at, taken, first = 6, last = 26) {
  const base = groundAt(at.x, at.y + 1.5, at.z), level = Number.isFinite(base) && base > -800 ? base : at.y;
  for (let r = first; r <= last; r += 1.5) for (let k = 0, n = Math.ceil(r * 2.2); k < n; k++) {
    const a = k / n * Math.PI * 2 + r, x = at.x + Math.sin(a) * r, z = at.z + Math.cos(a) * r, y = groundAt(x, level + 1.2, z, .9);
    if (Math.abs(y - level) > .8 || Math.abs(groundAt(x + 1.6, level + 1.2, z) - y) > .4 || Math.abs(groundAt(x - 1.6, level + 1.2, z) - y) > .4) continue;
    if (solid(x, y + 1.3, z, 1.7, 1.1).length || taken.some(q => Math.hypot(q.x - x, q.z - z) < 5 && Math.abs(q.y - y) < 5)) continue;
    return V3(x, y, z);
  }
  return null;
}
const INK = 0x27323a, BRONZE = 0xa97f4c, PALE = 0xe6dfc7;
const LOOK = {
  wildlife(k) { k.box(0,.14,0,1.15,.28,.85,PALE); k.box(0,.83,0,.36,1.4,.34,0x536e60); k.box(0,1.52,0,1.48,.74,.14,INK); k.box(0,1.54,.08,1.22,.5,.02,0x388a71,{glow:.8}); k.box(0,1.29,.1,1.17,.07,.04,BRONZE); for(const x of [-.36,0,.36]) k.sph(x,1.54,.11,.12,.12,.04,0xd9e7bf,{glow:.7}); },
  stop(k) { k.box(0, 1.1, 0, .16, 2.2, .16, INK); k.box(0, 2.05, .12, .95, .62, .1, 0x3a4a52); k.box(0, 2.05, .19, .8, .46, .02, 0xffb36b, { glow: 1.5 }); k.box(0, .12, 0, .7, .24, .7, 0x59636a); k.box(.48, .62, 0, .72, .5, .62, 0x6d5a45); k.box(.48, .9, 0, .78, .07, .68, BRONZE); },
  pump(k) { k.cyl(0, .2, 0, .9, 1.05, .4, 0x8a745a); k.cyl(0, 1.2, 0, .2, .26, 1.7, 0x6e7f86); k.box(.35, 1.95, 0, .9, .16, .16, 0x6e7f86); k.cyl(.78, 1.68, 0, .1, .1, .44, BRONZE); k.box(-.4, 1.7, 0, .12, .12, 1, 0xb8543a); k.cyl(.78, .45, 0, .34, .26, .5, 0x58666c); k.cyl(.78, .71, 0, .29, .29, .02, 0x7fd8ff, { glow: 1.1 }); },
  tank(k) { for (const [x, z] of [[-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) k.box(x, .6, z, .14, 1.2, .14, 0x5b4a3a); k.cyl(0, 1.95, 0, 1, 1, 1.6, 0x9b8a72, { seg: 16 }); for (const y of [1.3, 1.95, 2.6]) k.cyl(0, y, 0, 1.03, 1.03, .07, 0x5f564a, { seg: 16 }); k.cyl(0, 2.88, 0, .2, 1.02, .3, 0x7f6f5a, { seg: 16 }); k.box(0, 1.95, 1.04, .34, 1.5, .06, INK); k.box(0, .95, 1, .12, .3, .3, BRONZE); },
  bed(k) { k.cyl(0, .3, 0, 1.25, 1.4, .6, 0x8e9a94, { seg: 14 }); k.cyl(0, .6, 0, 1.12, 1.12, .04, 0x4fc3c8, { glow: .8, seg: 14 }); k.box(1.45, .75, 0, .1, 1.5, .1, INK); k.box(1.45, 1.45, .06, .5, .34, .05, PALE); },
  stand(k) { k.box(0, .1, 0, 1.9, .2, 1.3, PALE); k.taper(0, .75, 0, .9, 1.1, .6, .75, .8, 0x397f85); k.box(0, 1.36, .08, 1.05, .07, .72, BRONZE, { rx: .3 }); k.box(0, 1.41, .1, .7, .02, .46, 0xfff4d8, { rx: .3, glow: 1.1 }); for (const s of [-1, 1]) { k.box(s * .85, 1.3, -.5, .08, 2.2, .08, BRONZE); k.sph(s * .85, 2.48, -.5, .22, .22, .22, 0xffe2a0, { glow: 1.8 }); } },
  table(k) { k.box(0, .82, 0, 2.6, .1, 1, 0xf1ead8); k.box(0, .4, 0, 2.2, .72, .7, 0xcabf9f); k.box(0, .885, 0, .5, .02, 1.02, 0x7a2f45); for (const [s, c] of [[-1, 0x2f6f8f], [1, 0x9b7a2f]]) { k.cyl(s * .85, .95, 0, .34, .16, .2, c, { seg: 16 }); k.cyl(s * .85, 1.04, 0, .3, .3, .02, c, { glow: 1.2, seg: 16 }); k.box(s * 1.2, 1.6, -.42, .07, 1.6, .07, BRONZE); k.box(s * 1.2, 2.05, -.4, .5, .7, .03, c); } },
};
const lit = c => new THREE.MeshBasicMaterial({ color: c });
function dress(s) { // the part that shows the state
  if (s.kind === 'tank') { const m = new THREE.Mesh(new THREE.BoxGeometry(.24, 1.4, .05), lit(0x7fd8ff)); m.geometry.translate(0, .7, 0); m.position.set(0, 1.25, 1.09); s.live = m; }
  if (s.kind === 'bed') { const k = new Kit(); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .16 + i * .09; k.cyl(Math.sin(a) * r, .3 + (i % 3) * .06, Math.cos(a) * r, .03, .11, .7 + (i % 4) * .16, [0xff8f7a, 0xf6c177, 0xc58af0, 0x6fe0c2][i % 4], { rx: Math.cos(a) * .28, rz: -Math.sin(a) * .28, seg: 6 }); } s.live = k.build(); s.live.position.y = .55; }
  if (s.live) s.group.add(s.live);
}
const town = id => W.TOWNS[id][0].replace(/^the/, 'The');
const label = {
  wildlife: s => FIELD_STUDIES[s.zone].title + ": read field ledger",
  stop: s => (roundNow() ? 'Review the Concord round' : `Take the Concord round from ${named(s.id)}`),
  pump: () => { const n = W.load(); return n >= W.LOAD - 5 ? 'Your water tank is full' : n ? `Top up the water tank (${n} of ${W.LOAD})` : 'Fill a water tank to carry'; },
  tank: s => { const n = W.load(), v = W.tank(s.id); return `${town(s.id)}: tank ${W.tankWord(v)}, ${Math.round(v)} of ${W.LOAD}${n ? `. Pour some of your ${n}` : ''}`; },
  bed: s => { const b = W.bed(s.id); return `${W.BEDS[s.id]}: ${b.grow >= W.RIPE ? 'ready to cut' : b.day >= dayKey() ? 'tended today' : 'look it over'}`; },
  stand: () => (W.heard() >= dayKey() ? 'Petition stand: heard today' : 'Hear today\'s petition'),
  table: () => 'The season table: gifts for the two houses',
};
const named = id => G.places.find(p => p.id === id)?.name || id;
function put(d, taken) {
  const pl = G.places.find(p => p.id === d.place && p.zone === d.zone); if (!pl) return null;
  const from = d.kind === 'stop' ? V3(pl.spots?.shop?.x ?? pl.spots.spawn.x, pl.spots.spawn.y, pl.spots?.shop?.z ?? pl.spots.spawn.z) : pl.spots.spawn, pos = clearSpot(from, taken); if (!pos) return null;
  const s = { ...d, pos, live: null, group: new THREE.Group() }, k = new Kit(); LOOK[d.kind](k); s.group.add(k.build(d.kind === 'wildlife' ? {cast:false,staticBuffers:true} : {})); dress(s);
  s.group.position.copy(pos); s.group.rotation.y = Math.atan2(from.x - pos.x, from.z - pos.z); s.group.visible = false; s.group.name = `work:${d.kind}:${d.id}`; zoneRoot(d.zone).add(s.group);
  s.handle = { get zone() { return G.mode === 'foot' && label[d.kind](s) ? d.zone : ''; }, pos: V3(pos.x, pos.y + 1.1, pos.z), r: 3, get label() { return label[d.kind](s); }, f: () => ACT[d.kind](s), remove() { const i = G.handles.indexOf(s.handle); if (i >= 0) G.handles.splice(i, 1); } };
  G.handles.push(s.handle); return s;
}
export function buildWork(zone) {
  if (built.has(zone)) return; built.add(zone);
  const taken = [...G.handles.filter(h => h.pos && h.zone !== '').map(h => h.pos), ...Object.values(G.npcs || {}).filter(n => n.pos && n.zone === zone).map(n => n.pos)];
  for (const d of PLACES) if (d.zone === zone && d.kind !== 'wildlife') { const s = put(d, taken); if (s) { sites.push(s); taken.push(s.pos); } }
}

// ---------------------------------------------------------------- the round
const dist = p => Math.hypot(P.pos.x - p.x, P.pos.z - p.z), stopOf = id => sites.find(s => s.kind === 'stop' && s.id === id);
const clockText = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function startRound(s) {
  // Reviewing an active round is deliberately separate from starting a job:
  // opening or leaving the board cannot reset its clock, drop or its reward.
  const active = roundNow();
  if (active) {
    const next = named(active.left[0]);
    ui.choose({ name: 'The Concord round', sub: 'Delivery ledger',
      text: `${active.hits} of ${W.STOPS.length} delivered. Next: ${next}. ${active.hits ? 'Elapsed: ' + clockText(active.t) + '.' : 'The clock starts at the first door.'}

You can leave the round here. An unfinished round earns no payment or goodwill.`,
      opts: [{ t: 'Continue round' }, { t: 'Cancel round', f: () => { if (roundNow() === active && G.zone === 'city' && G.mode === 'foot' && P.alive) stopRound('Concord round cancelled. You can begin another at any post.'); } }] });
    return;
  }
  if (G.api.busy?.()) return ui.toast('Finish the job you are on first', 'info');
  const near = W.STOPS.indexOf(s.id); round = W.newRound(near > 2 ? W.STOPS[4] : W.STOPS[0]); roundOwner = G.flags;
  ui.toast(`The Concord round: ${W.STOPS.length} doors, starting at ${named(round.left[0])}. The clock starts at the first door.`, 'info'); audio.sfx('ui');
}
function stopRound(why) { round = null; roundOwner = null; if (why) ui.toast(why, 'info'); }
function tickRound(dt) {
  if (!roundNow()) return;
  if (!P.alive || G.zone !== 'city') return stopRound('The round is over: you left the road');
  if (G.mode === 'fly' && round.hits) return stopRound('The round does not count from the air');
  if (round.hits) W.tickRound(round, dt);
  if (round.t > 420) return stopRound('The round is over: the doors have closed');
  const s = stopOf(round.left[0]); if (!s) return stopRound('');
  if (!round.hits && dist(s.pos) > 1500) return stopRound('The round is over: you left the road');
  if (G.mode === 'fly' || dist(s.pos) > 11 || Math.abs(P.pos.y - s.pos.y) > 7) return;
  const r = W.drop(round, s.id); if (!r.ok) return;
  if (!r.done) { audio.sfx('win'); return ui.toast(`${named(s.id)} done. Next: ${named(r.next)}`, 'good'); }
  stopRound(''); audio.sfx('win'); if (r.tier !== 'Late') addXp(25, 'The Concord round');
  ui.banner(`${r.tier === 'Late' ? 'Round finished' : r.tier + ' round'}, ${r.t.toFixed(1)} s`, `${r.paid} cr${r.best ? '. Your best yet' : ''}${r.full ? '. The Rows think well of you' : ''}`);
  note(`Finished the Concord round in ${r.t.toFixed(1)} seconds.`); G.api.save();
}
export function workMarkers() {
  if (roundNow()) { const s = stopOf(round.left[0]); return s ? [{ pos: s.pos, label: `${named(s.id)}${round.hits ? ` ${clockText(round.t)}` : ''}`, kind: 'job' }] : []; }
  if (G.zone === 'kharuun' && W.load() > 0) return sites.filter(s => s.kind === 'tank' && W.tank(s.id) < 45).map(s => ({ pos: s.pos, label: `${town(s.id)}, ${W.tankWord(W.tank(s.id))}`, kind: 'job' }));
  if(fieldBoard?.zone===G.zone){const d=FIELD_STUDIES[G.zone],st=statusOf(d);if(!st.claimed&&(!st.accepted||st.ready))return [{pos:fieldBoard.pos,label:st.accepted?'Report field survey':'Field survey',kind:'job'}];}
  return [];
}

// ---------------------------------------------------------------- screens
function sheet(title, sub, fill, tabs) {
  let said = '', sh = null;
  sh = openSheet({ title, tabs: tabs || {}, show: () => { said = ''; draw(); }, onClose: () => G.api.save() }); if (!sh) return;
  const body = $('div', 'body', sh.box); body.style.flex = '1';
  const draw = () => sh.redraw(body, () => { sh.sub.textContent = sub(); if (said) $('p', 'note', body, said).setAttribute('role', 'status'); fill(body, (r, text) => { audio.sfx(r.ok ? (r.good === false ? 'ui' : 'win') : 'deny'); said = r.ok ? text : r.why; if (r.ok) G.api.save(); draw(); }, sh.tab); });
  sh.start(); return sh;
}
const card = (body, title, right, on) => { const c = $('div', 'card' + (on ? ' on' : ''), body), h = $('b', '', c); $('span', '', h, title); if (right) $('span', '', h, right); return c; };
const off = (b, v) => { b.disabled = v; return b; };
function statusOf(d) { return studyStatus(d,unlocked,key=>Object.hasOwn(G.flags.granted || {},key)); }
const ACT = {
  wildlife(s) {
    const d=FIELD_STUDIES[s.zone];
    sheet(d.title,()=>{const st=statusOf(d);return st.claimed?'Survey reported':st.observed.length+' of '+d.species.length+' species recorded';},(body,done)=>{
      $('p','note',body,d.brief);
      const st=statusOf(d);
      if(!st.accepted)button(body,'Accept field survey','btn primary','accept-survey',()=>{unlock(d.accepted);note('Accepted: '+d.title+'.');done({ok:true},'Survey recorded. Observe both species without disturbing them.');});
      d.species.forEach((species,i)=>{
        const seen=unlocked('fauna-'+species.id), c=card(body,species.name,seen?'Observed':'Unrecorded',seen);
        $('p','',c,seen?species.description:species.habitat+' — approach quietly, then hold still to observe.');
        if(st.accepted&&!seen)button(c,'Mark observation area','btn small','survey-track-'+i,()=>{const [x,z]=d.approaches[i], y=surfaceFor(s.zone).terrain(x,z);G.waypoint={zone:s.zone,pos:V3(x,y,z),label:species.name+' observation area'};done({ok:true,good:false},'Observation area marked on your map.');});
      });
      if(st.accepted&&st.ready&&!st.claimed){
        $('p','note',body,'Which recommendation follows from your own field records?');
        for(let i=0;i<d.answers.length;i++)button(body,d.answers[i][0],'btn small','survey-answer-'+i,()=>{
          const r=studySubmission(d,statusOf(d),i);
          if(!r.ok)return done(r);
          const payment=grant({credits:r.credits},d.reward);
          if(payment.ok){addXp(20,d.title);note('Reported '+d.title+'.');}
          done(payment,payment.ok&&r.credits+' cr and 20 XP. Survey archived.');
        });
      }
      if(st.claimed)$('p','note',body,'Your findings are archived. You can return to observe these animals freely.');
    });
  },
  stop: startRound,
  pump() {
    const r = W.fill(); audio.sfx(r.ok ? 'win' : 'deny'); if (!r.ok) return ui.toast(r.why, 'info'); G.api.save();
    const dry = Object.keys(W.TOWNS).sort((a, b) => W.tank(a) - W.tank(b));
    ui.toast(`${W.LOAD} litres, and losing one every ${W.SEEP} seconds. ${W.TOWNS[dry[0]][0]} is lowest, at ${Math.round(W.tank(dry[0]))}.`, 'info');
  },
  tank(s) {
    if (!W.load()) return ui.toast(`Nothing to pour. The pump is at Ashwater, and there is another at Verdant Wells.`, 'info');
    sheet(`${town(s.id)} water tank`, () => `You carry ${W.load()} litres`, (body, done) => {
      const have = W.load(), c = card(body, `${W.tankWord(W.tank(s.id))}, ${Math.round(W.tank(s.id))} of ${W.LOAD}`, '', W.tank(s.id) >= 45);
      $('small', '', c, 'Up to 45 litres they pay three credits a litre, and one after that. A dry town charges more at its counter, a full one less.');
      for (const n of [20, 40, have]) if (n <= have && n > 0) button(c, n === have ? `Pour all ${n}` : `Pour ${n}`, 'btn small', 'pour-' + (n === have ? 'all' : n), () => { const r = W.pour(s.id, n); if (r.ok && r.litres >= 15) addXp(Math.round(r.litres / 4), 'The water round'); done(r, r.ok && `${r.litres} litres in, ${r.paid} cr. The tank stands at ${Math.round(r.level)}.`); });
      const rest = $('div', 'list', body); for (const k in W.TOWNS) if (k !== s.id) $('small', '', card(rest, town(k), String(Math.round(W.tank(k)))), W.tankWord(W.tank(k)));
    });
  },
  bed(s) {
    sheet(W.BEDS[s.id], () => `Grown ${W.bed(s.id).grow} of ${W.RIPE}. The coast has ${W.reefHealth()} of ${W.RIPE * W.BEDS.length}`, (body, done) => {
      const day = dayKey(), flags = G.flags, b = W.bed(s.id), today = b.day >= day, c = card(body, today ? 'Tended today' : 'What the bed shows', '', b.grow >= W.RIPE);
      $('p', '', c, today ? 'It wants to be left until tomorrow.' : W.reading(s.id,day)[0] + '.');
      const current = () => {
        if(G.zone!==s.zone||G.mode!=='foot'||!P.alive||!sites.includes(s))return false;
        if(day===dayKey()&&flags===G.flags)return true;
        done({ok:false,why:'The reef reading has changed. Check what this bed shows before choosing a treatment.'});return false;
      };
      if (!today) for (const k in W.TREAT) button(c, W.TREAT[k], 'btn small', 'act-' + k, () => { if(!current())return;const r = W.tend(s.id, k,day); if (r.ok && r.good) addXp(15, 'Reef tending'); done(r, r.ok && `${r.good ? 'Right.' : 'Not what it needed.'} ${r.why} ${r.paid} cr.`); });
      if (b.grow >= W.RIPE) button(c, 'Cut the harvest', 'btn primary', 'cut', () => { if(!current())return;const r = W.harvest(s.id); if (r.ok) { addXp(40, 'A reef harvest'); note('Cut a harvest from the Shattered Coast beds.'); } done(r, '120 cr, two botanicals and a knit gel. The bed keeps enough to come back.'); });
      $('p', 'note', body, 'A right answer grows the bed and a wrong one sets it back. A well kept coast is cheaper to shop on.');
    });
  },
  stand() {
    let out = null, outDay = null, outFlags = null;
    sheet('The open petition', () => `${W.trustWord(W.trust())} (${W.trust() > 0 ? '+' : ''}${W.trust()})`, (body, done) => {
      const day = dayKey(), flags = G.flags, c = W.petitionOf(day), ruled = W.heard() >= day, top = card(body, c.title, ruled ? 'Heard' : 'Today', ruled); $('p', '', top, c.ask);
      for (const [who, text] of c.say) { const q = card(body, who); $('p', '', q, `"${text}"`); }
      if (ruled) { if (out && outDay === day && outFlags === flags) $('p', 'note', body, `The account that settled it: ${out[0].toLowerCase()}, who was there.`); $('p', 'note', body, 'The next petition is heard after midnight UTC.'); return; }
      $('p', 'note', body, 'Three people have spoken. Give most weight to the one who saw the thing itself.');
      const row = $('div', 'list', body); c.claims.forEach((text, i) => button(row, text, 'btn small', 'rule-' + i, () => {
        if (day !== dayKey() || flags !== G.flags) return done({ok:false,why:'The petition has changed. Review the current statements before ruling.'});
        const r = W.rule(i, day); if (r.ok) { out = r.key; outDay = day; outFlags = flags; if (r.good) addXp(40, 'A sound ruling'); note(`Ruled on ${c.title.toLowerCase()} at the Votive court.`); }
        done(r, r.ok && (r.good ? `A sound ruling, and the room knows it. ${r.paid} cr.` : `The ruling stands, and people go home unhappy. ${r.paid} cr.`));
      }));
    });
  },
  table() {
    sheet('The court season', () => `Aulren ${W.favorOf('aulren')}, Tessivar ${W.favorOf('tessivar')}`, (body, done, house) => {
      const [k, words] = W.wants()[house], w = W.work('court'), today = w.day === dayKey(), given = today && w.given[house], rival = house === 'aulren' ? 'tessivar' : 'aulren', list = W.suited(house);
      const c = card(body, W.HOUSES[house][0], `${W.favorOf(house)} of ${W.FAVOR_CAP}`, given); $('p', '', c, given ? 'Your gift is on the table.' : `They have asked for ${words}.`);
      $('small', '', c, `See one house and the other takes note; see both in a day and keep them within one of each other, and the Regent's office adds 150 cr. The second house seen is always a little less pleased, so take turns.`);
      if (!given && !list.length) $('p', 'note', body, `Nothing in your pack would do. ${k === 'component' ? 'Workshops sell parts' : 'Most counters sell something'} of the kind.`);
      if (!given) { const g = $('div', 'list', body); for (const e of list.slice(0, 12)) { const q = card(g, e.name, e.have > 1 ? 'x' + e.have : ''); button(q, 'Present it', 'btn small', 'give-' + e.id, () => { const r = W.present(house, e.id); if (r.ok) { addXp(r.seal ? 40 : 15, 'The court season'); if (r.seal) note('Kept both houses content for a day at Glassmere.'); } done(r, r.ok && `${W.HOUSES[house][0]} is pleased. ${r.paid} cr.${r.seal ? ' The Regent\'s office noticed the balance.' : !w.given[rival] ? ` ${W.HOUSES[rival][0]} is waiting.` : ''}`); }); } }
    }, { aulren: 'House Aulren', tessivar: 'House Tessivar' });
  },
};

// ---------------------------------------------------------------- each frame
const eye = V3();
// Work sites belong to the zone they were built for: when the player leaves
// that zone their handles and groups are released, and the next arrival
// builds them again from a fresh taken list.
function releaseWork(zone) {
  if (!built.has(zone)) return; built.delete(zone);
  for (let i = sites.length - 1; i >= 0; i--) {
    const s = sites[i]; if (s.zone !== zone) continue;
    s.handle.remove(); s.group.removeFromParent(); s.group.traverse(o => o.geometry?.dispose()); if (s.kind === 'tank') s.live.material.dispose(); sites.splice(i, 1);
  }
}
let workZone = null;
export function updateWork(dt, cam) {
  if (workZone !== null && workZone !== G.zone) releaseWork(workZone);
  workZone = G.zone;
  if (PLACES.some(d => d.zone === G.zone)) buildWork(G.zone);
  tickRound(dt); if ((now -= dt) > 0) return; now = .4; eye.copy(cam || P.pos);
  const d=FIELD_STUDIES[G.zone], anchor=d&&G.places.find(p=>p.id===d.place&&p.zone===d.zone)?.spots.spawn;
  const close=anchor&&dist(anchor)<(fieldBoard?200:150)&&Math.abs(anchor.y-P.pos.y)<80;
  if(fieldBoard&&(!close||fieldBoard.zone!==G.zone)){
    fieldBoard.handle.remove();fieldBoard.group.removeFromParent();fieldBoard.group.traverse(o=>o.geometry?.dispose());fieldBoard=null;
  }
  if(!fieldBoard&&close&&G.mode==='foot'&&P.alive){
    const row=PLACES.find(p=>p.kind==='wildlife'&&p.zone===G.zone);
    const taken=[...G.handles.filter(h=>h.pos&&h.zone!=='').map(h=>h.pos),...Object.values(G.npcs||{}).filter(n=>n.pos&&n.zone===G.zone).map(n=>n.pos)];
    fieldBoard=put(row,taken);
  }
  if(fieldBoard)fieldBoard.group.visible=fieldBoard.zone===G.zone&&fieldBoard.pos.distanceTo(eye)<170;
  for (const s of sites) {
    s.group.visible = s.zone === G.zone && s.pos.distanceTo(eye) < 170; if (!s.group.visible || !s.live) continue;
    if (s.kind === 'tank') { const v = W.tank(s.id); s.live.scale.y = Math.max(.02, v / W.LOAD); s.live.material.color.set(v < 20 ? 0xff7a4a : v < 45 ? 0xffc86b : 0x7fd8ff); }
    if (s.kind === 'bed') s.live.scale.setScalar(.3 + W.bed(s.id).grow / W.RIPE * .8);
  }
  hint();
}
// said once on each world, when the player first stands on it
function hint() {
  const e = WORLD[G.zone]; if (!e || G.mode !== 'foot' || G.api.busy?.() || !P.alive) return;
  const k = W.WORK.find(w => w.id === e), told = W.told(); if (told[e] || (G.zone === 'city' && !W.STOPS.includes(G.last))) return;
  told[e] = 1; ui.toast(`Local work: ${k.name.toLowerCase()}, at ${k.where}. ${k.say()}`, 'info');
}
const WORLD = { city: 'round', kharuun: 'water', elyndra: 'reef', chandra: 'petition', habes: 'court' };
export const markWork = id => { const w = W.WORK.find(e => e.id === id), s = sites.find(q => q.place === w?.place); if (!s || s.zone !== G.zone) return false; G.waypoint = { zone: s.zone, pos: s.pos.clone(), label: w.name }; return true; };
export const workHere = id => sites.some(s => s.zone === G.zone && s.place === W.WORK.find(e => e.id === id)?.place);
