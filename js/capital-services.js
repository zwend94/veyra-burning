// Life aboard an owned capital: the ship's office (crew, servicing, livery), the comforts of its decks,
// its warehouse and its hands at their posts. State rules are in capital-state.js.
import { THREE, V3, G } from './core.js';
import { ui } from './ui.js';
import { addStation } from './crowd.js';
import { GOODS } from './economy.js';
import { addItem, cargoRoom, def } from './rpg.js';
import { capitalDefinition } from './capital-catalog.js';
import * as S from './capital-state.js';

import { planCapitalCrew } from './capital-crew.js';

// Repaint the hull colour in place. Vertex colours carry a small shade jitter, so match by ratio.
export function paintCapitalHull(cap, base, key) {
  const to = new THREE.Color(S.CAPITAL_PAINTS[key]?.a ?? base), from = new THREE.Color(base);
  if (!cap.paintable) {
    cap.paintable = [];
    for (const g of [cap.fore, cap.aft]) g.traverse(o => {
      const c = o.geometry?.getAttribute('color'); if (!c) return;
      const hits = [];
      for (let i = 0; i < c.count; i++) {
        const f = c.getX(i) / from.r;
        if (f > .92 && f < 1.08 && Math.abs(c.getY(i) - from.g * f) < .012 && Math.abs(c.getZ(i) - from.b * f) < .012) hits.push({ i, f, was: [c.getX(i), c.getY(i), c.getZ(i)] });
      }
      if (hits.length) cap.paintable.push([c, hits]);
    });
  }
  let n = 0;
  const yard = !S.CAPITAL_PAINTS[key]?.a;
  for (const [c, hits] of cap.paintable) {
    for (const { i, f, was } of hits) c.setXYZ(i, ...(yard ? was : [to.r * f, to.g * f, to.b * f]));
    n += hits.length; c.needsUpdate = true;
  }
  return n;
}

const say = (text, kind = 'info') => ui.toast(text, kind);
const calm = s => !(s.fight > 0 || s.heat > 0 || s.api?.busy?.());
const menu = (name, sub, text, opts) => ui.choose({ name, sub, text, opts: [...opts, { t: 'Done' }] });
const itemName = id => GOODS[id]?.name || def(id)?.name || id;

