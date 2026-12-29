// "The Muster" and "The Writ": the climax of the opening arc (docs/LIVING_GALAXY.md). The Court notices that somebody
// can move goods past it and parks a warship on the lane over Veyra. Who will help depends on what the player has
// really done; who came decides how the fight and the boarding go; what happens to the ship afterwards stays.
// State is G.flags.road.muster, plain data only. createOpenRoad (js/open-road.js) merges this into its own exports.
import { THREE, G, V3 } from './core.js';
import * as F from './factions.js';
import * as R from './rpg.js';
import * as Rel from './relations.js';
import { read as sky } from './orbit-battles.js';
import { priceHooks, spend } from './commerce.js';
import { CODEX, unlock, note } from './journal.js';
import { CREW } from './companion-lines.js';
import { KPOS, SITES } from './khland.js';
import { audio } from './audio.js';
import { ALLIES, PICKS, PLANS, readMuster } from './open-muster-record.js';
import { act1Label } from './act1-state.js';
import { syncRigShadow, clearRigShadow } from './rig-shadow.js';
export {ALLIES,PICKS,PLANS};

export const NAME = { varro: 'Commander Varro', hale: 'Inspector Hale', hadda: 'Warden Hadda Roun' };
export const WRIT = 'writ';
// where she sits: across the lane to begin with, and beside the Long Patience if she is towed home
// Reserved clear approaches in the current Veyra orbit, tested against actual docks.
export const POS = { lane: [-2600, 1550, 5200], tow: [-4700, 850, -3450] };
export const COST = { hale: 300, hadda: 250 };
const PAY = 1500, MODULE = 'deflector', DUTY = 2500;
// #274's canonical open plaza beside the Warden; not the old blocked cistern.
const warden=SITES.warden||{x:4,z:6.5};
const WELL = V3(warden.x,0,warden.z);

CODEX.road_muster = { id: 'road_muster', cat: 'places', title: 'The Writ', text: 'A Court warship that closed the lane over Veyra because forty rubber rings got past it. Three people who do not share tables sat at one, briefly.' };

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const road = () => (plain(G.flags.road) ? G.flags.road : {});
export const read=()=>readMuster(road().muster);
export const musterSpent=kind=>kind==='road_muster'?read().ready:kind==='road_bridge'?!!read().end:false;
function write() {
  const r = plain(G.flags.road) ? G.flags.road : (G.flags.road = {});
  return plain(r.muster) ? r.muster : (r.muster = {});
}
const answer = (id, a) => { const m = write(); if (!plain(m.ans)) m.ans = {}; m.ans[id] = a; };
export const open = () => !!G.joined && G.story >= 2 && ['well', 'counter', 'split'].includes(road().end) && !read().end;
export const came = () => ALLIES.filter(k => read().ans[k] === 'yes');
export const freed = () => (plain(G.flags.posts) ? Object.values(G.flags.posts).filter(v => (v & 7) === 7).length : 0);

// ---------------------------------------------------------------- who will come, from what was actually done
// 'easy': they come. 'check': they can be talked round. 'out': not on this history, and they say why.
export function stance(id) {
  const r = road(), won = sky().won, k = F.rankOf('kindling'), f = freed();
  if (id === 'varro') {
    if (won >= 2 || k >= 2 || f >= 2) return { is: 'easy', why: won >= 2 ? `You have held the lanes ${won} times where my people could see it.` : f >= 2 ? `${f} districts have no Dominion posts in them. I can count.` : 'You wear our rank. I do not leave my own to shout at warships.' };
    if (r.end === 'counter' && !won && !k && !f) return { is: 'out', why: 'You sold a dry town its own seals. I will not spend pilots on a trader\'s war. Bring me one thing you did for nothing.' };
    return { is: 'check', why: 'My pilots are tired. Tell me why they should be tired for you.' };
  }
  if (id === 'hale') {
    if (r.way === 'force') return { is: 'out', why: 'You shot my store guard. He limps. I have been filling in the limp for a week. No.' };
    if (r.way === 'fee') return { is: 'easy', why: 'You paid the release fee. You are the only pirate I know who has a receipt.' };
    return { is: 'check', why: 'Forty floor mats left my district. I am being asked about floor mats.' };
  }
  if (r.end === 'counter') return { is: 'out', why: 'You sold our seals by the piece. Ask Nim to lend you a boat.' };
  if (r.end === 'well') return { is: 'easy', why: 'All forty, and you took nothing. The tender is yours. So is the crew. They insisted.' };
  return { is: 'check', why: 'Thirty of forty. I have ten joints weeping. Tell me about the ten.' };
}
// What can be said to someone who needs talking round: { t, note, off, ok, pay, promise }
export function pleas(id) {
  const r = road();
  if (id === 'varro') return [
    { t: 'Promise the Kindling first claim on her', note: 'She will hold you to it', ok: true, promise: true },
    { t: 'Point at the lanes you have held', note: 'Battles won, or a district freed', ok: sky().won >= 1 || freed() >= 1 },
    { t: 'Say Deke would want to', note: 'He would need to count you a friend of sorts', ok: Rel.atLeast('deke', 'ally') }];
  if (id === 'hale') return [
    { t: 'Remind him nobody ever saw a seal', note: 'True only if the crates never sat where people could look', ok: r.kept === 'room' || r.kept === 'grist' },
    { t: `Pay an administrative fee (${COST.hale} cr)`, note: 'He will write it down as something else', ok: true, off: G.credits < COST.hale, pay: COST.hale },
    { t: 'Tell him the lane is how the Court eats too', note: 'He listens to the calm, and to his own', ok: R.rpgState().align >= 10 || F.rankOf('dominion') >= 1 }];
  return [
    { t: `Buy ten seals at cost and send them (${COST.hadda} cr)`, note: 'Make the forty whole', ok: true, off: G.credits < COST.hadda, pay: COST.hadda },
    { t: 'Tell her where the ten went', note: 'Better heard from someone who knows Keelside', ok: freed() >= 1 || Rel.atLeast('tamsin', 'ally') }];
}
const YES = {
  varro: 'Three finches. They come home with the paint on. Deke will lead, because I cannot stop him.',
  hale: 'Her gun codes are filed with me, for safety inspection. I am going to inspect them. Off.',
  hadda: 'The Court\'s own water law: no warship may refuse a tender. My tender has a lock she cannot shut. You will come in through it.',
};
const NO = {
  varro: 'Not on that. Come back with something I can count.',
  hale: 'I did not hear that in a way I can use. Try another.',
  hadda: 'Keelside is not my town. You have not made it sound like yours.',
};
export const BRINGS = { varro: 'a wing of finches', hale: 'her guns switched off', hadda: 'a water lock into her back' };

