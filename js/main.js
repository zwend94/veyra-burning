import { surfaceFinish } from './surface-finish.js';
import { setMaterialTier } from './material-library.js';
import {createPublicExhibition} from './public-exhibitions.js';
// Boot, places, engine services, HUD feed, main loop.
import { THREE, G, V3, Kit, clamp, rand, pick, smooth, angDelta } from './core.js';
import { gameplayMetrics } from './gameplay-metrics.js';
import { scenicRegions, surfaceFlightAltitude } from './flight-hud.js';
import { flightSystems } from './flight-systems.js';
import { awaitInitialGpuFrame } from './frame-budget.js';
import { createRenderService, createWebGLBackend } from './render-service.js';
import { installSkyLight, skyLightSwitch, studioLight } from './sky-light.js';
import { createZoneSession } from './zone-session.js';
import { lineClear, roots, zoneRoot, addProvider, raycast, groundAt, solid } from './world.js';
import { DISTRICTS, buildDistrict } from './districts.js';
import {applyCompactCityLOD} from './compact-city-lod.js';
import { createHaldenSanctuary, sanctuaryMap } from './halden-sanctuary.js';
import { syncContracts, openContracts } from './contracts.js';
import { openPhoto } from './photo.js';
import { streamCity, updateTraffic, updateSky, sky, env, air, CH, chunk, prepareCityStatics, archiveCityStatics, tickCityDetailMemory, ensureCityDetailVisible, ensureCityDetailsDrawn } from './city.js';
import { buildSpace, loadSpaceHulls, releaseSpaceHulls, updateSpace, setVeyraGlobePresentation, caps, CAPS, BELT, killCap, reviveCap, clearMark, PC, PR, fleetDetail } from './space.js';
import { deck } from './capital-frame.js';
import { createBridgeView, captainHelmPose } from './capital-viewport.js';
import { createCapitalWalkingView, walkingViewEligible } from './capital-walking-view.js';
import { setOrbitVisualSuspended } from './orbit-visual-residency.js';
import { commissionedFighter, keepPilotFighter, recoverPilotSortie, strategicBoardingOffer, fighterTransferOffer, moveParkedShuttle, tierLabel } from './capital-command.js';
import { createCapitalFacility } from './capital-facility.js';
import { createCapitalInterior } from './capital-interior.js';
import { createCapitalHelm } from './capital-helm.js';
import { MODS } from './fleet.js';
import { createFleetCommand } from './fleet-command.js';
import { createFleetPanel } from './fleet-panel.js';
import { openFleetWars, renewFleetWars } from './fleet-war.js';
import { createFleetOrders, fleetReward } from './fleet-orders.js';
import { createHelmPanel, helmDistance } from './capital-helm-ui.js';
import { createDeckMap } from './capital-minimap.js';
import { installOrbitPackage } from './orbit-content.js';
import { ORBIT_PACKAGES } from './orbit-packages.js';
import { buildCapital } from './capitals.js';
import { configureWritRuntime, sync as syncWrit, WRIT } from './open-muster.js';
import { CAPITAL_HOME_ZONE, CAPITAL_BERTH, CAPITAL_ZONES, capitalLocation, moorCapital } from './capital-state.js';
import { passageSupply, capitalSupply, spendSupply, tollOrbit } from './capital-command.js';
import { fxRoot, updateFx, clearBolts, flash } from './fx.js';
import { updateSignatures } from './signatures.js';
import { updateCompanions } from './companions.js';
import { spawnShips, spawnTroops, removeEnts, clearZone, armCaps, updateCombat, addHeat, clearHeat, resumeHeat, hostile } from './combat.js';
import { crowdRoot, initCrowd, linkNodes, populate, addNamed, updateCrowd, prepareHaldenShadows, lineFor, active } from './crowd.js';
import { claimEntityMarker } from './hud-markers.js';
import { dedupeDestinations, missionColorInt, missionTrackingVisible } from './mission-presentation.js';
import { P, initPlayer, updatePlayer, cockpitGlass, updateCockpit, seatCapitalPlayer, releaseCapitalPlayer, camera, interaction, displayedInteraction, makeVehicle, resetAircraftForSpawn, dressHero, myShip, flightState, flightSystem, setShip, repair, placePlayer, hardFoot, enter, leadPoint, aimDir, skipTo, sync, setBox , groundWeapon, applyStats } from './player.js';
import { inp, initInput, pollInput, hit, down, lock, releaseAll, clearEdges, releaseCinematicPointer, returnCinematicPointer } from './input.js';
import { VEH } from './ships.js';
import { initHangar } from './hangar.js';
import { initWorldScreens, updateWorldScreens } from './world-screens.js';
import { mountCapitalScreens, capitalDisplayFrame } from './capital-displays.js';
import { missions } from './missions.js';
import { initFinds, updateFinds, reachable } from './finds.js';
import { initLoose, updateLoose } from './loose.js';
import { updateWildlife } from './wildlife.js';
import { initLiberation, updateLiberation, postMarkers, postList, status as townStatus } from './liberation.js';
import { buildSilt, updateSilt } from './silt.js';
import { buildDeeps, updateDeeps } from './deeps.js';
import { buildFootings, initFootLifts, updateFootings, footAir, suspendFootGolf } from './footings.js';
import { initOdessaWorkshop, updateOdessaWorkshop, suspendOdessaWorkshop } from './odessa-workshop.js';
import { buildDeepLevels, updateDeepLevels, initDeepLevels } from './deeplevels.js';
import { liftMarks } from './liftmarks.js';
import { buildInteriors, initInteriors, updateInteriors, indoorLight, indoorPost, indoors } from './interiors.js';
import { initTowers, updateTowers } from './towers.js';
import './anchorage-tower.js';
import { updateJourney } from './journey.js';
import { updateDeadWeight } from './deadweight.js';
import { openCards } from './cards.js';
import { updateTrials } from './trials.js';
import { callCar } from './garage.js';
import { openShop, SPECS } from './shop.js';
import { initStorefronts, updateStorefronts, merchantSpot } from './storefronts.js';
import { initOrbitMarket, updateOrbitMarket, openBoard, layout as spindleMarketLayout } from './orbitmarket.js';
import { merchants } from './merchants.js';
import { createWayfarerTerminals, WAYFARER_TITLE_ACCESS } from './wayfarer-terminals.js';
import { observeCapitalPractice } from './tutorial-exercises.js';
import { codexMapRows } from './codex-map.js';
import { currentNpcLocations, localNpcRadar } from './npc-map-runtime.js';
import { npcChartRows } from './npc-map.js';
import * as commerce from './commerce.js';
import { initSafehouses, registerOrbitalResidence, updateSafehouses, goto, applyCoat, homeStatus, homeMarkers } from './safehouse.js';
import { ALOFT, buildAloft, updateAloft, aloftApi } from './aloft.js';
import { openCharacter, rpgToSave, rpgFromSave, effect } from './rpgui.js';
import { quickTick } from './invui.js';
import { coachTick, coachDid, resetCoach, veteran } from './coach.js';
import { device } from './hints.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import { RADIO, ADDRESS } from './lines.js';
import { allPlanets, allOrbits, chartedPlanetsFrom, orbitJump, localCampaignFor, orbitFor, registerOrbit, surfaceFor, zoneFor, findPlace, savedPlace, planetTransit, destinationsFrom, prepareZone } from './universe.js';
import { planetRegistry, remoteView } from './map-remote.js';
import { apparentPoint } from './celestial.js';
import { createCelestialView } from './celestial-view.js';
import { makeDockPlace, chartFacility, findOrbitalCapital, findOrbitalLandmark, orbitPresentation } from './orbit-facilities.js';
import { furnishOrbitPlaces, createOrbitInteriorDressing } from './orbit-interiors.js';
import { ensureSurfaceRoads, updateSurfaceRoads, releaseSurfaceRoads, initPierWalk, surfaceMap, surfaceDirections, urbanSurfacePlaces, urbanSurfaceAreas } from './surface-network.js';
import { updateCityTransport, releaseCityTransport } from './transport-city.js';
import { initHaldenActivity, updateHaldenActivity, releaseHaldenActivity } from './halden-activity.js';
import { initApronTransit, updateApronTransit, releaseApronTransit, apronMap, apronDirections } from './apron-transit.js';
import { buildConcordRows } from './concord-rows.js';
import { keepBack } from './bonds.js';
import { updateWork, workMarkers } from './work-boards.js';
import { buildDrainRoad } from './drain-road.js';
import { buildMetroPlaces, setMetroCourt, updateMetro, releaseMetro, metroRide, metroMap, metroRoadMap, metroDirections } from './metro.js';
import './worlds.js';
import { waterline } from './kharuun-operation.js';
import { veyraOperations, patienceYard } from './veyra-orbit-ops.js';
import { layout as orbitLayout, SPINDLE } from './orbittraffic.js';
import { ZENITH_ID, ZENITH_ALL_SHOPS, zenithPoint, zenithContains, zenithTransitDecision, chooseZenithSurfaceNode, zenithFlightPath, zenithKeeperPoint, zenithKeeperYaw } from './zenith.js';
import { createCommercialDressing, RETAIL_BAYS } from './zenith-commercial.js';
import { zenithDirections } from './zenith-navigation.js';
import { createZenithFurnishingDressing, ZENITH_LANDMARKS } from './zenith-furnishings.js';
import { createZenithInteriorDressing } from './zenith-interiors.js';
import { EXHIBITS, exhibitApproach } from './zenith-exhibits.js';
import { ZENITH_PAVILIONS, ZENITH_HOSTS, zenithHostDestinations } from './zenith-pavilions.js';
import { HUB_DESKS, HUB_LIFTS, HUB_DISTRICTS, hubNodes, hubLamps, hubLiftAllowed, hubDistrictAt, hubRoutePoint, HUB_EXPRESS_TARGETS, hubExpressDestination } from './zenith-hub.js';
import { fountainSlip } from './first-watch.js';
import { openZenithGames, openZenithDirectory, openZenithCoverage, openZenithExhibit } from './zenith-ui.js';
import { planetChartRow, chartTravel, chartDirections, INDOORS, CITY_FLOOR, placeLayer, standing, placeGeo, towers, connections, walkJoins, graph, plan } from './mapdata.js';
import { fleetPlaytest, playtestStorage, acceptsPlaytestSave, fleetPlaytestStart } from './playtest-funding.js';
import { startingCreditsPreference, prepareStartingCredits } from './starting-credits.js';
import { worldAccessPreference, planetEntryDecision } from './access.js';
import { createSaves, stow, unstow } from './saves.js';
import { tickBuffs, CAP, rpgState, itemCount, ITEMS, TREES, DEFS, def as itemDef } from './rpg.js';
import { rainMesh, updateWeather } from './weather.js';
import { graphicsLevel } from './graphics-quality.js';
import { graphicsResources, sampleGraphicsFrame } from './graphics-diagnostics.js';
import { placeSunShadow } from './shadow-anchor.js';
import { createPrologue, PROLOGUE_PILOT_LOOK } from './prologue.js';
import { mountHistoricalShipboard } from './prologue-shipboard.js';
import { acquireAsset, setAssetRenderer } from './asset-library.js';
import './character-models.js';
import { makeBridgeFilm } from './prologue-bridge.js';
import { createPreludeCueGate } from './prelude-cue-gate.js';
import { createCampaignCinematics, allowedCinematicRail } from './campaign-cinematics.js';
import { prologueCheckpoint, prologueRequiredZone, PROLOGUE_TITLE } from './prologue-state.js';
import { stowBlade } from './melee.js';

registerOrbit({
  zone: 'space', name: 'Veyra orbit', clearHeat: true,
  setGlobePresentation:setVeyraGlobePresentation,
  capitals: () => caps, landmarks: () => extra,
  dockPolicy: (pl, state) => pl.cap.faction === 'dominion' && !state.flags.gensDead
    ? { ok: false, why: 'Dock shielded. Break the ring generators first.' } : { ok: true, why: '' },
  destroyCapital: killCap,
  init: buildVeyraOrbit, load() { loadSpaceHulls(); veyraOperations.load(); }, unload: ()=>{setVeyraGlobePresentation(false);if(visualZone==='space'&&visualLive===false)releaseSpaceHulls();fleetDetail.clear();zenithDressing?.clear();zenithFurnishingDressing?.clear();zenithInteriorDressing?.clear();veyraOperations.unload();},
  operations: veyraOperations,
  refresh() {
    for (const id of ['vigil', 'censure']) if (!caps[id].alive) reviveCap(caps[id]);
    armCaps();
    veyraOperations.refresh();
  },
  update(dt, cam, presentation) { updateSpace(dt, cam, presentation); updateOrbitMarket(dt, cam); updateZenithDressing(dt); veyraOperations.update(); },
  chart: orbitChart, chartTitle: 'Space above Veyra', ambient: veyraOrbitAmbient,
});

const bootStarted = performance.now();
let initialLoadingMs = 0;
const SET = 'veyra-burning-set', cv = document.getElementById('view');
const store = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } } };
Object.assign(G, store.get(SET) || { quality: matchMedia('(pointer:coarse)').matches ? 0 : 2 });
G.quality = graphicsLevel(G.quality); setMaterialTier(G.quality);
G.startingCredits = startingCreditsPreference(G.startingCredits);
G.worldAccess = worldAccessPreference(G.worldAccess);
G.mapFilter = { places: true, objectives: true, enemies: true, ...G.mapFilter };

window.VBTelemetry?.setContext(() => ({zone:G.zone, registered:!!zoneFor(G.zone), quality:G.quality, mode:G.mode}));
let backend;
try { backend = createWebGLBackend(cv); setAssetRenderer(backend.renderer); }
catch (e) { window.VBTelemetry?.capture('webgl-init',e); throw e; }
const { renderer } = backend;
installSkyLight(); // before any material compiles
const scene = new THREE.Scene(), cam = G.cam = new THREE.PerspectiveCamera(62, 1, .3, 130000); scene.fog = new THREE.FogExp2(0xe08a58, .00045); for (const { zone } of [...allPlanets(), ...allOrbits()]) zoneRoot(zone);
for (const [id, root] of Object.entries(roots)) { root.visible = id === G.zone; scene.add(root); }
scene.add(fxRoot, sky, cam, rainMesh);
const celestialView = createCelestialView(scene), seenAt = V3();
G.sceneRoot = scene; G.sceneAdd = o => scene.add(o);
const lights = { sun: new THREE.DirectionalLight(0xffffff, 3), hemi: new THREE.HemisphereLight(0xffffff, 0x553322, 1), dir: V3(0, 1, 0) }; scene.add(lights.sun, lights.sun.target, lights.hemi);
{ const s = lights.sun; s.castShadow = true; s.shadow.mapSize.set(2048, 2048); const c = s.shadow.camera; c.left = c.bottom = -75; c.right = c.top = 75; c.near = 10; c.far = 420; s.shadow.bias = -.0006; s.shadow.normalBias = .06; }
const lamps = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xffffff, 0, 30, 1.6); scene.add(l); return l; });
scene.environment = skyLightSwitch(); scene.environmentIntensity = .38;
const view = createRenderService({ backend, scene, camera: cam, sun: lights.sun, lamps, quality: () => G.quality,
  onProfile: () => orbitFor(G.zone)?.updateGlobeQuality?.(),
  onResize: pixels => { fxRoot.userData.h.value = pixels / 2 / Math.tan(cam.fov * Math.PI / 360); } });
addEventListener('resize', view.resize);

// ------------------------------------------------------------ places
const rest = () => new Promise(r => setTimeout(r));
const bootMsg = t => { const e = document.getElementById('boot-msg'); if (e) e.textContent = t; };
const NAMES = { bar: 'Sallow', 'ressa-race': 'Ressa Venn', marsh: 'Marsh', odessa: 'Odessa Pell', brannik: 'Brannik Toll', tamsin: 'Tamsin Ro', varro: 'Commander Varro', hale: 'Prefect Hale', ledger: 'Ledger-9', oriel: 'Dean Oriel', ossel: 'Warden Ossel', brisk: 'Auntie Brisk', ames: 'Purser Ames' };
let publicExhibition=null, haldenSanctuary=null;
function openPublicCatalogue(category){
  if(G.mode!=='foot'||ui.isOpen()||!P.alive)return;G.frozen=true;releaseAll();audio.pause(true);document.exitPointerLock?.();
  ui.models(category,()=>{G.frozen=false;audio.pause(false);lock();clearEdges();});
}
async function buildPlaces() {
  for (let i = 0; i < DISTRICTS.length; i++) {
    const D = DISTRICTS[i], b = buildDistrict(D,{surfaceRoads:true}), X = (D.cx + .5) * CH, Z = (D.cz + .5) * CH; roots.city.add(b.group); b.group.traverse(m => { if (m.isMesh && m.material.map) m.castShadow = false; });
    const pl = { id: D.id, name: D.name, blurb: D.blurb, zone: 'city', x: X, y: D.y, z: Z, pos: V3(X, D.y, Z), seed: 11 + i * 7, ...b }; if(D.id==='halden')publicExhibition=createPublicExhibition(pl,roots.city,openPublicCatalogue); pl.links = linkNodes(pl.nodes, pl.boxes); populate(pl); G.places.push(pl); addNamed(pl);
    addProvider('city', (x, z, r, out) => { if (Math.abs(x - X) < r + 170 && Math.abs(z - Z) < r + 170) for (const k of pl.boxes) if (k.x1 > x - r && k.x0 < x + r && k.z1 > z - r && k.z0 < z + r) out.push(k); });
    bootMsg(`Raising ${D.name}`); await rest();
  }
  G.api.interact({ zone: 'city', pos: place('halden').spots.watchSlip, r: 3, footOnly: true, label: 'Read the copper freight slip', f: fountainSlip });
  bootMsg('Floating the sky platforms'); await rest(); G.places.push(...buildAloft()); G.places.push(buildSilt()); G.places.push(buildDeeps()); G.places.push(...buildDeepLevels()); G.places.push(...buildInteriors()); G.places.push(buildFootings()); // after the Silt: finds and loose things are seeded by place index
  bootMsg('Fuelling the fleet in orbit'); await rest();
  for (const orbit of allOrbits()) orbit.init?.({ linkNodes });
  for (const planet of allPlanets()) if (planet.regions) G.places.push(...planet.regions());
  // last, so the seeded finds and loose things of every earlier place stay where they were
  bootMsg('Convening the Assembly'); await rest(); G.places.push(...buildMetroPlaces()); setMetroCourt(G.places.find(p => p.id === 'court').boxes);
  G.places.push(...buildConcordRows(), buildDrainRoad()); keepBack(); // the inhabited road between Halden and the quarter
  // Added after every earlier place, so their seeded finds and hull tints are unchanged.
  for (const pkg of ORBIT_PACKAGES) installOrbitPackage(pkg);
  haldenSanctuary=createHaldenSanctuary();
  furnishOrbitPlaces(G.places);
  for (const id in G.npcs) G.npcs[id].name = NAMES[id] || G.npcs[id].name || G.npcs[id].id;
}

