// Author a dock terminal, a salvage interception and independent prospecting
// on any registered orbit. All interactions use the normal Act key/touch
// prompt and the map uses the same authored approach positions.
import { G, V3, Kit } from './core.js';
import { missionCueOption } from './mission-cues.js';
import { zoneRoot, addProvider } from './world.js';
import { ui } from './ui.js';
import { addXp, stand, cargoRoom } from './rpg.js';
import { bump, note } from './journal.js';
import { advanceOperation, encounterCleared, operationStage } from './orbital-ledger.js';

const flat = { flat: true }, glow = { flat: true, glow: 2.1 };
const near = (a, b, r) => !!a && a.distanceToSquared(b) < r * r;
const dispose = g => {
  g?.removeFromParent();
  g?.traverse(o => o.geometry?.dispose());
};
const RECOVERY_HINT = 'Hold within 90 m at 48 m/s or less, then use the interaction prompt.';
function prospectPresentation(site, n) {
  if (n === 4) return { what: site.material ? 'Salvage collected' : 'Survey recorded',
    blurb: `${site.discovery} Record complete. You can revisit this location; its original reward cannot be collected again.` };
  if (n) return { what:'Record unavailable', blurb:'This site is already marked in your records; no additional reward is available.' };
  return { what:site.material ? 'Uncollected prospect' : 'Unrecorded prospect',
    blurb: `${site.material ? `Leave ${site.units} free cargo units before approaching.` : 'Visit this instrument to discover its local record.'} ${RECOVERY_HINT}` };
}
function manifestPresentation(n, peaceful, desk) {
  if (n === 1) return { what:'Dispatch active', blurb: peaceful ? 'Approach the mapped instrument to acquire its beacon.' : 'The recovery lane must be cleared before the manifest can be collected.' };
  if (n === 2) return { what:'Recovery ready', blurb: `The beacon is ready. ${RECOVERY_HINT}` };
  if (n === 3) return { what:'Manifest recovered', blurb:`The record is aboard. Dock at ${desk} and return to its dispatch counter.` };
  return { what:'Manifest settled', blurb:`The manifest was returned to ${desk}. The location stays charted, but the dispatch reward has been settled.` };
}