// ---------------------------------------------------------------- what stays
priceHooks.push(m => {
  const end = read().end;
  if (!end || m?.world!=='veyra') return 1;
  if (end === 'tow') return m.place === 'patience' ? .88 : 1;
  if (end === 'holds') return ['keelside', 'sump', 'glass'].includes(m.place) ? .9 : 1;
  return m.place === 'court' || m.place === 'cinder' ? .93 : 1;
});
const TALK = {
  tow: ['There is a Court warship tied up next to the Long Patience, with washing on it.', 'The Kindling have a second ship. Varro says it is not a second ship. It is a lot of ship.'],
  holds: ['Court rice. From her own holds. My aunt queued twice and feels fine about it.', 'You can walk about on the Writ now. Wipe your feet. Somebody lives there.'],
  trade: ['The lane is open and there is a signature to say so. A Court signature. I give it a month.', 'They handed their captain back with her buttons done up. People noticed the buttons.'],
};
const GREET = {
  varro: { tow: 'She leaks, she lists, and she is ours. Do not ask what I feel about her. It is embarrassing.', holds: 'You gave her to the street. It was the right thing. I am still sulking.', trade: 'A signature. You traded a ship for a signature. I hope it was a good pen.' },
  hale: { tow: 'I have recorded the Writ as mislaid. It is the largest thing I have ever mislaid.', holds: 'There are people living in a Court vessel. I have sent for a form. There is no form.', trade: 'Captain Orrin asked after you. I wrote down that she did not.' },
  ngozi: { tow: 'A warship, over some rubber rings. Next time ship me something bigger.', holds: 'I have a stall in the Writ\'s second hold. Early. Very early.', trade: 'Open lane, open shop. I will not ask what it cost, because I can see it did.' },
};