function buildVeyraOrbit() {
  buildSpace();
  for (const id in caps) {
    const c = caps[id], pl = makeDockPlace('space', id, c, id === 'patience' ? { ...CAPS[id], shipyard: patienceYard } : CAPS[id], {
      lampColor: id === 'meridian' ? 0xb08aff : 0xffc48a, folk: id === 'meridian' ? 0 : 26,
      uniform: id === 'patience' ? [0xb7a58a, 0xc4562a, 0x8a6a48] : null,
    });
    if (!pl) continue;
    if (id === ZENITH_ID) {
      pl.contains=zenithContains; pl.flightPath=zenithFlightPath; pl.folk=26; pl.spots.spawn=zenithPoint('arrival');
      for(const {side,z} of RETAIL_BAYS.filter((_,i)=>i%2===0))pl.lamps.push([c.pos.x+side*33,c.pos.y+4.8,c.pos.z+z,0xb66cff]);
      for(const z of [25,85,145,205])pl.lamps.push([c.pos.x+125,c.pos.y+6,c.pos.z+z,0x35d9ef]);
      for(const x of [-12,12])for(const z of [-60,-40,-13])pl.nodes.push([c.pos.x+x,c.pos.y+12,c.pos.z+z]);
      for(const x of [-25,25])pl.lamps.push([c.pos.x+x,c.pos.y+17,c.pos.z-24,0xb66cff]);
      for(const [x,y,z] of hubNodes())pl.nodes.push([c.pos.x+x,c.pos.y+y,c.pos.z+z]);
      for(const [x,y,z,color,deck] of hubLamps())pl.lamps.push([c.pos.x+x,c.pos.y+y,c.pos.z+z,color,deck===undefined?undefined:c.pos.y+deck]);
    }
    pl.links = linkNodes(pl.nodes, id===ZENITH_ID?pl.boxes:pl.boxes.filter(k => Math.abs(k.y0 - pl.y) < 40), 90); populate(pl);
    if(id===ZENITH_ID)ZENITH_ALL_SHOPS.forEach((shop,i)=>{
      const q=pl.people[i],p=zenithKeeperPoint(shop);if(!q)return;
      Object.assign(q,{x:p.x,y:p.y,z:p.z,stationary:p.toArray(),merchant:shop.id,name:shop.keeper,job:'shop attendant',yaw:zenithKeeperYaw(shop),wait:0});
    });
    if(id===ZENITH_ID)ZENITH_HOSTS.forEach((host,i)=>{
      const q=pl.people[ZENITH_ALL_SHOPS.length+i],p=c.pos.clone().add(V3(...host.point));if(q)Object.assign(q,{x:p.x,y:p.y,z:p.z,stationary:p.toArray(),job:'station guide',name:host.name,zenithHost:host.deck,yaw:Math.PI/2,wait:0});
    });
    G.places.push(pl); addNamed(pl);
  }
}
const place = id => findPlace(G.places, id, G.zone);
// Where a craft waits for someone at this place: its own pad, or its home place's when it is underground and has none
const padAt = pl => (pl.pads[0] ? pl : place(pl.home) || place('halden')).pads[0];
const inside = (pl, p) => pl.zone === G.zone && (pl.contains ? pl.contains(p) : pl.cap ? Math.abs(p.x - pl.x) < 50 && p.y > pl.y - 4 && p.y < pl.y + 30 && p.z > pl.mouth.z - 160 && p.z < pl.mouth.z + 4 : Math.abs(p.x - pl.x) < (pl.reach || 156) && Math.abs(p.z - pl.z) < (pl.reach || 156) && (pl.under ? p.y > pl.y - 4 && p.y < pl.y + 7 : Math.abs(p.y - pl.y) < 95));
const placeAt = p => G.places.find(k => inside(k, p));
const orbitalPlaceAt = p => {
  // The owned deck is authoritative when its local body is aboard. In a
  // scoped world transform the player's P.pos is temporarily orbital.
  const berth=deck.berth,owned=berth?.pl;
  if(owned&&G.mode==='foot'&&owned.zone===G.zone){
    const local=p===P.pos&&deck.aboard&&deck.depth?deck.toDeck(deckPos.copy(p)):p;
    if(inside(owned,local))return owned;
  }
  return placeAt(p);
};
// Aboard a ship that has left her berth, the deck and the orbit are two frames (capital-frame.js): who stands
// where on the deck is asked with the first of these, whichever frame is current.
const deckPos = V3(), onDeck = () => deck.aboard && deck.depth ? deck.toDeck(deckPos.copy(P.pos)) : P.pos, placeHere = () => (deck.aboard ? deck.berth.pl : orbitalPlaceAt(P.pos));

// ------------------------------------------------------------ engine services
G.handles = []; G.last = 'halden'; G.lastZone = 'city'; G.crowdPlace = () => active; let rings = [];
// Private console pages complement the existing authoritative helm/fleet UI.
function fitFlagship(o) {
  const interior=createCapitalInterior(o);
  const screens=mountCapitalScreens(o.berth,interior,{name:o.berth.def.name.replace(' • your ship',''),readout:()=>capitalHelm.readout(),report:()=>fleet.report(),vessels:()=>fleet.battle.vessels});
  return {...interior,get ready(){return interior.ready;},dispose(){screens.dispose();interior.dispose();}};
}
function deckScreens() {
  return capitalDisplayFrame(ownedCapital.berth,cam,{aboard:deck.aboard,free:deck.free,helming:capitalHelm.active,view:capitalHelm.active?capitalHelm.readout()?.view:null});
}
const ownedCapital = createCapitalFacility({caps,definitions:CAPS,onHangar:()=>G.api.hangar('fleet'),onNavigate:openCapitalNavigation,onHelm:startCapitalHelm,onClear:cap=>fleetDetail.drop(cap),fitOut:fitFlagship});
const capitalHelm = createCapitalHelm({facility:ownedCapital,input:inp,hit,held:down,boost:()=>down('boost'),power:()=>G.armada?.power()??1,pilot:()=>G.armada?.pilot(),calm:()=>!G.armada?.hot,onDone:endCapitalHelm,onArrive:name=>ui.toast('Holding station off '+name+'.','info')});
const helmPanel = createHelmPanel({onStop:()=>capitalHelm.allStop(),onNav:()=>{if(!ui.isOpen())openCapitalNavigation();},onView:()=>capitalHelm.setView(),onAxes:()=>capitalHelm.setAxes(),onHold:()=>{if(!ui.isOpen())capitalHelm.finish();},touch:()=>inp.touch});
// The fleet in this orbit: orders, fights and what they leave behind (docs/CAPITAL_SHIPS.md).
const fleet = G.armada = createFleetCommand({facility:ownedCapital,pickets:()=>G.zone==='space'?[caps.vigil,caps.censure]:[],helm:capitalHelm,say:(t,k)=>ui.toast(t,k),hail:(who,line)=>G.api.radio(who,line),save:()=>save(),
  obstacles:()=>orbitFor(G.zone)?.capitals?.()||{},calm:()=>!missions.hot()&&!prologue.active&&!G.crossing&&P.alive,reward:fleetReward,onTow:towedHome});
openFleetWars();
const fleetPanel = createFleetPanel({fleet,helm:capitalHelm,project:p=>proj(p,{}),touch:()=>inp.touch,fieldOrders:waterline.pilotOrders,onMenu:()=>fleetOrders.open()});
const fleetOrders = createFleetOrders({fleet,helm:capitalHelm,facility:ownedCapital,ui,release:()=>{releaseAll();document.exitPointerLock?.();},takeHelm:startCapitalHelm});
ownedCapital.plot(()=>fleetOrders.courses());
const helmEye = V3(0,1e7,0); // nobody's crowd is in view from the helm
deck.roots.add(crowdRoot);
const bridgeView = createBridgeView({renderer,crowd:crowdRoot,backdrop:()=>[sky.material,...celestialView.materials()]});
const walkingView=createCapitalWalkingView({scene});
const walkingViewContext=()=>({state:G,deck,berth:ownedCapital.berth,orbitRoot:roots[G.zone],camera:cam,liveCelestial:celestialView.group,helmActive:capitalHelm.active,historical:prologue.active||!!preludeFilm||campaignFilm.active});
// Separate purely visual leases from orbital simulation. Entering a walking
// deck suspends distant planet textures and exterior detail requests; the
// first live helm/fly/cinematic render restores the normal presentation path.
let walkingPresentation=false, visualZone=null, visualLive=null, interiorArrivalZone=null, presentationFaultAt=-Infinity;
// Generic orbit registry contract; no hardcoded planet-specific presentation.
function setOrbitVisual(zone,enabled){
  if(visualZone===zone&&visualLive===enabled)return;
  // Zone session unloads the old orbit before invoking mount; clear its
  // suspended flag only then, so an old requested visual owner cannot revive.
  if(visualZone&&visualZone!==zone&&visualLive===false)setOrbitVisualSuspended(visualZone,false);
  const orbit=orbitFor(zone);
  orbit?.setGlobePresentation?.(enabled);
  try{setOrbitVisualSuspended(zone,!enabled);}
  catch(error){if(enabled)orbit?.setGlobePresentation?.(false);throw error;}
  visualZone=zone;visualLive=enabled;
}
function enterWalkingZone(zone){
  const previous=interiorArrivalZone;interiorArrivalZone=zone;
  try{return zones.enter(zone);}finally{interiorArrivalZone=previous;}
}

function syncWalkingPresentation(context=walkingViewContext()) {
  const active=walkingViewEligible(context);
  try{setOrbitVisual(G.zone,!active);}catch(error){if(performance.now()-presentationFaultAt>2000){presentationFaultAt=performance.now();window.VBTelemetry?.capture('orbit-presentation',error);}return active;}
  if(active!==walkingPresentation){
    walkingPresentation=active;
    if(active)celestialView.suspend();else celestialView.update(G.zone,G.skip);
    if(G.zone==='space')fleetDetail.update(active?{[CAPITAL_BERTH]:context.berth.cap}:caps,cam.position);
  }
  return active;
}

const deckMap = createDeckMap({berth:()=>ownedCapital.berth,craft:()=>myShip()});
const aboard = () => G.mode==='foot'&&!prologue.active&&!!ownedCapital.berth&&placeHere()?.id===CAPITAL_BERTH;
function openDeckPlan() {
  if(prologue.historicalDeck)return openHistoricalDeckPlan();
  if(!aboard()||ui.isOpen()||capitalHelm.active)return;
  releaseAll();document.exitPointerLock?.();
  const current=ownedCapital.berth,flags=G.flags;
  ui.deck({name:deckMap.plan().name,frame:()=>deckMap.frame(onDeck(),heading()-(deck.depth?deck.heading:0)),destinations:deckMap.destinations,target:()=>deckMap.target,setTarget:key=>{if(G.flags!==flags||ownedCapital.berth!==current||!aboard()||capitalHelm.active)return false;const before=deckMap.target,marked=deckMap.setTarget(key);observeCapitalPractice(G,'deck-marker',marked&&before!==key);return marked;}});
}
addEventListener('click',e=>{if(e.target.classList?.contains('radar'))openDeckPlan();});
configureWritRuntime({C:{buildCapital},S:{caps,CAPS,fleetDetail},O:{makeDockPlace},K:{linkNodes,populate},W:{zoneRoot}});
const ringG = new THREE.TorusGeometry(17, .7, 8, 40), ringM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffa53d).multiplyScalar(2) }), ringM2 = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x2f8f8a).multiplyScalar(1.1) });
const beaconG = new THREE.CylinderGeometry(.5, .5, 60, 8, 1, true).translate(0, 30, 0), beaconM = new THREE.MeshBasicMaterial({ color: 0xffa53d, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), beacon = new THREE.Mesh(beaconG, beaconM); scene.add(beacon); beacon.visible = false;
const extra = { belt: { pos: BELT.p, name: BELT.name, blurb: BELT.blurb, r: 1500 } };
G.troopNodes = (p, a, b) => { const pl = placeAt(p); return pl && !pl.towerFloor ? pl.nodes.filter(n => { const d = Math.hypot(n[0] - p.x, n[2] - p.z); return d > a && d < b; }) : []; };
const recoveryPlace = () => savedPlace(G.places, G.last, G.lastZone);
G.api = {
  metricMission: gameplayMetrics.mission,
  buyCapital: (id, facility) => ownedCapital.purchase(id,facility),
  deployCapital: (id,facility)=>{
    if(fleet.hot||fleet.action)return false;
    fleet.keep();
    if(!ownedCapital.deploy(id,facility))return false;
    // Rebind the one live fleet to the new physical berth before another UI
    // action or autosave can observe the disposed previous flagship.
    fleet.update(0,true);
    return true;
  },
  boardStrategicCapital,
  spawnShips: (t, f, n, at, o) => spawnShips(t, f, n, at, o).map(e => (e.mission = true, e)), removeEnts, addHeat, clearHeat, recoveryPlace, place: id => place(id) || findOrbitalCapital(id, G.zone)?.asset || findOrbitalLandmark(id, G.zone)?.asset, placeAt:orbitalPlaceAt, radio: (w, t, priority) => { ui.radio(w, t, priority); audio.sfx('radio', { vol: .5 }); },
  spawnTroops: (l, f, at, o) => spawnTroops(l, f, at.map(p => { const g = groundAt(p.x, p.y + 1.2, p.z); return { x: p.x, y: g > p.y - 4 ? g : p.y, z: p.z }; }), o),
  ringSet(pts) { const r = { next: 0, done: false, m: pts.map((p, i) => { const m = new THREE.Mesh(ringG, i ? ringM2 : ringM); m.position.copy(p); m.lookAt(pts[(i + 1) % pts.length]); if (i === pts.length - 1 && i) m.lookAt(pts[i - 1]); scene.add(m); return m; }), pts, remove() { r.m.forEach(m => m.removeFromParent()); rings = rings.filter(q => q !== r); } }; rings.push(r); return r; },
  touch: () => inp.touch, padAt, contracts: openContracts, npcPos: id => G.npcs[id]?.pos || null, spot(name) { for (const id of ['halden', 'court', 'sump', 'meridian', 'patience', 'cinder', 'hollow', 'anchorage', 'foundry', 'pier', ...ALOFT.map(a => a.id), 'silt', 'deeps', 'sumpward', 'cross', 'stillwater', 'footings']) { const s = place(id)?.spots?.[name]; if (s) return V3(s.x, s.y, s.z); } return null; },
  interact(o) { const h = { ...o, pos: V3().copy(o.pos), remove() { const i = G.handles.indexOf(h); if (i >= 0) G.handles.splice(i, 1); } }; G.handles.push(h); return h; },
  clearMark,
  capital(id) {
    const found = findOrbitalCapital(id, G.zone);
    if (!found) return null;
    const { asset: c, orbit } = found, flagship = orbit.zone === 'space' && id === 'meridian';
    return { id, get subs() { return c.subs; }, pos: c.pos, get alive() { return c.alive && !c.dying; },
      get shielded() { return flagship ? !G.flags.coreOpen : !!c.shielded; },
      setShield(b) { if (flagship) { b = b || G.story < 7; G.flags.coreOpen = !b; } for (const s of c.subs) if (s.type === 'core') s.inv = b && c.type === 'dreadnought'; },
      destroy() { if (G.zone === orbit.zone && orbit.destroyCapital) orbit.destroyCapital(c); else { c.alive = false; c.group.visible = false; } }
    };
  },
  unlockCapital(id) { if (id !== 'meridian') return; G.flags.gensOpen = true; for (const s of caps[id].subs) if (s.type === 'gen') s.inv = false; },
  // can somebody stand within arm's reach of a point at chest height, level with it
  footing(q) { for (let i = 0; i < 9; i++) { const a = i * .785, d = i ? 1.6 : 0, x = q.x + Math.cos(a) * d, z = q.z + Math.sin(a) * d, g = groundAt(x, q.y + .4, z); if (Math.abs(g - q.y + 1.1) < 2 && !solid(x, g + 1, z, .35, .8).length) return true; } return false; },
  placeAtPoint: (x, y, z) => placePlayer(x, y, z, P.yaw),
  playerPos: () => P.pos.clone(), onFoot: () => G.mode === 'foot', callIn, cards: openCards, busy: () => missions.hot() || !!missions.jobTitle(), vehicle: () => G.veh && G.mode !== 'foot' ? G.veh.type : null, dockedAt: () => G.mode === 'foot' ? orbitalPlaceAt(P.pos)?.id || null : null, near: (id, r) => { const p = G.api.place(id); return !!p && P.pos.distanceTo(p.pos) < r; }, timeOfDay: () => env.t, rain: () => env.rain,
  heal: n => { P.hp = Math.min(P.maxHp, P.hp + n); }, repair, setShip, save, talk: id => { document.exitPointerLock?.(); if(!haldenSanctuary?.talk(id))missions.talkTo(id); }, talkCrowd: q => { if(q?.developmentStation)return; document.exitPointerLock?.(); if(q.merchant)return G.api.shop(q.merchant); if(q.zenithHost&&zenithHostTalk(q))return; missions.crowdTalk({ ...q, line: lineFor(q) }); }, openMap, respawn, unstick, toSpace: () => ascend(surfaceFor(G.zone)), ascend,
  descend: planet => crossing(planetTransit(G.zone, planet, 'arrive')), arrive,
  skipped() { denT = 0; },
  planetEntry: (target,from=G.zone)=>planetNavigationAccess(target,from),
  arriveOrbit(v, target) {
    const route = orbitJump(G.zone, target);
    if (!route || G.veh !== v || G.mode !== 'fly' || !P.alive || !v.D.space || v.zone !== G.zone || G.crossing) return false;
    const access=planetNavigationAccess(target,G.zone);
    if(!access.ok){ui.toast(access.why,'info');return false;}
    try { zones.enter(route.zone); } catch (error) { zones.block(route.zone, error); return false; }
    v.zone = route.zone; zoneRoot(route.zone).add(v.group);
    ui.banner(orbitFor(route.zone).name, 'Continue toward the planet to descend');
    return true;
  }, effect, refresh: () => applyStats(),
  // papers and drink take wanted levels off, except while a mission is hunting you
  lowerHeat: n => { if (missions.hot()) return false; G.heat = Math.max(0, G.heat - n); if (!G.heat) clearHeat(); return true; },
  // a merchant's screen; waits for the dialogue that asked to close
  shop: (mid, tab) => setTimeout(() => openShop(mid, tab)),
  shopOf: who => merchants().find(m => m.who === who)?.id || null,
};
Object.assign(G.api, aloftApi);
function arrive(pl) { if (prologue.active) return; ui.banner(pl.name, pl.blurb); audio.ambience(pl.cap ? 'interior' : pl.under || pl.floor ? 'underworld' : 'city'); if (pl.id !== 'meridian') { G.last = pl.id; G.lastZone = pl.zone; const s = myShip(); if (s && orbitFor(G.zone)) s.shield = s.shieldMax; save(); } }
// Saves: three slots in format 2. `step` is the story checkpoint inside the chapter, `at` the time of saving
let slot = 1, sealed = false, preludeBase = null;
const FIELDS = ['credits', 'story', 'joined', 'flags', 'upgrades', 'cargo', 'owned', 'ship', 'paint', 'rep', 'last', 'mods', 'fleet'];
const fleetTesting = fleetPlaytest(location.search);
const disk = createSaves({
  ls: playtestStorage({ getItem: k => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) }, fleetTesting),
  ships: VEH, accept: s => acceptsPlaytestSave(s, fleetTesting),
  title: (n, s) => fleetTesting ? 'Fleet playtest' : prologueCheckpoint(s) ? PROLOGUE_TITLE : missions.chapter(n),
});
const campaignSnapshot = () => stow({ v: 2, rpgx: rpgToSave(), credits: G.credits, story: G.story, step: missions.step(), job: missions.jobState(), hstep: missions.hushStep(), joined: G.joined, flags: G.flags, upgrades: G.upgrades, cargo: G.cargo, owned: G.owned, ship: G.ship, paint: G.paint, mods: G.mods, fleet: G.fleet, rep: G.rep, last: G.last, lastZone: G.lastZone, t: env.t, heat: P.alive ? Math.round(G.heat * 100) / 100 : 0 }); // getting up again clears the wanted level, so leaving while down does too
// Only the checkpoint is persisted from the borrowed pilot. Going back to
// Halden (or reading this slot in an older build) always sees campaign data.
const snapshot = () => prologue.active && preludeBase
  ? { ...preludeBase, flags: { ...preludeBase.flags, prologue: prologue.stage } } : campaignSnapshot();
