// Everything on Kharuun that exists only while its surface is mounted. Routing,
// chart, places and save-facing records stay in kharuun.js and its catalogues.
import { G, V3 } from './core.js';
import { addProvider, setFloor } from './world.js';
import { height, SITES, axisDist, EDGE } from './khland.js';
import { FRONTIER } from './khfrontier-data.js';
import { GREEN } from './khgreen-data.js';
import { createStory } from './khstory.js';
import { createAct2 } from './khact2.js';
import { createAct3 } from './khact3.js';
import { createAct45 } from './khact45.js';
import { createGreenCampaign } from './khgreen-campaign.js';
import { enterRover, removeVehicle } from './player.js';
import { makeOwnedGround, recallOwnedGround } from './ground.js';
import { claimGround, groundRecord } from './vehicle-state.js';
import { ROVER_HOME } from './khrover.js';
import { createTierGroundDealer } from './vehicle-tier-ground.js';
import { placeAssets } from './asset-places.js';
import { mountTransport } from './transport-runtime.js';
import { buildingSite, ASHWATER_HAB, KHARUUN_OPEN_PLACES } from './kharuun-buildings.js';
import { populate, linkNodes } from './crowd.js';
import { ui } from './ui.js';
import { LIVE } from './kharuun-catalog.js';
import { mountSettlement } from './settlement-life.js';
import { mountAmbient } from './ambient-motion.js';
import { ASHWATER_AMBIENT } from './ambient-sites.js';
import { ASHWATER } from './khashwater.js';
import { waterline } from './kharuun-operation.js';
import { compactWaterlineInfantry } from './kh-cast-render.js';

const ROVER_OWNER = { planet: 'kharuun', id: 'dustrunner' };