// ---------------------------------------------------------------- the ship: an existing corvette hull with its walkable deck
// The engine configures the existing native renderer/collision interfaces
// before any save restoration; the deterministic quest module remains pure.
let libs=null,hull=null,recoveryHold=false;
export function configureWritRuntime(runtime){libs=runtime;}
export function wanted(recover=false) {
  const m = read();
  if (!['well', 'counter', 'split'].includes(road().end) || !(m.heard || m.looked || m.ready)) return null;
  if (m.end === 'trade') return recover?{at:POS.lane,faction:'civil',folk:4,key:'trade'}:null;
  if (m.end) return { at: m.end === 'tow' ? POS.tow : POS.lane, faction: m.end === 'tow' ? 'kindling' : 'civil', folk: m.end === 'holds' ? 14 : 4, key: m.end };
  return { at: POS.lane, faction: m.broken ? 'civil' : 'dominion', folk: 0, key: m.broken ? 'broken' : 'whole' };
}
function unmount() {
  if (!hull) return;
  const { group, cap, pl } = hull, i = G.places.indexOf(pl);
  if (i >= 0) G.places.splice(i, 1);
  if (libs.S.caps[WRIT] === cap) delete libs.S.caps[WRIT];
  if(libs.S.CAPS?.[WRIT]===hull.def)delete libs.S.CAPS[WRIT];
  libs.S.fleetDetail.drop?.(cap); cap.alive=false;
  group.removeFromParent(); group.traverse(o => o.geometry?.dispose()); hull.fieldMaterial?.dispose(); hull = null;
}
// Mounted only while the story says she is there. space.js gives collision to anything in caps.
export function sync(zone=G.zone,recover=false) {
  if (!libs||!Array.isArray(G.places))return false;
  // Do not allocate an entire quest vessel on another planet or in the
  // historical opening. Recovery explicitly prepares it before savedPlace.
  if(zone!=='space'||G.prologueActive)recoveryHold=false;
  if(recover&&zone==='space'&&read().end==='trade')recoveryHold=true;
  if(hull&&hull.flags!==G.flags)unmount();
  // A returned Writ remains a valid last berth until ordinary recovery
  // placement finishes; it may leave after the small craft departs safely.
  const w=zone==='space'&&!G.prologueActive?wanted(recover||recoveryHold):null;
  if(recoveryHold&&G.zone==='space'&&G.mode==='foot'&&G.api.dockedAt?.()===WRIT)recoveryHold=false;
  if (hull && hull.key === w?.key && G.places.includes(hull.pl)) return true;
  if(zone==='space'&&hull&&G.zone==='space'){
    const aboard=G.mode==='foot'&&G.api.dockedAt?.()===WRIT;
    const departing=G.mode==='fly'&&G.veh?.pos?.distanceTo(hull.cap.pos)<hull.cap.r+600;
    if((aboard||departing)&&(w||!recover)){if(w)hull.cap.faction=w.faction;return true;}
  }
  unmount();if(!w)return true;
  const {C,S,O,K,W}=libs,b=C.buildCapital('ownedBastion'),pos=V3(...w.at),group=new THREE.Group();
  group.position.copy(pos);group.add(b.fore,b.aft);group.traverse(m=>{m.castShadow=false;});
  const boxes=b.boxes.map(k=>({...k,x0:k.x0+pos.x,x1:k.x1+pos.x,y0:k.y0+pos.y,y1:k.y1+pos.y,z0:k.z0+pos.z,z1:k.z1+pos.z}));
  const [mx,,mz]=b.dock.mouth,fy=b.dock.floorY;
  const fieldMaterial=new THREE.MeshBasicMaterial({color:w.faction==='dominion'?0xb08aff:0xffc48a,transparent:true,opacity:.13,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false});
  const field=new THREE.Mesh(new THREE.PlaneGeometry(90,26),fieldMaterial);field.position.set(mx,fy+13,mz);group.add(field);
  boxes.push({x0:pos.x+mx-46,x1:pos.x+mx+46,y0:pos.y+fy-1,y1:pos.y+fy+28,z0:pos.z+mz,z1:pos.z+mz+1.5,foot:true});
  const def={type:'corvette',name:'The Writ',p:[...w.at],fac:w.faction,blurb:'A Court warship. What she is for now is your doing.',noHangar:true};
  const cap={id:WRIT,name:def.name,type:def.type,faction:w.faction,group,fore:b.fore,aft:b.aft,boxes,defs:[],subs:[],dock:b.dock,pos,r:b.r,length:b.length,alive:true,shielded:false,locked:false,dying:0};
  const pl=O.makeDockPlace('space',WRIT,cap,def,{folk:w.folk,seed:977,lampColor:w.faction==='dominion'?0xb08aff:0xffc48a});
  if(!pl){group.traverse(o=>o.geometry?.dispose());fieldMaterial.dispose();return false;}
  pl.links=K.linkNodes(pl.nodes,pl.boxes.filter(k=>Math.abs(k.y0-pl.y)<40),90);K.populate(pl);
  S.caps[WRIT]=cap;if(S.CAPS)S.CAPS[WRIT]=def;W.zoneRoot('space').add(group);G.places.push(pl);
  hull={key:w.key,group,cap,pl,def,fieldMaterial,flags:G.flags};return true;
}
const writPlace = () => G.places?.find(p => p.id === WRIT) || G.api.place?.(WRIT);
// deck coordinates, matching the dock module in capitals.js: bay at z 0, the back room at z -75 to -115
export const deck = (pl, x, z) => V3(pl.x + x, pl.y, pl.mouth.z - 35 + z);
// Reuse the established exact shadow batching, only for this mission's
// mounted crew on shadow-capable quality. No color geometry, actor counts,
// collision or animation changes. On low quality/removal restore originals.
export function syncWritCrewShadows(records,quality){
  for(const e of records||[])if(e.group){
    if(quality>0&&e.group.parent)syncRigShadow(e.group);
    else clearRigShadow(e.group);
  }
}