let warned = -1e9;
function save() {
  if (deck.berth && !deck.still) capitalHelm.keep();
  if (sealed) return;
  G.armada?.keep();
  const craft = myShip();
  if (craft?.hullMax > 0) keepPilotFighter(G, craft.type, craft.hull / craft.hullMax);
  if (disk.write(slot, snapshot())) { warned = -1e9; G.savedAt = G.time; return; }
  if (performance.now() - warned > 60000) {
    warned = performance.now();
    ui.toast(disk.stale(slot)
      ? 'This slot changed in another tab. Export this session from Settings to keep its progress.'
      : 'Could not save: browser storage is full or blocked. Settings can export your save to a file.', 'bad');
  }
}
// Leaving the page saves too, unless another tab has played this slot since. Phones close hidden pages without a further word.
const leaving = () => { if (playing && !sealed && !disk.stale(slot)) save(); };
addEventListener('pagehide', leaving); document.addEventListener('visibilitychange', () => { if (document.hidden) leaving(); });
const saves = {
  slot: () => slot,
  export() { if (playing) save(); const s = playing ? disk.check({ ...snapshot(), at: Date.now() }) : disk.read(slot); return s && { name: `veyra-burning-${fleetTesting ? 'fleet-playtest-' : ''}slot${slot}.json`, text: JSON.stringify(s, null, 1) }; },
  import(text) {
    const s = disk.parse(text); if (!s) return false;
    disk.keep(slot); if (!disk.write(slot, s)) return 'full'; disk.setLast(slot);
    if (playing) { sealed = true; setTimeout(() => location.reload(), 1200); } else setTimeout(showTitle, 0);
    return true;
  },
};
const wayfarer = createWayfarerTerminals({open:q=>openWayfarer(q)});
const wayfarerContext = () => ({flags:G.flags,owned:G.owned,story:G.story,worldAccess:G.worldAccess,step:missions.step(),zone:G.zone,discoveries:G.journal?.codex,journal:G.journal,touch:inp.touch,places:G.places,merchants:merchants(),vehicles:VEH,shipModules:MODS,items:{...DEFS,...ITEMS},skills:Object.fromEntries(Object.values(TREES).flat().map(n=>[n.id,n])),inventory:rpgState().inventory,skillRanks:rpgState().skills,align:rpgState().align,mods:G.mods,credits:G.credits,missionJournal:missionModel(),level:rpgState().level,standing:rpgState().standing});
function resolveWayfarer(q) {
  const w=q.waypoint;if(!w||w.zone!==G.zone||q.status!=='available')return null;
  const rows=codexMapRows(G.zone,G.places).filter(r=>r.id===w.id&&r.name===w.label&&r.kind==='place'&&!r.remote&&!r.under&&!r.hidden&&!r.secret&&!r.locked&&!r.access&&r.p?.isVector3&&[r.p.x,r.p.y,r.p.z].every(Number.isFinite));
  return rows.length===1?{zone:G.zone,pos:rows[0].p.clone(),label:rows[0].name||w.label}:null;
}
function openWayfarer(q) {
  if(prologue.active||ui.isOpen()||G.mode!=='foot'||!P.alive||q.zone!==G.zone)return;
  G.frozen=true;audio.pause(true);releaseAll();document.exitPointerLock?.();
  ui.wayfarer({location:q.label,context:wayfarerContext,resolve:resolveWayfarer,setWaypoint:entry=>{const w=resolveWayfarer(entry);if(!w)return false;G.waypoint=w;ui.toast('Waypoint: '+w.label,'info');return true;},onClose:()=>{G.frozen=false;audio.pause(false);clearEdges();lock();}});
}
const showTitle = () => ui.title({ wayfarerTitle: WAYFARER_TITLE_ACCESS ? ()=>ui.wayfarer({context:()=>({touch:inp.touch})}) : null, canContinue: !!disk.recent(), slots: disk.list, onRestore: n => { const ok = disk.restore(n); setTimeout(showTitle, 0); return ok; }, onNew: n => begin(true, n), onPrologue: fleetTesting ? null : n => begin(true, n, true), fleetTesting, onContinue: () => begin(false), onLoad: n => begin(false, n), onChange: saveSet });
const saveSet = changed => { setMaterialTier(G.quality); if (G.quality === 0 && playing && G.zone !== 'space') releaseSpaceHulls(); store.set(SET, { quality: G.quality, sens: G.sens, invert: G.invert, volume: G.volume, mapFilter: G.mapFilter, hints: G.hints !== false, aimKey: G.aimKey, anonymousMetrics: G.anonymousMetrics === true, startingCredits: startingCreditsPreference(G.startingCredits), worldAccess: worldAccessPreference(G.worldAccess) }); gameplayMetrics.consent(G.anonymousMetrics === true); audio.setVolume(G.volume); if (changed === 'quality' || G._q !== G.quality) { G._q = G.quality; view.reset(); } };
let zoneStarted = 0;
const zones = createZoneSession({ state: G, onError: reportWorldLoad, hooks: {
  depart(from) {
    zoneStarted = gameplayMetrics.active ? performance.now() : 0;
    campaignFilm.cancel();
    wayfarer.clear();
    if (from === 'city') { releaseCityTransport(); releaseHaldenActivity(); releaseApronTransit(); releaseSurfaceRoads(); releaseMetro(); suspendFootGolf(); publicExhibition?.suspend(); haldenSanctuary?.suspend(); suspendOdessaWorkshop(); }
    clearZone();
  },
  mount(z, zone) {
    setOrbitVisual(z,interiorArrivalZone!==z); // before zone.load acquires presentation
    if (z !== 'space' && (G.quality === 0 || surfaceFor(z)?.orbit !== 'space')) releaseSpaceHulls();
    ownedCapital.sync(z);
    syncWrit(z);
    if(z==='city')ensureSurfaceRoads();
    const activeRoot = zoneRoot(z);
    if (!activeRoot.parent) scene.add(activeRoot);
    for (const [id, root] of Object.entries(roots)) root.visible = id === z;
    sky.visible = !zone?.localSky;
    G.target = null;
    if (zone?.clearHeat) G.heat = 0;
  },
  settled(z, changed) {
    denT = 1;
    dens.clear();
    audio.ambience(z);
    // Fetch the worlds below while the player is still up here. A failure is
    // left for the descent itself, which reports it and can retry.
    if (changed) for (const planet of destinationsFrom(z)) prepareZone(planet.zone)?.catch(() => {});
    if (changed && gameplayMetrics.active) { gameplayMetrics.scene(z); gameplayMetrics.load(performance.now() - zoneStarted); }
  },
} });
function reportWorldLoad(zone, error, quiet = false) {
  globalThis.VBTelemetry?.capture('world-load', error);
  if (!quiet) ui.toast(`Could not load ${zoneFor(zone)?.name ?? zone}. ${error?.code === 'world-import-exhausted' ? 'Reload the game to retry.' : 'Please try again.'}`, 'bad');
}
function spawnAt(id, savedZone) {
  haldenSanctuary?.cancel();
  campaignFilm.cancel();
  // Owned orbital recovery must restore the berth before resolving lastZone.
  if(id===CAPITAL_BERTH && (savedZone==null||savedZone===capitalLocation(G))) ownedCapital.sync(capitalLocation(G));
  if(id===WRIT&&(savedZone==null||savedZone==='space'))syncWrit('space',true);
  const pl = (arguments.length > 1 ? savedPlace(G.places, id, savedZone) : place(id)) || savedPlace(G.places, 'halden', 'city');
  const flags = G.flags;
  return zones.whenReady(pl.zone, () => settleAt(pl), { valid: () => G.flags === flags });
}
function settleAt(pl) {
  G.resetPowers?.(); hardFoot(); if(pl.id===CAPITAL_BERTH)enterWalkingZone(pl.zone);else zones.enter(pl.zone); resetAircraftForSpawn(); const p = padAt(pl), v = makeVehicle(G.ship, pl.zone, V3(p.x, p.y + VEH[G.ship].rest, p.z), pl.cap ? Math.PI : -Math.PI / 2, true); v.owned = true;
  const assignment = commissionedFighter(G, G.ship);
  if (assignment) {
    v.hull *= assignment.fighter.hp ?? 1;
    if (pl === ownedCapital.berth?.pl && recoverPilotSortie(G, G.ship, ownedCapital.berth.id, v.hull / v.hullMax))
      G.armada?.syncWings();
  }
  const s = pl.spots.spawn; placePlayer(s.x, s.y, s.z, Math.atan2(p.x - s.x, p.z - s.z)); if(pl.id===CAPITAL_BERTH&&ownedCapital.berth?.pl&&inside(ownedCapital.berth.pl,P.body.p))deck.aboard=true; G.last = pl.id; G.lastZone = pl.zone; if (pl.zone === 'city') streamCity(P.pos, true); audio.ambience(pl.cap ? 'interior' : pl.under || pl.floor ? 'underworld' : pl.zone);
}
let preludeFilm = null;
const reduceSceneMotion = matchMedia('(prefers-reduced-motion: reduce)');
const campaignFilm = createCampaignCinematics({
  flags: () => G.flags, zone: () => G.zone, camera: () => cam, save,
  canPlay: () => playing && P.alive && !G.frozen && !ui.isOpen() && !G.skip && !G.crossing && !prologue.active && ['foot','fly','drive'].includes(G.mode),
  suspend() {
    const state = { zone:G.zone, mode:G.mode, flags:G.flags, anchor:P.pos.clone(), frozen:G.frozen, safe:G.safe, locked:document.pointerLockElement === cv };
    G.frozen = true; G.safe = true; releaseAll(); audio.pause(true); releaseCinematicPointer();
    return state;
  },
  valid: s => playing && P.alive && G.zone === s.zone && G.mode === s.mode && G.flags === s.flags && !G.skip && !G.crossing && !prologue.active,
  restore(s, reason) {
    G.frozen = s.frozen; G.safe = s.safe;
    releaseAll(); clearEdges(); audio.pause(false); wasOpen = false;
    returnCinematicPointer((reason==='completed'||reason==='skipped') && s.locked && !ui.isOpen() && P.alive && G.zone===s.zone && G.mode===s.mode);
  },
  acceptRail(spec,s) {
    // A first-person cockpit carries meshes on the gameplay camera. Keep
    // the actual camera for that view as well as any unverified local rail.
    if (!spec || (s.mode==='fly' && cam.near < .1)) return false;
    const radius=s.mode==='foot'?180:s.mode==='drive'?260:orbitFor(s.zone)?850:450;
    const from=V3(...spec.from),to=V3(...spec.to);
    if (!allowedCinematicRail(spec,s.anchor,radius,(p,q)=>!solid(p.x,p.y,p.z,.35).length&&lineClear(p,q))) return false;
    return lineClear(from,to);
  },
  show: config => ui.cinematic(config),
});
G.api.cinematic = {
  register:campaignFilm.register, play:campaignFilm.play, seen:campaignFilm.seen, cancel:campaignFilm.cancel,
  get activeId(){return campaignFilm.activeId;},
};
const updatePreludeFilm = dt => preludeFilm?.update(dt, cam.aspect, reduceSceneMotion.matches);
const prologue = createPrologue({
  film(config) {
    resetPreludePilot();
    G.mode = 'cine';
    G.frozen = false; // the film renders while ordinary scene simulation is paused
    ui.radio('', ''); ui.banner(''); ui.prompt(null);
    const cut = preludeFilm = makeBridgeFilm({ loadExterior: acquireAsset });
    audio.music('off');
    const cues=createPreludeCueGate(cut,()=>updatePreludeFilm(0));
    const close = ui.cinematic({ ...config, onPause: state => cut.pause(state), onCue(page) {
      cues.cue(page);
      // Original existing non-musical ambience, no score or added audio asset.
      audio.ambience((page.shot.startsWith('battle-') || ['reveal', 'launch', 'approach', 'arrival'].includes(page.shot)) ? 'space' : 'interior');
    } });
    return () => { cues.close();close(); cut.dispose(); if (preludeFilm === cut) preludeFilm = null; };
  },
  shipboard(config) {
    resetPreludePilot(); zones.enter('space');
    const mount=mountHistoricalShipboard({...config,state:G,acquire:acquireAsset,practice:id=>openHistoricalPractice(id),place:q=>{G.api.placeAtPoint(q.x,q.y,q.z);return true;}});
    if(!mount)return null;
    const at=mount.spawn(config.stage());
    if(!at){mount.dispose();return null;}
    placePlayer(at.x,at.y,at.z,0);audio.ambience('interior');lock();
    ui.fade(true,0);ui.fade(false,.48);
    return mount;
  },
  orbit(at, facing) {
    const fromFilm = G.mode === 'cine';
    resetPreludePilot();
    zones.enter('space');
    const craft = makeVehicle('finch', 'space', at, 0);
    craft.taken = true;
    G.flags.flown = 1; // this session has its own contextual throttle lesson
    P.pos.copy(at);
    enter(craft);
    craft.q.setFromRotationMatrix(new THREE.Matrix4().lookAt(at, facing, V3(0, 1, 0)));
    sync(craft);
    if (fromFilm) { ui.fade(true, 0); ui.fade(false, .48); }
    lock();
  },
  surfaceFlight(at, facing) {
    resetPreludePilot();
    zones.enter('kharuun');
    const craft = makeVehicle('finch', 'kharuun', at, 0);
    craft.taken = true; G.flags.flown = 1;
    P.pos.copy(at); enter(craft);
    craft.q.setFromRotationMatrix(new THREE.Matrix4().lookAt(at, facing, V3(0, 1, 0)));
    sync(craft); lock();
  },
  landingInteraction: interaction,
  ground(at) {
    resetPreludePilot();
    zones.enter('kharuun');
    const x = at.x - 6, z = at.z + 6, y = groundAt(x, at.y + 2, z);
    makeVehicle('finch', 'kharuun', V3(x, y + VEH.finch.rest, z), 2.8);
    placePlayer(at.x, at.y, at.z, Math.PI);
  },
  destination: () => surfaceFor('kharuun')?.center,
  destinationOrbit: () => surfaceFor('kharuun')?.orbit,
  arrivalRadius: () => surfaceFor('kharuun')?.entryRadius ?? 3100,
  finish() {
    // Restore a copy so a prologue fight, discovery or damage cannot leak
    // across the cut to the campaign. Stored saves do not need a format bump.
    const base = preludeBase;
    preludeBase = null;
    resetPreludePilot();
    G.waypoint = null; G.heat = 0; G.kills = 0;
    ui.radio('', ''); ui.banner('');
    env.t = base?.t ?? .19;
    if (base) {
      unstow(base, CAP, e => itemDef(e?.id)?.kind !== 'quest');
      for (const k of FIELDS) if (base[k] != null) G[k] = base[k];
      rpgFromSave(base.rpgx);
    }
    delete G.flags.prologue;
    G.last = 'halden'; G.lastZone = 'city';
    applyCoat();
    startCampaign(null, true);
  },
});
function resetPreludePilot() {
  stowBlade(1); G.resetPowers?.(); P.focus = 0;
  hardFoot(); clearZone(); clearHeat(); resetAircraftForSpawn();
  G.target = null; G.waypoint = null;
  Object.assign(P, { alive: true, hp: P.maxHp, energy: 0, hot: false, cd: 0, weapon: 0, aim: 0, since: 9, dodge: 0, shootT: 0 });
  releaseAll();
}
function respawn() { if (prologue.active) { prologue.retry(); lock(); return; } P.alive = true; P.hp = P.maxHp; P.since = 9; fleet.sweep(); clearZone(); clearHeat(); spawnAt(G.last, G.lastZone); missions.onDeath(); lock(); releaseAll(); }
function unstick() { if (prologue.active) return prologue.retry(); const pl = recoveryPlace() || savedPlace(G.places, 'halden', 'city'); if (pl.zone !== G.zone) return spawnAt(pl.id, pl.zone); const s = pl.spots.spawn; placePlayer(s.x, s.y, s.z, 0); }
// Rendering may rest only during the fully opaque part of a city archive restore.
let cityRestoreCover = null;
async function crossing(route) {
  const v = G.veh, from = G.zone, session = G.flags;
  if (!route || zones.blocked(route.zone) || !prologue.permits(from, route.zone) || G.crossing || G.mode !== 'fly' || !P.alive || !v?.D.space || v.zone !== from) return false;
  G.crossing = true;
  let faded = false, restoringCity = false;
  try {
    // Wait for the world's code in flight, never behind a black screen.
    const ready = zones.prepare(route.zone);
    if (ready !== true && (!await ready || G.veh !== v || G.zone !== from || G.mode !== 'fly' || !P.alive)) return false;
    audio.sfx('skip', { vol: .5 });
    faded = await ui.fade(true, .35);
    // A respawn, landing or a different craft during the fade invalidates it.
    if (!faded || G.veh !== v || G.zone !== from || G.mode !== 'fly' || !P.alive) return false;
    // Keep the existing fade boundary and yield between immutable city
    // archive blocks. No city mesh is exposed until all bytes are restored.
    if (route.zone === 'city') {
      restoringCity = true;
      const cover = {};
      cityRestoreCover = cover;
      try {
        const restored = prepareCityStatics();
        if (restored !== true && (!await restored || G.flags !== session || G.veh !== v || G.zone !== from || G.mode !== 'fly' || !P.alive)) return false;
      } finally { if (cityRestoreCover === cover) cityRestoreCover = null; }
    }
    if (route.launchClamp != null) v.pos.y = route.launchClamp;
    const e = new THREE.Euler().setFromQuaternion(v.q, 'YXZ');
    e.z = 0;
    let failure = null;
    try {
      route.run({ v, e, changeZone: z => {
        if (z !== route.zone) throw new Error('Surface transition requested an unregistered destination');
        try { zones.enter(z); } catch (error) { failure = error; throw error; }
      }, banner: ui.banner });
    } catch (error) {
      // The session has already returned the craft's own world.
      if (error !== failure || G.zone !== from) throw error;
      zones.block(route.zone, error);
      return false;
    }
    if (G.zone !== route.zone) throw new Error('Surface transition did not enter its destination');
    v.q.setFromEuler(e);
    v.zone = route.zone;
    v.vel.set(0, 0, -170).applyQuaternion(v.q);
    zoneRoot(route.zone).add(v.group);
    sync(v);
    P.pos.copy(v.pos);
    P.vel.copy(v.vel);
    prologue.arrived();
    return true;
  } finally {
    G.crossing = false;
    if (restoringCity && G.zone !== 'city') archiveCityStatics();
    if (faded) ui.fade(false, .7);
  }
}
let captainPoseBerth = null, captainPose = null;
function currentCaptainPose() {
  const berth = ownedCapital.berth;
  if (berth !== captainPoseBerth) {
    captainPoseBerth = berth;
    captainPose = berth ? captainHelmPose(berth) : null;
  }
  return captainPose;
}
const capitalReady=()=>P.alive&&!prologue.active&&!G.crossing&&G.mode==='foot'&&G.zone===capitalLocation(G)&&orbitalPlaceAt(P.pos)?.id===CAPITAL_BERTH;
function startCapitalHelm() {
  if(capitalHelm.active)return true;
  const why=!capitalReady()?'Board your own ship to take the helm.':missions.hot()?'Finish the urgent part of your assignment before moving the ship.':'';
  if(why){ui.toast(why,'info');return false;}
  // A live helm must never deliberately keep the orbit suspended. If an
  // exceptional visual builder fails, keep the player safely at the console.
  try{setOrbitVisual(G.zone,true);celestialView.update(G.zone,G.skip);}catch(error){reportWorldLoad(G.zone,error);return false;}
  if(!capitalHelm.start())return false;
  releaseAll();P.body.v.set(0,0,0);
  seatCapitalPlayer(currentCaptainPose(), .1);prompted=null;ui.prompt(null);
  document.body.classList.add('helming');helmPanel.show(ownedCapital.berth.def.name.replace(' • your ship',''));helmPanel.paint(capitalHelm.readout());
  observeCapitalPractice(G,'capital-helm',capitalHelm.active);
  return true;
}
function endCapitalHelm(moved,lost) {
  releaseAll();prompted=null;ui.prompt(null);
  document.body.classList.remove('helming');helmPanel.hide();
  const berth=ownedCapital.berth;
  const pose = !lost&&berth===deck.berth&&berth?.pl.zone===G.zone ? currentCaptainPose() : null;
  // An ordinary helm release is a handoff within the SAME live deck,
  // not a world-space disembarkation. Restore deck ownership before foot
  // collision or the first camera frame can see the old orbital anchorage.
  if(pose){deck.aboard=true;deck.riding=false;deck.free=false;}
  releaseCapitalPlayer(pose);
  if(!pose)return;
  camera(0);
  observeCapitalPractice(G,'capital-release',G.mode==='foot'&&deck.aboard&&!deck.free&&P.body.p.distanceTo(pose.approach)<.25);
  G.last=CAPITAL_BERTH;G.lastZone=G.zone;
  if(moved){save();ui.toast(fleet.hot?'The watch fights the ship.':capitalHelm.underWay?'The watch has the wheel. Course and speed stand.':'Holding station here.','info');}
}
// A beaten flagship is towed to her home anchorage. Whoever was aboard comes to on her deck; whoever was flying flies on.
function towedHome(wasAboard) {
  if(capitalHelm.active){capitalHelm.cancel();endCapitalHelm(false,true);}else capitalHelm.cancel();
  moorCapital(G,0,0);ownedCapital.clear();ownedCapital.sync(G.zone);
  const pl=ownedCapital.berth?.pl,v=myShip();
  if(wasAboard&&pl){
    if(v?.parked&&v.zone===pl.zone&&pl.pads[0]){const pad=pl.pads[0];v.pos.set(pad.x,pad.y+v.D.rest,pad.z);v.vel.set(0,0,0);sync(v);setBox(v);}
    const s=pl.spots.spawn;placePlayer(s.x,s.y,s.z,0);G.last=CAPITAL_BERTH;G.lastZone=pl.zone;
  }
  ui.banner('Under tow','Your flagship is at her anchorage. She needs a yard.');save();
}
// The same registered-world entry decision is used by both map and real
// dispatch, including rechecking immediately before relocation. Existing
// local departure, descent and saved recovery bypass this remote-entry hook.
function planetNavigationAccess(target,from=G.zone) {
  return planetEntryDecision(G.worldAccess,from,target,{historical:!!G.prologueActive||prologue.active,historicalStage:prologue.stage});
}
// The bridge's navigation table and the helm open the same chart of places the ship can go.
function openCapitalNavigation() {
  const from=capitalLocation(G),targets=chartedPlanetsFrom(from).filter(p=>p.orbit!==from&&CAPITAL_ZONES.includes(p.orbit));
  const helming=capitalHelm.active;
  if(!helming&&(G.zone!==from||G.mode!=='foot'||orbitalPlaceAt(P.pos)?.id!==CAPITAL_BERTH))return;
  const berth=ownedCapital.berth;if(!berth)return;
  const here=deck.at.clone(),tier=tierLabel(berth.cap.type).toLowerCase();
  releaseAll();document.exitPointerLock?.();
  ui.choose({name:'Capital navigation',sub:helming?'Helm':'Bridge passage',text:`Fly the ${tier} across this orbit or jump it to another. Your docked craft ride along. A jump uses ${passageSupply(G)} of your ${Math.round(capitalSupply(G).now)} stores.`,opts:[
    ...ownedCapital.courses().map(c=>({t:'Set course: '+c.name,note:c.pos?helmDistance(here.distanceTo(c.pos))+' away':'Where this berth is registered',f:()=>{setTimeout(()=>{if(startCapitalHelm())capitalHelm.setCourse(c.id);},0);}})),
    ...targets.map(target=>{const access=planetNavigationAccess(target,from);return {t:'Jump to '+orbitFor(target.orbit).name,note:access.ok?'Interplanetary passage':access.why,off:!access.ok,f:()=>{setTimeout(()=>jumpCapital(target.orbit),0);}};}),
    ...(fleetOrders.ready()?[{t:'Fleet orders',note:'Escorts, fighters and battles',f:()=>{setTimeout(()=>fleetOrders.open(),0);}}]:[]),
    helming?{t:'Back to the helm'}:{t:'Take the helm',note:'Steer by hand',f:()=>{setTimeout(startCapitalHelm,0);}},
    ...(helming?[]:[{t:'Remain here'}])
  ]});
}
// From the helm a passage first holds where the ship is, then hands the conn back on arrival.
async function jumpCapital(target) {
  const from=capitalLocation(G),route=chartedPlanetsFrom(from).find(p=>p.orbit===target);
  const access=planetNavigationAccess(route,from);
  if(!access.ok){ui.toast(access.why,'info');return false;}
  const helming=capitalHelm.active;
  if(helming&&!capitalHelm.finish())return false;
  const done=await travelOwnedCapital(target);
  if(helming)startCapitalHelm();
  return done;
}
async function travelOwnedCapital(target) {
  const from=G.zone,old=ownedCapital.berth?.pl,v=myShip();
  const route=chartedPlanetsFrom(from).find(p=>p.orbit===target);
  if(!route||!CAPITAL_ZONES.includes(target)||target===from||!old||old.zone!==from||
    !P.alive||prologue.active||G.crossing||G.mode!=='foot'||missions.hot()||
    orbitalPlaceAt(P.pos)?.id!==CAPITAL_BERTH||!v?.owned||!v.parked||v.zone!==from||
    !old.pads.some(p=>Math.hypot(p.x-v.pos.x,p.z-v.pos.z)<8&&Math.abs(p.y+v.D.rest-v.pos.y)<2))
    {ui.toast(missions.hot()?'Finish the urgent part of your assignment before a capital passage.':'Capital passage requires your parked spacecraft and a clear shipboard checkpoint.','info');return false;}
  const access=planetNavigationAccess(route,from);
  if(!access.ok){ui.toast(access.why,'info');return false;}
  // Every ship that makes the passage eats from the fleet's stores; a fight in progress cannot be left this way.
  const stores=passageSupply(G);
  if(fleet.hot||fleet.action){ui.toast('Not while the ship is in action.','bad');return false;}
  if(capitalSupply(G).now<stores){ui.toast(`The passage needs ${Math.ceil(stores)} stores. Buy more at a shipyard.`,'bad');return false;}
  const origin={flags:G.flags,ledger:G.flags.capitalFleet,command:G.flags.capitalCommand,last:G.last,lastZone:G.lastZone,
    craft:v.pos.clone(),rotation:v.q.clone(),velocity:v.vel.clone(),throttle:v.thr,
    feet:P.body.p.clone(),yaw:P.camYaw};
  G.crossing=true;const frozen=G.frozen,safe=G.safe;G.frozen=true;G.safe=true;releaseAll();
  let faded=false,relocated=false;
  try {
    faded=await ui.fade(true,.35);
    if(!faded||!P.alive||G.flags!==origin.flags||G.mode!=='foot'||G.zone!==from||orbitalPlaceAt(P.pos)?.id!==CAPITAL_BERTH||myShip()!==v)return false;
    if(!await zones.prepare(target)||G.flags!==origin.flags||G.zone!==from||!P.alive)return false;
    const currentAccess=planetNavigationAccess(route,from);
    if(!currentAccess.ok){ui.toast(currentAccess.why,'info');return false;}
    if(!ownedCapital.relocate(target)){ui.toast('Private berth unavailable.','info');return false;}
    relocated=true;enterWalkingZone(target);
    const pl=ownedCapital.berth.pl,pad=pl.pads[0],point=pl.spots.briefCapitalNav;
    v.zone=target;v.pos.set(pad.x,pad.y+v.D.rest,pad.z);v.vel.set(0,0,0);v.thr=0;
    zoneRoot(target).add(v.group);sync(v);setBox(v);
    placePlayer(point.x,point.y,point.z,0);deck.aboard=true;G.last=CAPITAL_BERTH;G.lastZone=target;
    // Stores are spent on arrival, and the squadrons left behind have had time to replace a ship.
    spendSupply(G,stores);for(const z of CAPITAL_ZONES)if(z!==target)tollOrbit(G,z,-1);renewFleetWars(G,target);save();
    ui.banner(orbitFor(target).name,`Private ${tierLabel(old.cap.type).toLowerCase()} passage complete`);
    observeCapitalPractice(G,'capital-passage',G.zone===target&&deck.aboard&&myShip()===v&&v.parked&&v.zone===target);return true;
  }catch(error){
    if(relocated&&G.flags===origin.flags){
      // A destination lifecycle failure must not strand the player, ship or
      // ownership ledger half-way through a passage. Save only after success.
      G.flags.capitalFleet=origin.ledger;
      if(origin.command===undefined)delete G.flags.capitalCommand;else G.flags.capitalCommand=origin.command;
      const unchanged=G.zone===from;enterWalkingZone(from);
      if(unchanged)zoneFor(from)?.load?.();
      if(ownedCapital.berth?.pl.zone!==from)throw error;
      v.zone=from;v.pos.copy(origin.craft);v.q.copy(origin.rotation);v.vel.copy(origin.velocity);v.thr=origin.throttle;
      zoneRoot(from).add(v.group);sync(v);setBox(v);
      placePlayer(origin.feet.x,origin.feet.y,origin.feet.z,origin.yaw);G.last=origin.last;G.lastZone=origin.lastZone;deck.aboard=true;fleet.update(0,true);
    }
    window.VBTelemetry?.capture('capital-passage',error);
    ui.toast('Capital passage cancelled. The previous checkpoint remains available.','bad');return false;
  }finally{G.crossing=false;G.frozen=frozen;G.safe=safe;releaseAll();if(faded)ui.fade(false,.45);}
}
// A local strategic shuttle transfer keeps the already parked personal craft and
// its wear/equipment/ordnance. The selected capital changes through the facility,
// never by forging a public yard or regranting ownership. Rollback restores the
// exact mount, command assignment, craft and player if any lifecycle step fails.
async function boardStrategicCapital(id,facility) {
  if(G.crossing||!P.alive||prologue.active||G.mode!=='foot'||capitalHelm.active||fleet.hot||fleet.action||
     ownedCapital.berth?.pl!==facility)return false;
  if(fleet.wings.count){ui.toast('Recall the active wing before transferring command.','info');return false;}
  const offer=strategicBoardingOffer(G,id),old=facility,v=myShip(),from=G.zone;
  if(!offer.ok||!v?.owned||!v.parked||v.zone!==from||
     !old.pads.some(p=>Math.hypot(p.x-v.pos.x,p.z-v.pos.z)<8&&Math.abs(p.y+v.D.rest-v.pos.y)<2)){
    ui.toast(offer.why||'Return your selected shuttle to the capital flight deck first.','info');return false;
  }
  const transferOffer=()=>{
    const assignment=commissionedFighter(G,G.ship);
    return assignment&&assignment.ref!==id ? {assignment,offer:fighterTransferOffer(G,assignment.ref,id,assignment.fighter.id)} : {assignment:null,offer:{ok:true}};
  };
  if(!transferOffer().offer.ok){ui.toast('The selected shuttle needs an available matching cradle on the destination hull.','info');return false;}
  fleet.keep();
  const origin={flags:G.flags,ledger:G.flags.capitalFleet,command:G.flags.capitalCommand,last:G.last,lastZone:G.lastZone,
    craft:v.pos.clone(),rotation:v.q.clone(),velocity:v.vel.clone(),throttle:v.thr,
    feet:P.body.p.clone(),yaw:P.yaw};
  const frozen=G.frozen,safe=G.safe;
  G.crossing=true;G.frozen=true;G.safe=true;ui.close();releaseAll();document.exitPointerLock?.();
  let faded=false,changed=false;
  const rollback=()=>{
    if(G.flags!==origin.flags)return;
    G.flags.capitalFleet=origin.ledger;
    if(origin.command===undefined)delete G.flags.capitalCommand;else G.flags.capitalCommand=origin.command;
    ownedCapital.sync(from);
    v.pos.copy(origin.craft);v.q.copy(origin.rotation);v.vel.copy(origin.velocity);v.thr=origin.throttle;
    zoneRoot(from).add(v.group);sync(v);setBox(v);
    placePlayer(origin.feet.x,origin.feet.y,origin.feet.z,origin.yaw);G.last=origin.last;G.lastZone=origin.lastZone;deck.aboard=true;fleet.update(0,true);
  };
  try{
    faded=await ui.fade(true,.35);
    if(!faded||G.flags!==origin.flags||!P.alive||G.zone!==from||G.mode!=='foot'||
       orbitalPlaceAt(P.pos)?.id!==CAPITAL_BERTH||myShip()!==v||ownedCapital.berth?.pl!==old)return false;
    const transfer=transferOffer();
    if(!transfer.offer.ok)return false;
    // No await while temporarily clearing crossing: the physical offer uses
    // capitalLockerAccess, and the control freeze remains active throughout.
    G.crossing=false;
    if(!strategicBoardingOffer(G,id).ok){G.crossing=true;return false;}
    fleet.strike();
    changed=true;
    if(!moveParkedShuttle(G,id).ok)throw Error('Shuttle cradle unavailable.');
    if(!ownedCapital.transfer(id,old))throw Error('Destination capital berth unavailable.');
    G.crossing=true;
    const pl=ownedCapital.berth.pl,pad=pl.pads[0],point=pl.spots.spawn;
    v.pos.set(pad.x,pad.y+v.D.rest,pad.z);v.q.setFromAxisAngle(V3(0,1,0),Math.PI);v.vel.set(0,0,0);v.thr=0;
    zoneRoot(from).add(v.group);sync(v);setBox(v);
    placePlayer(point.x,point.y,point.z,Math.atan2(pad.x-point.x,pad.z-point.z));
    G.last=CAPITAL_BERTH;G.lastZone=from;deck.aboard=true;fleet.update(0,true);save();
    ui.banner(pl.name,'Strategic shuttle transfer complete');return true;
  }catch(error){
    if(changed)rollback();
    window.VBTelemetry?.capture('strategic-transfer',error);ui.toast('Transfer cancelled. Your previous berth remains available.','bad');return false;
  }finally{G.crossing=false;G.frozen=frozen;G.safe=safe;releaseAll();if(faded)ui.fade(false,.45);}
}
function ascend(planet) { return crossing(planetTransit(G.zone, planet, 'depart')); }