export function createOrbitalOperations({ zone, dock, counter, desk, contract, sites, access, wing, peaceful = false, reward, briefing }) {
  const salvage = { ...contract, pos: V3(...contract.p) };
  const prospects = sites.map(s => ({ ...s, pos: V3(...s.p) }));
  let office, handles = [], local = null, foes = [], friends = [], removeBoxes;
  const stage = id => operationStage(G.flags, zone, id ?? contract.id);
  const activeFlight = () => !G.prologueActive && G.zone === zone && G.player?.alive && G.mode === 'fly' && G.veh?.zone === zone && G.veh.D.space && !G.skip && !G.crossing;
  const standAt = () => !G.prologueActive && G.zone === zone && G.mode === 'foot' && G.player?.alive && near(G.player.pos, office, 4);
  const slowAt = site => activeFlight() && near(G.veh.pos, site.pos, 90) && G.veh.vel.length() <= 48;
  const message = text => ui.toast(text, 'info');
  const checkpoint = (action, id = contract.id) => advanceOperation(G.flags, zone, id, action);
  const recorded = () => prospects.filter(s => stage(s.id) === 4);
  function archive() {
    if (!standAt() || stage() !== 4) return;
    const pages = recorded(), remaining = prospects.length - pages.length;
    return ui.choose({name:desk,sub:'Survey archive',
      text:[`${pages.length} of ${prospects.length} local prospects recorded. ${remaining ? 'The unrecorded locations remain open to independent pilots; their findings are yours to discover.' : 'Every local finding is in your archive, and every site remains charted.'}`,
        ...pages.map(s => `${s.name}: ${s.discovery}`)],
      opts:[{t:'Back to dispatch',f:contact},{t:'Leave'}]});
  }
  function contact() {
    if (!standAt()) return;
    const n = stage();
    if (n === 4) {
      const options=missionCueOption('orbit:'+contract.id,G);
      const count = recorded().length;
      return ui.choose({name:desk,sub:'Manifest settled',text:`Your dispatch is settled. ${count} of ${prospects.length} local prospects recorded. The marked sites remain open to independent pilots.`,
        opts:[...options,{t:'Review survey archive',note:`${count}/${prospects.length} recorded`,f:archive},{t:'Leave'}]});
    }
    if (n === 3) {
      if (!checkpoint('turnIn')) return;
      G.credits += reward.credits;
      addXp(reward.xp, contract.title || contract.name);
      bump('jobs'); bump('earned', reward.credits);
      stand(reward.faction, reward.standing);
      if (reward.module && !G.mods.includes(reward.module)) G.mods.push(reward.module);
      note(`${contract.name}: returned the manifest to ${desk}.`);
      G.api.save();
      ui.banner('Manifest settled', `+${reward.credits} credits${reward.module ? ' · Survey cradle licensed' : ''}`);
      return;
    }
    if (n) return G.api.radio(desk, n === 2 ? 'The route is clear. Slow beside the marked canister and bring its manifest back.' : 'The interception site is in your orbital chart. The canister is no good to us without its manifest.');
    const permit = access?.(G);
    if (permit && !permit.ok) return message(permit.why);
    if (!checkpoint('accept')) return;
    G.api.save();
    G.api.radio(desk, briefing);
  }
  function siteAction(site) {
    if (!slowAt(site)) return message('Slow to 48 m/s or less and hold close to the marked point.');
    if (site === salvage) {
      if (stage() !== 2 || !checkpoint('recover')) return;
      note(`Recovered the manifest from ${site.name}.`);
      G.api.save();
      G.api.radio(desk, 'That is the right serial. Dock and bring the manifest to my counter.');
      return;
    }
    if (stage(site.id)) return;
    if (site.material && cargoRoom() < site.units) return message(`Clear ${site.units} units of cargo space to collect this seam.`);
    if (!checkpoint('collect', site.id)) return;
    if (site.material) G.cargo[site.material] = (G.cargo[site.material] || 0) + site.units;
    addXp(site.xp, site.name);
    note(`${site.name}: ${site.discovery}`);
    G.api.save();
    ui.banner(site.verb, site.material ? `+${site.units} ${site.material} · +${site.xp} XP` : `${site.discovery} · +${site.xp} XP`);
  }
  // The engine owns ship disposal, including same-zone respawns.
  function clear() {
    G.api.removeEnts([...foes, ...friends]); foes = []; friends = [];
  }
  function buildBeacons() {
    const k = new Kit();
    for (const q of [salvage, ...prospects]) {
      const { x, y, z } = q.pos;
      const c = q === salvage ? 0xffb86d : q.material ? 0xffdd93 : 0x7cdbeb;
      k.tor(x, y, z, 19, .58, c, { seg: 20, rs: 5, ...glow });
      k.tor(x, y, z, 19, .58, c, { ry: Math.PI / 2, seg: 20, rs: 5, ...glow });
      if (q.material) for (const s of [-1, 1]) k.sph(x + s * 145, y + 12, z - 14, 62, 54, 48, 0x776553, flat);
      if (q === salvage) for (const s of [-1, 1]) {
        k.box(x + s * 30, y - 9, z + s * 7, 9, 6, 12, 0x807666, flat);
        k.box(x + s * 30, y - 6, z + s * 7, 8, .4, 2, c, glow);
      }
    }
    return k.build({ cast: false, receive: false });
  }
  function load() {
    if (local) return;
    const place = G.places.find(p => p.zone === zone && p.id === dock);
    if (!place) return;
    office = counter(place);
    local = buildBeacons();
    const k = new Kit();
    k.box(office.x, office.y + .6, office.z - 2.3, 2.1, 1.2, .6, 0x58676b, flat);
    k.box(office.x, office.y + 1.27, office.z - 2.17, 1.55, .35, .12, 0x89e3dd, glow);
    local.add(k.build({ cast: false }));
    zoneRoot(zone).add(local);
    const solids = prospects.filter(s => s.material).flatMap(({ pos: q }) => [-1, 1].map(s => ({
      x0: q.x + s * 145 - 21, x1: q.x + s * 145 + 21, y0: q.y - 6, y1: q.y + 30,
      z0: q.z - 31, z1: q.z + 3,
    })));
    removeBoxes = addProvider(zone, (x,z,r,out) => {
      for (const b of solids) if (b.x0 < x + r && b.x1 > x - r && b.z0 < z + r && b.z1 > z - r) out.push(b);
    });
    handles = [G.api.interact({ zone: '', footOnly: true, pos: office, r: 3.4, label: '', f: contact }),
      ...[salvage, ...prospects].map(q => G.api.interact({ zone: '', pos: q.pos, r: 90, label: q.verb ?? 'Recover the manifest', f: () => siteAction(q) }))];
    syncHandles();
  }
  function unload() {
    clear();
    for (const h of handles) h.remove();
    handles = [];
    removeBoxes?.(); removeBoxes = null;
    dispose(local); local = null; office = null;
  }
  function syncHandles() {
    if (!local) return;
    const n = stage();
    handles[0].zone = zone;
    handles[0].label = n === 3 ? 'Turn in the manifest' : n === 0 ? `Read ${desk} dispatch` : `Check ${desk} dispatch`;
    handles[1].zone = n === 2 && G.mode === 'fly' ? zone : '';
    prospects.forEach((s, i) => { handles[i + 2].zone = !stage(s.id) && G.mode === 'fly' ? zone : ''; });
  }
  function update() {
    if (G.prologueActive || !local || G.zone !== zone) return;
    syncHandles();
    if (stage() !== 1 || !activeFlight()) return;
    const v = G.veh;
    if (peaceful && near(v.pos, salvage.pos, 1250)) {
      if (checkpoint('secure')) { G.api.save(); G.api.radio(desk, 'Beacon acquired. Slow beside the instrument and recover the record.'); }
      return;
    }
    if (peaceful) return;
    if (encounterCleared(foes)) {
      clear();
      if (checkpoint('secure')) {
        G.api.save();
        G.api.radio(desk, 'Interceptors gone. Slow beside the canister and recover the manifest.');
      }
    } else if (foes.length && (!near(v.pos, salvage.pos, 3500) || foes.some(e => e.removed))) clear();
    else if (!foes.length && near(v.pos, salvage.pos, 1250)) {
      const p = salvage.pos.clone().add(V3(170, 0, -185));
      foes = G.api.spawnShips('scrapper', 'pirate', 2, p, { spread: 75, skill: .32 });
      if (wing) friends = G.api.spawnShips('finch', 'kindling', 1, salvage.pos.clone().add(V3(-200, 70, 150)), { spread: 0, skill: .45, target: foes[0] });
      G.api.radio(desk, 'The beacon woke the scrappers. Clear the recovery lane first.');
    }
  }
  function marker() {
    if (G.prologueActive) return null;
    const n = stage();
    if (!office || n === 0 || n === 4) return null;
    return { pos: n === 3 ? office : salvage.pos, zone, kind: 'job', title: contract.title || contract.name,
      label: ['',peaceful?'Approach the survey beacon':'Clear interception lane','Recover manifest','Return manifest'][n] };
  }
  function chart() {
    return [salvage, ...prospects].filter(s => s !== salvage || stage()).map(s => ({
      id: s.id, name: s.name, x: s.pos.x, y: s.pos.y, z: s.pos.z, p: s.pos, layer: 'orbit', kind: 'place',
      ...(s === salvage ? manifestPresentation(stage(), peaceful, desk) : prospectPresentation(s, stage(s.id))),
      skipRadius: 150, arrival: s.pos.clone().add(V3(0, 18, 570)), heading: s.pos,
    }));
  }
  return { load, unload, refresh: clear, update, marker, chart };
}
