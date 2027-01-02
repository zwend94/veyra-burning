// The Squadron page of the hangar sheet: the flagship, her escorts, their modules and fighters. Buying, fitting and
// repair need a capital yard; stationing ships, naming them and moving fighters can be done anywhere. Rules and
// prices are in capital-command.js.
import { G } from './core.js';
import { $, button } from './sheet.js';
import { CAPITAL_HULLS } from './capital-catalog.js';
import { CAPITAL_AVAILABLE, activeCapital, capitalLocation, capitalOrbitName, capitalStoredLocation, capitalDeploymentOffer } from './capital-state.js';
import * as C from './capital-command.js';
import { ownedShips } from './vehicle-state.js';
import { VEH } from './ships.js';

const PAGE_SIZE = 24; // UI pages, not ownership or active simulation limits.
const amount = n => Number.isFinite(n) ? String(n) : 'unlimited';
const cr = n => n.toLocaleString() + ' cr', short = s => s.replace(/ (fighter|craft)$/, '');
export function squadronPage(body, view, pl, done, pilotHere) {
  const flag = activeCapital(G); $('h3', '', body, 'Squadron');
  if (!flag) return void $('p', 'note', body, 'You have no capital ship. A shipyard sells the first one from its Shipyard page.');
  const fighting = !!(G.armada?.hot || G.armada?.action), yard = fighting ? null : pl, c = C.capitalCommand(G), sailing = new Set(C.sailingEscorts(G).map(e => e.id)), store = C.capitalSupply(G), room = C.escortRoom(G).filter(r => r.cap);
  const act = (parent, text, key, f, off, refresh = 'fleet') => {
    const b = button(parent, text, 'btn small', key, () => { if (!b.disabled) done(f(), refresh); });
    b.disabled = !!off || fighting;
    return b;
  };
  const flightDeck = (parent, text, key, f, off) => act(parent, text, key, f, off, 'wings');
  $('p', 'note', body, `${fighting ? 'Your ships are fighting. Assignments and fittings are locked. ' : ''}Flagship in ${capitalOrbitName(capitalLocation(G))}. ${room.length ? 'Escort places: ' + room.map(r => `${r.label.toLowerCase()} ${r.used} of ${amount(r.cap)}`).join(', ') + '.' : `A ${C.tierLabel(CAPITAL_HULLS[flag].tier).toLowerCase()} commands no escorts.`}`);
  const s = $('div', 'card', body), sb = $('b', '', s); $('span', '', sb, 'Fleet stores'); $('span', '', sb, `${Math.round(store.now)} of ${store.room}`);
  $('small', '', s, `A capital passage uses ${C.passageSupply(G)}. Battles use them too.`);
  const full = Math.ceil((store.room - store.now) * C.SUPPLY_PRICE * Math.max(1, C.rankOf(flag)));
  act(s, store.now >= store.room ? 'Full' : `Fill stores (${cr(full)})`, 'stores', () => C.resupplyFleet(G, yard), store.now >= store.room || G.credits < full);
  const refs = [flag, ...C.vesselRefs(G, c).filter(ref => ref !== flag)]; if (!refs.includes(view.ship)) view.ship = flag;
  const page = (rows,key,label,parent) => {
    const pages=Math.max(1,Math.ceil(rows.length/PAGE_SIZE)), n=Math.max(0,Math.min(pages-1,view[key]||0));view[key]=n;
    if(pages>1){
      const nav=$('div','sw',parent);$('small','',nav,`${label} page ${n+1} of ${pages} · ${rows.length} records`);
      button(nav,'Previous','btn small',key+'-prev',()=>{view[key]=n-1;done(null);}).disabled=n===0;
      button(nav,'Next','btn small',key+'-next',()=>{view[key]=n+1;done(null);}).disabled=n===pages-1;
    }
    return rows.slice(n*PAGE_SIZE,(n+1)*PAGE_SIZE);
  };
  const visible=page(refs,'rosterPage','Vessels',body), destinationsPage=page(refs,'destinationPage','Assignment destinations',body);
  if (c.links?.some(link => link.commander === flag)) {
    const commands = $('div', 'sw', body);
    act(commands, 'Hold assigned squadron', 'stow-squadron', () => C.setSquadronStowed(G, flag, true));
    act(commands, 'Deploy assigned squadron', 'deploy-squadron', () => C.setSquadronStowed(G, flag, false));
  }
  for (const ref of visible) {
    const hull = C.vesselHull(G, ref), kit = C.vesselKit(c, ref), on = view.ship === ref, card = $('div', 'card' + (on ? ' on' : ''), body), b = $('b', '', card), core = kit.dmg?.core ?? 1, cap = C.fighterCap(hull, kit.mods), aux = C.auxiliaryCap(hull, kit.mods), wing = kit.wing || [];
    const commander = C.escortCommander(c, ref);
    $('span', '', b, C.vesselName(G, ref)); $('span', '', b, ref === flag ? 'Flagship' : core === 0 ? 'Wreck' : sailing.has(ref) ? 'Sailing' : C.escortStowed(c, ref) ? 'Held in reserve' : 'At moorings');
    if (commander !== null) $('small', '', card, 'Assigned to ' + C.vesselName(G, commander));
    const broken = Object.entries(kit.dmg || {}).filter(([id, v]) => id !== 'core' && v <= 0).length;
    $('small', '', card, `${C.tierLabel(CAPITAL_HULLS[hull].tier)} · hull ${Math.round(core * 100)}%${broken ? ` · ${broken} system${broken > 1 ? 's' : ''} out` : ''} · modules ${kit.mods?.length || 0} of ${C.moduleRoom(hull)} · combat ${C.wingCount(wing, 'superiority')} of ${amount(cap)} · auxiliary ${C.wingCount(wing, 'recon')} of ${amount(aux)}`);
    const row = $('div', 'sw', card), fix = C.repairPrice(G, ref);
    if (!on) button(row, 'Open', 'btn small', 'open-' + ref, () => { view.ship = ref; view.craftPage=0; done(null); });
    if (fix) act(row, `Repair (${cr(fix)})`, 'fix-' + ref, () => C.repairVessel(G, ref, yard), G.credits < fix);
    if (typeof ref === 'string' && ref !== flag) {
      const offer=capitalDeploymentOffer(G,ref,yard);
      $('small','',card,'Stored in '+capitalOrbitName(capitalStoredLocation(G,ref)));
      if(!offer.ok)$('small','note',card,offer.why);
      act(row,'Make flagship','flagship-'+ref,()=>{
        if(!G.api.deployCapital?.(ref,pl))return {ok:false,why:'The private orbital berth is not available.'};
        view.ship=ref;return {ok:true};
      },!offer.ok,'flagship');
    }
    if (typeof ref === 'number') {
      if (commander === null) {
        const idle = !sailing.has(ref);
        act(row, idle ? 'Join the squadron' : 'Send to moorings', 'post-' + ref, () => C.stationEscort(G, ref, !idle));
      }
      if (on) act(row, view.sell === ref ? 'Confirm sale' : `Sell (${cr(Math.round(C.escortPrice(hull) * (core === 0 ? .15 : .45)))})`, 'sell-' + ref, () => { if (view.sell !== ref) { view.sell = ref; return null; } view.sell = null; return C.sellEscort(G, ref, yard); });
    }
    if (!on) continue;
    if (typeof ref === 'string' && ref !== flag && C.strategicBoardingOffer(G, ref).ok) {
      button(row, 'Board by shuttle', 'btn small', 'board-capital-' + ref, async () => {
        await pilotHere.board?.(ref);
      }).disabled = fighting || !pilotHere.board;
    }
    if (commander !== null && ref !== flag) {
      const held = C.escortStowed(c, ref);
      act(row, held ? 'Deploy escort' : 'Hold escort', 'stow-' + ref, () => C.setEscortStowed(G, ref, !held), core === 0 && held);
      act(row, 'Decommission escort', 'unassign-' + ref, () => C.assignEscort(G, ref, null));
    }
    if (ref !== flag && core > 0) {
      const available = destinationsPage.filter(other => C.escortAssignmentOffer(G, ref, other).ok);
      if (available.length) {
        const label = $('label', '', row, 'Commanding ship');
        const select = $('select', '', label);
        select.disabled = fighting;
        available.forEach((parent, index) => {
          const slot = $('option', '', select, C.vesselName(G, parent));
          slot.value = String(index);
        });
        act(row, commander === null ? 'Assign escort' : 'Transfer escort', 'assign-' + ref,
          () => C.assignEscort(G, ref, available[Number(select.value)]));
      }
    }
    $('p', '', card, 'Combat and auxiliary craft');
    const deck = $('div', 'list', card);
    for (const f of page(wing,'craftPage','Craft',deck)) {
      const line = $('div', 'card', deck), heading = $('b', '', line);
      const hp = Math.round((f.hp ?? 1) * 100);
      $('span', '', heading, f.craft ? VEH[f.craft].name : short(C.FIGHTER_ROLES[f.k].name));
      $('span', '', heading, f.pilot ? 'With pilot' : f.out ? 'Deployed' : hp < 100 ? `Damaged · ${hp}% hull` : 'Berthed');
      const actions = $('div', 'sw', line);
      if (f.craft && pilotHere.can(ref, f))
        button(actions, 'Bring to flight deck', 'btn small', 'pilot-' + f.id, () => { pilotHere.activate(f.craft); done(null); });
      if (f.craft) flightDeck(actions, 'Decommission fighter', 'decom-' + f.id, () => C.decommissionFighter(G, ref, f.id), f.out);
      else if (yard) flightDeck(actions, 'Sell fighter', 'sell-fighter-' + f.id, () => C.sellFighter(G, ref, f.id, yard), f.out);
      const destinations = destinationsPage.filter(other => C.fighterTransferOffer(G, ref, other, f.id, c).ok);
      if (!f.out && destinations.length) {
        const label = $('label', '', actions, 'Destination hangar'), select = $('select', '', label);
        select.disabled = fighting;
        destinations.forEach((dest, i) => { $('option', '', select, C.vesselName(G, dest)).value = String(i); });
        flightDeck(actions, 'Transfer fighter', 'transfer-fighter-' + f.id, () => C.moveFighter(G, ref, destinations[Number(select.value)], f.id));
      }
    }
    if (cap) {
      const eligible = ownedShips(G).filter(k => C.fighterCommissionOffer(G, ref, k).ok);
      if (eligible.length) {
        const row = $('div', 'sw', card), label = $('label', '', row, 'Owned fighter'), select = $('select', '', label);
        eligible.forEach(k => { $('option', '', select, VEH[k].name).value = k; });
        flightDeck(row, 'Commission existing fighter', 'commission-fighter-' + ref, () => C.commissionFighter(G, ref, select.value));
      }
      if (yard) {
        const shop = $('div', 'sw', card);
        for (const [k, r] of Object.entries(C.FIGHTER_ROLES)) {
          const o = C.fighterOffer(G, ref, k, yard);
          flightDeck(shop, `${short(r.name)} (${cr(r.price)})`, 'buy-' + k, () => C.buyFighter(G, ref, k, yard), !o.ok).title = o.why || r.note;
        }
      }
    } else $('small', '', card, 'This class carries no fighters of its own.');
    $('p', '', card, 'Modules');
    const list = $('div', 'list', card);
    for (const [id, m] of Object.entries(C.CAPITAL_MODULES)) {
      const has = kit.mods?.includes(id), o = C.moduleOffer(G, ref, id, yard), q = $('div', 'card' + (has ? ' on' : ''), list), t = $('b', '', q);
      $('span', '', t, m.name); $('span', '', t, has ? 'Fitted' : cr(C.modulePrice(hull, id))); $('small', '', q, m.effect); if (!has && !o.ok) $('small', '', q, o.why);
      if (has) act(q, 'Remove for half price', 'off-' + id, () => C.removeModule(G, ref, id, yard)); else act(q, 'Fit', 'fit-' + id, () => C.fitModule(G, ref, id, yard), !o.ok);
    }
  }
  if (c.fighterLosses?.length) {
    $('h3', '', body, 'Fighters lost');
    for (const craft of c.fighterLosses) $('p', 'note', body, VEH[craft].name + ' · Destroyed');
  }
  const sale = CAPITAL_AVAILABLE.filter(h => C.escortOffer(G, h, yard).listed && C.escortCaps(flag)[C.rankOf(h) - 1]); if (!sale.length) return;
  $('h3', '', body, 'Escorts for sale');
  const list = $('div', 'list', body);
  for (const h of sale) {
    const d = CAPITAL_HULLS[h], o = C.escortOffer(G, h, yard), q = $('div', 'card', list), t = $('b', '', q); $('span', '', t, `${d.name}`); $('span', '', t, cr(o.price)); $('small', '', q, `${C.tierLabel(d.tier)} · ${d.role}`); if (!o.ok) $('small', '', q, o.why);
    act(q, 'Commission', 'escort-' + h, () => C.buyEscort(G, h, yard), !o.ok);
  }
}
