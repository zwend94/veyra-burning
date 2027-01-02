// Dependency-aware conservative risk selection for the exact merge tree.
// Unknown or shared code escalates rather than silently losing coverage.
const { execFileSync } = require('node:child_process');
const { appendFileSync } = require('node:fs');
const areas = {
  access: ['world-access-','planet-world-access-'],
  galactic: [],
  content: [],
  forge: [],
  territory: ['territory','liberation','saves'],
  civicBulletin: ['halden-public-bulletin-'],
  wildlife: ['corpse-loot-','wildlife','planetary-wildlife-','wildlife-studies-','planet-travel'],
  ambient: ['npc-ambient-desktop','npc-ambient-phone'],
  ui: ['blade-gesture-','flight-systems-','primary-fire','touchfly','cockpit-', 'live-displays-', 'faction-work-journal-', 'touch-pulse-charge', 'wayfarer-terminal-', 'wayfarer-hierarchy-', 'wayfarer-services-save-', 'wayfarer-capital-exercises-', 'wayfarer-travel-exercises-', 'wayfarer-fleet-exercises-', 'player-intelligence-desktop', 'player-intelligence-phone', 'mobile-ux-', 'mobile-flight-layout', 'flight-vector-', 'onboarding-phone', 'onboarding-phone-wide'],
  travel: ['chandra-seven-tram-','pelagic-planter-','ashwater-ladle-','kharuun-cistern-','wayfarer-travel-exercises-','zone-recovery','orbit-interiors','veyra-orbital-expansion-','veyra-orbital-views-','planet-travel', 'zenith-commercial', 'zenith-express-', 'zenith-pavilions-', 'zenith-visual-', 'zenith-exterior-', 'chandra-travel', 'chandra-touch','chandra-seven-browser','chandra-seven-browser-touch', 'chandra-towns-browser','chandra-towns-browser-touch','chandra-parcel-cancel-','chandra-story-browser-','chandra-story-budget-', 'elyndra-harbour-', 'elyndra-desktop', 'elyndra-phone', 'elyndra-second-tally-', 'habes-browser', 'corrowmere-browser', 'habes-first-petition-', 'orbital-discovery-depth-','kharuun-copper-interior-', 'kharuun-waterline-hadda-', 'kharuun-waterline-flagship-', 'kharuun-waterline-screen-', 'kharuun-waterline-outcomes-', 'kharuun-waterline-air-support-', 'kharuun-waterline-departure', 'kharuun-waterline-armor', 'kharuun-waterline-capital-', 'kharuun-waterline-air-', 'kharuun-waterline-return-', 'kharuun-waterline-orbit-play-', 'kharuun-waterline-full-', 'kharuun-waterline-grand-', 'kharuun-waterline-independent-', 'kharuun-waterline-render-visual-'],
  city: ['halden-compass-fidelity-','odessa-workshop','odessa-dispatch-','connected-worlds-','surface-anchorage-glass','surface-collegium-anchorage','surface-glassway','glassway-walk','halden-sanctuary-','halden-freight-','halden-civilization-','halden-navigation-','metro', 'surface-urban', 'urban-walk','footings'],
  portal: ['halden-transit-cabinet-','halden-food-dispensers-','halden-cell-cabinets-','halden-public-services-','shop-portal-desktop','shop-portal-phone','market-rise-dispatch-desktop','market-rise-dispatch-phone','interiors','shop','shop-touch','budget-phone','budget-desktop'],
  storefront: ['halden-transit-cabinet-','halden-food-dispensers-','halden-cell-cabinets-','halden-public-services-','shop-accessibility-desktop','shop-accessibility-phone','shop','shop-touch','budget-phone','budget-desktop'],
  civilian: ['faction-work-journal-', 'animation-live-desktop','animation-live-phone','animation-player-desktop','animation-player-phone','animation-combat-desktop','animation-combat-phone','animation-ride-desktop','animation-ride-phone','halden-crowd-crossing-','halden-activity-','local-crowd-desktop','local-crowd-phone','local-counter-desktop','local-counter-phone','local-work-dialogue-','local-work-city'],
  narrative: ['resistance-flight-continuity-','zenith-intelligence-','quiet-works-','m5','m6','first-watch','planet-world-access-prologue-','quest-investigation','resistance-flight-group-','patience-briefing-','iron-meridian-docking-','prologue-desktop','prologue-phone','prologue-relief-','prologue-footwork-','prologue-hush-','prologue-rover-','prologue-projectile-','prologue-flight-practice-','prologue-shipboard-','convergence-','saga-','campaign-cinematics-','immersion-','prologue-motion-','open-road-desktop','open-muster-lifecycle','open-muster-desktop','open-muster-phone','opening-choice-torn','opening-choice-signed','onboarding'],
  capital: ['m7','m8','wayfarer-capital-exercises-','wayfarer-fleet-exercises-','capital-attack-corvette-','capital-attack-capital-','capital-flagship-selection-','capital-lifecycle-','capital-crew-','fleet-detail-desktop','fleet-detail-phone','capital-fleet-desktop','capital-fleet-phone','capital-corvettes-desktop','capital-corvettes-phone','capital-locker-desktop','capital-locker-phone','capital-resolute-desktop','capital-resolute-phone','capital-large-desktop','capital-large-phone','capital-board-','capital-spatial-helm-', 'capital-helm-occupancy-', 'capital-combat-views-', 'flagship-ordnance-', 'capital-underway-','fleet-battle-','fleet-death','fleet-commissioning-', 'fleet-hangar-', 'fleet-yard-','fleet-load-','vehicle-visual-fidelity-desktop','vehicle-visual-fidelity-phone'],
  vehicles: ['civil-freighter-','passenger-shuttle-','animation-ride-desktop','animation-ride-phone','starfighter-yard','starfighter-fidelity-','vehicle-tiers-desktop','vehicle-tiers-phone','kharuun-wheel-instancing-phone','vehicle-visual-fidelity-desktop','vehicle-visual-fidelity-phone'],
  orbitalArt: ['native-orbital-flight-desktop','native-orbital-flight-phone'],
  race: ['pod-race-desktop','pod-race-phone'],
  golf: ['mini-golf-desktop','mini-golf-phone','mini-golf-round-desktop','mini-golf-round-phone'],
  exhibitions: ['public-exhibition-desktop','public-exhibition-phone'],
  act1: ['stillblade-awakening-','stillblade-workshop-expansion-','blade-gesture-','m7','m8','act1-first-blade','act1-sanctuary-save','act1-malek-save','act1-duels','stillblade-forms-touch'],
  rpg: ['corpse-loot-','stillblade-workshop-expansion-','ground-weapons-','starting-credits-', 'fleet-playtest','rpg-systems-desktop','rpg-systems-phone','shop','safehouse','residence-stash-','trade','economy'],
  cinder: ['cinder-crew-','cinder-crew-desktop','cinder-crew-phone'],
  assets: ['pelagic-planter-','halden-compass-fidelity-','kharuun-cistern-','marsh-character-', 'character-marsh', 'asset-production-visual-','cinder-crew-','cinder-crew-desktop','cinder-crew-phone','fleet-detail-desktop','fleet-detail-phone','asset-showroom', 'asset-quality-visual-', 'asset-cache-', 'quality', 'budget-phone', 'budget-desktop', 'render-fidelity-desktop', 'render-fidelity-phone', 'render-lifecycle-desktop', 'render-lifecycle-phone','render-lifecycle-static-city-desktop','render-lifecycle-static-city-phone','city-detail-browser-desktop','city-detail-browser-phone', 'fleet-residency-desktop', 'fleet-residency-phone', 'material-production-desktop', 'material-production-phone'],
};
const groups = {
  access: /^(?:js\/(?:access|ui|zenith|wayfarer-codex|mapdata)\.js|tests\/(?:planet-)?world-access(?:-browser|-prologue)?\.(?:mjs|cjs))$/,
  galactic: /^(?:js\/galactic-(?:events|expansions|geography|narrative|travel)\.js|tests\/galactic-(?:expansions|resources|preservation|campaign-catalogue)\.mjs|docs\/data\/(?:external-resources|mission-conversion|galactic-campaign-catalogue)\.json|tools\/galactic-resource-check\.mjs|wip\/galactic-expansion\/prototypes\/(?:ink\.cjs|gltf\.mjs|package(?:-lock)?\.json))$/,
  content: /^(?:js\/content-(?:contracts|character)\.js|content\/|tools\/content\/|tests\/(?:content-contracts|gear-inventory)\.mjs)/,
  forge: /^(?:forge-mini\/|tests\/forge-mini(?:-browser)?\.(?:mjs|cjs)$|\.mcp\.json$)/,
  territory: /^(js\/(?:territory(?:-lines)?|liberation)\.js$|tests\/territory(?:-input)?\.)/,
  civicBulletin: /^(?:js\/(?:halden-public-bulletin|world-screens|liberation|territory)\.js|tests\/(?:halden-public-bulletin\.mjs|live-displays-browser\.cjs))$/,
  wildlife: /^(js\/(?:planetary-wildlife(?:-data)?|wildlife(?:-studies)?|corpse-loot(?:-state)?|work-boards)\.js$|tests\/(?:corpse-loot(?:-browser)?|planetary-wildlife(?:-browser)?|wildlife(?:-studies(?:-browser)?|-rhythms)?)\.|tools\/(?:build-wildlife-assets|registry\/wildlife)\.mjs$|assets\/environments\/fauna-)/,
  ambient: /^(api\/npc-ambient\.js$|js\/npc-ambient(?:-schema)?\.js$|tests\/npc-ambient(?:-browser)?\.cjs$)/,
  ui: /^(css\/|js\/(cockpit|live-displays|display-pages|world-screens|wayfarer-|tutorial-exercises|contacts|ui|input|map|readability|destination-search|flight-hud|flight-vector|flight-power|flight-systems|blade-gesture|objective-tracker)|tests\/(cockpit|live-displays|wayfarer-|tutorial-exercise|mobile|touch|map|input|flight-vector|flight-power|flight-systems|blade-gesture|objective-tracker))/,
  travel: /^(tools\/(build-hull-plans\.mjs|natural-verify\.cjs|natural-sheet\.html|natural\/)|docs\/asset-fidelity\/(natural|kharuun-irongrave-exteriors)\/|js\/(natural-|ground-cover|corrowmere|khscene|kh-cast-render|khfrontier-geometry|kh-irongrave-exteriors|space|orbit|universe|planet-package|world-lifecycle|zone-session|render-service|hull-plans|hull-stream|zenith|megastructure|belt-lod|caps|capitals|celestial|veyra|kharuun|khdressing|elyndra|chandra|habes|fleet|vehicle)|tests\/(marrowlight-palace-exterior|pelagic-planter-fidelity|ashwater-ladle-fidelity|grand-battle-path|natural-assets|ground-cover|corrowmere|zone-recovery|world-lifecycle|zone-session|render-service|veyra-orbital|planet-|orbit|zenith|chandra|elyndra|habes|fleet|kharuun))/,
  city: /^(js\/(city|district|metro|road|surface|transport|world|crowd|halden-sanctuary|halden-compass-fidelity|deeplevels|apron-transit|urban-neighborhood)|tests\/(metro|road|surface|urban|glassway|halden-sanctuary|halden-compass-fidelity|halden-freight|ordinary-route-|surface-driver))/,
  portal: /^(js\/(?:shop-portal|metropolitan-plan|halden-services|halden-service-interiors|halden-service-api)\.js$|tests\/(?:shop-portal(?:-browser)?|market-rise-dispatch|halden-services|halden-cell-cabinets|halden-food-dispensers|halden-transit-cabinet)\.)/,
  storefront: /^(js\/(?:shop-accessibility|storefronts|districts|merchants|commerce|shop|saves|player|people|world)\.js$|tests\/shop-accessibility(?:-browser)?\.)/,
  civilian: /^(tools\/animation\/|js\/(factionlife|anim-|player-gait|player-combat-pose|civilian-routines|planetary-crowd|crowd|tamsin|cards|interiorlife|shop|missions|work-boards)|tests\/(faction-work-journal|animation|halden-crowd-crossing|local-work|local-crowd|local-counter|civilian-depth|tamsin-followup|card-opponent|interior-service))/,
  narrative: /^(js\/(mission|campaign|convergence|saga|prologue|prelude-cue-gate|cinematic-timeline|audio(?:-|\.js)|ambient-stories|immersion-presentation|onboarding|saves|rpg|journal|dialogue|relation|open-muster|open-road|zenith-intelligence|veyra-underground(?:-voice)?)|tests\/(mission|campaign|convergence|saga|prologue|audio-immersion|immersion-|onboarding|opening|saves|character|relations|open-muster|open-road|zenith-intelligence))/,
  capital: /^(js\/(sovereign-carrier-art|attack-corvette|attack-capital|attack-hull-art|flagship-ordnance|capital|capitals|fleet|squadron|habes-fleet|belt-lod|hangar|saves|orbit-facilities)|tests\/(?:sovereign-carrier-art|attack-corvette|attack-capital|attack-hull-art|moved-capital-return-diagnostic|flagship-ordnance|squadron|fleet-(rig|command|war|loss|actions|death|battle|yard|load|packing|commissioning|hangar)|waterline-fleet)|tests\/capital-(displays|walking-view|flagship-selection|lifecycle|crew|combat-views|battle|underway|spatial-helm|command|frame|fleet|corvettes|worlds|locker|resolute|large|hulls|services|roadmap|helm))/,
  vehicles: /^(js\/(starfighter|vehicle|fleet|garage|hangar|ships|kharuun)|tests\/(civil-freighter-fidelity|passenger-shuttle-fidelity|kharuun-wheel-instancing|starfighter|vehicle-tier|vehicle-ground-fidelity|vehicle-capital-fidelity|vehicle-visual-fidelity|native-vehicle-buffers))/,
  orbitalArt: /^(js\/(planet-art|celestial-view)|tests\/native-orbital-)/,
  race: /^(js\/pod-race|tests\/pod-race)/,
  golf: /^(js\/(mini-golf|footings|footlife)|tests\/mini-golf)/,
  exhibitions: /^(asset-showroom\.html|js\/(public-exhibition|asset-index|asset-places|asset-showroom|ui)|tests\/(public-exhibition|asset-index))/,
  act1: /^(js\/(act1|hush|stillblade|blade-gesture|melee|powers|missions|people|saves)|tests\/(act1|hush|stillblade|blade-gesture|campaign\.cjs$))/,
  rpg: /^(js\/(starting-credits|playtest-funding|rpg|catalog|item-families|utility-progression-gear|corpse-loot|ground-weapon-profiles|hero-gun-appearance|equipment|inventory|invui|shop|merchants|safehouse|player|saves)|tests\/(starting-credits|fleet-playtest|playtest-(?:ordinary-)?funding|utility-progression-gear|corpse-loot|ground-weapons|ground-gear-catalogue|hero-gun-appearance|rpg|equipment|commerce|residence-stash|safehouse))/,
  cinder: /^(js\/cinder-crew\.js$|tools\/build-cinder-cast\.mjs$|tests\/cinder-crew(?:-browser)?\.)/,
  assets: /^(tools\/forge\/|js\/(?:asset-catalog|building)\.js$|tests\/(?:asset-catalog|building)\.mjs$|tools\/(?:build-forge-assets|registry\/forge|build-asset-production|asset-production|build-orbital-assets|build-interior-assets|build-cast-assets|build-cinder-cast|build-kit-assets|registry\/(?:quality-variants|production-tiers|characters)|asset-manifests|update-asset-manifest)\.mjs$|assets\/|docs\/asset-fidelity\/kharuun-irongrave-exteriors\/|asset-showroom\.html|js\/(asset|character-models|character-shard|gfx|post|sky-light|planet-sky|render-service|frame-budget|surface-finish|game-composer|graphics-diagnostics|render-profile|shadow-anchor|weather|celestial|planet-art|city|world|zenith|fleet-detail|chandra|elyndra|habes|space|kharuun|khfrontier-geometry|kh-irongrave-exteriors|people|crowd|equipment-appearance|static-buffers|rig-shadow|figure-buffer-pool)|tests\/(render-fidelity|render-lifecycle|city-detail|native-city-detail|fleet-residency|sky-light|asset|kharuun-irongrave-exterior|vendor-generator-recovery|character-lifetime|character-models|budget|fleet-detail|gfx|graphics-diagnostics|quality|gpu-check|native-figure-buffers))/,
};
// Each feature is mapped to its existing deterministic dependencies, not a
// universal Tier 1 run. Cross-system, persistence and unknown changes retain
// full Tier 1 plus all established browser smoke areas.
const deterministic = {
  access: ['node-planet-world-access','node-prologue','node-world-access','node-zenith','node-wayfarer-codex','node-orbit-facilities','node-saves'],
  content: ['node-gear-inventory','node-content-contracts', 'node-galactic-expansions'],
  forge: ['node-forge-mini', 'node-content-contracts'],
  galactic: ['node-galactic-world-packages','node-galactic-expansions', 'node-galactic-resources', 'node-galactic-preservation',
    'node-galactic-campaign-catalogue', 'node-five-worlds', 'node-saves', 'node-convergence'],
  wildlife: ['node-corpse-loot','node-planetary-wildlife','node-wildlife-studies','node-wildlife-rhythms','node-asset-library','node-asset-index','node-saves','node-universe'],
  ambient: ['node-npc-ambient'],
  ui: ['node-blade-gesture','node-flight-power','node-targeting','node-cockpit-instruments','node-live-displays','node-faction-work-journal', 'node-wayfarer-', 'node-input-aim','node-objective-tracker','node-flight-hud','node-notification-priority','node-galactic-noir','node-mapdata','node-onboarding','node-destination-search','node-readability'],
  territory: ['node-territory','node-commerce','node-saves','node-factions'],
  civicBulletin: ['node-halden-public-bulletin','node-live-displays','node-territory'],
  travel: ['node-chandra-seven-tram-art','node-elyndra-harbour-heat-display','node-marrowlight-palace-exterior','node-pelagic-planter-fidelity','node-ashwater-ladle-fidelity','node-natural-assets','node-ground-cover','node-building','node-planet-package','node-world-lifecycle','node-zone-session','node-render-service','node-orbit-stream','node-orbit-visual-residency','node-orbit-interiors','node-orbit-packages','node-freed-buffers','node-orbital-service-rooms','node-galactic-world-packages','node-veyra-orbital-expansion','node-fleet-detail','node-universe','node-five-worlds','node-orbital','node-orbit-facilities','node-orbital-expansion','node-celestial','node-zenith','node-zenith-exterior','node-vehicle-state','node-kharuun-','node-kharuun-irongrave-exteriors','node-chandra','node-chandra-votive-exteriors','node-chandra-seven','node-chandra-towns','node-elyndra-harbour','node-elyndra','node-habes','node-corrowmere','node-saves'],
  city: ['node-halden-compass-fidelity','node-halden-rig-batch','node-odessa-bay','node-ordinary-route-diagnostic','node-halden-sanctuary','node-city-cache','node-road','node-bridge','node-surface-','node-metro','node-mapdata','node-liftmarks','node-deeplevels','node-interiors','node-rover','node-vehicle-berths'],
  portal: ['node-halden-transit-cabinet','node-halden-food-dispensers','node-halden-cell-cabinets','node-halden-public-services','node-shop-portal','node-halden-services','node-interiors','node-veyra-geometry','node-commerce','node-saves','node-native-figure-buffers'],
  storefront: ['node-halden-transit-cabinet','node-halden-food-dispensers','node-halden-cell-cabinets','node-halden-public-services','node-shop-accessibility','node-commerce','node-saves','node-interiors'],
  civilian: ['node-faction-work-journal','node-animation','node-local-work','node-civilian-depth','node-halden-activity','node-local-counter-context','node-interior-service-rounds','node-tamsin-followup','node-relations','node-cards','node-commerce','node-jobplay','node-factions'],
  narrative: ['node-zenith-intelligence','node-act1-route','node-first-watch','node-quest-feedback','node-resistance-flight-group','node-convergence','node-saga','node-saga-company-muster','node-saga-lamps-company','node-saga-clock-passage','node-saga-heirs-clock','node-open-road','node-open-muster','node-open-muster-native','node-campaign-persistence','node-veyra-campaign','node-mission-cues','node-mission-cinematic-integration','node-campaign-cinematics','node-audio-immersion','node-immersion-presentation','node-prologue','node-prologue-shipboard','node-onboarding','node-relations','node-jobplay','node-jobflight','node-saves'],
  capital: ['node-squadron','node-act1-route','node-capital-displays','node-fleet-detail','node-rock-collision','node-targeting','node-hull-boxes','node-capital-fleet','node-capital-worlds','node-capital-locker','node-capital-resolute','node-capital-hulls','node-attack-hull-art','node-attack-corvette-fitout','node-attack-capital-fitout','node-sovereign-carrier-art','node-capital-services','node-capital-roadmap','node-capital-helm','node-capital-helm-seat','node-capital-walking-view','node-capital-combat-views','node-capital-command','node-capital-frame','node-capital-lifecycle','node-capital-battle','node-fleet-command','node-fleet-packing','node-waterline-fleet','node-fleet-war','node-fleet-loss','node-fleet-actions','node-military-operations','node-fleet','node-hangar','node-orbital','node-saves','node-vehicle-capital-fidelity'],
  vehicles: ['node-civil-freighter-fidelity','node-passenger-shuttle-fidelity','node-starfighter-catalog','node-vehicle-tiers','node-vehicle-state','node-fleet','node-rover','node-saves','node-hangar','node-vehicle-tier-fidelity','node-vehicle-tier-ground-fidelity','node-vehicle-capital-fidelity','node-native-vehicle-buffers','node-vehicle-berths'],
  orbitalArt: ['node-native-orbital-art','node-celestial','node-universe','node-orbital','node-gpu-check'],
  race: ['node-pod-race','node-saves'],
  golf: ['node-mini-golf','node-deeplevels','node-road','node-saves'],
  exhibitions: ['node-asset-index','node-public-exhibitions','node-asset-places','node-asset-library','node-zenith'],
  act1: ['node-stillblade-sword','node-stillblade-expansion','node-stillblade-workshop-expansion','node-blade-gesture','node-act1-route','node-hush-disciplines','node-stillblade-forms','node-veyra-campaign','node-saves','node-prologue','node-mission-cues'],
  rpg: ['node-utility-progression-gear','node-corpse-loot','node-stillblade-expansion','node-stillblade-workshop-expansion','node-ground-weapons','node-ground-gear-catalogue','node-hero-gun-appearance','node-starting-credits','node-residence-stash','node-rpg-','node-equipment-appearance','node-catalog','node-items','node-commerce','node-econ','node-saves','node-relations'],
  cinder: ['node-cinder-crew','node-asset-library','node-asset-places','node-asset-index'],
  assets: ['node-marrowlight-palace-exterior','node-pelagic-planter-fidelity','node-halden-compass-fidelity','node-halden-rig-batch','node-kharuun-cistern-fidelity','node-asset-catalog','node-planet-package','node-asset-catalogues','node-asset-catalogue-capacity','node-intake-props','node-craft-models','node-vendor-generator','node-building','node-galactic-world-packages','node-galactic-resources','node-native-figure-buffers','node-city-detail-residency','node-native-city-detail','node-native-vehicle-buffers','node-cinder-crew','node-fleet-detail','node-asset-cache','node-asset-library','node-material-library','node-asset-shard','node-character-lifetime','node-asset-forge','node-asset-places','node-asset-index','node-gpu-check','node-graphics-diagnostics','node-sky-light','node-render-service','node-city-cache','node-metro','node-kharuun-irongrave-exteriors','node-chandra','node-chandra-votive-exteriors','node-chandra-seven','node-chandra-towns','node-habes','node-corrowmere','node-elyndra','node-native-orbital-art','node-zenith'],
};
const dataChecks = {
  'js/lines.js': ['node-civilian-depth','node-veyra-campaign','node-mission-cues','node-onboarding'],
  'js/catalog.js': deterministic.rpg,
  'js/item-families.js': deterministic.rpg,
  'js/merchants.js': ['node-commerce','node-catalog','node-econ','node-rpg-','node-saves'],
  'js/economy.js': ['node-econ','node-commerce','node-contracts','node-saves','node-rpg-'],
  'assets/CREDITS.md': ['node-asset-library','node-asset-index','node-asset-places'],
};
// The pathname alone is never evidence of a data-only change. Recognize
// same-structure literal edits inside reviewed record declarations (or the
// existing top-level merchant M(...) rows), with every other source line
// identical. Insertions/deletions, new expression/identifier/operator changes,
// ambiguous multi-line rewrites and edited generation/pricing/registration
// functions fall back to affected runtime checks. No source is evaluated.
const recordDeclarations={
  'js/lines.js': ['NAMES','JOBS','LINES','RUMOURS','RADIO','HUSH_LINES','ADDRESS','CHOICES'],
  'js/catalog.js': ['CONSUMABLES','PARTS','VALUABLES','FRAME_STAT','GEAR','GOODS_ADDED','OUTFITS'],
  'js/item-families.js': ['QUALITIES','WORLDS','ROLES','PIECES'],
  'js/merchants.js': ['SPECS','SERVICES'],
  'js/economy.js': ['GOODS','MARKETS','EVENTS'],
};
function recordLines(path,source){
  const allowed=new Set(recordDeclarations[path]||[]), result=[];
  let record=false;
  for(const line of source.split('\n')){
    if(record&&/^(?:export )?(?:const|let|var|function|class|for|if)\b/.test(line))return null;
    const match=/^(?:export )?const ([A-Z_]+)\s*=\s*[\[{]/.exec(line);
    if(match&&allowed.has(match[1]))record=true;
    result.push(record||(path==='js/merchants.js'&&/^M\(/.test(line)));
    // Exactly the local declaration's existing top-level terminator, including
    // single-line constants and ADDRESS's array+object close.
    if(record&&/^[\]}].*;\s*(?:\/\/.*)?$/.test(line))record=false;
    else if(record&&match&&/[\]}];\s*(?:\/\/.*)?$/.test(line))record=false;
  }
  return record?null:result;
}
function literalShape(line){
  if(line.includes('`'))return null; // no template interpolation shortcuts
  // Replace only well-delimited string or number tokens. Keep all other code,
  // whitespace, identifiers and operators, so new executable structure fails.
  return line.replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|(?<![\w$])(?:0[xX][0-9a-fA-F]+|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)(?![\w$])/g,
    token=>token[0]==="'"||token[0]==='"'?'@STRING':'@NUMBER');
}
function dataOnly(path,before,after){
  if(!Object.hasOwn(recordDeclarations,path)||typeof before!=='string'||typeof after!=='string')return false;
  const old=before.split('\n'),next=after.split('\n');
  if(old.length!==next.length)return false;
  const a=recordLines(path,before),b=recordLines(path,after);
  if(!a||!b)return false;
  let edited=false;
  for(let i=0;i<old.length;i++){
    if(old[i]===next[i])continue;
    edited=true;
    if(!a[i]||!b[i])return false;
    const one=literalShape(old[i]),two=literalShape(next[i]);
    if(one==null||two==null||one!==two)return false;
  }
  return edited;
}
const dataFallback={
  'js/lines.js':['narrative','civilian'],
  'js/catalog.js':['rpg'],
  'js/item-families.js':['rpg'],
  'js/merchants.js':['rpg','civilian'],
  'js/economy.js':['rpg','civilian'],
};
const sharedLive=/^js\/(input|city|space|crowd|post|weather)\.js$/;
// Policy-only edits still run the required Integration validation job and
// orchestration fixtures, but cannot justify replaying the game. No wildcard
// exemption for CI or tools: unknown CI files escalate.
const policyOnly = new Set(['.github/workflows/validation.yml','tools/ci-plan.cjs','tools/ci-schedule.cjs','tools/ci-verdict.cjs','tests/ci-verdict.cjs','tests/ci-plan.cjs','tools/check-doc-links.cjs','tests/doc-links.cjs']);
const all = Object.keys(areas);
const critical = /^(index\.html|manifest\.webmanifest|sw\.js|vercel\.json|js\/(main|core|player|saves|missions|universe|world)\.js$|js\/vendor\/|tests\/(suite|runner|lib|baseline)|\.github\/)/;
const docs = f => (/\.md$/i.test(f) && !f.startsWith('assets/')) || f.startsWith('wip/galactic-expansion/evidence/');
const unique = x => [...new Set(x)];
// Strictly recognize reviewed additive registration checkpoints. The ambient
// checkpoint includes only its exact new jobs and an API snapshot inclusion;
// any other removal, assertion, runner/import change or ambiguous patch stays broad.
const registeredCheckpoint = "LIST.push(['node-residence-stash','residence-stash.mjs'],['residence-stash-desktop','residence-stash.cjs','desktop'],['residence-stash-phone','residence-stash.cjs','phone'],['orbital-discovery-depth-desktop','orbital-discovery-depth.cjs','desktop'],['orbital-discovery-depth-phone','orbital-discovery-depth.cjs','phone']);";
// Exact additive registrations only; gameplay sources still select travel and asset gates.
const planetaryStoryRegistration = "LIST.push(['habes-first-petition-desktop','habes-first-petition.cjs','desktop','300'],['habes-first-petition-phone','habes-first-petition.cjs','phone','300'],['elyndra-second-tally-desktop','elyndra-second-tally.cjs','desktop','300'],['elyndra-second-tally-phone','elyndra-second-tally.cjs','phone','300']);";
const wildlifeRegistration = "LIST.push(['node-planetary-wildlife','planetary-wildlife.mjs'],['planetary-wildlife-desktop','planetary-wildlife-browser.cjs','desktop','300'],['planetary-wildlife-phone','planetary-wildlife-browser.cjs','phone','300']);";
const wildlifeStudyRegistration = "LIST.push(['node-wildlife-studies','wildlife-studies.mjs'],['wildlife-studies-desktop','wildlife-studies-browser.cjs','desktop','300'],['wildlife-studies-phone','wildlife-studies-browser.cjs','phone','300']);";
const graphicsSliceRegistration = Object.freeze(["+LIST.push(['asset-quality-visual-desktop','asset-quality-visual.cjs','desktop','300'],['asset-quality-visual-phone','asset-quality-visual.cjs','phone','300']);","+LIST.push(['node-native-figure-buffers','native-figure-buffers.mjs']);","+LIST.push(['node-ordinary-route-diagnostic','ordinary-route-diagnostic.mjs']);"]);
const qualityVariantRegistration = "LIST.push(['asset-quality-visual-desktop','asset-quality-visual.cjs','desktop','300'],['asset-quality-visual-phone','asset-quality-visual.cjs','phone','300']);";
const wildlifeRhythmRegistration = "LIST.push(['node-wildlife-rhythms','wildlife-rhythms.mjs'],['planetary-wildlife-expansion-desktop','planetary-wildlife-browser.cjs','desktop','expansion','300'],['planetary-wildlife-expansion-phone','planetary-wildlife-browser.cjs','phone','expansion','300']);";
const shopPortalRegistration = "LIST.push(['node-shop-portal','shop-portal.mjs'],...['desktop','phone'].map(n=>['shop-portal-'+n,'shop-portal-browser.cjs',n,'300']));";
const storefrontRegistration = "LIST.push(['node-shop-accessibility','shop-accessibility.mjs'],...['desktop','phone'].map(n=>['shop-accessibility-'+n,'shop-accessibility-browser.cjs',n,'300']));";
const haldenServicesRegistration = "LIST.push(['node-halden-services','halden-services.mjs']);";
const civicBulletinRegistration = "LIST.push(['node-halden-public-bulletin','halden-public-bulletin.mjs'],['halden-public-bulletin-desktop','live-displays-browser.cjs','bulletin','240'],['halden-public-bulletin-phone','live-displays-browser.cjs','phone','bulletin','240']);";
const ambientRegistrationPatch = Object.freeze(["+LIST.push(['node-npc-ambient','npc-ambient.cjs'],['npc-ambient-desktop','npc-ambient-browser.cjs','desktop','300'],['npc-ambient-phone','npc-ambient-browser.cjs','phone','300']);","-    if (selected.some(([name]) => name === 'node-gameplay-metrics')) files.push('api');","+    if (selected.some(([name]) => name === 'node-gameplay-metrics' || name === 'node-npc-ambient')) files.push('api');"]);
const galacticRegistrationPatch = Object.freeze([
  "+LIST.push(['node-galactic-expansions','galactic-expansions.mjs'],['node-galactic-resources','galactic-resources.mjs'],['node-galactic-preservation','galactic-preservation.mjs'],['node-galactic-campaign-catalogue','galactic-campaign-catalogue.mjs']);",
  "+    if (selected.some(([name]) => name.startsWith('node-galactic-'))) for (const d of ['docs/data', 'tools/galactic-resource-check.mjs', 'assets']) if (!files.includes(d)) files.push(d);",
]);
// Exact owner-approved hosted-browser scheduler partition; no assertions or fixture edits.
const softwareSplitPatch = Object.freeze(["+const softwareBrowserOnly=args.includes('--software-browser-only');", "+  if (softwareBrowserOnly && (name === 'syntax' || name.startsWith('node-'))) return false;", "-const errors = args.filter(a => a.startsWith('-') && !['--json', '--accept', '--tier=1', '--tier=2', '--tier=3', '--software-release'].includes(a))", "+const errors = args.filter(a => a.startsWith('-') && !['--json', '--accept', '--tier=1', '--tier=2', '--tier=3', '--software-release', '--software-browser-only'].includes(a))", "+if (softwareBrowserOnly && !softwareRelease) errors.push('--software-browser-only requires --software-release');"]);
const contentRegistrationPatch = Object.freeze([
  "+LIST.push(['node-content-contracts','content-contracts.mjs']);",
  "+    if (selected.some(([name]) => name === 'node-content-contracts')) for (const d of ['content', 'tools/content']) if (!files.includes(d)) files.push(d);",
]);
const forgeRegistrationPatch = Object.freeze([
  "+LIST.push(['node-forge-mini', 'forge-mini.mjs']);",
  "+    if (selected.some(([name]) => name === 'node-forge-mini')) for (const d of ['forge-mini', 'assets', 'content']) if (!files.includes(d)) files.push(d);",
]);
function registrationOnly(diff) {
  const changed=diff.split('\n').filter(l=>/^[+-]/.test(l)&&!/^\+\+\+ |^--- /.test(l));
  return (changed.length===1 && (changed[0]==='+'+registeredCheckpoint||changed[0]==='+'+planetaryStoryRegistration||changed[0]==='+'+wildlifeRegistration||changed[0]==='+'+wildlifeStudyRegistration||changed[0]==='+'+wildlifeRhythmRegistration||changed[0]==='+'+storefrontRegistration||changed[0]==='+'+shopPortalRegistration||changed[0]==='+'+haldenServicesRegistration||changed[0]==='+'+civicBulletinRegistration||changed[0]==='+'+qualityVariantRegistration))||
    (changed.length===graphicsSliceRegistration.length&&changed.every((line,i)=>line===graphicsSliceRegistration[i]))||
    (changed.length===ambientRegistrationPatch.length&&changed.every((line,i)=>line===ambientRegistrationPatch[i]))||
    (changed.length===galacticRegistrationPatch.length&&changed.every((line,i)=>line===galacticRegistrationPatch[i]))||
    (changed.length===contentRegistrationPatch.length&&changed.every((line,i)=>line===contentRegistrationPatch[i]))||
    (changed.length===forgeRegistrationPatch.length&&changed.every((line,i)=>line===forgeRegistrationPatch[i]))||
    (changed.length===softwareSplitPatch.length&&changed.every((line,i)=>line===softwareSplitPatch[i]));
}
// One bounded observability/deployment checkpoint. For this exact scoped
// infrastructure migration, prove the game HTML and service worker are unchanged
// outside isolated optional telemetry; unrelated or future edits stay broad.
const infraPaths=new Set(['vercel.json','index.html','sw.js','tools/sentry-config.cjs','tools/speed-insights-config.cjs','speed-insights-config.json','tests/deployment-policy.cjs','tests/sentry-config.cjs','tests/speed-insights.cjs']);
function infrastructureOnly(files,read){
  if(![...infraPaths].every(f=>files.includes(f))||files.some(f=>!infraPaths.has(f)&&!policyOnly.has(f)&&!docs(f)))return false;
  try{
    const old=read('base','vercel.json'),next=read('head','vercel.json');
    const original=JSON.parse(old),updated=JSON.parse(next);
    if(JSON.stringify(original.git.deploymentEnabled)!==JSON.stringify({'**':false,main:true}))return false;
    original.git.deploymentEnabled={'*':false,'**':false,main:true,staging:true,'preview/*':true};
    if(JSON.stringify(original)!==JSON.stringify(updated))return false;
    const html=read('head','index.html'),previous=read('base','index.html');
    const snippet=/\n<script id="vb-speed-insights">[\s\S]*?<\/script>/g;
    if([...html.matchAll(snippet)].length!==1||html.replace(snippet,'')!==previous)return false;
    const sw=read('base','sw.js').replace('const NO_HTTP_CACHE = /\\.(js|css|html)$/;',
      'const NO_HTTP_CACHE = /\\.(js|css|html)$/;\nconst MONITOR_CONFIG = /\\/(?:telemetry|speed-insights)-config\\.json$/;').replaceAll("url.pathname.endsWith('/telemetry-config.json')",'MONITOR_CONFIG.test(url.pathname)');
    if(sw!==read('head','sw.js'))return false;
    if(read('head','tools/sentry-config.cjs')!==read('base','tools/sentry-config.cjs')+"\nrequire('./speed-insights-config.cjs');\n")return false;
    if(read('base','tools/speed-insights-config.cjs')!==null||read('base','speed-insights-config.json')!==null)return false;
    return read('head','tools/speed-insights-config.cjs')!==null&&JSON.stringify(JSON.parse(read('head','speed-insights-config.json')))==='{"enabled":false}';
  }catch{return false;}
}
function plan(files, release = false, options = {}) {
  const policy=f=>policyOnly.has(f)||(f==='tests/suite.cjs'&&options.registryOnly===true);
  if (release) return { mode:'release', risk:'release', deterministic:[], browser:[], files };
  if(options.infrastructureOnly===true)return {mode:'policy',risk:'infrastructure',deterministic:[],browser:[],files};
  if (files.length && files.every(docs)) return { mode:'documentation', risk:'documentation', deterministic:[], browser:[], files };
  if (files.length && files.every(f=>docs(f)||policy(f))) return { mode:'policy', risk:'policy', deterministic:[], browser:[], files };
  const matched = new Set(), node = [], unknown = [];
  for (const f of files) {
    if (docs(f)||policy(f)) continue;
    if (Object.hasOwn(dataChecks,f)) {
      if(f==='assets/CREDITS.md'||options.dataOnlyPaths?.includes(f))node.push(...dataChecks[f]);
      else if(Object.hasOwn(dataFallback,f))dataFallback[f].forEach(k=>matched.add(k));
      else unknown.push(f);
      continue;
    }
    const keys = all.filter(k => groups[k].test(f));
    if (critical.test(f) || !keys.length) { unknown.push(f); continue; }
    keys.forEach(k=>matched.add(k));
  }
  if (!files.length || unknown.length) return { mode:'runtime', risk:'broad', reasons:unknown, deterministic:['node-'],browser:unique(['live-functional-desktop','live-functional-phone',...all.flatMap(k=>areas[k])]), files };
  const affected=[...matched];
  const live=files.some(f=>sharedLive.test(f))?['live-functional-desktop','live-functional-phone']:[];
  const browser=affected.length?unique([...live,...affected.flatMap(k=>areas[k])]):[];
  return { mode:'runtime', risk:affected.length?'targeted':'data', affected, deterministic:unique([...node,...affected.flatMap(k=>deterministic[k])]), browser, files };
}
// Independent browser jobs fan out across hosted runners (one runner per shard keeps each software-rendered
// measurement isolated; no in-runner parallelism that would distort budgets). Deterministic: sorted, round-robin.
const MAX_SHARDS = 4, PER_SHARD = 4;
function shard(browser) {
  const names = [...new Set(browser)].sort();
  if (!names.length) return [];
  const n = Math.min(MAX_SHARDS, Math.ceil(names.length / PER_SHARD));
  const out = Array.from({ length: n }, (_, i) => ({ id: String(i + 1), jobs: [] }));
  names.forEach((name, i) => out[i % n].jobs.push(name));
  return out;
}
function rationale(p) {
  if (p.mode === 'release') return 'comprehensive release: every deterministic job plus the full software-browser Tier 3 run';
  if (p.mode === 'documentation') return 'documentation-only change: link and whitespace validation only; no gameplay or browser tests apply';
  if (p.mode === 'policy') return 'CI/policy-only change: static checks and orchestration fixtures only; game not replayed';
  if (p.manual) return 'explicit manual browser selection (' + p.browser.join(', ') + '): exactly these software-browser jobs, no deterministic selection';
  if (p.risk === 'broad') return 'ambiguous or shared foundational change (' + (p.reasons || []).slice(0, 6).join(', ') + '): broad deterministic coverage plus all browser smoke areas';
  if (p.risk === 'data') return 'reviewed data-only edit: affected deterministic checks; no browser area implicated';
  return 'targeted change affecting ' + (p.affected || []).join(', ') + ': mapped deterministic checks plus ' + p.browser.length + ' browser selector(s)';
}
function changed(base, head) {
  // No shell interpolation. No external PR data is evaluated as code.
  return execFileSync('git',['diff','--name-only','--no-renames','-z',base,head],{encoding:'utf8'}).split('\0').filter(Boolean);
}
if (require.main === module) {
  const [base, head, mode] = process.argv.slice(2);
  // --browser=NAME[ NAME...]: explicit manual browser selection (checked-in job-name prefixes only).
  const manual = /^--browser=([A-Za-z0-9_-]+(?: [A-Za-z0-9_-]+)*)$/.exec(mode || '');
  if (!base || !head || (mode && mode !== '--release' && !manual)) throw Error('usage: node tools/ci-plan.cjs BASE HEAD [--release | --browser="job-prefix ..."]');
  const files=changed(base,head);
  const registryOnly=files.includes('tests/suite.cjs') && registrationOnly(execFileSync('git',['diff','--unified=0',base,head,'--','tests/suite.cjs'],{encoding:'utf8'}));
  const dataOnlyPaths=files.filter(f=>{
    if(!Object.hasOwn(recordDeclarations,f))return false;
    try{
      const read=ref=>execFileSync('git',['show',ref+':'+f],{encoding:'utf8'});
      return dataOnly(f,read(base),read(head));
    }catch{return false;} // missing or ambiguous revisions fail closed
  });
  const read=(which,path)=>{try{return execFileSync('git',['show',(which==='base'?base:head)+':'+path],{encoding:'utf8',stdio:['ignore','pipe','ignore']});}catch{return null;}};
  const p = manual ? { mode:'runtime', risk:'manual', deterministic:[], browser:unique(manual[1].split(' ')), files, manual:true } : plan(files, mode === '--release', {registryOnly,dataOnlyPaths,infrastructureOnly:infrastructureOnly(files,read)});
  const sha = execFileSync('git', ['rev-parse', head], { encoding: 'utf8' }).trim();
  const shards = p.mode === 'release' ? [{ id: 'release', jobs: [], release: true }] : p.mode === 'runtime' ? shard(p.browser) : [];
  const out = { ...p, sha, rationale: rationale(p), shards, deferred: false };
  console.log(JSON.stringify(out));
  if (process.env.CI_PLAN_FILE) require('node:fs').writeFileSync(process.env.CI_PLAN_FILE, JSON.stringify(out) + '\n');
  const matrix = JSON.stringify({ include: shards.map(s => ({ id: s.id, jobs: s.jobs.join(' '), release: s.release ? 'true' : 'false' })) });
  if(process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'mode='+p.mode+'\nrisk='+p.risk+'\ndeterministic='+p.deterministic.join(' ')+'\nbrowser='+p.browser.join(' ')+'\nshards='+shards.length+'\nmatrix='+matrix+'\n');
}
module.exports={shard,rationale,plan,registrationOnly,dataOnly,infrastructureOnly};