export function mount({ scope, root, acquire, parts }) {
  let rover = null, boardHandle = null, recallHandle = null;
  function spawnRover() {
    claimGround(G.flags, ROVER_OWNER.planet, ROVER_OWNER.id, 'rover');
    rover = LIVE.rover = makeOwnedGround('rover', 'kharuun', ROVER_OWNER, ROVER_HOME);
    if (!rover) return;
    G.flags.kharuun.rover = true; // earlier format-2 saves still understand the key
    rover.rover = true;
    boardHandle = G.api.interact({ zone: 'kharuun', pos: rover.pos.clone(), r: rover.D.r * .7 + 2.6,
      label: 'Board the Dustrunner', f: () => enterRover(rover) });
    recallHandle = G.api.interact({ zone: 'kharuun', pos: V3(22, 0, -24), r: 3.3,
      label: 'Recall your ground vehicle', f: () => {
        if (recallOwnedGround(rover, ROVER_HOME)) { G.api.save(); ui.toast('Dustrunner returned to the yard.', 'good'); }
        else ui.toast('The yard is not clear yet.', 'info');
      } });
  }
  const hasRover = F => F.rover === true || groundRecord(G.flags, ROVER_OWNER.planet, ROVER_OWNER.id)?.type === 'rover';
  function syncRoverPrompts() {
    if (!rover || !boardHandle || !recallHandle) return;
    if (rover.parked) boardHandle.pos.copy(rover.pos); else boardHandle.pos.set(1e6, 0, 1e6);
    if (rover.parked && Math.hypot(rover.pos.x - ROVER_HOME.pos[0], rover.pos.z - ROVER_HOME.pos[2]) > 8) recallHandle.pos.set(22, 0, -24);
    else recallHandle.pos.set(1e6, 0, 1e6);
  }

  const scene = scope.own(parts.scene.buildScene()), boxes = scene.boxes;
  root.add(scene.group);
  scope.own(addProvider('kharuun', (x, z, r, out) => {
    for (const b of boxes) if (b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r) out.push(b);
  }));
  scope.own(setFloor('kharuun', height));
  for (const site of ASHWATER_AMBIENT) {
    const moving = scope.own(mountAmbient(site, { parent: root }));
    boxes.push(...moving.boxes); // before the settlement links its walking routes
  }
  const transport = scope.own(mountTransport({ zone: 'kharuun', rows: KHARUUN_OPEN_PLACES, ground: height, support: (x, z) => axisDist(x, z) <= EDGE ? height(x, z) : null, acquire }));
  const models = scope.own(placeAssets({ parent: root, zone: 'kharuun', rows: KHARUUN_OPEN_PLACES, ground: height, acquire }));
  const habitat = buildingSite(ASHWATER_HAB, { parent: () => root, ground: height, acquire });
  scope.own(habitat, h => h.unload());
  habitat.load();
  const greenCampaign = scope.own(createGreenCampaign());
  const act2 = scope.own(createAct2()), act3 = scope.own(createAct3()), act45 = scope.own(createAct45());
  const town = scope.own(mountSettlement(ASHWATER, { parent: root, boxes, height }));
  const story = scope.own(createStory({
    juno: () => town.contactOptions(),
    hadda: () => {
      const previous = act3.hadda() || act2.hadda(), next = act45.hadda();
      const dispatch = waterline.commanderOptions(() => scope.open);
      return { text: next?.text || previous?.text, opts: [...(next?.opts || []), ...(previous?.opts || []), ...dispatch] };
    },
  }));
  scope.own(() => { for(const p of G.places.filter(q=>q.zone==='kharuun')){p.people=[];p.nodes=[];p.links=[];} });
  for(const id of ['irongrave','glass','redscar']){const town=G.places.find(q=>q.zone==='kharuun'&&q.id===id);if(!town)continue;const r=FRONTIER.find(q=>q.id===id),nodes=[];for(let x=id==='redscar'?18:id==='glass'?12:-24;x<=(id==='redscar'?42:id==='glass'?42:12);x+=6)for(let z=id==='redscar'?-37:22;z<=(id==='redscar'?-13:46);z+=6){const a=r.x+x,b=r.z+z,y=height(a,b);if(!boxes.some(q=>a>=q.x0-.9&&a<=q.x1+.9&&b>=q.z0-.9&&b<=q.z1+.9&&q.y0<y+1.4&&q.y1>y+.1))nodes.push([a,y,b]);}town.nodes=nodes;town.links=linkNodes(nodes,boxes,13);town.folk=3;populate(town);}
  for(const r of GREEN){const t=G.places.find(q=>q.id===r.id&&q.zone==='kharuun');if(!t)continue;const nodes=[];for(let x=-18;x<=18;x+=6)for(let z=-8;z<=25;z+=6){const a=r.x+x,b=r.z+z,y=height(a,b);if(!boxes.some(q=>a>=q.x0-.85&&a<=q.x1+.85&&b>=q.z0-.85&&b<=q.z1+.85&&q.y0<y+1.4&&q.y1>y+.1))nodes.push([a,y,b]);}t.nodes=nodes;t.links=linkNodes(nodes,boxes,13);t.folk=3;populate(t);}
  const F = G.flags.kharuun ||= { step: 0 };
  const tierGroundDealer = scope.own(createTierGroundDealer());
  tierGroundDealer.update();
  scope.own(() => { boardHandle?.remove(); recallHandle?.remove(); if (rover) removeVehicle(rover); rover = LIVE.rover = null; });
  if (hasRover(F)) { spawnRover(); syncRoverPrompts(); }
  scope.own(waterline.unload);
  return {
    refresh: waterline.unload,
    update(dt, cam) {
      models.update(dt, cam); transport.update(dt, cam); habitat.update(dt, cam); scene.update(dt, cam, G.time, G.quality); scene.water.visible = G.flags.kharuun?.step >= 5; // the line runs again
      tierGroundDealer.update();
      if (G.prologueActive) return; // the earlier relay scene owns progression, not today's local campaign
      waterline.update(dt, compactWaterlineInfantry);
      story.update(dt); act2.update(dt); act3.update(dt); act45.update(dt);greenCampaign.update(dt,cam); town.update();
      const F = G.flags.kharuun;
      if (hasRover(F) && (!rover || !G.vehicles.includes(rover))) { boardHandle?.remove(); recallHandle?.remove(); spawnRover(); }
      syncRoverPrompts();
    },
    objective: () => waterline.objective() || story.objective() || act2.objective() || act45.objective() || act3.objective() || greenCampaign.objective() || town.objective(),
    marker: () => waterline.marker('kharuun') || story.marker() || act2.marker() || act45.marker() || act3.marker() || greenCampaign.marker() || town.marker(),
    // Sun, fog and sky for the hour; returns the exposure to use. Shares env (city.js) so day and night stay one clock.
    relight: (env, lights, scene3, low) => scene.light(env, lights, scene3, low),
  };
}