// Local civilian guide dialogue points to real nearby attractions. No
// new reward/progression state or out-of-zone shortcut.
function zenithHostTalk(q){
  const host=ZENITH_HOSTS.find(h=>h.deck===q.zenithHost),pl=placeAt(P.pos);
  if(!host||G.zone!=='space'||G.mode!=='foot'||pl?.id!==ZENITH_ID||!P.alive||G.crossing||prologue.active||Math.abs(P.pos.y-pl.cap.pos.y-host.point[1])>3)return false;
  const extra=host.deck==='grand'&&G.flags.hush?' Your journal records what you have already learned; the Listener exhibits cannot teach or unlock the Hush.':'';
  ui.choose({name:host.name,sub:HUB_DISTRICTS.find(d=>d.id===host.deck).name,text:host.text+extra,opts:[...zenithHostDestinations(host.deck).map(a=>({t:'Guide me to '+a.label,f:()=>{if(G.zone!=='space'||G.mode!=='foot'||placeAt(P.pos)?.id!==ZENITH_ID)return;G.waypoint={zone:'space',pos:pl.cap.pos.clone().add(V3(...a.point)),label:a.label};ui.toast('Waypoint: '+a.label,'info');}})),{t:'Thank you'}]});
  return true;
}
// The Spindle cabin is a registered foot transit, not the flight crossing API.
// An active craft travels as tether freight; condition is preserved and no reward is granted.
const orbitInteriors=createOrbitInteriorDressing();
let zenithDressing=null, zenithFurnishingDressing=null, zenithInteriorDressing=null, zenithDetailTick=0;const zenithLocal=V3();
function updateZenithDressing(dt){
  if(!zenithDressing)return;
  if(G.mode!=='foot'||G.zone!=='space'||!zenithContains(P.pos)){zenithDressing.clear();zenithFurnishingDressing?.clear();zenithInteriorDressing?.clear();return;}
  const local=zenithLocal.copy(P.pos).sub(caps.zenith.pos);zenithFurnishingDressing?.update(local);zenithInteriorDressing?.update(local);
  if((zenithDetailTick-=dt)>0)return;zenithDetailTick=.35;zenithDressing.update(local,true);
}
function initZenith() {
  const hub=place(ZENITH_ID), base=place('anchorage');
  if(!hub||!base)return;
  zenithDressing=createCommercialDressing(hub.cap.group);zenithFurnishingDressing=createZenithFurnishingDressing(hub.cap.group);zenithInteriorDressing=createZenithInteriorDressing(hub.cap.group);
  const near=chooseZenithSurfaceNode(base,reachable(base),G.handles.filter(h=>h.zone==='city').map(h=>h.pos),p=>solid(p.x,p.y+1,p.z,.8,.9).length>0);
  if(!near) return;
  const lower=V3(...near);base.spots.zenith=lower;
  const travel=(dest,zone,at)=>{
    const access=zenithTransitDecision({zone:G.zone,mode:G.mode,heat:G.heat,busy:G.api.busy(),prologue:prologue.active,orbitUnlocked:!!G.flags.orbit,worldAccess:G.worldAccess},dest);
    if(!access.ok) return ui.toast(access.why,'info');
    const v=myShip(), damage=v&&[v.hull,v.shield,v.missiles];
    spawnAt(dest,zone);
    if(damage){const ship=myShip();if(ship){ship.hull=Math.min(ship.hullMax,damage[0]);ship.shield=Math.min(ship.shieldMax,damage[1]);ship.missiles=Math.min(ship.missiles,damage[2]);}}
    placePlayer(at.x,at.y,at.z,0);audio.sfx('dock');ui.banner(dest===ZENITH_ID?'The Zenith Exchange':'Anchorage','Spindle passenger and freight cabin');save();
  };
  const handle=(point,label,f,zone='space')=>G.api.interact({zone,pos:point,r:3,footOnly:true,label,f});
  handle(lower,'Spindle: ascend to Zenith Exchange',()=>travel(ZENITH_ID,'space',zenithPoint('arrival')),'city');
  handle(zenithPoint('arrival'),'Spindle: descend to Anchorage',()=>travel('anchorage','city',lower));
  const lift=(from,to,label)=>handle(zenithPoint(from),label,()=>{
    if(G.mode!=='foot'||G.zone!=='space'||placeAt(P.pos)?.id!==ZENITH_ID)return;
    const p=zenithPoint(to);placePlayer(p.x,p.y,p.z,0);audio.sfx('dock');
  });
  lift('lowerLift','upperLift','Gallery lift: upper lounge');
  lift('upperLift','lowerLift','Gallery lift: lower promenade');
  for(const {from,to,label} of HUB_LIFTS){
    const p=zenithPoint(from),peer=zenithPoint(to);
    G.api.interact({zone:'space',pos:p,peer,kind:'lift',r:3,footOnly:true,label,f:()=>{
      if(placeAt(P.pos)?.id!==ZENITH_ID||!hubLiftAllowed(from,{zone:G.zone,mode:G.mode,alive:P.alive,frozen:G.frozen,busy:G.crossing||prologue.active,point:P.pos.clone().sub(hub.cap.pos).toArray()}))return;
      placePlayer(peer.x,peer.y,peer.z,0);audio.sfx('dock');
    }});
  }
  // One destination selector per registered floor, including a passenger
  // connection to the existing physical landing pads. Do not summon a ship.
  for(const d of HUB_DISTRICTS)for(const bank of ['rear','front'])handle(zenithPoint('hub-'+d.id+(bank==='front'?'-front':'-directory')),bank==='front'?'Entrance express lift: choose deck or hangar':'Express lift: choose deck or hangar',()=>{
    const state=()=>({zone:G.zone,mode:G.mode,alive:P.alive,frozen:G.frozen,busy:G.crossing||prologue.active,point:P.pos.clone().sub(hub.cap.pos).toArray()});
    if(placeAt(P.pos)?.id!==ZENITH_ID||!hubExpressDestination(d.id,'hangar',state(),bank))return;
    ui.choose({name:'Zenith Express Lift',sub:d.name,text:'Choose a deck or return to the public hangar. Your ship stays where you parked it.',opts:[
      ...HUB_EXPRESS_TARGETS.filter(t=>t.id!==d.id).map(t=>({t:t.label,f:()=>{
        const dest=hubExpressDestination(d.id,t.id,state(),bank);
        if(!dest||placeAt(P.pos)?.id!==ZENITH_ID)return;
        const pos=hub.cap.pos.clone().add(V3(...dest));
        if(solid(pos.x,pos.y+1,pos.z,.4,.8).length)return ui.toast('Lift landing is occupied; try again shortly.','info');
        placePlayer(pos.x,pos.y,pos.z,0);audio.sfx('dock');
      }})),{t:'Cancel'}
    ]});
  });
  const actions={sandbox:()=>openZenithGames(true),gear:()=>openChar({tab:'gear'}),skills:()=>openChar({tab:'skills'}),inventory:()=>openChar({tab:'inventory'}),hero:()=>openChar({tab:'hero'}),contracts:()=>G.api.contracts(),factions:()=>openChar({tab:'factions'}),journal:()=>openChar({tab:'journal'}),map:()=>openMap(),directory:()=>openZenithDirectory(),coverage:()=>openZenithCoverage()};
  for(const d of HUB_DESKS)handle(zenithPoint('hub-'+d.id),d.label,actions[d.action]);
  const boardRows=spindleMarketLayout().stalls;
  const pavilionActions={...actions,prices:()=>openBoard(boardRows[0].who),garden:()=>openZenithGames(false,'garden'),racing:()=>openZenithGames(false,'racing'),flight:()=>openZenithGames(false,'flight'),targets:()=>openZenithGames(false,'targets'),dials:()=>openZenithGames(false,'dials'),fitting:()=>G.api.hangar('paint'),garage:()=>G.api.hangar('garage')};
  const landmarkActions={...pavilionActions,cards:()=>G.api.cards('zenith_steward',{name:'Zenith steward',skill:1}),fleet:()=>G.api.hangar('fleet'),concierge:()=>{G.waypoint={zone:'space',pos:zenithPoint('suite'),label:'Crown Suite and private berth'};ui.toast('Follow the waypoint to the real Crown Suite and private berth.','info');}};
  for(const a of ZENITH_LANDMARKS)handle(zenithPoint('landmark-'+a.id),a.label,landmarkActions[a.action]);
  for(const p of ZENITH_PAVILIONS)if(pavilionActions[p.action])handle(zenithPoint('pavilion-'+p.id),p.label,pavilionActions[p.action]);
  for(const [i,row] of boardRows.entries()){
    handle(zenithPoint('market'+i).add(V3(0,0,5)),'Read Spindle commodity prices',()=>openBoard(row.who));
    handle(V3(row.x+12,row.y,row.z+22),'Read Spindle commodity prices',()=>openBoard(row.who));
  }
  handle(zenithPoint('marketDirectory'),'Zenith directory and concourse routes',()=>openZenithDirectory());
  handle(zenithPoint('galleryDirectory'),'Zenith directory and amenities',()=>openZenithDirectory());
  handle(zenithPoint('fitting'),'Ship fitting, paint and shipyard',()=>G.api.hangar('paint'));
  handle(zenithPoint('atelier').clone().add(V3(-7,0,0)),'Wardrobe and character equipment',()=>openChar({tab:'gear'}));
  handle(zenithPoint('market4').clone().add(V3(-12,0,0)),'Vehicle ownership and respray registry',()=>G.api.hangar('garage'));
  for(const e of EXHIBITS)handle(hub.cap.pos.clone().add(V3(...exhibitApproach(e))),'Inspect '+e.title,()=>{if(G.zone==='space'&&G.mode==='foot'&&placeAt(P.pos)?.id===ZENITH_ID)openZenithExhibit(e);});
  for(const shop of ZENITH_ALL_SHOPS)handle(zenithPoint(shop.point),'Browse '+shop.name,()=>G.api.shop(shop.id));
  handle(zenithPoint('games'),'Circuit Garden and Twin Dials',()=>openZenithGames());
  handle(zenithPoint('undertow'),'Play Undertow with the steward',()=>G.api.cards('zenith_steward',{name:'Zenith steward',skill:1}));
  handle(zenithPoint('sandbox'),'Development bench (isolated fixture)',()=>openZenithGames(true));
  registerOrbitalResidence(hub,zenithPoint('suite').clone().add(V3(0,0,7)));
  handle(zenithPoint('suite'),'Rest in a private berth (70 cr)',()=>{
    if(P.hp>=P.maxHp)return ui.toast('You are already rested','info');
    if(!commerce.spend(70))return ui.toast('You need 70 credits','info');
    G.api.heal(P.maxHp);save();ui.toast('Rested in a private berth','good');
  });
  // Visible, compact, nonblocking cabin sign at the chosen valid surface node.
  const frame=new Kit();for(const x of [-1.5,1.5])frame.box(lower.x+x,lower.y+1.5,lower.z-1.4,.16,3,.18,0x39354c);
  frame.box(lower.x,lower.y+3,lower.z-1.4,3,.25,.25,0x792ce8,{glow:1.2});
  roots.city.add(frame.build({cast:false}));
}
// ------------------------------------------------------------ ambient life
let denT = 0; const dens = new Map();
// Now and then the Court speaks to Halden Terrace from its loudspeakers, until there is no Court to do it
let paT = 45;
function address(dt) {
  if ((paT -= dt) > 0) return; paT = rand(80, 140);
  if (G.mode === 'foot' && G.zone === 'city' && !G.flags.won && placeAt(P.pos)?.id === 'halden' && !missions.hot() && !ui.isOpen()) ui.radio(ADDRESS.who, pick(ADDRESS.lines));
}
function ambient(dt) {
  const orbitAmbient = orbitFor(G.zone)?.ambient;
  if (G.zone !== 'city' && !orbitAmbient) return;
  address(dt);
  if ((denT -= dt) > 0) return; denT = 3; const p = P.pos, civ = G.ents.filter(e => e.faction === 'civil' && e.kind === 'ship'); for (const e of civ) if (e.arrived && !e.mission) removeEnts([e]);
  if (G.zone === 'city') {
    if (civ.length < 6) { const an = rand(0, 6.28), s = V3(p.x + Math.cos(an) * 2300, rand(420, 900), p.z + Math.sin(an) * 2300), t = pick(['barge', 'freighter', 'shuttle', 'shuttle']); for (const e of spawnShips(t, 'civil', 1, s, { spread: 10, dest: V3(p.x - Math.cos(an) * 2300 + rand(-900, 900), s.y, p.z - Math.sin(an) * 2300 + rand(-900, 900)) })) e.passive = true; }
    const c = place('court'); if (p.distanceTo(c.pos) < 2200 && !dens.has('court')) { dens.set('court', spawnShips('lancet', 'dominion', 3, V3(c.x, c.y + 260, c.z), { spread: 150 })); if (G.mode === 'foot') dens.set('ct', 1); } if (p.distanceTo(c.pos) > 4200) dens.delete('court');
    const gp = placeAt(p); if (G.mode === 'foot' && !G.freeHere && ['court', 'ward'].includes(gp?.id) && !G.ents.some(e => e.kind === 'troop' && e.faction === 'dominion')) spawnTroops('trooper', 'dominion', gp.nodes.filter((n, i) => i % 5 === 2).slice(0, 7).map(n => ({ x: n[0], y: n[1], z: n[2] })));
    return;
  }
  orbitAmbient(p, civ);
}
function veyraOrbitAmbient(p, civ) {
  const den = (id, pos, r, spawn) => {
    const d = p.distanceTo(pos), patrol = dens.get(id);
    if (d < r && !patrol) dens.set(id, spawn());
    else if (patrol && d > 7000) {
      // Persistent ambient escorts do not use the ordinary combat cull.
      removeEnts(patrol.filter(ship => ship.keep));
      dens.delete(id);
    }
  };
  if (civ.length < 5) { const a = caps.cinder.pos, out = Math.random() < .5, s = out ? V3(a.x + rand(-500, 500), a.y + 200, a.z + 700) : V3(rand(-2500, 2500), -2600, rand(-3000, 1500)); for (const e of spawnShips(pick(['freighter', 'barge', 'shuttle']), 'civil', 1, s, { spread: 40, dest: out ? V3(rand(-3000, 3000), -3000, rand(-3500, 1500)) : V3(a.x + rand(-300, 300), a.y + 120, a.z + 800) })) e.passive = true; }
  den('pat', caps.patience.pos, 2400, () => spawnShips('finch', 'kindling', 4, V3().copy(caps.patience.pos).setY(caps.patience.pos.y + 350), { spread: 300 }).map(e => (e.keep = 1, e)));
  if (caps.meridian.alive) den('mer', caps.meridian.pos, 2800, () => spawnShips('lancet', 'dominion', 4, V3().copy(caps.meridian.pos).setY(caps.meridian.pos.y + 500), { spread: 400 }));
  den('vig', caps.vigil.pos, 2000, () => spawnShips('lancet', 'dominion', 2, V3().copy(caps.vigil.pos).setY(caps.vigil.pos.y + 400), { spread: 200 })); den('cen', caps.censure.pos, 2000, () => spawnShips('lancet', 'dominion', 2, V3().copy(caps.censure.pos).setY(caps.censure.pos.y + 400), { spread: 200 }));
  den('belt', BELT.p, BELT.r + 700, () => spawnShips('scrapper', 'pirate', 3, BELT.p, { spread: 900, skill: .3 }));
}
// The lift between the Silt and the Sump: one doorway at each end
function initLift() {
  const silt = place('silt'), sump = place('sump'), l = silt.spots.lift, at = sump.spots.spawn, near = reachable(sump).filter(n => { const d = Math.hypot(n[0] - at.x, n[2] - at.z); return d > 7 && d < 40 && G.handles.every(h => h.pos.distanceTo(V3(...n)) > 4); }).sort((a, b) => Math.hypot(a[0] - at.x, a[2] - at.z) - Math.hypot(b[0] - at.x, b[2] - at.z))[0] || [at.x, at.y, at.z];
  const ends = [{ pl: silt, front: V3(l.x, l.y, l.z), ox: 0, oz: 1 }, { pl: sump, front: V3(...near), ox: 0, oz: 1 }], names = ['Lift up to the Sump', 'Lift down to the Silt'];
  ends.forEach((e, i) => G.handles.push({ get zone() { return G.mode === 'foot' ? 'city' : ''; }, pos: e.front, r: 2.6, label: names[i], lift: 0xffa63a, peer: ends[1 - i].front, kind: 'lift', f: () => { if (G.heat >= 1) return ui.toast('The lift is held while a patrol is looking for you', 'bad'); audio.sfx('dock'); goto(ends[1 - i]); }, remove() { } }));
  const K = new Kit(), f = { flat: true }, frame = (x, y, z) => { for (const s of [-1, 1]) K.box(x + s * 1.5, y + 1.6, z - 1.2, .18, 3.2, .18, 0x59605c, f); K.box(x, y + 3.2, z - 1.2, 3.2, .3, .3, 0x7a4228, f); K.box(x, y + 2.8, z - 1.1, 1.8, .35, .08, 0xffa63a, { glow: 1.6 }); K.box(x, y + .03, z, 3, .06, 2.6, 0x4a443c, f); };
  frame(...near); frame(-536, -850, 820);
  roots.city.add(K.build({ cast: false }));
  // The stair between the Silt and the Undercroft, the only way in
  const deeps = place('deeps'), d = deeps.spots.lift, st = silt.spots.stair = V3(-536, -850, 820), steps = [{ pl: silt, front: st, ox: 0, oz: 1 }, { pl: deeps, front: V3(d.x, d.y, d.z), ox: 0, oz: -1 }];
  steps.forEach((e, i) => G.handles.push({ get zone() { return G.mode === 'foot' ? 'city' : ''; }, pos: e.front, r: 2.6, label: ['Take the stair down to the Undercroft', 'Take the stair up to the Silt'][i], peer: steps[1 - i].front, kind: 'stair', f: () => { audio.sfx('dock'); goto(steps[1 - i]); }, remove() { } }));
}