export function createOpenMuster(H) {
  const { step, converse, choose, toast, later, npcMark, makeJob, startJob, uiOpen, off } = H;
  const mark = (pos, label, zone = 'space') => ({ zone, pos: V3(pos.x, pos.y || 0, pos.z), label });
  const rel = (id, n, key) => { const now = Rel.nudge(id, n, key); if (now) toast(`${id[0].toUpperCase() + id.slice(1)}: ${Rel.STAGE_NAME[now].toLowerCase()}`, now === 'estranged' ? 'bad' : 'good'); };
  const pass = test => ({ text: '', start() {}, tick: test, end() {} });
  const done = pass(() => true);
  // One step whose content is picked when it starts, so the number of steps, which a save counts, never changes
  const fork = make => {
    let c = null; const now = () => (c ||= make());
    return { cp: true, get text() { return now().text; }, get hot() { return now().hot; }, get fight() { return now().fight; }, failed: null,
      get d() { return now().d; }, sub: () => now().sub?.() || '', marker: () => now().marker?.(),
      start() { this.failed = null; c = make(); c.start(); }, tick(dt) { const ok = now().tick(dt); this.failed = c.failed; return ok; }, end() { c?.end(); } };
  };
  const laneAt = () => V3(...POS.lane);
  const onFoot = () => G.mode === 'foot';
  const aboard = () => G.zone === 'space' && onFoot() && G.api.dockedAt?.() === WRIT;
  const flying = () => G.zone === 'space' && !onFoot() && !!G.api.vehicle();
  const idle = () => !G.prologueActive && !G.safe && G.player?.alive !== false && !uiOpen();
  const mate = () => { const who = plain(G.flags.crew) ? G.flags.crew.who : null; return Object.hasOwn(CREW, who) ? who : null; };
  const mateSays = lines => { const id = mate(); if (id && lines[id]) G.api.radio(CREW[id].name, lines[id]); };
  const atPos = (p, r) => G.api.playerPos().distanceTo(p) < r;

  // ---------------------------------------------------------------- asking them
  function ask(id) {
    const s = stance(id), back = () => { G.api.save(); };
    const settle = yes => later(() => {
      answer(id, yes ? 'yes' : 'no'); audio.sfx(yes ? 'buy' : 'deny');
      if (yes) toast(`${NAME[id]} brings ${BRINGS[id]}`, 'good');
      back(); converse([[NAME[id], yes ? YES[id] : NO[id], yes ? 'Thank you.' : 'Understood.']]);
    });
    const hail = { varro: 'A warship on the lane. I have seen it. I have been not looking at it all morning.', hale: 'The Writ is a lawful closure. I have read it twice hoping otherwise.', hadda: 'You have come a long way to ask for something. People do not fly here for the view.' }[id];
    if (s.is === 'out') return converse([[NAME[id], hail, 'I need help with it.'], [NAME[id], s.why, 'I see.']], () => { answer(id, 'no'); back(); });
    if (s.is === 'easy') return converse([[NAME[id], hail, 'Will you help?'], [NAME[id], s.why, 'And?']], () => choose(NAME[id], 'The Writ', `Offered: ${BRINGS[id]}.`, [
      { t: 'Take it, gladly', f: settle(true) }, { t: 'Not yet', f: later() }]));
    converse([[NAME[id], hail, 'Will you help?'], [NAME[id], s.why, 'Listen.']], () => choose(NAME[id], 'The Writ', 'One argument. Pick it well.', [
      ...pleas(id).map(o => ({ t: o.t, note: o.note, off: o.off, f: later(() => {
        if (o.pay && !spend(o.pay)) return;
        if (o.promise) write().promised = 1;
        settle(o.ok)();
      }) })), { t: 'Not yet', f: later() }]));
  }

  // ---------------------------------------------------------------- road_muster
  const look = () => step('Fly up and look at the warship on the lane', {
    cp: true, marker: () => mark(laneAt(), 'The Writ'),
    tick: s => {
      if (s.d.talking || !idle() || !flying() || !atPos(laneAt(), 900)) return false;
      s.d.talking = 1;
      converse([
        ['Captain Orrin', 'Freight, this is Captain Orrin of the Writ. The lane is closed to unlicensed hulls. Yours is very unlicensed.', 'On whose say?'],
        ['Captain Orrin', 'Mine, on paper. Forty seals left a Court store and arrived where they were wanted. The Court has asked how. I am the question.', 'People need this lane.'],
        ['Captain Orrin', 'I know. I have a list of them. I did not enjoy reading it, and I am still here. Turn round, please.', 'For now.']],
        () => { write().looked = 1; s.done = true; G.api.save(); });
      return false;
    },
  });
  const tableAt = () => { const b = G.api.place('cinder')?.spots?.bar; return b ? V3(b.x + 4.5, b.y, b.z + 2.5) : laneAt(); };
  // a handle is made when its zone is the current one, and made again if the zone change took it
  const hook = (s, b, key, zone, pos, label, f, first=false) => {
    if (G.zone !== zone) { if (s.d[key]) { s.d[key].remove(); s.d[key] = null; } return; }
    s.d[key] ||= b.interact({ zone, pos, label, r: 3.4, footOnly: true, first, f });
  };
  const roll = () => ALLIES.map(k => `${NAME[k].split(' ').pop()}: ${{ yes: 'coming', no: 'said no' }[read().ans[k]] || 'not asked'}`).join(' · ');
  const nextAlly = () => ALLIES.find(k => !read().ans[k]);
  const gather = () => step('Find people who can bring something, then take a table at Cinder Dock', {
    cp: true, sub: roll,
    marker: () => {
      const k = nextAlly();
      if (k === 'varro') return mark(G.api.npcPos?.('varro') || V3(-3000, 500, -2400), 'Varro, on the Long Patience');
      if (k === 'hale') return npcMark('hale');
      if (k === 'hadda') return G.zone === 'kharuun' ? mark(WELL, 'Warden Hadda Roun', 'kharuun') : mark(KPOS, 'Hadda Roun, on Kharuun');
      return mark(tableAt(), 'Sallow\'s table');
    },
    tick: (s, b) => {
      if (read().ans.hadda !== 'yes') hook(s, b, 'h', 'kharuun', WELL, 'Ask Warden Hadda Roun about the Writ', () => ask('hadda'),true);
      else if(s.d.h){s.d.h.remove();s.d.h=null;}
      hook(s, b, 't', 'space', tableAt(), 'Take the table: call the muster', () => {
        const left = ALLIES.filter(k => !read().ans[k]), call = () => { write().called = 1; s.done = true; G.api.save(); };
        if (!left.length) return call();
        choose('Sallow', 'Cinder Dock bar', `You have not asked ${left.map(k => NAME[k]).join(' or ')}. Call them in as things stand?`, [
          { t: 'Call it now', note: came().length ? `With ${came().length}` : 'With nobody but yourself', f: later(call) }, { t: 'Not yet', f: later() }]);
      });
      return !!read().called;
    },
  });
  const SEAT = {
    varro: ['Commander Varro', 'I will not sit next to him.', 'There is one table.'],
    hale: ['Inspector Hale', 'I am not here. If I were here, the guns would be off at the hour.', 'Noted.'],
    hadda: ['Warden Hadda Roun', 'Both of you drink water. Sit.', 'They sat.'],
  };
  const muster = () => step('Sit down with whoever came', {
    cp: true, marker: () => mark(tableAt(), 'Sallow\'s table'),
    tick: (s, b) => {
      hook(s, b, 't', 'space', tableAt(), 'Sit down', () => sit(s));
      if (!s.d.sat && idle() && onFoot() && G.zone === 'space' && atPos(tableAt(), 5) && (s.d.w = (s.d.w || 0) + .1) > 1) { s.d.sat = 1; sit(s); }
      return false;
    },
  });
  const sit = s => {
    const who = came();
    converse([['Sallow', who.length ? 'I have served worse tables. Not stranger.' : 'Table for one. It happens. I will not charge for the chairs.', 'Thank you, Sallow.'],
      ...who.map(k => SEAT[k]),
      ...(who.length ? [] : [['Deke', 'Nobody, then. Fine. Me and my spare finch. Do not thank me, it is embarrassing.', 'Thank you.']])],
    () => choose('The table', 'Before you go up', 'Orrin has people aboard who file things. Do you tell her you are coming?', [
      { t: 'Tell her. Give her time to move the clerks', note: 'Calm. She will be readier to listen, and readier to fight', f: later(() => plan(s, 'told')) },
      { t: 'Tell nobody', note: 'She launches one fewer escort', f: later(() => plan(s, 'quiet')) },
      { t: 'Not yet', f: later() }]));
  };
  const plan = (s, p) => { write().plan = p; s.done = true; G.api.save(); };

  // ---------------------------------------------------------------- road_bridge: the fight
  // her drive and gun mounts are capital subsystems of our own, so that they shoot and break like any other
  let subId = -1;
  const gemG = new THREE.OctahedronGeometry(1, 1);
  function sub(b, type, name, x, y, z, r, hp, guard) {
    const at = laneAt().add(V3(x, y, z)), mesh = new THREE.Mesh(gemG, new THREE.MeshBasicMaterial({ color: new THREE.Color(type === 'turret' ? 0xb08aff : 0xff9a4a).multiplyScalar(2) }));
    mesh.scale.setScalar(r * .45); mesh.position.copy(at); libs?.W.zoneRoot('space').add(mesh);
    const e = { id: subId--, kind: 'sub', type, sub: { kind: type }, cap: { id: WRIT, subs: [], shielded: false, angry: true }, capId: WRIT, faction: 'dominion', name: `The Writ: ${name}`, pos: at, vel: V3(), r, hull: hp, hullMax: hp, shield: 0, shieldMax: 0, alive: true, zone: 'space', cd: 2, mission: true, group: mesh, out: V3(x, y, 0).normalize() };
    e.hit = dmg => { if (!e.alive || G.prologueActive || guard?.()) return; e.hull -= dmg; if (e.hull <= 0) { e.alive = false; mesh.visible = false; audio.sfx('bigexplode'); } };
    G.ents.push(e);
    b.mount({ remove() { const i = G.ents.indexOf(e); if (i >= 0) G.ents.splice(i, 1); mesh.removeFromParent(); mesh.material.dispose(); e.alive = false; } });
    return e;
  }
  const fight = () => {
    const s = step('Run at the Writ', {
      cp: true, marker: () => mark(s.d?.drive?.alive ? s.d.drive.pos : laneAt(), 'The Writ'),
      tick: (s, b, dt) => {
        const d = s.d;
        if (!d.on) {
          if (!idle() || !flying() || !atPos(laneAt(), 1100)) return false;
          if (!libs) return false;
          begin(s, b); return false;
        }
        // The engine prunes completed scene records before the mission tick.
        // Only interrupted/removed or unexpectedly missing LIVE records reset
        // the checkpoint; normal disposal must not erase earned progress.
        if (G.zone !== 'space' || d.screen.some(e => e.removed) || d.subs.some(e => e.removed || (e.alive && !G.ents.includes(e)))) { b.clear(); d.on = false; s.text = 'Run at the Writ'; return false; }
        const left = d.screen.filter(e => e.alive).length, guns = d.guns.filter(e => e.alive).length;
        if (!left && !d.open) { d.open = 1; s.text = 'Her screen is gone. Break the drive'; G.api.radio('Captain Orrin', 'My escort is scattered. You will have noticed I am not. Yet.'); mateSays({ tamsin: 'The orange one. Under her chin. Go.', deke: 'Screen is down! Kick her in the engine!', ilse: 'She is listing already. Be quick, and be kind.' }); }
        if (!d.half && d.drive.hull < d.drive.hullMax * .5) { d.half = 1; G.api.radio('Captain Orrin', 'Engineering, clear the aft spaces. Now, please. Nobody is to be brave back there.'); }
        s.text = left ? `Break her screen` : d.drive.alive ? 'Her screen is gone. Break the drive' : s.text;
        if (d.drive.alive || left) return false;
        write().broken = 1; G.api.save(); toast('The Writ is dead in the lane', 'good');
        G.api.radio('Captain Orrin', 'Drive is gone. The bay is open because I cannot close it. Come in if you must. Wipe your feet.');
        return true;
      },
      sub: s => (!s.d?.on ? '' : `${s.d.screen.filter(e => e.alive).length} escorts · drive ${Math.max(0, Math.round(s.d.drive.hull / s.d.drive.hullMax * 100))}%${s.d.guns.length ? ` · ${s.d.guns.filter(e => e.alive).length} guns` : ''}`),
    });
    s.fight = true; s.hot = true;
    return s;
  };
  function begin(s, b) {
    const d = s.d, low = G.quality === 0, who = came(), at = laneAt(), quiet = read().plan === 'quiet';
    d.on = true; d.open = 0; d.half = 0;
    const n = (low ? 3 : 5) - (quiet ? 1 : 0);
    d.screen = b.ships('lancet', 'dominion', n, off(at, 60, 80, 420), { spread: 220, skill: .3, name: 'Writ escort' });
    if (!low) d.screen.push(...b.ships('halberd', 'dominion', 1, off(at, -260, 40, 200), { spread: 60, name: 'Writ gunship' }));
    for (const e of d.screen) e.angry = true;
    d.guns = who.includes('hale') ? [] : [-1, 1].map(k => sub(b, 'turret', 'Gun mount', k * 86, 14, -40, 12, 90));
    d.drive = sub(b, 'gen', 'Drive', 0, 82, 20, 17, 260, () => d.screen.some(e => e.alive));
    d.subs = [d.drive, ...d.guns];
    // her own side stays off the roster of ships that can be lost: the player's friends cannot fail the job for them
    if (who.includes('varro')) b.ships('finch', 'kindling', low ? 2 : 3, off(at, 200, 0, 900), { spread: 130, skill: .5, name: 'Kindling finch', face: at });
    else if (!who.length && mate() !== 'deke') b.ships('finch', 'kindling', 1, off(at, 200, 0, 900), { spread: 20, skill: .5, name: 'Deke', face: at });
    G.api.radio('Captain Orrin', read().plan === 'told' ? 'You did tell me. The clerks are in the boats. Thank you. I am still going to stop you.' : 'No notice. That is rude, and sensible. Escorts, up.');
    if (who.includes('varro')) G.api.radio('Deke', 'Three finches, one you. Try to keep up.');
    if (who.includes('hale')) G.api.radio('Captain Orrin', 'Why are my guns reporting a safety inspection?');
  }

  // ---------------------------------------------------------------- the boarding
  const YIELD = .3;
  const board = () => step('Put down in the Writ\'s bay and take her deck', {
    cp: true,
    marker: s => { const pl = writPlace(), o = s.d?.officer; return mark(!pl ? laneAt() : aboard() && o ? o.pos : deck(pl, 0, 10), aboard() ? 'Captain Orrin' : 'The Writ\'s bay'); },
    tick: (s, b) => {
      const d = s.d, pl = writPlace();
      if (G.zone !== 'space' || !pl) { if (d.all) stand(s, b); return false; }
      if (!aboard()) { if (d.all && !onFoot()) stand(s, b); return false; }
      if (d.all?.some(e => e.removed)) stand(s, b);
      if (!d.all) { if (idle()) crew(s, b, pl); return false; }
      syncWritCrewShadows(d.all,G.quality);
      const o = d.officer;
      if (d.won) return !uiOpen() && (d.after = (d.after || 0) + .1) > .6;
      if (!d.spoke && idle() && atPos(o.pos, 17)) { d.spoke = 1; parley(s); }
      if (d.live && !d.mid && o.hull < o.hullMax * .65) { d.mid = 1; G.api.radio('Captain Orrin', 'You fight like somebody with rent due.'); mateSays({ tamsin: 'She is favouring the left. Do not be a hero about it.', deke: 'She hits like a form in triplicate!', ilse: 'She does not want this either. Listen to her breathing.' }); }
      return false;
    },
    sub: s => (aboard() ? (s.d?.live ? `Captain Orrin ${Math.max(0, Math.round(s.d.officer.hull / s.d.officer.hullMax * 100))}%` : 'Her cabin is at the back') : 'Dock in the bay, on foot'),
  });
  function stand(s, b) { b.clear(); s.d.all = null; s.d.officer = null; s.d.spoke = s.d.live = s.d.mid = 0; }
  function crew(s, b, pl) {
    const d = s.d, low = G.quality === 0, lock = came().includes('hadda');
    const at = list => list.map(([x, z]) => deck(pl, x, z));
    const front = lock ? (low ? [[-10, -22]] : [[-12, -24], [12, -24]]) : low ? [[-10, -22], [0, -55]] : [[-14, -24], [14, -24], [0, -52], [1, -64]];
    const near = lock ? [] : low ? [[-9, -92]] : [[-10, -90], [10, -90]];
    const troops = b.troops('trooper', 'dominion', at([...front, ...near]), { alert: false });
    const [o] = b.troops('officer', 'dominion', at([[0, -104]]), { alert: false });
    if (!o) { b.clear(); return; }
    o.name = 'Captain Orrin'; o.hull = o.hullMax = 260; o.yaw = 0;
    // The captain is a dialogue actor until her authored choice. A prior
    // agreement with Hadda also keeps her guards at ease for that parley.
    // The generic mission actor bag otherwise flags Dominion as angry,
    // obscuring the valid noncombat ordinary-corridor route.
    for (const e of lock ? [o,...troops] : [o]) { e.calm=1e9; e.alert=false; e.angry=e.missionAngry=false; }
    const base = o.hit;
    // She cannot be killed: she gives up first
    o.hit = (dmg, own, dir) => {
      if (d.won || d.officer !== o || !d.live) return;
      base(Math.max(0, Math.min(dmg, o.hull - o.hullMax * YIELD + 1)), own, dir);
      if (o.hull <= o.hullMax * YIELD + 1) surrender(s, false);
    };
    d.all = [o, ...troops]; d.officer = o;
    const present=d.all;syncWritCrewShadows(present,G.quality);
    b.mount({remove(){syncWritCrewShadows(present,0);}});

    if (lock && !d.through) {
      d.hatch = b.interact({ zone: 'space', pos: deck(pl, -24, 8), label: 'Go round by the water lock', r: 3.4, footOnly: true, f: () => {
        d.through = 1; d.hatch.remove(); const p = deck(pl, 14, -86), P = G.player;
        P.body?.p.set(p.x, p.y, p.z); P.body?.v.set(0, 0, 0); P.pos.set(p.x, p.y + 1.1, p.z); audio.sfx('dock'); toast('Hadda\'s crew hold the lock. You are behind the guard', 'good');
      } });
      toast('Hadda\'s water lock is open, on the left of the bay', 'good');
    }
    mateSays({ tamsin: 'Court ship. Smells of ink. Stay off the middle of the floor.', deke: 'I parked badly on purpose. Shall we?', ilse: 'It is very quiet in here. They are frightened.' });
  }
  const rouse = s => { const o = s.d.officer; if (!o) return; s.d.live = 1; for (const e of s.d.all) { e.calm=0; e.alert=true; e.angry=e.missionAngry=true; } };
  // why she might listen: enough people against her, or a player who has been decent to her
  const swayed = () => came().length >= 3 || read().plan === 'told' && (came().length >= 2 || R.rpgState().align >= 30);
  function parley(s) {
    converse([
      ['Captain Orrin', came().includes('hadda') ? 'A water tender. In my lock. I cannot even be angry, it is the law.' : 'You walked the whole length of my ship to see me. Most people send a form.', 'It is over, Captain.'],
      ['Captain Orrin', 'My ship is. I am not. I have a commission, and it does not have a clause for this.', 'Then listen.']],
      () => choose('Captain Orrin', 'Her cabin', 'She has her hand near her sidearm, and has not moved it for some time.', [
        { t: 'Ask her to stand down', note: swayed() ? 'You have a case she cannot file away' : 'Three allies, or two and fair warning', f: later(() => {
          if (swayed()) return surrender(s, true);
          converse([['Captain Orrin', 'On what? Your word and a borrowed finch? No. Come on, then.', 'Very well.']], () => rouse(s));
        }) },
        { t: 'Draw', note: 'She will yield before she falls', f: later(() => rouse(s)) }]));
  }
  function surrender(s, talked) {
    const d = s.d; if (d.won) return; d.won = 1; write().taken = 1;
    // hands up: nobody on this deck is anyone's target again
    for (const e of d.all) { e.faction = 'civil'; e.calm = 1e9; e.alert = false; e.angry = e.missionAngry = false; }
    audio.sfx('win');
    if (talked) toast(R.lean(4, 'mercy') || 'Captain Orrin stands down', 'good');
    // This earned alignment and the chapter checkpoint belong in one save.
    G.api.save();
    G.api.radio('Captain Orrin', talked ? 'Very well. Note that I was asked politely. I will want that noted.' : 'Enough. I yield the deck. That is the phrase. I looked it up once, to be ready.');
    mateSays({ tamsin: 'Look at that. Nobody died in the good chair.', deke: 'Ha! Did you see that? I saw that.', ilse: 'Good. Let her sit down.' });
  }

  // ---------------------------------------------------------------- what becomes of her
  const CHOICE = [
    { pick: 'tow', t: 'Tow her to the Long Patience', note: 'The Kindling get a warship. The Court gets angrier' },
    { pick: 'holds', t: 'Open her holds to the city', note: 'Stores to the lower markets. She stays where she is, with her doors open' },
    { pick: 'trade', t: 'Give the Court its captain and its ship back, for the lane', note: 'Signed, public and open. Nobody gets a warship' },
  ];
  const decide = () => step('Decide what becomes of the Writ', {
    cp: true, marker: () => { const pl = writPlace(); return mark(pl ? deck(pl, 0, -100) : laneAt(), 'Captain Orrin\'s desk'); },
    tick: (s, b) => {
      const pl = writPlace(); if (!pl) return false;
      hook(s, b, 'h', 'space', deck(pl, 0, -100), 'Decide about the Writ', () => consider(s));
      if (!s.d.asked && idle() && aboard() && atPos(deck(pl, 0, -100), 8)) { s.d.asked = 1; consider(s); }
      return false;
    },
  });
  const consider = s => converse([
    ['Captain Orrin', 'Before you do anything generous: there are six months of stores below, a lane order with my signature on it, and me. All three are worth something.', 'I know.'],
    ...(read().promised ? [['Commander Varro', 'You will remember promising me first claim. I am only mentioning it. Loudly.', 'I remember.']] : [])],
    () => choose('The Writ', 'What happens to her', 'Whatever you choose, people will be living with it long after you have left this room.', [
      ...CHOICE.map(c => ({ t: c.t, note: c.note, f: later(() => { write().pick = c.pick; s.done = true; G.api.save(); }) })),
      { t: 'Not yet', f: later() }]));

  // ---------------------------------------------------------------- where next: each ally names one real thing
  const CHAPTERS = ['Grease and Gravity', 'The Broken Compass', 'Break Atmosphere', 'First Blood', 'Put Out Its Eyes', 'Black Cargo', 'Belly of the Beast', 'Meridian Falls'];
  const outlook = () => {
    const who = came(), pages = [], next = CHAPTERS[G.story]&&act1Label(G.story,CHAPTERS[G.story],G.flags);
    if (who.includes('varro')) pages.push(['Commander Varro', freed() ? 'The Dominion will want a district back before the week is out. Watch the ones you freed. Keeping is the dull part.' : 'Every district down there still has their posts in it. Take one. I will pretend to be surprised.', 'I will look.']);
    if (who.includes('hadda')) pages.push(['Warden Hadda Roun', 'Past Ashwater there are wells that answer, and past those a reach nobody will guide you to. Come and be nobody\'s guest.', 'I will come.']);
    if (who.includes('hale')) pages.push(['Inspector Hale', next ? `I did not say this. There is a matter called "${next}" with your name pencilled beside it. Attend to it before somebody inks it in.` : 'I did not say this. With the Meridian gone, somebody still has to count the water. Go and see who is doing the counting.', 'Noted.']);
    pages.push(['Ngozi', who.includes('hale') || !next ? 'When you are bored: Elyndra pays for quiet couriers, and nothing there is quiet.' : G.flags.won ? 'When you are bored: Elyndra pays for quiet couriers.' : `The big one is still up there, pilot, and I hear the thing with your name on it is called ${next}. After that, Elyndra pays well.`, 'After a nap.']);
    const id = mate();
    if (id) pages.push([CREW[id].name, { tamsin: 'Glass Market, first. You owe me a drink and I have chosen an expensive one.', deke: 'Sky is still full of idiots. Ask around the Cinder Dock if anybody needs one shot at.', ilse: 'Come by the hall. Sit. Nothing has to happen for an hour.' }[id], 'Deal.']);
    return pages;
  };
  const farewell = () => step('Hear them out', {
    cp: true, marker: () => { const pl = writPlace(); return mark(pl ? deck(pl, 0, -100) : laneAt(), 'The Writ'); },
    tick: (s, b, dt) => {
      if (s.d.on || !idle() || (s.d.w = (s.d.w || 0) + dt) < 1.5) return false;
      s.d.on = 1; converse(outlook(), () => { s.done = true; }); return false;
    },
  });

  const FINISH = {
    tow() { R.lean(2, 'mercy'); R.stand('kindling', 12); R.stand('dominion', -10); rel('deke', 8, 'writ'); note('Towed a Court warship to the Long Patience.'); },
    holds() { R.lean(7, 'mercy'); R.stand('traders', 10); R.stand('kindling', 2); R.stand('dominion', -5); rel('tamsin', 8, 'writ'); note('Opened the Writ\'s holds to the lower city.'); },
    trade() { R.lean(3, 'mercy'); R.stand('dominion', 10); R.stand('traders', 6); R.stand('kindling', -4); rel('moth', 4, 'writ'); note('Gave the Court its captain back, and got the lane in writing.'); },
  };
  function finish() {
    const m = write(), end = read().pick; if (!end || read().end) return;
    m.end = end; FINISH[end](); unlock('road_muster');
    if (read().promised && end !== 'tow') { R.stand('kindling', -6); note('Broke a promise to Varro about the Writ.'); }
    const mods = (G.mods ||= []);
    if (mods.includes(MODULE)) { G.credits += DUTY; toast(`Her deflector lattice, sold on: +${DUTY} credits`, 'good'); }
    else { mods.push(MODULE); toast('Her deflector lattice is yours. Fit it at any hangar', 'good'); }
    G.api.save();
  }

  const jobs = {
    road_muster() {
      return { title: 'The Muster', reward: 500, xp: 220, roams: true, desc: 'A Court warship has closed the lane over Veyra. Find people who can bring something, and sit them at one table.',
        steps: () => [
          fork(() => (read().looked ? done : look())),
          fork(() => (read().called ? done : gather())),
          fork(() => (read().plan ? done : muster())),
        ],
        win: () => { write().ready = 1; G.api.save(); G.api.radio('Sallow', came().length ? 'Off you go, then. I will keep the table. It has never been so busy.' : 'Off you go. I will keep the chair warm. One chair.'); } };
    },
    road_bridge() {
      return { title: 'The Writ', reward: PAY, xp: 420, roams: true, desc: 'Cripple the warship on the lane, board her, and settle what happens to her.',
        steps: () => [
          fork(() => (read().broken ? done : fight())),
          fork(() => (read().taken ? done : board())),
          fork(() => (read().pick ? done : decide())),
          farewell(),
        ],
        win: finish };
    },
  };

  const next = () => (read().ready ? 'road_bridge' : 'road_muster');
  const go = () => { write().heard = 1; startJob(makeJob(next())); };
  const offer = busy => {
    const m = read(), bridge = m.ready;
    return { t: bridge ? 'Go up against the Writ' : 'About the warship on the lane', note: bridge ? 'The Writ, a battle and a boarding' : 'The Muster', off: busy, f: later(() => {
      if (bridge) return choose('The Writ', 'When you are ready', came().length ? `Coming with you: ${came().map(k => BRINGS[k]).join(', ')}.` : 'Coming with you: nobody much.', [{ t: 'Go now', f: later(go) }, { t: 'Not yet', f: later() }]);
      if (m.looked) return go();
      converse([['Ngozi', 'Have you looked up lately? The Court has parked a warship on the lane. The Writ. It turns everything back. My things included.', 'Because of the seals?'],
        ['Ngozi', 'Because somebody got something past them, and they would like it never to happen again. One ship cannot argue with that. A table might.', 'Who would sit at it?'],
        ['Ngozi', 'Varro has pilots. Hale has her paperwork. Hadda has a right of way older than the Court. None of them likes the others. Good luck.', 'Thank you.']],
        () => choose('The Muster', 'A warship on the lane', 'Go and see her, then ask people. Nobody has to say yes.', [{ t: 'I will deal with it', f: later(go) }, { t: 'Not now', f: later() }]));
    }) };
  };

  let tick = 0, calm = 0, due = 0;
  return {
    jobs, deeds: { road_muster: [0], road_bridge: [0] },
    services(id, busy) {
      const out = [], run = H.running?.();
      if (G.prologueActive || !['ngozi', 'varro', 'hale', 'hob'].includes(id) || !open()) return out;
      if (run === 'road_muster' && !read().called && (id === 'varro' || id === 'hale') && read().ans[id] !== 'yes') out.push({ t: 'About the Writ', note: 'The Muster', f: later(() => ask(id)) });
      // Ngozi brings it up; Sallow's dockmaster can send the player up once the table has sat
      if (read().heard && run !== 'road_muster' && run !== 'road_bridge' && (id === 'ngozi' || id === 'hob' && read().ready)) out.push(offer(busy));
      return out;
    },
    greet: id => GREET[id]?.[read().end],
    talk: () => TALK[read().end] || (open() && read().heard && !read().broken ? ['Nothing is coming down the lane. There is a warship in it.', 'Bread is up. Blame the Writ.'] : []),
    update(dt, quiet) {
      if (G.prologueActive) {sync(G.zone);return;}
      if ((due -= dt) <= 0) { due = .5; sync(); }
      if (quiet || G.safe || G.zone !== 'city' || !open() || read().heard) { calm = 0; return; }
      if ((tick += dt) < 1) return; calm += tick; tick = 0;
      if (calm < 45) return;
      write().heard = 1; G.api.save();
      G.api.radio('Court bulletin', 'By order: the lane over Veyra is closed to unlicensed hulls. The Writ will assist you in turning round.');
      G.api.radio('Ngozi', 'Pilot. Glass Market. That one is about us.');
    },
  };
}