// One mounted berth's services. `live()` says the player is still aboard this exact mount.
export function createCapitalServices({ hull, cap, pl, palette, props, state = G, live = () => true }) {
  const d = capitalDefinition(hull), has = role => S.capitalHas(state, hull, role);
  const commit = (result, good) => {
    if (!result.ok) { say(result.why, 'bad'); return false; }
    say(good, 'good'); state.api?.save?.(); return true;
  };
  const guard = f => () => {
    if (!live()) return;
    if (!calm(state)) return say('Not while there is trouble.', 'bad');
    f();
  };
  const offline = f => guard(() => S.capitalOverdue(state, hull) ? say(`${d.name} is overdue for service. See the ship's office.`, 'bad') : f());

  function muster() {
    const recruits = S.capitalAboard(state, hull).map(id => ({ id, ...S.CAPITAL_RECRUITS[id] }));
    const previous = new Map((pl.people || []).map(p => [p.capitalDuty?.id,p]));
    pl.people = [];
    for (const post of planCapitalCrew({ hull, cap, pl, definition:d,recruits,props })) {
      const { name,job,x,y,z,yaw,seed,coat } = post;
      const person = addStation(pl,{name,job,x,y,z,yaw,seed,coat});
      if(post.paid)person.crewId=post.id;
      person.capitalDuty={protected:true,id:post.id,role:post.role,yaw,workstation:post.workstation?.id??null,route:post.route,next:1,wait:0};
      const old=previous.get(post.id);if(old?.capitalDuty?.role===post.role && post.route && old.capitalDuty.route && old.capitalDuty.route.every((point,j)=>point.every((n,i)=>n===post.route[j][i]))) {
        Object.assign(person,{x:old.x,y:old.y,z:old.z,yaw:old.yaw});person.capitalDuty.next=old.capitalDuty.next;person.capitalDuty.wait=old.capitalDuty.wait;
      }
      person.crewTalk=()=>{
        if(!live()||!pl.people.includes(person))return;
        const status=S.capitalOverdue(state,hull)?'Ship overdue for service.':'Ship services are ready.';
        const contract=post.paid?`${S.CAPITAL_ROLES[post.role].name}: ${S.CAPITAL_ROLES[post.role].effect}`:'Assigned to the regular watch.';
        const service=services[post.key];
        menu(name,`${d.name} • ${job}`,`${post.work} ${post.line||''} ${status} ${contract}`,service?[{t:service[0],f:()=>setTimeout(service[1])}]:[]);
      };
    }
  }

  function crewMenu() {
    const crew = S.capitalCrew(state), aboard = S.capitalAboard(state, hull).length;
    const opts = Object.entries(S.CAPITAL_RECRUITS).filter(([id, h]) => !Object.hasOwn(crew, id) && h.home === state.zone).map(([id, h]) => ({
      t: `Sign on ${h.name}, ${S.CAPITAL_ROLES[h.role].name.toLowerCase()} (${h.fee} cr)`, note: `${h.line} ${S.CAPITAL_ROLES[h.role].effect}`,
      f: () => { if (commit(S.hireCapitalHand(state, id), `${h.name} signs on.`)) muster(); setTimeout(crewMenu); },
    }));
    for (const id of Object.keys(crew)) {
      const h = S.CAPITAL_RECRUITS[id], here = crew[id] === hull;
      opts.push({ t: `${here ? 'Stand down' : 'Bring aboard'} ${h.name}`, note: `${S.CAPITAL_ROLES[h.role].name}. ${here ? 'Aboard this ship.' : crew[id] ? 'Serving on ' + capitalDefinition(crew[id]).name + '.' : 'Waiting for a berth.'}`,
        f: () => { if (commit(S.assignCapitalHand(state, id, here ? '' : hull), here ? `${h.name} stands down.` : `${h.name} comes aboard.`)) muster(); setTimeout(crewMenu); } });
    }
    menu('Crew', `${aboard} of ${d.berths} berths filled`, 'Hands are found in different orbits. Once signed on, they serve whichever of your ships you choose.', opts);
  }

  function paintMenu() {
    menu('Livery', d.name, `The yard paints the hull for ${S.CAPITAL_PAINT_FEE} cr. Going back to yard colours is free.`, Object.entries(S.CAPITAL_PAINTS).map(([key, p]) => ({
      t: p.name, off: S.capitalPaint(state, hull) === key,
      f: () => { if (commit(S.paintCapital(state, hull, key), `${d.name}: ${p.name.toLowerCase()}.`)) paintCapitalHull(cap, palette.a, key); },
    })));
  }

  const serviceOption = () => {
    const due = S.capitalServiceLeft(state, hull), fee = S.capitalServiceFee(state, hull), worn = S.capitalFleet(state).owned[hull]?.wear;
    return { t: worn ? `Service the ship (${fee} cr)` : 'Serviced and ready', off: !worn,
      note: due > 0 ? `${due} passage${due === 1 ? '' : 's'} before crew services go offline.` : 'Overdue: crew services are offline.',
      f: () => { commit(S.serviceCapital(state, hull), `${d.name} is serviced.`); } };
  };
  const office = () => menu('Ship\'s office', `${d.name} • ${d.tier}`, 'Crew, upkeep and colours.',
    [{ t: 'Crew', f: () => { setTimeout(crewMenu); } }, serviceOption(), { t: 'Livery', f: () => { setTimeout(paintMenu); } }]);

  function warehouse() {
    const kept = S.capitalStored(state, hull), used = Object.values(kept).reduce((a, b) => a + b, 0);
    const move = (id, n) => () => { commit(S.moveCapitalFreight(state, hull, id, n, Math.max(0, cargoRoom())), 'Freight moved.'); setTimeout(warehouse); };
    const opts = [
      ...Object.entries(state.cargo).filter(([id]) => !GOODS[id]?.illegal).map(([id, n]) => ({ t: `Store ${n} ${itemName(id)}`, f: move(id, n) })),
      ...Object.entries(kept).map(([id, n]) => ({ t: `Load ${n} ${itemName(id)} into your hold`, f: move(id, -n) })),
    ];
    menu('Warehouse', `${used} of ${S.capitalWarehouseRoom(state, hull)}`, 'Freight left here stays with this hull. Contraband is refused.', opts);
  }

  // A passage-long comfort: once, then again after the next passage.
  const once = (key, id, n, good, spent) => {
    if (S.capitalUsed(state, hull, key)) return say(spent);
    if (!addItem(id, n)) return say('Your pack is full.', 'bad');
    S.spendCapitalUse(state, hull, key); state.api?.save?.(); say(good, 'good');
  };
  const survey = () => {
    const places = state.places.filter(q => q.zone === state.zone && q !== pl && q.name);
    menu('Survey', 'This orbit', places.length ? 'Choose a port and the survey crew will mark it for you.' : 'Nothing else is charted in this orbit.',
      places.slice(0, 8).map(q => ({ t: q.name, f: () => { state.waypoint = { zone: q.zone, pos: (q.mouth || V3(q.x, q.y, q.z)).clone(), label: q.name }; say('Waypoint: ' + q.name); } })));
  };
  const lift = (to, text) => () => { const q = pl.spots[to]; if (q) { state.api.placeAtPoint(q.x, q.y, q.z); say(text); } };

  // spot name -> [prompt, action]
  const services = {
    briefCapitalOffice: ['Open the ship\'s office', guard(office)],
    briefCapitalEngineering: ['Check the engines', guard(office)],
    briefCapitalMedbay: ['Use the medbay', offline(() => {
      const p = state.player;
      p.hp = p.maxHp;
      if (has('medic')) { p.focus = p.focusMax; p.charges = p.chargeMax ?? 3; }
      say(has('medic') ? 'Patched up and steadied.' : 'Patched up.', 'good');
    })],
    briefCapitalGalley: ['Pack a ship\'s meal', offline(() => once('meal', 'saltroot_stew', has('cook') ? 2 : 1, 'A meal packed for the road.', 'The pots are empty until the next passage.'))],
    briefCapitalGarden: ['Pick the garden', offline(() => once('harvest', 'bitterleaf', 2, 'Bitterleaf, fresh picked.', 'Nothing more to pick until the next passage.'))],
    briefCapitalLounge: ['Sit in the lounge', offline(() => { const p = state.player; p.focus = p.focusMax; say('A quiet quarter hour. Focus restored.', 'good'); })],
    briefCapitalSurvey: ['Survey this orbit', offline(survey)],
    briefCapitalOps: ['Read the contract board', offline(() => state.api.contracts())],
    briefCapitalStores: ['Browse the ship\'s stores', offline(() => state.api.shop('capital_stores', 'buy'))],
    briefCapitalWorkshop: ['Use the workshop', offline(() => state.api.shop('capital_stores', 'equipment'))],
    briefCapitalShuttle: ['Service your shuttle', offline(() => {
      if (!has('deckchief')) return state.api.shop('capital_stores', 'serve');
      state.api.repair(); say('Your deck chief has been over every panel. Repaired and rearmed.', 'good');
    })],
    briefCapitalWarehouse: ['Open the warehouse', offline(warehouse)],
    briefCapitalTransitAft: ['Ride the lift forward', guard(lift('briefCapitalTransitFore', 'Forward end.'))],
    briefCapitalTransitFore: ['Ride the lift aft', guard(lift('briefCapitalTransitAft', 'Aft end.'))],
  };
  return { services, muster };
}