// ------------------------------------------------------------ parked city vehicles
function parked() { for (const pl of G.places) for (const k of pl.parked || []) makeVehicle(k.type, 'city', V3(k.x, k.y + VEH[k.type].rest, k.z), k.yaw).home = true; }
let calling = null;
function callShip() {
  const v = myShip(); if (!v || G.mode !== 'foot' || calling) return; if (placeAt(P.pos)?.floor) return ui.toast('No craft can get down here. Take a lift up.', 'info'); if (v.zone === G.zone && v.pos.distanceTo(P.pos) < 45) return callCar() || ui.toast(`Your ${v.D.name} is right there`, 'info'); if (orbitFor(G.zone)) { const pl = placeAt(P.pos), p = pl?.pads[0]; if (p) { v.zone = G.zone; zoneRoot(G.zone).add(v.group); v.pos.set(p.x, p.y + v.D.rest, p.z); v.q.setFromAxisAngle(V3(0, 1, 0), Math.PI); sync(v); setBox(v); } return; }
  callIn(v);
}
// Existing ordinary landing policy: stable support below the ship and four
// footprint probes, with clear overhead approach. Public fixed pads reuse it.
function landingPoint(v,x,y,z) {
  const r=v.D.r*.75,g=groundAt(x,y+1,z);
  if(!Number.isFinite(g)||Math.abs(g-y)>.7)return null;
  for(const o of [[r,0],[-r,0],[0,r],[0,-r]])if(Math.abs(groundAt(x+o[0],y+1,z+o[1])-g)>.6)return null;
  if(raycast(V3(x,g+1.5,z),V3(0,1,0),60)<60)return null;
  return V3(x,g,z);
}
function beginCraftCall(v,at){
  v.zone=G.zone;roots[G.zone].add(v.group);v.parked=false;v.box=null;
  calling={v,t:0,a:V3(at.x+160,at.y+190,at.z+240),b:V3(at.x,at.y+v.D.rest,at.z)};
  ui.toast(`${v.D.name} inbound`,'good');audio.sfx('radio');return true;
}
// Bring craft v down on the nearest flat, open ground; false if there is none
function callIn(v) {
  if(calling)return false;const pl=placeAt(P.pos);let best=null,bd=1e9;
  const test=(x,y,z)=>{const at=landingPoint(v,x,y,z);if(!at)return;const d=Math.hypot(x-P.pos.x,z-P.pos.z);if(d>7&&d<bd){bd=d;best=at;}};
  if(pl)for(const p of pl.pads)test(p.x,p.y,p.z);
  for(let r=9;r<34&&bd>34;r+=5)for(let a=0;a<6.28;a+=.5)test(P.pos.x+Math.cos(a)*r,P.body.p.y,P.pos.z+Math.sin(a)*r);
  if(!best){ui.toast('No flat space to land. Find somewhere open.','bad');return false;}
  return beginCraftCall(v,best);
}
// Public landing is not scripted extraction: check the actual landing yaw,
// hull footprint, complete support and live provider occupancy before calling.
G.api.callPublicCraftAt=(x,y,z)=>{
  const v=myShip();if(!v?.owned||calling||G.mode!=='foot'||G.zone!=='city'||G.crossing||G.frozen||!P.alive)return false;
  const at=landingPoint(v,x,y,z);if(!at)return false;
  const probe={...v,pos:V3(x,at.y+v.D.rest,z),q:new THREE.Quaternion().setFromAxisAngle(V3(0,1,0),Math.atan2(160,240)),box:null};
  setBox(probe);const b=probe.box;
  for(const X of [b.x0,b.x1])for(const Z of [b.z0,b.z1]){
    if(Math.abs(groundAt(X,at.y+1,Z)-at.y)>.6||raycast(V3(X,at.y+1.5,Z),V3(0,1,0),60)<60)return false;
  }
  const a=P.body.p,margin=.65;
  if(a.x>b.x0-margin&&a.x<b.x1+margin&&a.z>b.z0-margin&&a.z<b.z1+margin)return false;
  const half=Math.max(b.x1-x,x-b.x0,b.z1-z,z-b.z0)+.1;
  if(solid(x,(at.y+b.y1)/2,z,half,Math.max(1,(b.y1-at.y)/2)).some(o=>o.y1>at.y+.05&&o.y0<b.y1&&o.x1>b.x0&&o.x0<b.x1&&o.z1>b.z0&&o.z0<b.z1))return false;
  return beginCraftCall(v,at);
};
// Story extraction (tower-ops.js): bring the player's craft down on one named spot, whatever else is nearby
G.api.flyIn = (x, y, z) => {
  const v = myShip(); if (!v || calling || G.mode !== 'foot' || orbitFor(G.zone)) return false;
  v.zone = G.zone; roots[G.zone].add(v.group); v.parked = false; v.box = null;
  calling = { v, t: 0, a: V3(x + 160, y + 190, z + 240), b: V3(x, y + v.D.rest, z) }; ui.toast(`${v.D.name} inbound`, 'good'); audio.sfx('radio'); return true;
};
function callTick(dt) { const c = calling; if (!c) return; c.t += dt / 4.5; const u = Math.min(1, c.t), e = 1 - Math.pow(1 - u, 3); c.v.pos.lerpVectors(c.a, c.b, e); c.v.pos.y = c.b.y + (c.a.y - c.b.y) * Math.pow(1 - u, 2); c.v.q.setFromAxisAngle(V3(0, 1, 0), Math.atan2(160, 240)); sync(c.v); if (u >= 1) { c.v.parked = true; setBox(c.v); calling = null; audio.sfx('dock'); } }

