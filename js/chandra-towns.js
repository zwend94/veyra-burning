// Life in Chandra's towns: keepers and their counters, townspeople on their
// rounds, the public services and the daily work. Everything goes through the
// game's own dialogue, shop, pack, reward, journal and residence systems, and
// all of it is kept in G.flags.chandraTowns.
import { G, V3 } from './core.js';
import { ui } from './ui.js';
import { unlock, note } from './journal.js';
import { addXp, addStanding, itemCount, takeItem, XP } from './rpg.js';
import { def } from './inventory.js';
import { merchants } from './merchants.js';
import { grant, listing } from './commerce.js';
import { visitRegisteredResidence } from './safehouse.js';
import { makePerson, animatePerson, LOOKS } from './people.js';
import { dayKey } from './contracts.js';
import { createTownsScene, NOTICES } from './chandra-towns-scene.js';
import { markCodex } from './chandra-towns-catalog.js';
import { ZONE, height } from './chandra-data.js';
import {
  SHOP, GARRET, BUILDINGS, KEEPERS, WALKS, RESIDENTS, MARKS, DROPS, BEDS, LAMPS, REGISTERS, ALL_BEDS, ALL_MARKS,
  building, doorstep, counterFront, keeperSpot, drop, route, phaseAt, hourOf, cleanTowns, postAccept, postDeliver, postAbandon,
  harvestAccept, harvestPick, harvestHandIn, lampsAccept, lampTrim, readMark, daily, docketFor, seminarFor, DOCKET_PAY, LAMP_PAY,
} from './chandra-towns-data.js';
import { W as sevenPoint } from './chandra-seven-data.js';

export const LAMP_BOX = sevenPoint(-22, -142);
const ground = ([x, z]) => V3(x, height(x, z), z);
const RIG_RANGE = 55, WALK_SPEED = 1.25, SNAP_RANGE = 80, TRACK_RANGE = 45;
const SUPPER_DISHES = ['steam_bun', 'chandra_meal', 'chandra_ration', 'sunfruit', 'compass_pie', 'saltroot_stew', 'smoked_eel', 'noodle_bowl'];
const PRICED = ['medkit', 'repair_kit', 'weave_fibre', 'circuit', 'sunfruit', 'steam_bun'];
const bits = n => n.toString(2).replace(/0/g, '').length;