// ------------------------------------------------------------ map
// What the map screen (mapui.js) is given: the destination rows, the player as the map places them, objectives, and the
// geography from mapdata.js (each place's decks, buildings, walk graph and pads; the towers; lifts and stairs; doors).
let orbitLines = null;
// A straight walk between two walk nodes: floor under every few metres at the same height, and nothing in the way
const walkable = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 3); for (let i = 1; i < n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t; if (Math.abs(groundAt(x, a[1] + 1, z) - a[1]) > .6) return false; } return lineClear(v3.set(a[0], a[1] + 1.2, a[2]), v4.set(b[0], b[1] + 1.2, b[2])); };
function orbitGeo() {
  if (orbitLines) return orbitLines; const flat = c => c.getSpacedPoints(48).map(p => [p.x, p.z]), L = orbitLayout(caps, PC, PR, BELT);
  return (orbitLines = { lanes: L.lanes.map(l => flat(l.l.path)), patrols: L.patrols.map(l => flat(l.path)) });
}
function orbitChart() {
  const places = Object.entries(caps).map(([id, c]) => chartFacility(id, c, CAPS[id], {
    kind: c.faction === 'dominion' ? 'enemy' : 'place', approachDistance: c.faction === 'dominion' ? 2300 : 950,
  })).filter(Boolean);
  places.push({ id: 'belt', name: BELT.name, x: BELT.p.x, y: BELT.p.y, z: BELT.p.z, p: BELT.p, layer: 'orbit', blurb: BELT.blurb, kind: 'place' });
  return {
    places: [...places,...veyraOperations.chart()],
    geo: { ...orbitGeo(), belt: { x: BELT.p.x, z: BELT.p.z, r: BELT.r, w: 700 }, spindle: { x: SPINDLE.x, z: SPINDLE.z, y: SPINDLE.y } },
  };
}
// The one read model for the journal and the map's Missions tab. The running world's own campaign step is added to
// the engine's list; other worlds' campaigns report only while the player is on them. Read-only.
function missionModel() {
  const model = missions.journal();
  const local = !prologue.active && localCampaignFor(G.zone);
  const o = local?.objective?.();
  if (o && !model.active.some(m => m.title === o.title)) { const k = local.marker?.(); model.active.unshift({ id: o.id || 'local:' + G.zone, cls: o.cls || 'act', giver: o.giver, giverName: o.giverName, turnIn: o.turnIn, title: o.title, text: o.text, sub: o.sub, zone: k?.zone || G.zone, pos: k?.pos, place: k?.label }); }
  const dispatch = !prologue.active && waterline.objective();
  if (dispatch && !model.active.some(row => row.id === dispatch.id)) {
    const mark = waterline.marker(G.zone);
    model.active.unshift({ ...dispatch, cls: 'side', zone: mark?.zone, pos: mark?.pos, place: mark?.label });
  }
  return model;
}
function missionPinsFor(at) {
  const out = [], pin = (m, role, status) => { if (!m.pos || m.zone !== G.zone) return; const q = at(m.pos); out.push({ id: m.id, cls: m.cls, role, title: m.title, giver: m.giver, giverName: m.giverName, worldPos: m.pos, text: m.text || m.sub, place: m.place, status, x: q.x, y: q.y, z: q.z, layer: q.layer }); };
  const model = missionModel();
  for (const m of model.active) pin(m, m.turnIn ? 'turnin' : 'active', m.turnIn ? 'Ready to report' : m.steps > 1 ? `Step ${m.step} of ${m.steps}` : 'In progress');
  for (const m of model.available) pin(m, 'offer', m.busy ? 'Available after your current job' : 'Available');
  return out;
}
// Historical practice is scoped to the local remembered ship: ordinary
// Character, mission and galaxy map authorities stay unchanged. Each receipt
// follows an actual existing screen action, never a synthetic progression write.
function openHistoricalDeckPlan() {
  const mount=prologue.historicalDeck, map=mount?.map;
  if(!map||ui.isOpen()||G.mode!=='foot'||!P.alive)return false;
  G.frozen=false;audio.pause(false);releaseAll();document.exitPointerLock?.();
  ui.deck({name:map.plan().name,frame:()=>map.frame(P.pos,heading()),destinations:map.destinations,
    target:()=>map.target,setTarget:key=>{if(prologue.historicalDeck!==mount)return false;const marked=map.setTarget(key);if(marked&&key==='briefCapitalTransitFore'&&prologue.practiceStage==='bridgeChart')prologue.practiceReceipt('deck-lift-marker');return marked;}});
  return true;
}
function openHistoricalJournal() {
  const mount=prologue.historicalDeck,p=mount?.points.bridgeLift;
  if(!p||ui.isOpen()||!P.alive)return false;
  G.frozen=true;audio.pause(true);releaseAll();document.exitPointerLock?.();
  const back=()=>{G.frozen=false;audio.pause(false);lock();clearEdges();};
  ui.missions({model:{active:[{id:'memory-dispatch',cls:'main',title:'The Uncounted Run',text:'Take the aft lift to the flight dispatch.',sub:'The passenger tally remains unclosed.',zone:'space',pos:p,place:'Measured Horizon'}],available:[],completed:[]},here:'space',
    readOnlyTracking:true,onBack:back,onMap:id=>{if(prologue.historicalDeck!==mount||id!=='memory-dispatch')return;ui.close();G.frozen=false;audio.pause(false);clearEdges();if(prologue.practiceStage==='bridgeJournal'){mount.map.setTarget(null);prologue.practiceReceipt('journal-show-map');}openHistoricalDeckPlan();}});
  return true;
}
function openHistoricalPractice(id) {
  const mount=prologue.historicalDeck;
  if(!mount||id!==prologue.practiceStage||ui.isOpen()||!P.alive)return false;
  if(id==='bridgeInventory'){
    G.frozen=true;audio.pause(true);releaseAll();document.exitPointerLock?.();
    openCharacter(result=>{G.frozen=false;audio.pause(false);if(prologue.historicalDeck===mount&&result?.inventoryFiltered)prologue.practiceReceipt('inventory-filter');lock();clearEdges();},{tab:'inventory',historicalInventory:true});
    return true;
  }
  if(id==='bridgeJournal')return openHistoricalJournal();
  if(id==='bridgeChart')return openHistoricalDeckPlan();
  return false;
}
// A public board is read standing in front of it: the game waits, and putting the list away goes on from there.
function readBoard() { if (G.mode !== 'foot' || ui.isOpen() || !P.alive || prologue.active) return; G.frozen = true; audio.pause(true); releaseAll(); document.exitPointerLock?.(); openMissions(() => { G.frozen = false; audio.pause(false); clearEdges(); lock(); }); }
function openMissions(onBack) { if(prologue.historicalDeck)return openHistoricalJournal();ui.missions({ onBack: typeof onBack === 'function' ? onBack : undefined, model: missionModel(), here: G.zone, isCollapsed: id => ui.missionCollapsed(id), onMap: id => { ui.close(); G.frozen = false; audio.pause(false); openMap(undefined, id); } }); }
function openMap(viewId, focusPin) { // viewId: another registered planet to browse remotely; the player's own position is never changed
  if(prologue.historicalDeck)return openHistoricalDeckPlan();
  const view = typeof viewId === 'string' ? remoteView(viewId) : null;
  coachDid('map'); document.exitPointerLock?.(); G.frozen = true; audio.pause(true); const orbit = orbitFor(G.zone), sp = !!orbit, surface = surfaceFor(G.zone), surfaceChart = surface?.chart?.(), local = localCampaignFor(G.zone) && (missions.away() || localCampaignFor(G.zone)), pl = orbitalPlaceAt(P.pos), h = heading();
  const me = standing(G.zone, P.pos, pl, G.places), lay = q => placeLayer(G.zone, q, G.places);
  const destinations = sp ? chartedPlanetsFrom(G.zone).filter(d => !prologue.active || planetNavigationAccess(d,G.zone).ok) : [], chart = orbit?.chart?.(), op = !prologue.active && orbit?.operations?.marker();
  const ps = surfaceChart ? surfaceChart.places
    : sp ? [...(chart?.places ?? []), ...destinations.map(d => {
      const q=planetChartRow(G.zone,d);
      if(q.remote){const access=planetNavigationAccess(d,G.zone);if(!access.ok){q.accessWhy=access.why;q.blurb=[q.blurb,access.why].filter(Boolean).join(' ');}}
      return q;
    })]
    : G.places.filter(p => p.zone === 'city' && !p.under).map(p => ({ id: p.id, name: p.name, x: p.x, z: p.z, y: p.y, layer: lay(p), noTaxi: p.noTaxi, blurb: [p.blurb, townStatus(p.id), homeStatus(p.id)].filter(Boolean).join(' '), kind: 'place', p: p.pos }));
  const localCapital=ownedCapital.chart(G.zone);if(localCapital)ps.push(localCapital);
  if(G.zone==='city'&&!prologue.active){const q=sanctuaryMap();ps.push({...q,layer:lay(q)});}
  const far = prologue.active ? prologue.stage === 'chart' && sp && G.mode === 'fly' : surfaceChart ? false : sp ? G.mode === 'fly' : G.mode === 'foot' && !pl?.under && !pl?.floor; // no taxi comes down the stair
  if(G.zone==='space'&&G.mode==='foot'&&pl?.id===ZENITH_ID)for(const [point,name] of [['marketGate','Interior retail entrance'],['marketCorner','Central retail concourse'],['marketTurn','Interior market promenade'],['galleryDirectory','Zenith gallery amenities'],['arrival','Spindle passenger cabin'],['lowerLift','Gallery lift'],['upperLift','Lower promenade lift'],['games','Entertainment lounge'],['sandbox','Development bench'],['suite','Private berth']]){
    const p=zenithPoint(point);ps.push({id:'zenith:'+point,name,x:p.x,y:p.y,z:p.z,p,layer:lay({y:p.y}),kind:'place',noTaxi:true,blurb:'Walk to this station amenity.'});
  }
  if(G.zone==='space'&&G.mode==='foot'&&pl?.id===ZENITH_ID)for(const d of HUB_DISTRICTS){
    const point=HUB_LIFTS.find(l=>l.from.startsWith('hub-'+d.id+'-'))?.from;if(!point||Math.abs(P.pos.y-pl.cap.pos.y-d.y)>5)continue;
    const p=zenithPoint(point);ps.push({id:'zenith:'+d.id,name:d.name,x:p.x,y:p.y,z:p.z,p,layer:lay({y:p.y}),kind:'place',noTaxi:true,blurb:d.blurb+' Use the rear lift bank.'});
    for(const [suffix,label] of [['directory','Rear express lift'],['front','Entrance express lift']]){const express=zenithPoint('hub-'+d.id+'-'+suffix);ps.push({id:'zenith:'+d.id+'-'+suffix,name:label+' • all decks and hangar',x:express.x,y:express.y,z:express.z,p:express,layer:lay({y:express.y}),kind:'place',noTaxi:true,blurb:'Choose a deck or return to your physically parked ship.'});}
    for(const a of ZENITH_LANDMARKS.filter(a=>a.deck===d.id)){const p=zenithPoint('landmark-'+a.id);ps.push({id:'zenith:landmark-'+a.id,name:a.label,x:p.x,y:p.y,z:p.z,p,layer:lay({y:p.y}),kind:'place',noTaxi:true,blurb:'Public station landmark and activity.'});}
    for(const a of ZENITH_PAVILIONS.filter(a=>a.deck===d.id)){const p=zenithPoint('pavilion-'+a.id);ps.push({id:'zenith:pavilion-'+a.id,name:a.label,x:p.x,y:p.y,z:p.z,p,layer:lay({y:p.y}),kind:'place',noTaxi:true,blurb:'Visit this public station attraction.'});}
  }
  if(G.zone==='city'&&place('anchorage')?.spots.zenith){
    const p=place('anchorage').spots.zenith;
    const access=zenithTransitDecision({zone:G.zone,mode:G.mode,heat:G.heat,busy:G.api.busy(),prologue:prologue.active,orbitUnlocked:!!G.flags.orbit,worldAccess:G.worldAccess},ZENITH_ID);
    ps.push({id:'zenith-lift',name:'Spindle passenger cabin',x:p.x,y:p.y,z:p.z,p,layer:lay({y:p.y}),kind:'place',noTaxi:true,blurb:access.ok?'Walk to the cabin to ascend to the Zenith Exchange.':access.why});
  }
  for (const m of merchants()) {
    const at = m.zone === G.zone && commerce.discovered(m.id) && merchantSpot(m), pl = at && place(m.place); if (!pl) continue;
    const shut = m.rep && (rpgState().standing[m.rep[0]] || 0) < m.rep[1];
    ps.push({ id: 'shop:' + m.id, name: m.name, x: at.x, z: at.z, y: at.y, layer: m.spot ? lay({y:at.y}) : lay(pl), p: at, kind: 'shop', group: SPECS[m.spec], noTaxi: true, blurb: `${SPECS[m.spec]} in ${pl.name}. ${shut ? `Will not deal with you without ${m.rep[0]} standing.` : 'Open for trade.'}` });
  }
  if(G.zone==='city' && place('footings')?.spots.braxtonGolf){
    const p=place('footings').spots.braxtonGolf;
    ps.push({id:'braxton-golf',name:"Braxton's Mini Golf",x:p.x,y:p.y,z:p.z,p,layer:lay({y:p.y}),kind:'place',noTaxi:true,blurb:'Nine holes on the Footings square. Talk to Braxton to play.'});
  }
  const apron = G.zone === 'city' ? apronMap(y=>lay({y})) : null;
  if (apron) ps.push(...apron.places,...urbanSurfacePlaces(y=>lay({y})),...metroMap(y=>lay({y})));
  if(!prologue.active)ps.push(...wayfarer.rows().map(q=>({...q,layer:lay(q)})));
  for (const q of ps) { q.dist = P.pos.distanceTo(q.p); q.travel = chartTravel(q, far, sp, prologue.active); }
  const city = G.zone === 'city', conns = city ? connections(G.handles, placeAt) : [], g = graph(city ? [...conns, ...walkJoins(G.places, walkable)] : []), at = p => standing(G.zone, p, city ? placeAt(p) : null, G.places);
  const areas = city ? G.places.filter(p => p.zone === 'city' && !(p.under && p.y > INDOORS)).map(p => ({ id: p.id, name: p.name, x: p.x, z: p.z, y: p.y, layer: lay(p), geo: placeGeo(p), row: !p.under, blurb: p.blurb, what: p.under ? 'Underground, reached on foot' : '' })) : [];
  if(city)areas.push(...urbanSurfaceAreas(y=>lay({y})));
  const enemies = !city || !G.joined ? [] : [...postMarkers().filter(m => m.kind === 'enemy').map(m => ({ x: m.pos.x, z: m.pos.z, y: m.pos.y, layer: at(m.pos).layer, label: m.label })), ...postList().filter(q => !q.taken && q.town !== pl?.id).map(q => ({ x: q.x, z: q.z, y: q.y, layer: lay(place(q.town) || { y: q.y }), label: 'Dominion post' }))];
  const geo = { areas, conns, enemies, roads: city ? [...surfaceMap(y=>lay({y})),...(apron?.roads||[]),...metroRoadMap(y=>lay({y}))] : [], towers: city ? (x0, z0, x1, z1) => towers(chunk, CH, x0, z0, x1, z1) : null,
    doors: city ? G.places.filter(p => p.under && p.y > INDOORS && p.door).map(p => ({ x: p.door.front.x, z: p.door.front.z, y: p.door.front.y, layer: lay(p), label: p.name })) : [],
    ...surfaceChart?.geo,
    space: sp ? { ...chart?.geo, bodies: destinations.flatMap(d => d.body ? [d.body] : []) } : null,
    way: G.waypoint?.zone === G.zone ? { ...at(G.waypoint.pos), label: G.waypoint.label } : null };
  const vn = G.veh?.D?.name, here = { name: me.place?.name || (surfaceChart ? surface.name : sp ? orbit.name : P.pos.y < -250 ? 'The deep levels' : P.pos.y > 1600 ? 'Upper atmosphere' : 'Open sky'), indoors: me.indoors, planet: sp ? orbit.name : surface?.name,
    alt: sp ? '' : `Alt ${Math.round(surfaceChart ? P.pos.y : me.y - CITY_FLOOR)} m`, mode: { foot: 'On foot', fly: vn ? `Flying the ${vn}` : 'Flying', drive: vn ? `Driving the ${vn}` : 'Driving', auto: 'Autopilot' }[G.mode] || 'On foot', modeId: G.mode };
  const missionPins = view || prologue.active ? [] : missionPinsFor(at);
  const npcs = view || prologue.active ? [] : npcChartRows(currentNpcLocations(missions.npcIdentity), {
    project: p => standing(G.zone, p, placeAt(p), G.places),
    locationAt: p => {
      const site = placeAt(p);
      const deck = site?.id === ZENITH_ID && hubDistrictAt(p.y - site.cap.pos.y);
      return deck ? { name: site.name + ' · ' + deck.name } : site;
    },
    player: P.pos, zoneName: orbit?.name || surface?.name || 'Veyra', missionPins,
  });
  ui.map({ zone: G.zone, npcs, title: orbit?.chartTitle || orbit?.name || surface?.name, places: ps, here, geo, player: { x: me.x, z: me.z, y: me.y, layer: me.layer, heading: h, place: me.place?.id },
    markers: (prologue.active ? prologue.markers().map(m => ({ ...m, kind: 'story', zone: G.zone })) : local ? [local.marker?.()].filter(Boolean).map(m => ({ ...m, zone: G.zone, kind: 'job' })) : [...missions.markers(), ...(op ? [op] : [])].filter(m => m.zone === G.zone)).map((m, i, all) => { const q = at(m.pos); return { x: q.x, z: q.z, y: q.y, layer: q.layer, label: m.label, kind: shown(m.kind), objective: true, active: m.kind === 'story' || (m.kind === 'job' && !all.some(k => k.kind === 'story')) }; }),
    route: q => (G.zone==='space'&&G.mode==='foot'&&pl?.id===ZENITH_ID?zenithDirections(me,q,pl.cap.pos,pl.cap.boxes):null) || chartDirections(q) || apronDirections(me,q) || metroDirections(me,q) || surfaceDirections(me,q) || plan({ zone: G.zone, mode: G.mode, me, g, places: G.places, taxi: far, dest: { x: q.x, y: q.y ?? me.y, z: q.z, place: (q.id && place(q.id)) || (city ? placeAt(V3(q.x, q.y ?? me.y, q.z)) : null) } }),
    filter: G.mapFilter, onFilter: f => { G.mapFilter = f; saveSet(); }, travelLabel: far ? (sp ? 'Skip drive' : 'Take a sky-taxi, 40 cr') : null,
    onWaypoint: id => { const q = ps.find(k => k.id === id); G.waypoint = { zone: G.zone, pos: q.p, label: q.name, ...(q.kind==='wayfarer'?{precision:3}:{}) }; ui.toast(`Waypoint: ${q.name}`, 'info'); },
    onWaypointAt: q => { G.waypoint = { zone: G.zone, pos: V3(q.x, q.y, q.z), label: q.label }; ui.toast(`Waypoint: ${q.label}`, 'info'); },
    onTravel: async id => {
      const q = ps.find(k => k.id === id);
      if (sp) return skipTo(q.p, q.skipRadius ?? 1400, q.name, q.heading, q.arrival, q.transferPlanet, q.liveArrival);
      if (G.heat >= 1) return ui.toast('No taxi will stop for a wanted pilot', 'bad');
      if (G.credits < 40) return ui.toast('Not enough credits', 'bad');
      const destination = place(id);
      if (!destination?.spots.spawn || !await ui.fade(true, .4)) return;
      if (G.zone === 'city' && G.mode === 'foot' && P.alive && G.heat < 1 && G.credits >= 40) {
        G.credits -= 40;
        const s = destination.spots.spawn;
        placePlayer(s.x, s.y, s.z, 0);
        streamCity(P.pos, true);
        arrive(destination);
      }
      ui.fade(false, .6);
    }, onClose: () => { G.frozen = false; audio.pause(false); clearEdges(); lock(); },
    onViewPlanet: id => openMap(id ?? undefined), planets: planetRegistry(G.zone), missionPins, focusPin, ...(view || {}) });
}
function openChar(opts) { if(prologue.practiceStage==='bridgeInventory')return openHistoricalPractice('bridgeInventory');if (prologue.active || ui.isOpen() || !P.alive) return; coachDid('char'); G.frozen = true; audio.pause(true); releaseAll(); document.exitPointerLock?.(); openCharacter(() => { G.frozen = false; audio.pause(false); save(); lock(); clearEdges(); }, opts); }
function openPause() { if (ui.isOpen()) return; G.frozen = true; audio.pause(true); releaseAll(); document.exitPointerLock?.(); const back = () => { G.frozen = false; audio.pause(false); lock(); clearEdges(); }; let lit; const clutter = on => { if (!on) lit = beacon.visible; beacon.visible = on && lit; };
  const retryOpeningFlight = missions.openingFlightRetry();
  ui.pause({ onResume: back, onRetryOpeningFlight: retryOpeningFlight && (() => { back(); retryOpeningFlight(); }), onChar: prologue.active&&prologue.practiceStage!=='bridgeInventory' ? null : () => { G.frozen = false; openChar(); }, onSkipPrologue: prologue.active ? () => { back(); prologue.finish(); } : null, onRetryPrologue: prologue.active ? () => { back(); prologue.retry(); } : null, onPhoto: () => openPhoto({ camera: cam, canvas: cv, draw, relight: () => relight(0), clutter }, back), onMap: () => { G.frozen = false; openMap(); }, onMissions: prologue.active ? prologue.historicalDeck ? () => { ui.close(); G.frozen=false; openHistoricalJournal(); } : null : openMissions, onAbandon: missions.jobTitle() ? () => { missions.abandonJob(); back(); } : null, onQuit: () => { save(); location.reload(); }, onChange: saveSet }); }

// ------------------------------------------------------------ HUD feed
const foot0 = () => G.mode === 'foot' && G.zone === 'city';
const shown = k => (k === 'hush' ? 'job' : k);
const v3 = V3(), v4 = V3(), S = { markers: [], radar: { blips: [], rects: [] }, reticle: {} }; let prompted = null, hudN = 0, nearIt = null;
// What a new player has done so far this session, for the tips (js/coach.js)
const did = { walked: 0, turned: 0, ran: 0, dashed: false, at: null, yaw: 0 };
const nearKind = it => (!it || it.no ? null : /^Talk to/.test(it.t) ? 'talk' : /^(Board|Take the)/.test(it.t) ? 'board' : /^Browse/.test(it.t) ? 'shop' : it.kind === 'lift' ? 'lift' : /^Dock at /.test(it.t) ? 'dock' : /^(Land|Set down)$/.test(it.t) ? 'land' : null);
function tips(dt) {
  const foot = G.mode === 'foot';
  if (foot && P.alive) { if (did.at) { const d = Math.hypot(P.pos.x - did.at.x, P.pos.z - did.at.z); if (d < 3) { did.walked += d; if (down('boost') && d > dt * 6.5) did.ran += dt; } } did.at = (did.at || V3()).copy(P.pos); did.turned += Math.abs(angDelta(did.yaw, P.camYaw)); did.yaw = P.camYaw; if (P.dodge > 0) did.dashed = true; } else did.at = null;
  if (prologue.active || ui.isOpen() || !P.alive || G.mode === 'fly' && S.objective?.hint) return null;
  const r = rpgState();
  return coachTick(dt, { foot, city: G.zone === 'city', story: G.story, local: !!localCampaignFor(G.zone), step: missions.step(), near: foot || G.mode === 'fly' ? nearKind(nearIt) : null, far: S.dist ?? 0, flying: G.mode === 'fly', driving: G.mode === 'drive', saved: G.savedAt != null && G.time - G.savedAt < 6,
    walked: did.walked, turned: did.turned, ran: did.ran, dashed: did.dashed, gifts: G.story >= 1 || !!localCampaignFor(G.zone) && (r.inventory.length > 0 || r.xp > 0), standing: Object.values(r.standing || {}).some(v => v),
    foe: foot && G.ents.some(e => e.alive && e.kind === 'troop' && hostile(e, P) && e.pos.distanceTo(P.pos) < 30), hurt: P.hp < P.maxHp * .6, medkits: itemCount('medkit') > 0, points: r.points > 0, full: G.fullAt != null && G.time - G.fullAt < 15,
    mark: id => { const n = G.npcs[id]; if (n && !G.waypoint && n.zone === G.zone) G.waypoint = { zone: n.zone, pos: n.pos, label: n.name || id }; } }, device());
}
const heading = () => { cam.getWorldDirection(v3); return Math.atan2(-v3.x, -v3.z); };
function proj(p, o) { v4.copy(p).applyMatrix4(cam.matrixWorldInverse); const behind = v4.z > 0; const vx = v4.x, vy = v4.y; v4.applyMatrix4(cam.projectionMatrix); const W = innerWidth, H = innerHeight; let x = v4.x, y = v4.y; o.on = !behind && Math.abs(x) < .94 && Math.abs(y) < .9; if (!o.on) { let a = Math.atan2(vy, vx); if (behind && Math.hypot(vx, vy) < 1e-3) a = -Math.PI / 2; const k = Math.min(.92 / Math.max(1e-3, Math.abs(Math.cos(a))), .8 / Math.max(1e-3, Math.abs(Math.sin(a)))); x = Math.cos(a) * k; y = Math.sin(a) * k; o.angle = -a; } o.x = (x * .5 + .5) * W; o.y = (-y * .5 + .5) * H; return o; }
function hud(dt) {
  const v = G.mode === 'foot' ? null : G.veh, pl = placeHere(), W = innerWidth, H = innerHeight, h = heading(), ms = S.markers; ms.length = 0;
  const local = localCampaignFor(G.zone) && (missions.away() || localCampaignFor(G.zone)), zone = zoneFor(G.zone);
  const localJob = local?.objective?.();
  Object.assign(S, { mode: G.mode, health: P.hp, healthMax: P.maxHp, shield: v ? v.shield : 0, shieldMax: v ? v.shieldMax : 0, hull: v?.hull, hullMax: v?.hullMax, energy: v ? v.heat : P.energy, weapon: v ? null : groundWeapon().name, pack: P.pack, missiles: v?.D.missiles ? v.missiles : null, speed: v?.vel.length(), throttle: G.mode === 'drive' && v ? Math.min(1, Math.abs(v.thr) / v.D.max) : v?.thr /* the rover keeps a speed here, not a fraction */, alt: surfaceFlightAltitude(surfaceFor(G.zone), G.mode, v?.pos.y), boost: v?.boost, vehName: v?.D.name, credits: G.credits, heat: Math.ceil(G.heat), hidden: G.hidden, objective: prologue.active ? prologue.objective() : local ? null : missions.objective(), job: prologue.active ? null : local ? localJob : (missions.jobObjective() || missions.callingObjective() || orbitFor(G.zone)?.operations?.objective?.()), objectiveCls: prologue.active ? 'main' : local ? null : missions.objectiveClass(), jobCls: prologue.active ? 'side' : local ? (missions.away() ? missions.jobClass() : (localJob?.cls || 'act')) : missions.jobObjective() ? missions.jobClass() : 'side', zoneName: pl?.name || (local || orbitFor(G.zone) ? zone.name : P.pos.y < -250 ? 'The deep levels' : P.pos.y > 1600 ? 'Upper atmosphere' : 'Open sky'), heading: h, touch: inp.touch, dist: null });
  if(pl?.id===ZENITH_ID&&G.mode==='foot'){const d=hubDistrictAt(P.pos.y-pl.cap.pos.y);if(d)S.zoneName=d.name+' • Zenith';}
  const markedEntities = new Set();
  // cls names a mission class: it sets the diamond colour, and the global mission-tracking toggle hides it.
  // Only calls that pass a class (story, job, hush, local-campaign and orbital-operation objectives) are mission diamonds and
  // follow the global toggle; waypoints, enemies, the witness and post/home/work markers are navigation aids and stay.
  // Two objectives at the same spot are one diamond: the highest tier keeps it (dedupeDestinations), else the first one drawn.
  const trackingOn = missionTrackingVisible(), claimed = [];
  const mk = (p, label, kind, color, entity, importance, cls) => {
    if (cls) {
      if (!trackingOn) return;
      if (claimed.some(c => c.p.distanceToSquared(p) < 2.25)) return;
      claimed.push({ p, cls });
      color = missionColorInt(cls);
    }
    if (claimEntityMarker(markedEntities, entity, G.zone)) ms.push(proj(apparentPoint(G.zone, p, cam.position, seenAt), { label, kind, dist: p.distanceTo(P.pos), color, entity, importance }));
  };
  beacon.visible = false;
  let localObjective = null;
  if (prologue.active) { for (const m of prologue.markers()) { S.dist ??= m.pos.distanceTo(P.pos); mk(v3.copy(m.pos).setY(m.pos.y + (G.mode === 'foot' ? 1.25 : 0)).clone(), m.label, m.kind || 'story', undefined, m.entity, 'objective', 'main'); } }
  else if (local) { const m = local.marker?.(); if (m) { localObjective = m.pos; S.dist = m.pos.distanceTo(P.pos); mk(v3.set(m.pos.x, m.pos.y + (G.mode === 'foot' ? 2.2 : 0), m.pos.z).clone(), m.label, 'job', undefined, undefined, 'objective', missions.away() ? missions.jobClass() : 'act'); } }
  else for (const m of dedupeDestinations(missions.markers())) { if (!m?.pos) continue; if (m.zone === G.zone) { if (m.kind === 'story' || S.dist == null) S.dist = m.pos.distanceTo(P.pos); mk(v3.copy(m.pos).setY(m.pos.y + (G.mode === 'foot' ? 2.2 : 0)).clone(), m.label, shown(m.kind), undefined, m.entity?.alive&&!m.entity.removed&&m.entity.zone===G.zone?m.entity:undefined, 'objective', m.cls); if (m.kind === 'story' && G.mode !== 'foot' && G.zone === 'city') { beacon.visible = true; beacon.position.copy(m.pos); beacon.scale.set(6, 14, 6); } } else if (G.zone === 'city') mk(V3(P.pos.x, P.pos.y + 4000, P.pos.z - 900), G.mode === 'foot' ? 'Orbit: take your ship up' : 'Climb to orbit', shown(m.kind), undefined, undefined, 'objective', m.cls); else mk(G.zone !== 'space' && orbitFor(G.zone) ? surfaceFor('city').celestial.position : V3(P.pos.x * .8, -4500, P.pos.z * .8 - 300), G.zone === 'space' ? 'Descend to Veyra' : 'Skip to Veyra orbit', shown(m.kind), undefined, undefined, 'objective', m.cls); }
  if (foot0() && G.witness) mk(v3.set(G.witness.q.x, G.witness.q.y + 2.4, G.witness.q.z).clone(), 'Witness', 'enemy', undefined, undefined, 'objective');
  for (const m of prologue.active ? [] : [...postMarkers(), ...homeMarkers(), ...workMarkers()]) mk(v3.copy(m.pos).setY(m.pos.y + 3).clone(), m.label, m.kind);
  if (G.waypoint?.zone === G.zone) {
    const local=pl?.id===ZENITH_ID&&G.mode==='foot'&&zenithContains(G.waypoint.pos);
    const route=local&&hubRoutePoint(P.pos.y-pl.cap.pos.y,G.waypoint.pos.y-pl.cap.pos.y,P.pos.clone().sub(pl.cap.pos).toArray());
    if(route)mk(zenithPoint(route.point),route.label,'way',undefined,undefined,'waypoint');
    else if(G.waypoint.pos.distanceTo(P.pos)<(G.waypoint.precision??(local?3:150)))G.waypoint=null;
    else mk(G.waypoint.pos,G.waypoint.label,'way',undefined,undefined,'waypoint');
  }
  if (G.mode === 'fly' && !local && !prologue.active) { if (G.zone === 'city') { if (!(G.story === 0 && G.hulk)) for (const p of G.places) if (p.zone === 'city' && p !== pl && !p.under) { const d = p.pos.distanceTo(P.pos); if (d < 5000) mk(p.pos, p.name, 'place'); } } else for (const c of Object.values(orbitFor(G.zone)?.capitals?.() || {})) { if (c.alive && (c.at || c.pos).distanceTo(P.pos) > 1300 && c.type !== 'relay') mk(c.at || c.pos, c.name, c.faction === 'dominion' ? 'enemy' : c.faction === 'kindling' ? 'ally' : 'place'); } }
  if (G.mode === 'fly' && local && surfaceFor(G.zone) && !prologue.active) {
    for (const p of scenicRegions(G.places, G.zone, P.pos, pl, localObjective, G.waypoint?.zone === G.zone ? G.waypoint.pos : null)) mk(p.pos, p.name, 'place');
  }
  if (G.mode === 'foot') { const s = myShip(); const at = s && (deck.aboard && deck.carries(s) ? s.group.position : s.pos); if (s && s.zone === G.zone && !calling && at.distanceTo(P.pos) > 14 && at.distanceTo(P.pos) < 500 && !ms.some(m => /ship/i.test(m.label))) mk(at, s.D.name, 'way'); }
  if (G.mode === 'foot' && G.zone === 'city') for (const hd of liftMarks(G.handles, pl, placeAt)) mk(v3.copy(hd.pos).setY(hd.pos.y + 2.4).clone(), hd.label, 'lift', hd.lift);
  for (const e of G.ents) if (e.alive && (!prologue.active || e.prologue) && ms.length < 26 && (e.kind === 'troop' ? e.alert && hostile(e, P) && e.pos.distanceTo(P.pos) < 80 : e.kind === 'ship' && G.mode !== 'foot' && e !== G.target && e.faction !== 'civil' && e.pos.distanceTo(P.pos) < 2600)) mk(e.pos, '', hostile(e, P) ? 'enemy' : 'ally', undefined, e);
  const op = !prologue.active && (fleetMark() || orbitFor(G.zone)?.operations?.marker());
  if (!prologue.active && op) {
    if (!S.job) S.job = { title: op.title, text: op.label };
    if (op.pos) mk(v3.copy(op.pos).setY(op.pos.y + (G.mode === 'foot' ? 2.2 : 0)).clone(), op.label, 'job', undefined, undefined, 'objective', 'side');
  }
  const mark = aboard() && deckMap.marker();
  if (mark) mk(deck.toWorld(v3.set(mark.x, mark.y, mark.z)).clone(), mark.label, 'way');
  const R = S.reticle; R.on = P.alive && (G.mode === 'foot' ? P.aim > .1 || true : G.mode === 'fly' && !!v.D.guns.length); R.hit = G.hitT > 0; R.spread = G.mode === 'foot' ? 4 + (1 - P.aim) * 8 : 2; R.stick = null;
  if (G.mode === 'fly' && v) { aimDir(v3).multiplyScalar(700).add(v.pos); const q = proj(v3, {}); R.x = q.x; R.y = q.y; if (!inp.touch) { const c = proj(v3.set(0, 0, -700).applyQuaternion(v.q).add(v.pos), {}); R.stick = { x: c.x, y: c.y }; } } else { R.x = W / 2; R.y = H / 2; }
  const T = G.target; if (T && (!T.alive || T.removed || T.zone !== G.zone || T.pos.distanceTo(P.pos) > 6500)) G.target = null; if (G.mode === 'fly' && G.target) { const q = proj(T.pos, {}); S.target = { ...q, name: T.name, hull: T.hull / T.hullMax, shield: T.shieldMax ? T.shield / T.shieldMax : 0, lock: G.lock || 0, dist: T.pos.distanceTo(P.pos), hostile: hostile(T, P) }; const l = q.on && v.D.guns.length && S.target.dist < 1500 ? proj(leadPoint(T, v3), {}) : null; S.lead = l?.on ? l : null; if (!q.on) { const existing=ms.find(m=>m.entity===T); if(existing){existing.importance='target';existing.label=T.name;} else if(claimEntityMarker(markedEntities,T,G.zone))ms.push({...q,label:T.name,dist:S.target.dist,kind:hostile(T,P)?'enemy':'ally',importance:'target'}); } } else S.target = S.lead = null;
  const coached = tips(dt); S.tip = prologue.active ? prologue.tip() : coached;
  const walking = aboard(); S.deck = walking ? deckMap.frame(onDeck(), h - deck.heading) : null; document.body.classList.toggle('aboard', walking);
  if (hudN++ % 3 === 0) radar(deck.aboard && !deck.free ? h - deck.heading : h, pl); S.glass = cockpitGlass(); updateCockpit(dt, S); ui.hud(S); flightSystems(ui.isOpen() ? null : flightState(), flightSystem);
}
// The action being fought, while you are away from the wheel.
function fleetMark() { const o = G.mode === 'fly' && fleet.objective(); return o ? { title: o.title, label: o.text, pos: o.pos } : null; }
function radar(h, pl) {
  const foot = G.mode === 'foot', presentation = orbitPresentation(G.zone, foot), range = presentation.radarRange, B = S.radar.blips, K = S.radar.rects, c = Math.cos(h), s = Math.sin(h), p = onDeck(); B.length = K.length = 0; S.radar.range = range;
  // structures: collision boxes near the player become footprints, kept in world axes (the radar rotates them)
  const sR = presentation.structureRange, sy = presentation.verticalRange;
  for (const b of solid(p.x, p.y, p.z, sR, sy)) {
    if (K.length >= 220) break;
    const w = b.x1 - b.x0, d = b.z1 - b.z0;
    if (w > range * 2.5 || d > range * 2.5 || (foot ? w < .5 && d < .5 : w < 10 && d < 10)) continue;
    const t = b.y1 - p.y + (foot ? 1.7 : 0); // height of the box top over the player's feet (over the ship when flying)
    if (foot && t < .35) continue; // the floor itself, kerbs
    K.push([(b.x0 - p.x) / range, (b.z0 - p.z) / range, w / range, d / range, foot ? (t > 2.4 ? 2 : t > 1.1 ? 1 : 0) : (t > 25 ? 2 : t > -60 ? 1 : 0)]);
  }
  const add = (at, kind) => { const q = kind === 'npc' ? at : apparentPoint(G.zone, at, P.pos, seenAt), dx = (q.x - p.x) / range, dz = (q.z - p.z) / range, x = dx * c - dz * s, y = -(dx * s + dz * c) * -1; const L = Math.hypot(x, y); B.push({ x: L > .96 ? x / L * .96 : x, y: -(L > .96 ? y / L * .96 : y), kind }); };
  if (foot && active) for (let i = 0; i < active.people.length; i += 1) { const q = active.people[i]; if (!q.down && !q.in && Math.hypot(q.x - p.x, q.z - p.z) < range) add(q, 'civil'); }
  if (foot && !prologue.active && !S.deck) for (const q of localNpcRadar(p, range, missions.npcIdentity)) add(q.pos, 'npc');
  const radarEntities = new Set();
  for (const e of G.ents) if (e.alive && (!prologue.active || e.prologue) && e.pos.distanceTo(p) < range * 1.1 && claimEntityMarker(radarEntities, e, G.zone)) add(e.pos, e.faction === 'civil' ? 'civil' : hostile(e, P) ? 'enemy' : 'ally'); for (const m of prologue.active ? prologue.markers() : missions.markers()) if (m?.pos && (prologue.active || m.zone === G.zone) && claimEntityMarker(radarEntities, m.entity, G.zone)) add(m.pos, shown(m.kind || 'story')); const localMarker = !prologue.active && localCampaignFor(G.zone) && (missions.away() || localCampaignFor(G.zone)).marker?.(); if (localMarker) add(localMarker.pos, 'job'); for (const m of prologue.active ? [] : postMarkers()) add(m.pos, m.kind);
  if (G.waypoint?.zone === G.zone) add(G.waypoint.pos, 'way');
}
// ------------------------------------------------------------ loop
let last = 0, playing = false, musicT = 0, tcam = 0, musPlace, musNext, musHeld = 0;
document.addEventListener('visibilitychange', () => { last = 0; view.relax(); });
function musicTick(dt) {
  if ((musicT -= dt) > 0) return; musicT = 1; const foes = G.ents.filter(e => e.alive && hostile(e, P) && (e.kind === 'troop' ? e.alert : e.ai?.tgt === P || e.kind === 'ship') && e.pos.distanceTo(P.pos) < (G.mode === 'foot' ? 60 : 1500)).length; if (foes) G.fight = 6; else G.fight = (G.fight || 0) - 1;
  // a district has to hold for a few seconds before its theme takes over, so flying across one does not flap
  const here = placeAt(P.pos)?.id; if (here !== musNext) { musNext = here; musHeld = 0; } if (++musHeld >= 3 || musPlace === undefined) musPlace = here;
  audio.music(G.fight > 0 ? 'combat' : 'calm', { place: G.freeHere && ['court', 'ward'].includes(musPlace) ? 'free' : musPlace }); audio.tension(G.heat / 5 + foes * .15);
}
function lampTick() { const pl = active || placeHere(), at = onDeck(); let L = []; if (pl?.lamps) L = pl.lamps.filter(l => l[4] === undefined || Math.abs(at.y - l[4]) < 6).map(l => [Math.hypot(l[0] - at.x, l[1] - at.y, l[2] - at.z), l]).sort((a, b) => a[0] - b[0]); const k = pl?.floor ? 2.4 : pl?.cap || pl?.under ? 1 : .35 + .65 * env.night.value; lamps.forEach((l, i) => { const q = L[i]; if (!q || q[0] > 70 || deck.free) { l.intensity = 0; return; } l.position.set(q[1][0], pl.id===ZENITH_ID?q[1][1]:Math.max(q[1][1], pl.y + 4.4), q[1][2]); if (deck.aboard) deck.toWorld(l.position); l.color.set(q[1][3] || 0xffc48a); l.intensity = (pl.cap ? 170 : 26) * k * clamp((70 - q[0]) / 25, 0, 1); l.distance = pl.cap ? 75 : 30; }); }
// city only: district detail (700 m) and signs (1100 m) from each place's centre; parked craft beyond 900 m. Cockpit hiding is G.veh, which is skipped.
// Detail is hidden a little farther out than it is shown, so standing on the line cannot make it blink.
const within = (o, d, reach) => d < (o.visible ? reach * 1.06 : reach);
function farTick() {
  if (G.zone !== 'city') return; const c = cam.position;
  for (const pl of G.places) {
    if (pl.zone !== 'city' || !pl.group?.userData.far) continue;
    const d = pl.pos.distanceTo(c), det = pl.group.userData.detail;
    for (const m of pl.group.userData.far) {
      const show=within(m,d,m===det?700:1100);
      if(show&&m===det)ensureCityDetailVisible(m);
      m.visible=show;
    }
  }
  for (const v of G.vehicles) if (v.zone === 'city' && v !== G.veh) v.group.visible = within(v.group, v.pos.distanceTo(c), 900);
  const airborne=G.mode==='auto'||G.mode==='fly',v=G.veh;
  tickCityDetailMemory(c,{
    ground:G.mode==='foot'||G.mode==='drive',
    speed:(v?.vel??P.vel).length(),
    flightBoost:airborne?v?.D.boost??0:0,
    thermal:G.quality===0&&playing&&!prologue.active&&!campaignFilm.active&&!G.frozen,
  });
}
let wasOpen = false;
export function step(dt) {
  if (campaignFilm.active) { campaignFilm.update(dt,cam.aspect,reduceSceneMotion.matches); return; }
  G.time += dt; G.dt = dt;
  if (preludeFilm) { updatePreludeFilm(dt); return; }
  const title = G.mode === 'title';
  if (title) { tcam += dt * .02; const h = place('halden'); const a = 2.2 + Math.sin(tcam * 2) * .35; cam.position.set(h.x + Math.cos(a) * 290, h.y + 92 + Math.sin(tcam * 3) * 14, h.z + Math.sin(a) * 290); if (cam.near !== 1) { cam.near = 1; cam.updateProjectionMatrix(); } cam.lookAt(h.x + 60, h.y + 45, h.z - 40); P.pos.copy(cam.position); }
  else {
    pollInput(dt, G.mode === 'fly', capitalHelm.active); const open = ui.isOpen(); if (wasOpen && !open) lock(); wasOpen = open; G.safe = open; if (open) { inp.x = inp.y = inp.lx = inp.ly = 0; clearEdges(); }
    if (prologue.active && G.crossing) clearEdges();
    if (hit('menu')) return openPause(); if (hit('map')) return capitalHelm.active ? openCapitalNavigation() : openMap(); if (hit('char')) return openChar(); if (hit('deck') && (aboard()||prologue.historicalDeck)) return openDeckPlan(); if (!prologue.active && !capitalHelm.active) { if (hit('call')) callShip(); quickTick(hit('quick'), hit('quick2'), hit('quick3')); }
    // At a capital's helm the pilot's body stays put; only the ship and camera move.
    const localBerth=deck.berth?.pl;
    deck.aboard = !!localBerth&&localBerth.zone===G.zone&&(G.mode==='foot'?(capitalHelm.active||inside(localBerth,P.body.p)||inside(localBerth,P.pos)):G.mode==='auto'&&deck.riding);
    if (G.mode === 'foot') deck.riding = false;
    if (!open || !capitalHelm.active) capitalHelm.step(dt);
    G.sheltered = deck.aboard;
    if (hit('fleet') && !open) {
      if (waterline.openPilotOrders()) return;
      if (fleetOrders.ready()) return fleetOrders.open();
    }
    if (capitalHelm.active) { seatCapitalPlayer(currentCaptainPose(), dt); if (!open) { fleetPanel.keys(hit); deck.world(() => { battleTick(dt); waterline.tickFlagship(dt); }); if (!prologue.active) musicTick(dt); } }
    else {
    updatePlayer(dt); metroRide(); updateApronTransit(P.pos); updateCityTransport(P.pos, dt); updateHaldenActivity(P.pos, dt); callTick(dt); const spent = tickBuffs(dt); if (spent) { applyStats(); ui.toast(`Worn off: ${spent}`, 'info'); }
    const shown=nearIt,it = P.alive && !open ? (prologue.active ? prologue.interaction() : interaction()) : null, tx = it ? (it.no ? it.t : (inp.touch ? '' : 'E ') + it.t) : null; if (tx !== prompted) { prompted = tx; ui.prompt(tx); } nearIt = it;
    if (hit('act') && P.alive && !open) { const action=prologue.active?it:displayedInteraction(shown,it); if(action?.f){audio.sfx('ui'); const k=nearKind(action); if(k&&!prologue.active)coachDid(k); action.f();} }
    if (campaignFilm.active) return;
    for (const r of rings) if (!r.done) { const m = r.m[r.next]; if (m && m.position.distanceTo(P.pos) < 24) { m.visible = false; flash(m.position, 20, 0xffc070, .4, true); audio.sfx('ring'); r.next++; if (r.next >= r.m.length) r.done = true; else r.m[r.next].material = ringM; } }
    if (!prologue.active) updateDeadWeight(dt);
    deck.world(() => battleTick(open ? 0 : dt, dt));
    if (prologue.active) prologue.update(dt);
    else { updateSignatures(dt); updateCompanions(dt); missions.update(dt); if (campaignFilm.active) return; updateFinds(); updateLoose(dt); updateWildlife(dt); updateLiberation(dt); updateStorefronts(cam.position, dt); updateSafehouses(dt); updateInteriors(dt); updateTowers(dt); ambient(dt); }
    // The prologue uses ship, combat and wind effects, without a new score.
    if (!prologue.active) musicTick(dt);
    }
  }
  const helmed = capitalHelm.view(cam); if (!helmed) camera(dt); else helmPanel.paint(capitalHelm.readout()); updateCrowd(helmed && deck.free ? helmEye : P.pos, dt); deck.drawCraft();
  deck.world(() => surroundings(dt, title));
}
// Ships of the line move first, so that everything smaller aims at where they are.
function battleTick(dt, real = dt) { if (!prologue.active) fleet.update(dt, G.crossing || G.skip); updateCombat(real); }
// Everything outside the deck: the world round the camera, its light and the readouts drawn over it.
function surroundings(dt, title) {
  cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
  if (G.zone === 'city') { haldenSanctuary?.update(title?0:dt,cam.position); publicExhibition?.update(dt,cam.position); updateMetro(cam.position, dt); updateSurfaceRoads(cam.position); streamCity(cam.position); updateTraffic(cam.position, dt); updateAloft(cam.position, dt); updateSilt(cam.position, dt); updateDeeps(cam.position, dt); updateDeepLevels(cam.position, dt); updateFootings(cam.position, title ? 0 : dt); updateOdessaWorkshop(cam.position, dt, title || reduceSceneMotion.matches); updateTrials(); } else {const walking=syncWalkingPresentation();orbitFor(G.zone)?.update?.(dt, cam.position,walking?{capitals:{[CAPITAL_BERTH]:ownedCapital.berth.cap},belt:false}:undefined);if(G.zone!=='space'){const berth=ownedCapital.berth;fleetDetail.update(berth?.pl.zone===G.zone?{[CAPITAL_BERTH]:berth.cap}:{},cam.position);}}
  wayfarer.update(P.pos,!title&&!prologue.active);
  if(!title&&!prologue.active)haldenSanctuary?.routeUpdate();
  localCampaignFor(G.zone)?.update?.(title ? 0 : dt, cam.position);
  if (campaignFilm.active) return;
  if (!prologue.active) updateJourney();
  updateWeather(cam,P.vel,dt,walkingPresentation?run=>walkingView.draw(walkingViewContext(),run):null); updateFx(dt); farTick();
  relight(title ? 0 : dt);
  for (const p of G.places) if (p.cap) { const on = G.zone === p.zone && G.mode === 'foot' && inside(p, onDeck()); if (p.sh !== on) { p.sh = on; for (const o of [p.cap.fore, p.cap.aft]) o.traverse(m => { if (m.isMesh) m.castShadow = on&&!m.userData.noShadow; }); } }
  if (!title && !prologue.active) updateWork(dt, cam.position);
  updateWorldScreens(dt, G.mode === 'foot' ? P.pos : cam.position, { onFoot: G.mode === 'foot' && P.alive, quiet: title || prologue.active, aboard: deckScreens() });
  for (const v of G.vehicles) for (const f of v.flames) f.visible = f.scale.z > .01;   // an engine at rest costs no draw
  if (!title) { hud(dt); fleetPanel.paint(!prologue.active); if (playing && !prologue.active && G.time % 2 < dt) syncContracts(); }
}
// Sky, fog, exposure and the sun for the camera and the hour as they are now; photo mode calls it while the world is frozen
function relight(dt = 0) {
  if(!syncWalkingPresentation())celestialView.update(G.zone, G.skip); // only live orbital presentation needs remote discs
  fxRoot.userData.h.value = renderer.domElement.height / 2 / Math.tan(cam.fov * Math.PI / 360); lampTick();
  let ex;
  env.plain = !view.cine; // no finishing pass: worlds add the light it would have lifted
  studioLight();
  const localLight = zoneFor(G.zone)?.relight;
  if (localLight) renderer.toneMappingExposure = localLight(env, lights, scene, env.plain);
  else { ex = updateSky(lights, cam.position, dt, G.zone === 'city' ? indoors()?.viewAlt ?? cam.position.y : 9999); renderer.toneMappingExposure = ex; scene.fog.color.copy(env.fogCol); scene.fog.density = orbitFor(G.zone) ? 0 : .00043 * (1 + .5 * smooth(-100, -500, cam.position.y)) * (1 + .7 * env.rain) * air.density * air.thin; scene.environmentIntensity = orbitFor(G.zone) ? .3 : .34 + .2 * (1 - env.night.value); }
  placeSunShadow(lights.sun, P.pos, lights.dir, 210);
  footAir(lights, renderer, scene, cam); indoorLight(lights, renderer, scene); if (indoors() || (G.mode === 'foot' && orbitFor(G.zone))) studioLight(); // a hangar bay is a lit room, not open sky
}
const sunC = new THREE.Color();
const draw = () => {
  // The original transition is already black. Avoid submitting invisible
  // orbital geometry while the archive yields; gameplay step/timers continue.
  // A cancelled or partially transparent fade always draws as before.
  if (cityRestoreCover && G.crossing) {
    const cover = document.querySelector('.fade');
    if (cover?.classList.contains('on') && Number(getComputedStyle(cover).opacity) >= .999) return;
  }
  return deck.world(drawScene);
};
function drawScene() {
  syncWalkingPresentation(); // restore live presentation even during a modal/cinematic draw transition
  // Compact city LOD is tied to the actual render camera, including aerial
  // and cinematic views; do not change simulation or original hulls.
  if(G.zone==='city'&&!preludeFilm)applyCompactCityLOD({places:G.places,vehicles:G.vehicles,vehicle:G.veh,eye:cam.position,quality:G.quality,height:renderer.domElement.clientHeight||innerHeight,fov:cam.fov});
  // Direct camera/Continue recovery must never submit a dormant attribute.
  if(G.zone==='city'&&!preludeFilm)ensureCityDetailsDrawn();
  ownedCapital.updateDetail(cam.position, G.quality);
  orbitInteriors.update(G.places, G.zone, cam.position);
  renderer.info.reset();
  if (campaignFilm.active) {
    const shot = campaignFilm.update(0,cam.aspect,reduceSceneMotion.matches);
    if (shot) { prepareHaldenShadows(); renderer.render(scene,shot); return; }
  }
  if (preludeFilm) {
    if(!preludeFilm.shot){renderer.clear();return;}
    updatePreludeFilm(0); // refresh projection on orientation/viewport change
    const exposure = renderer.toneMappingExposure, finish=surfaceFinish.amount.value;
    renderer.toneMappingExposure = 1.12;
    // The approved historical cinematic compositions keep their exact authored
    // materials even when their rigid assets are also used in the live world.
    surfaceFinish.amount.value=0;
    try{renderer.render(preludeFilm.scene, preludeFilm.camera);}
    finally{surfaceFinish.amount.value=finish;renderer.toneMappingExposure=exposure;}
    return;
  }
  if (view.cine) { const sp = !!orbitFor(G.zone), v = G.mode === 'fly' ? G.veh : null, day = smooth(-.08, .1, env.sunDir.value.y), low = 1 - .6 * smooth(.2, .7, env.sunDir.value.y); sunC.copy(lights.sun.color).multiplyScalar(sp ? .8 : day * low);
    view.cine.aim(cam, indoorPost({ sun: env.sunDir.value, sunCol: sunC, fogCol: scene.fog.color, haze: sp ? 0 : 1, shaft: sp ? 0 : .9, night: sp ? 0 : env.night.value, wet: Math.max(env.wet, sp ? 0 : env.night.value * .3 * air.reflect), rain: env.rain, time: G.time % 1000, speed: v && down('boost') && v.boost > 0 ? Math.min(1, v.vel.length() / 260) : 0 })); }
  prepareHaldenShadows();
  orbitInteriors.render(G.places, G.zone, G.mode, cam, () => walkingView.draw(walkingViewContext(),()=>bridgeView.draw(deck.berth, deck.aboard && !deck.free, [P.rig.parent === scene ? P.rig : null], () => view.draw())));
}
function frame(t) {
  requestAnimationFrame(frame);
  const elapsed = last ? Math.max(.001, (t - last) / 1000) : .016;
  last = t;
  const dt = Math.min(elapsed, .05); // physics remains bounded exactly as before
  if (document.hidden || ui.covered()) { gameplayMetrics.frame(0,false); view.relax(); return; }
  if (!G.frozen || campaignFilm.active) step(dt); draw();
  if (gameplayMetrics.active) gameplayMetrics.frame(elapsed*1000, playing && !G.frozen && P.alive && !ui.isOpen() && !campaignFilm.active && !preludeFilm && !G.crossing && !G.skip && ['foot','fly','drive'].includes(G.mode));
  const lowered = view.observe(elapsed, {
    eligible: !G.frozen && !campaignFilm.active && !preludeFilm && !G.crossing && !G.skip, playing,
  });
  if (lowered) ui.toast('Shader detail lowered to keep things smooth', 'info');
}
let startingCampaign = false;
function begin(fresh, n, withPrologue = false) {
  if (startingCampaign) return;
  const nextSlot = n === 1 || n === 2 || n === 3 ? n : fresh ? disk.free() || disk.last() : disk.recent() || disk.last();
  const testStart = fresh && fleetTesting;
  const s = testStart ? fleetPlaytestStart() : !fresh && disk.read(nextSlot), sceneCheckpoint = prologueCheckpoint(s) || (fresh && withPrologue ? 'briefing' : null);
  // Warm Kharuun behind the briefing, but only block a checkpoint that
  // actually places the pilot on its surface. Orbit and film are independent.
  if (sceneCheckpoint === 'briefing') void zones.prepare('kharuun');
  const zone = sceneCheckpoint ? prologueRequiredZone(sceneCheckpoint) : s && savedPlace(G.places, s.last, s.lastZone)?.zone;
  audio.init(); audio.setVolume(G.volume);
  const start = () => beginPrepared(nextSlot, s, sceneCheckpoint, fresh && withPrologue, testStart, fresh && !fleetTesting);
  if (!zone) return start();
  startingCampaign = true;
  // Once the save is unpacked, only a fresh page clears it from the game. It
  // is sealed first, so a half-restored state never reaches the disk.
  const failed = () => { if (playing) { sealed = true; setTimeout(() => location.reload(), 1200); } else showTitle(); };
  const started = zones.whenReady(zone, start, { failed });
  if (started?.then) ui.toast(`Loading ${zoneFor(zone)?.name ?? zone}`, 'info');
  if (typeof started?.finally !== 'function') { startingCampaign = false; return started; }
  return started.finally(() => { startingCampaign = false; });
}
function beginPrepared(nextSlot, s, sceneCheckpoint, newPrologue, testStart, freshOrdinary) {
  campaignFilm.cancel();wayfarer.clear();
  releaseApronTransit(); releaseCityTransport(); releaseHaldenActivity();
  slot = nextSlot;
  disk.setLast(slot); disk.keep(slot);
  if (s) { unstow(s, CAP, e => itemDef(e?.id)?.kind !== 'quest'); for (const k of FIELDS) if (s[k] != null) G[k] = s[k]; env.t = s.t ?? .19; } else env.t = .19;
  prepareStartingCredits(G.flags, freshOrdinary);
  rpgFromSave(s ? s.rpgx : undefined); commerce.clean(G.flags); applyCoat();
  if (G.flags.won) { caps.meridian.alive = false; caps.meridian.group.visible = false; }
  playing = true;
  gameplayMetrics.begin(!fleetTesting && G.anonymousMetrics === true,initialLoadingMs);
  if (sceneCheckpoint) {
    if (newPrologue) gameplayMetrics.mission('start','prologue');
    G.last = 'halden'; G.lastZone = 'city';
    // Keep the baseline independent of the live objects that combat mutates.
    preludeBase = structuredClone(campaignSnapshot());
    dressHero(PROLOGUE_PILOT_LOOK);
    prologue.start(sceneCheckpoint);
    // The opening/closing cinematic owns mouse, touch and keyboard focus.
    // Only gameplay may request pointer lock; launch already hands it back.
    if (G.mode !== 'cine') lock();
    releaseAll(); ui.fade(true, 0); ui.fade(false, 1.6);
    document.getElementById('hud').hidden = false;
    return;
  }
  startCampaign(s);
  if (testStart) save();
}
function startCampaign(s, afterPrologue = false) {
  G.mode = 'foot'; G.lastZone = s?.lastZone || (afterPrologue ? 'city' : undefined);
  spawnAt(G.last, G.lastZone); veteran(); resetCoach();
  Object.assign(did, { walked: 0, turned: 0, ran: 0, dashed: false, at: null, yaw: P.camYaw });
  G.fullAt = G.savedAt = null; missions.start(s ? s.step : 0, s || undefined);
  if (s && s.heat > 0 && G.zone === 'city' && !missions.fighting()) resumeHeat(s.heat);
  syncContracts(); if (!s) save(); lock(); releaseAll(); ui.fade(true, 0); ui.fade(false, 1.6);
  if (!s) {
    // The opening address belongs to Halden, not to a late timer following a
    // traveller or a new campaign. Preserve the normal opening on location.
    const openingFlags=G.flags;
    const stillAtHalden=()=>playing&&!prologue.active&&G.flags===openingFlags&&G.zone==='city'&&G.mode==='foot'&&placeAt(P.pos)?.id==='halden';
    setTimeout(() => { if(stillAtHalden())ui.banner('Halden Terrace', afterPrologue ? 'Years later · You are now Carnivorous, pilot' : 'Carnivorous, pilot. The name came with the papers.'); }, 900);
    setTimeout(() => { if(stillAtHalden()&&G.story===0)ui.radio(ADDRESS.who, ADDRESS.open); }, 5200);
  }
  document.getElementById('hud').hidden = false;
}
// Drop walk links that run through props, so people and troopers do not push against them
function prunePaths() {
  const A = V3(), B = V3(); for (const pl of G.places) { if (pl.zone !== 'city') continue; pl.links = pl.links.map((l, i) => { const p = pl.nodes[i], ok = l.filter(k => { const q = pl.nodes[k]; return Math.abs(q[1] - p[1]) > .5 || [-.45, 0, .45].every(o => { const L = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, x = -(q[2] - p[2]) / L * o, z = (q[0] - p[0]) / L * o; return lineClear(A.set(p[0] + x, p[1] + .55, p[2] + z), B.set(q[0] + x, q[1] + .55, q[2] + z)); }); }); return ok.length ? ok : l; }); }
}
async function boot() {
  ui.init({ onChange: saveSet, saves }); disk.migrate(); slot = disk.recent() || disk.last(); initCrowd(scene); initPlayer(cam, scene); P.rig.visible = false; await buildPlaces(); initApronTransit(place('anchorage')); initHaldenActivity(place('halden')); initPierWalk(place('pier')); prunePaths(); initFinds(); parked(); initHangar(); initWorldScreens({ missions: missionModel, ship: myShip, open: readBoard }); initLiberation(); initSafehouses(); initLift(); initFootLifts(); initDeepLevels(); initOdessaWorkshop(); initInteriors(); initTowers(); initLoose(); initStorefronts(id => G.api.shop(id)); initOrbitMarket(); initZenith(); bootMsg('Lighting windows'); await rest();
  G._q = G.quality; view.rebuild(); initInput(cv, () => playing && !G.frozen && !ui.isOpen(), () => capitalHelm.active); env.t = .235;
  // The title camera is not Halden's spawn cell. Set it first and complete
  // its real streamed view before exposing Begin Story; otherwise the initial
  // city generator commits a large second batch during the visible title loop.
  step(.016); streamCity(cam.position, true);
  // Wait for the initial programs when parallel compilation is supported.
  // Keep boot bounded even if a driver never reports program readiness.
  let compileDeadline;
  await Promise.race([renderer.compileAsync(scene, cam), new Promise(resolve => { compileDeadline = setTimeout(resolve, 5000); })])
    .finally(() => clearTimeout(compileDeadline));
  draw();
  view.seed(await awaitInitialGpuFrame(renderer.getContext()));
  showTitle(); ui.hud({ mode: 'title' }); flightSystems(null);
  initialLoadingMs = performance.now() - bootStarted;
  document.getElementById('boot')?.remove();
  window.claude?.hot?.snapshot?.(() => { if (playing) save(); return {}; }); requestAnimationFrame(frame);
}
window.VB = { capitalWalkingView:()=>walkingView.stats(), wayfarerLocations:()=>wayfarer.rows(), configureGraphics: view.configure, graphicsResources: () => graphicsResources(renderer, scene, view.composer), sampleGraphicsFrame: options => sampleGraphicsFrame(renderer, view.composer, draw, options), remake: view.rebuild, enter, ui, G, P, step, draw, caps, begin, spawnAt, env, setZone: zones.request, renderer, cam, missions, prologue, scene, size: view.resize, get preludeVisual(){return preludeFilm?{shot:preludeFilm.shot??null,exteriorMounted:preludeFilm.exteriorMounted,interiorMounted:preludeFilm.interiorMounted,captainMounted:preludeFilm.captainMounted,captainLoaded:preludeFilm.captainLoaded,escortCount:preludeFilm.escortCount}:null;}, setScale: view.setScale };
boot().catch(e => { bootMsg('Something broke while loading: ' + e.message); throw e; });