export function createChandraTowns(root) {
  const scene = createTownsScene(root), handles = [], cast = [];
  let disposed = false, hour = 12, look = 0;
  const flags = G.flags;
  const live = () => !disposed && G.flags === flags;
  const state = () => (G.flags.chandraTowns = cleanTowns(G.flags.chandraTowns));
  const today = () => dayKey();
  const put = next => { if (!next || !live()) return false; G.flags.chandraTowns = next; G.api.save(); return true; };
  // Commit first, then pay: a reward can never be collected twice from one state.
  const settle = (next, credits, xp, why) => { if (!put(next)) return false; if (credits) grant({ credits }); if (xp) addXp(xp, why); G.api.save(); return true; };
  const talk = (name, sub, text, opts = []) => ui.choose({ name, sub, text, opts: [...opts, { t: 'Leave' }] });
  const standing = (p, r = 4.2) => live() && G.zone === ZONE && G.mode === 'foot' && G.player?.alive !== false && !G.prologueActive && G.api.playerPos().distanceTo(p) < r;
  // An interaction that only answers while the visitor is actually beside it.
  function handle(at, label, f, visible = () => true, r = 2.8) {
    const p = ground(at), h = G.api.interact({ zone: ZONE, footOnly: true, pos: p, r, label, f: () => { if (standing(h.pos, r + 1) && visible()) f(h.pos); } });
    handles.push({ h, visible }); return h;
  }
  const act = (from, f) => () => { if (standing(from)) f(); };

  // ---------------------------------------------------------------- keepers
  const clinicCare = from => ({ t: 'Ask for the public dressing (free, once a day)', off: state().clinic === today(), f: act(from, () => { if (!put(daily(state(), 'clinic', today()))) return; G.api.heal(999); G.api.save(); ui.toast('Dressed and rested. No charge.', 'good'); }) });
  const KEEPER_MENU = {
    dispensary: from => ['The dressing bench is public. The stock on the shelves is not, but the price is on the door.', [clinicCare(from)]],
    bakery: () => ['Flour went up a credit on the board this morning. Bread did not. Do not tell the auditor which of those I regret.', []],
    supply: () => ['Ink, fibre, boards and fittings. If it holds a public record up, I stock it.', []],
    post: from => {
      const s = state(), p = s.post;
      if (!p.parcels) return [`Three parcels to a round, and I cannot leave the counter. The first round of a day pays properly.`, [{ t: 'Take a parcel round', f: act(from, () => { if (put(postAccept(state(), today()))) talk(KEEPERS.post.name, 'Votive Post', 'Deliver to ' + state().post.parcels.map(id => drop(id).name).join(', then ') + '. Any order will do.'); }) }]];
      return ['Still to deliver: ' + p.parcels.filter((id, i) => !(p.done >> i & 1)).map(id => drop(id).name).join(', ') + '.' + (p.done ? ' Returning a partly paid round uses up today’s first-round rate.' : ''), [{ t: 'Set the round aside', f: act(from, () => { if (put(postAbandon(state()))) ui.toast('Parcels returned to the counter.', 'info'); }) }]];
    },
    table: from => {
      const s = state(), done = s.supper === today(), dishes = SUPPER_DISHES.filter(id => itemCount(id) > 0);
      const share = dishes.slice(0, 4).map(id => ({ t: `Share a ${def(id).name.toLowerCase()} at supper`, off: done, f: act(from, () => {
        const next = daily(state(), 'supper', today()); if (!next || !takeItem(id, 1)) return;
        settle(next, 0, 35, 'The Common Table'); addStanding('traders', 2); note('Shared a dish at the Common Table in Votive.');
        talk(KEEPERS.table.name, 'The Common Table', 'It goes to the middle of the table, where nobody owns it. Someone you have never met passes you the salt and asks what you think about the lake.');
      }) }));
      return [done ? 'You have already brought something today. Sit anyway; the arguments are free.' : dishes.length ? 'Bring a dish if you can. Sit down if you cannot.' : 'Supper is for any resident, and visitors count. Bring a dish another day if you like.', [...share, { t: 'Sit with the table for a while', f: act(from, () => { G.api.heal(999); ui.toast('A quiet meal. You feel rested.', 'good'); }) }]];
    },
    press: from => {
      const s = state(), h = s.harvest;
      const work = h.active ? { t: h.picked === ALL_BEDS ? 'Hand in the picked crates' : `Hand in the crates (${bits(h.picked)} of ${BEDS.length} beds picked)`, off: h.picked !== ALL_BEDS, f: act(from, () => { const r = harvestHandIn(state(), today()); if (!r) return; settle(r.next, r.pay, 40, 'Orchard harvest'); grant({ items: [['sunfruit', 2]] }); G.api.save(); ui.banner('Orchard harvest', `+${r.pay} credits and two sunfruit`, 'mission-completed'); }) }
        : { t: 'Offer to pick the raised beds', off: h.day === today(), f: act(from, () => { if (put(harvestAccept(state(), today()))) ui.banner('Orchard harvest', 'Pick the five raised beds east of the press'); }) };
      return [h.day === today() && !h.active ? 'Today\u2019s beds are picked clean. Come back tomorrow and they will have thought of something new.' : 'Five beds are ready and my back is not. Pick by the stem.', [work]];
    },
    seeds: () => ['Borrow twelve seeds, return thirty. The ledger of failed plantings is on the left; it is the one with the worn corners.', []],
    boathouse: () => ['The tide book has no tide in it. I keep it because the wardens keep asking me what the lake did last year.', []],
  };
  for (const b of BUILDINGS) {
    const k = KEEPERS[b.id]; if (!k) continue;
    const front = handle(counterFront(b.id), 'Talk to ' + k.name, from => {
      const [text, opts] = KEEPER_MENU[b.id](from);
      const browse = SHOP[b.id] ? [{ t: 'Browse ' + b.name, f: act(from, () => G.api.shop(SHOP[b.id])) }] : [];
      talk(k.name, k.role + ' \u00b7 ' + b.name, text, [...browse, ...opts]);
    });
    front.mapNpc = { name: k.name, role: k.role, location: b.name };
    person({ ...k, id: b.id, town: b.town, keeper: true, spot: keeperSpot(b.id), yaw: b.face === 2 ? Math.PI : 0, handle: front });
  }
  // The study rooms are a registered home: the shared purchase, stash and bed.
  handle(doorstep('students'), 'Ask about the study rooms', from => { const pl = G.places.find(q => q.zone === ZONE && q.id === 'chandra-orchard'); if (pl) visitRegisteredResidence(GARRET, pl, from); });

  // ---------------------------------------------------------------- the civic halls' services
  const [mx, mz] = [-60.2, -31.2];
  handle([mx, mz], 'Read the public price board', () => {
    const shops = merchants().filter(m => m.zone === ZONE && m.world === ZONE);
    const lines = PRICED.map(id => {
      let best = null;
      for (const m of shops) for (const row of listing(m.id)) if (row.id === id && (!best || row.price < best.price)) best = { price: row.price, name: m.name };
      return best ? `${def(id).name}: ${best.price} cr at ${best.name}` : null;
    }).filter(Boolean);
    talk('Public price board', 'Ministry of Accounts', ['The lowest posted price on Chandra this hour. Visitors buy on the same terms as residents.\n\n' + lines.join('\n')]);
  });
  handle([60.2, -28.2], 'Sort the day\u2019s docket', from => {
    if (state().docket === today()) return talk('The docket table', 'Hall of Records', 'Today\u2019s slips are filed. Tomorrow brings more; it always does.');
    const slips = docketFor(today());
    const ask = (i, right) => {
      if (i === slips.length) {
        const next = daily(state(), 'docket', today()); if (!next) return;
        const pay = right * DOCKET_PAY; settle(next, pay, 10 + right * 10, 'Public docket');
        return talk('The docket table', 'Hall of Records', `${right} of 3 went to the right register.${pay ? ` The clerk pays ${pay} credits.` : ' The clerk refiles them without comment.'}`);
      }
      talk('The docket table', `Slip ${i + 1} of 3`, slips[i][0] + '\n\nWhich register?', Object.entries(REGISTERS).map(([key, t]) => ({ t, f: act(from, () => ask(i + 1, right + (key === slips[i][1] ? 1 : 0))) })));
    };
    ask(0, 0);
  });
  handle([-60.2, 32.6], 'Join the open seminar', from => {
    const [question, answers, correct, why] = seminarFor(today());
    if (state().seminar === today()) return talk('Open seminar', 'Civic College', `Today\u2019s question was: ${question}\n\n${why}`);
    talk('Open seminar', 'Civic College', question, answers.map((t, i) => ({ t, f: act(from, () => {
      const next = daily(state(), 'seminar', today()); if (!next) return;
      settle(next, 0, i === correct ? 45 : 15, 'Civic College seminar');
      talk('Open seminar', 'Civic College', (i === correct ? 'The room nods, and somebody writes it down. ' : 'A student disagrees with you, politely and at length. ') + why);
    }) })));
  });
  const noticeStops = {
    votive: [['Track the Common Table', 'table'], ['Track Votive Post', 'post']],
    orchard: [['Track the Orchard Press', 'press'], ['Track the Seed Library', 'seeds'], ['Track the study rooms', 'students']],
  };
  let noticeVisit = 0;
  // The board gives directions to existing services. Work starts at the counter.
  const notices = town => from => {
    const visit = ++noticeVisit;
    const f = G.flags.chandra || {};
    const record = f.step === 9 ? (f.reform === 'review' ? 'ADOPTED: an independent review. Its first report is posted here when filed.' : 'ADOPTED: emergency authority with a published end date.') : 'BEFORE THE ASSEMBLY: a public commission on a duplicated receipt. Any resident may object.';
    const directions = noticeStops[town].map(([t, id]) => ({
      t, f: () => {
        if (visit !== noticeVisit || G.crossing || !standing(from)) return;
        const at = id === 'students' ? doorstep(id) : counterFront(id);
        const label = building(id).name;
        G.waypoint = { zone: ZONE, pos: ground(at), label, precision: 3 };
        ui.toast('Waypoint: ' + label, 'info');
      },
    }));
    talk('Notice board', town === 'votive' ? 'Votive' : 'Orchard Rise', town === 'votive'
      ? [record, 'THE COMMON TABLE: supper for any resident, by the south walk.', 'VOTIVE POST: parcel rounds offered at the counter.', 'FOUND: one left glove, bronze button. Ask at Ruled Margin. Do not ask the auditor.'].join('\n\n')
      : [record, 'ORCHARD PRESS: hands wanted for the raised beds.', 'SEED LIBRARY: return more than you borrow.', 'STUDY ROOMS TO LET: ask at the door.'].join('\n\n'), directions);
  };
  for (const [town, at] of Object.entries(NOTICES)) handle([at[0], at[1] + 1.3], 'Read the notice board', notices(town));

  // ---------------------------------------------------------------- rounds, beds and lamps
  for (const d of DROPS) handle(d.at, 'Deliver the parcel', from => {
    const r = postDeliver(state(), d.id, today()); if (!r) return;
    settle(r.next, r.pay, r.last ? 60 : 20, 'Votive Post');
    if (r.last) { ui.banner('Parcel round complete', `+${r.pay} credits`, 'mission-completed'); note('Finished a parcel round for Votive Post.'); } else ui.toast(`Delivered to ${d.name} \u00b7 +${r.pay} credits`, 'good');
  }, () => { const p = state().post, i = p.parcels?.indexOf(d.id) ?? -1; return i >= 0 && !(p.done >> i & 1); });
  BEDS.forEach(([x, z], i) => handle([x - 2.2, z], 'Pick the raised bed', () => {
    const next = harvestPick(state(), i); if (!put(next)) return;
    ui.toast(next.harvest.picked === ALL_BEDS ? 'All five picked. Take the crates to the press' : `Beds picked \u00b7 ${bits(next.harvest.picked)} of ${BEDS.length}`, 'good');
  }, () => { const h = state().harvest; return h.active && !(h.picked >> i & 1); }, 1.8));
  // A public maintenance ledger, not a second quest or lighting authority.
  // The existing bitset already says which bridges have actually been visited.
  function lampLog(from) {
    const l = state().lamps, done = LAMPS.filter((_,i)=>l.lit>>i&1), remaining = LAMPS.filter((_,i)=>!(l.lit>>i&1));
    const name='Lamp warden\u2019s log',sub='Sevenbridge';
    const explain={t:'Read the keeper’s note',note:'Public work and payment; no new task',f:act(from,()=>talk(name,sub,`Four banks share these crossings. A person walking home after the last tram should be able to see the crown of every bridge, not just the one nearest their own ward. The maintenance log accepts the seven bridge standards in any order; your signature records an actual visit to each. The existing ward payment is ${LAMP_PAY} credits when the seventh is done, with no separate charge or payment for reading this note. The next round is offered on another day.`,[{t:'Return to the lamp log',f:act(from,()=>lampLog(from))}]))};
    if (l.active) return talk(name,sub,`Your signed round: ${done.length} of ${LAMPS.length} bridge standards recorded. ${done.length?'Recorded: '+done.map(b=>b.name).join(', ')+'. ':''}Still to visit: ${remaining.map(b=>b.name).join(', ')}. The ward pays when the whole list is complete.`,[explain]);
    if (l.day === today()) return talk(name,sub,'Seven ticks, one signature: yours. All seven standards are recorded in today’s public maintenance log; the ward’s payment has already been issued. The next round opens another day.',[explain]);
    talk(name,sub,(l.day?'A previous round is on the record. Today’s maintenance sheet is open. ':'The keeper needs a complete round of the seven public crossings. ')+`Trim the standards at the crown of each bridge, in any order: ${LAMPS.map(b=>b.name).join(', ')}. The ward pays ${LAMP_PAY} credits on the seventh.`, [{ t: 'Sign on for the lamp round', f: act(from, () => { if (put(lampsAccept(state(), today()))) ui.banner('The lamp round', 'Trim the lamps at the crown of all seven bridges'); }) },explain]);
  }
  handle(LAMP_BOX, 'Open the lamp warden\u2019s log', lampLog);
  LAMPS.forEach((b, i) => handle(b.at, 'Trim the lamps on ' + b.name, () => {
    const r = lampTrim(state(), i, today()); if (!r) return;
    if (r.last) { if(!settle(r.next, r.pay, 70, 'The lamp round'))return; note('Trimmed the lamps on all seven bridges of Sevenbridge. The public crossing maintenance log records '+LAMPS.map(q=>q.name).join(', ')+'. The ward paid for the complete round.'); G.api.save(); ui.banner('The lamp round', `+${r.pay} credits`, 'mission-completed'); }
    else if (put(r.next)) ui.toast(`${b.name} recorded \u00b7 ${LAMPS.length-bits(r.next.lamps.lit)} bridges still to visit`, 'good');
  }, () => { const l = state().lamps; return l.active && !(l.lit >> i & 1); }));

  // ---------------------------------------------------------------- measure marks
  MARKS.forEach((m, i) => handle([m.at[0], m.at[1] + 1.2], 'Read the brass mark', () => {
    const r = readMark(state(), i);
    if (r) {
      settle(r.next, r.pay, XP.discovery, 'A measure mark'); unlock(markCodex(m.id)); note('Read the measure mark: ' + m.name + '.'); G.api.save();
      if (r.next.marks === ALL_MARKS && r.pay) ui.banner('Every measure mark read', `+${r.pay} credits`, 'mission-completed');
    } else if (unlock(markCodex(m.id))) G.api.save();
    talk(m.name, `Measure mark \u00b7 ${bits(state().marks)} of ${MARKS.length}`, m.text);
  }, () => true, 2.2));

  // ---------------------------------------------------------------- townspeople
  function person(q) {
    const g = makePerson({ ...LOOKS[q.look], coat: q.coat, coat2: 0xd9cdb4 });
    g.visible = false; root.add(g);
    const at = q.keeper ? q.spot : WALKS[q.town].nodes[q[phaseAt(hour)].node];
    g.position.copy(ground(at)); g.rotation.y = q.yaw || 0;
    const row = { q, g, node: q.keeper ? null : q[phaseAt(hour)].node, path: [], speed: 0, handle: q.handle };
    cast.push(row); return row;
  }
  for (const q of RESIDENTS) {
    const row = person(q);
    row.handle = handle(WALKS[q.town].nodes[row.node], 'Greet ' + q.name, () => {
      const now = q[phaseAt(hour)];
      talk(q.name, `${q.role} \u00b7 ${now.doing}`, now.say);
    }, () => row.g.visible, 2.6);
  }
  // Walk the town's own graph toward the hour's errand; out of sight they simply arrive.
  function walk(row, dt, me) {
    const { q, g } = row, goal = q[phaseAt(hour)].node, nodes = WALKS[q.town].nodes;
    if (!me || Math.hypot(g.position.x - me.x, g.position.z - me.z) > SNAP_RANGE) {
      row.node = goal; row.path = []; row.speed = 0; g.position.copy(ground(nodes[goal])); return;
    }
    if (!row.path.length && row.node !== goal) row.path = route(q.town, row.node, goal)?.slice(1) || [];
    row.speed = 0; let step = WALK_SPEED * dt;
    // Pause to be spoken to rather than walking off mid-greeting.
    if (Math.hypot(g.position.x - me.x, g.position.z - me.z) < 2.2) { g.rotation.y = Math.atan2(me.x - g.position.x, me.z - g.position.z); return; }
    while (step > 0 && row.path.length) {
      const [x, z] = nodes[row.path[0]], dx = x - g.position.x, dz = z - g.position.z, d = Math.hypot(dx, dz);
      if (d <= step) { g.position.x = x; g.position.z = z; row.node = row.path.shift(); step -= d; }
      else { g.position.x += dx / d * step; g.position.z += dz / d * step; g.rotation.y = Math.atan2(dx, dz); step = 0; }
      row.speed = WALK_SPEED;
    }
    g.position.y = height(g.position.x, g.position.z);
  }

  // The errand's nearest unfinished stop. The shared tracker is one line, so an
  // errand takes it from the civic campaign only when its stop is close by.
  const where = () => (G.mode === 'foot' || !G.veh ? G.player?.pos : G.veh.pos);
  const off = ([x, z]) => { const me = where(); return me ? Math.hypot(me.x - x, me.z - z) : Infinity; };
  const nearest = list => list.reduce((best, e) => (!best || off(e.at) < off(best.at) ? e : best), null);
  // Every errand under way offers its nearest stop; proximity is judged across
  // all of them, so one job never hides another that is underfoot.
  const errands = () => {
    const s = state(), p = s.post, out = [];
    if (p.parcels) {
      const d = nearest(p.parcels.filter((id, k) => !(p.done >> k & 1)).map(drop));
      if (d) out.push({ title: 'Votive Post', text: `${3 - bits(p.done)} to deliver: ${d.name}`, at: d.at });
    }
    if (s.harvest.active) {
      const bed = nearest(BEDS.map((at, i) => ({ at, i })).filter(e => !(s.harvest.picked >> e.i & 1)));
      out.push(bed ? { title: 'Orchard harvest', text: `${bits(s.harvest.picked)} of ${BEDS.length} beds picked`, at: bed.at } : { title: 'Orchard harvest', text: 'Take the crates to the press', at: counterFront('press') });
    }
    if (s.lamps.active) {
      const lamp = nearest(LAMPS.filter((b, i) => !(s.lamps.lit >> i & 1)));
      if (lamp) out.push({ title: 'The lamp round', text: `Trim the crown lamps at ${lamp.name} (${bits(s.lamps.lit)}/${LAMPS.length} recorded)`, at: lamp.at });
    }
    return out;
  };
  const tracked = near => nearest(errands().filter(e => !near || off(e.at) <= TRACK_RANGE));
  return {
    scene, cast,
    provide: (x, z, r, out) => scene.provide(x, z, r, out),
    objective(near) { const n = tracked(near); return n ? { title: n.title, text: n.text } : null; },
    marker(near) { const n = tracked(near); return n ? { pos: ground(n.at), label: n.title } : null; },
    light(env) { hour = hourOf(env?.t); },
    update(dt) {
      const me = G.mode === 'foot' || !G.veh ? G.player?.pos : G.veh.pos;
      if (me) scene.update(me.x, me.z);
      for (const row of cast) {
        if (row.q.keeper) continue;
        walk(row, dt, me); row.handle.pos.copy(row.g.position);
      }
      // Full rigs are costly to draw, so only the nearest few are shown.
      if ((look -= dt) <= 0) {
        look = .25; const most = (G.quality ?? 2) === 0 ? 3 : 6;
        const near = cast.filter(r => me && r.g.position.distanceTo(me) < (r.q.keeper ? 26 : RIG_RANGE) && (!r.q.keeper || scene.has(r.q.town)))
          .sort((a, b) => a.g.position.distanceToSquared(me) - b.g.position.distanceToSquared(me)).slice(0, most);
        for (const row of cast) row.g.visible = near.includes(row);
      }
      for (const row of cast) if (row.g.visible) animatePerson(row.g, { speed: row.speed }, dt);
      for (const q of handles) q.h.zone = q.visible() ? ZONE : '';
    },
    dispose() {
      disposed = true; for (const q of handles) q.h.remove(); handles.length = 0;
      for (const row of cast) { if (row.g.userData.cloth) row.g.userData.j.hips.children[0].geometry.dispose(); row.g.removeFromParent(); }
      cast.length = 0; scene.dispose();
    },
  };
}