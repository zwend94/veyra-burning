// Runs tests on a snapshot and compares their results with tests/baseline.json.
// node tests/suite.cjs --tier=1 node-rover --json   syntax and a targeted Node job
// node tests/suite.cjs --tier=2 primary-fire       selected browser jobs
// node tests/suite.cjs --tier=3                   full release run
// Add --accept to a full release run or an explicitly selected legacy prefix run to update the baseline.
// VB_JOBS=2 VB_TIMEOUT=420 node tests/suite.cjs --tier=3   on a slow machine: fewer browsers at once, more seconds per job
// Exit code 0 only when every job passed on its first try with valid results and no regression; see tests/runner.cjs.
// A job that fails is retried once to show whether it is intermittent; a pass on the retry is reported as FLAKY and fails the suite.
// Compact unattended result: tests/shots/summary.json (also stdout with --json).
// Logs of every attempt: tests/shots/logs/<job>.<try>.log; the whole result: tests/shots/suite.json.
const fs = require('fs'), path = require('path'), os = require('os'), { runProc, runSuite } = require('./runner.cjs');
const args = process.argv.slice(2), accept = args.includes('--accept'), json = args.includes('--json');
const only = args.filter(a => !a.startsWith('-'));
const tiers = args.filter(a => a.startsWith('--tier='));
const tier = tiers.length ? tiers[0].slice('--tier='.length) : only.length ? 'selected' : '1';
const BASE = path.join(__dirname, 'baseline.json'), ROOT = path.join(__dirname, '..');
const OUTPUT = path.join(__dirname, 'shots');
const started = Date.now();
// Invalidate previous verdicts before validation or snapshot creation. SIGKILL cannot run cleanup.
// No summary means no current verdict; verbose artifacts may still belong to an older run.
for (const file of ['summary.json', 'suite.json']) fs.rmSync(path.join(OUTPUT, file), { force: true });
const LIST = [['syntax'], ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => ['m' + n, 'campaign.cjs', String(n), '300']), ...[1, 2, 3].map(n => ['gfx-' + n, 'gfx.cjs', n + '/3']), ...['factions', 'kindling', 'cantina', 'opening', 'flight', 'nolock', 'moves', 'enemies', 'weapons', 'quality', 'blade', 'saves', 'character', 'hushpowers', 'loose', 'economy', 'hijack', 'encounters', 'npc', 'finds', 'talk', 'map', 'checks', 'liberation', 'safehouse', 'garage', 'silencer', 'journey', 'silt', 'footings', 'apron', 'liftmarks', 'deeps', 'deadweight', 'trade', 'trials', 'touchfly', 'duel', 'hangar', 'aloft', 'photo', 'deeplevels', 'interiors', 'rooftops', 'bounty', 'arena', 'orbital', 'orbitrespawn', 'planet-travel', 'kharuun', 'kharuun2', 'underground', 'wildlife'].map(n => [n, n + '.cjs']), ...['heist', 'rescue', 'investigation', 'escort', 'rivalry'].map(n => ['quest-' + n, 'quests.cjs', n]), ...['phone', 'phone-wide', 'tablet', 'tablet-wide'].map(n => ['touch-' + n, 'opentouch.cjs', n]), ...['phone', 'desktop'].map(n => ['budget-' + n, 'budget.cjs', n]), ...['factions', 'relations', 'econ', 'fleet', 'hangar', 'items', 'catalog', 'commerce', 'saves', 'cards', 'contracts', 'deeplevels', 'interiors', 'orbital', 'liftmarks', 'jobflight', 'jobplay', 'veyra-campaign', 'kharuun-state', 'kharuun-reach', 'kharuun-frontier', 'universe', 'celestial', 'zenith', 'vehicle-state', 'orbit-facilities', 'orbital-expansion', 'asset-library', 'material-library', 'asset-catalogues', 'asset-catalogue-capacity', 'intake-props', 'craft-models', 'city-cache', 'input-aim', 'road', 'gpu-check', 'surface-transport', 'surface-network', 'surface-play', 'bridge', 'mapdata', 'onboarding', 'rover', 'prologue'].map(n => ['node-' + n, n + '.mjs']), ['node-veyra-geometry', 'interiors.mjs', '--assembled'], ['node-objective-tracker', 'objective-tracker.cjs'], ['node-galactic-noir', 'galactic-noir.mjs'], ['node-flight-hud', 'flight-hud.mjs'], ['node-notification-priority', 'notification-priority.mjs'], ['node-infra', 'infra.cjs'], ['onboarding', 'onboarding.cjs'], ...['phone', 'phone-wide'].map(n => ['onboarding-' + n, 'onboarding.cjs', n]), ...['torn', 'signed'].map(n => ['opening-choice-' + n, 'opening-choice.cjs', n]), ...['desktop', 'phone', 'phone-wide', 'tablet'].map(n => ['prologue-' + n, 'prologue.cjs', n]), ...['desktop','phone','phone-wide','small','small-wide','large','large-wide'].map(n => ['mobile-ux-' + n, 'mobile-ux.cjs', n]), ['mobile-flight-layout', 'mobile-flight-layout.cjs'], ['zenith-commercial','zenith-commercial.cjs','','300'], ['zenith-commercial-touch','zenith-commercial.cjs','touch','300'], ['zenith-express-desktop','zenith-express.cjs','desktop','300'], ['zenith-express-phone','zenith-express.cjs','phone','300'], ...['desktop','phone'].flatMap(n=>[['zenith-express-front-'+n,'zenith-express.cjs',n,'front','300'],['zenith-pavilions-'+n,'zenith-pavilions.cjs',n,'300'],['zenith-visual-'+n,'zenith-visual.cjs',n,'300']]), ['asset-showroom', 'asset-showroom.cjs'], ...['desktop', 'phone'].map(n => ['title-models-' + n, 'title-models.cjs', n, '300']), ['live-desktop', 'live.cjs', 'desktop'], ['live-phone', 'live.cjs', 'phone'], ['shop', 'shop.cjs'], ['primary-fire', 'primary-fire.cjs'], ...['halden-collegium','collegium-anchorage','collegium-canopy','anchorage-glass','glass-ward','pier-road-pier'].map(n=>['surface-'+n,'surface.cjs',n,'300']), ['surface-touch','surface.cjs','collegium-anchorage','300','touch'], ['surface-urban','surface.cjs','urban-exchange','300'], ['surface-urban-touch','surface.cjs','urban-exchange','300','touch'], ['urban-walk','urban-walk.cjs'], ['surface-glassway','surface.cjs','urban-glassway','300'], ['surface-glassway-touch','surface.cjs','urban-glassway','300','touch'], ['glassway-walk','glassway-walk.cjs'], ['shop-touch', 'shop.cjs', 'touch'], ['hush-1', 'hush.cjs', '1', '300'], ['hush-2', 'hush.cjs', '2', '300'], ['story-a', 'story.cjs', '0', '3'], ['story-b', 'story.cjs', '3', '5'], ['story-c', 'story.cjs', '5', '7'], ['story-d', 'story.cjs', '6', '9']];
LIST.push(['node-campaign-persistence', 'campaign-persistence.mjs']);
LIST.push(...['desktop','phone'].map(profile => ['kharuun-waterline-hadda-' + profile, 'kharuun-waterline-hadda.cjs', profile, '240']));
LIST.push(['node-capital-command', 'capital-command.mjs'], ['node-capital-frame', 'capital-frame.mjs'], ['node-capital-lifecycle','capital-lifecycle.mjs'],['capital-flagship-selection-desktop','capital-flagship-selection.cjs'],['capital-flagship-selection-phone','capital-flagship-selection.cjs','phone'],['capital-lifecycle-helm-desktop','capital-lifecycle-helm.cjs','all'],['capital-lifecycle-helm-phone','capital-lifecycle-helm.cjs','all','phone'],['capital-lifecycle-long-desktop','capital-lifecycle-helm.cjs','long','ark'],['capital-lifecycle-long-phone','capital-lifecycle-helm.cjs','long','eternity','phone'],['capital-lifecycle-ark-full-desktop','capital-large.cjs','desktop','ark','full'],['capital-lifecycle-eternity-full-phone','capital-large.cjs','phone','eternity','full']);
LIST.push(...['desktop','phone'].flatMap(profile => [
 ['capital-lifecycle-return-moving-'+profile,'moved-capital-return-diagnostic.cjs',profile],
 ['capital-lifecycle-return-stationary-'+profile,'moved-capital-return-diagnostic.cjs','0','-1850','.5','0',profile],
]));
LIST.push(['node-fleet-packing','fleet-packing.mjs']);
LIST.push(['node-capital-battle', 'capital-battle.mjs'], ['node-fleet-command', 'fleet-command.mjs'], ['node-fleet-war', 'fleet-war.mjs'], ['node-fleet-loss', 'fleet-loss.mjs'], ['node-fleet-actions', 'fleet-actions.mjs'], ['fleet-death', 'fleet-death.cjs'], ...['desktop', 'phone'].flatMap(d => [['capital-underway-' + d, 'capital-underway.cjs', d], ['fleet-yard-' + d, 'fleet-yard.cjs', d], ['fleet-load-' + d, 'fleet-load.cjs', d], ['fleet-battle-veyra-' + d, 'fleet-battle.cjs', d, 'veyra-cordon'], ['fleet-battle-habes-' + d, 'fleet-battle.cjs', d, 'habes-lanterns']]));
LIST.push(...['desktop','phone'].map(profile => ['flagship-ordnance-' + profile, 'flagship-ordnance.cjs', profile, '240']));
LIST.push(['kharuun-wheel-instancing-phone','kharuun-wheel-instancing.cjs','phone','240']);
LIST.push(['node-capital-walking-view','capital-walking-view.mjs']);
LIST.push(['node-orbit-visual-residency','orbit-visual-residency.mjs']);
LIST.push(['node-capital-helm-seat','capital-helm-seat.mjs'],['node-capital-combat-views','capital-combat-views.mjs'],
 ['capital-helm-occupancy-desktop','capital-helm-occupancy.cjs','desktop','sentinel','240'],
 ['capital-helm-occupancy-phone','capital-helm-occupancy.cjs','phone','eternity','240'],
 ...['desktop','phone'].map(profile=>['capital-combat-views-'+profile,'capital-combat-views.cjs',profile,'240']));
LIST.push(['capital-combat-views-portrait-phone','capital-combat-views.cjs','phone','portrait','240']);
LIST.push(...['desktop','phone'].flatMap(profile => [
  ['capital-spatial-helm-' + profile, 'capital-spatial-helm.cjs', profile, '240'],
  ['flight-vector-' + profile, 'flight-vector.cjs', profile, '240'],
]));
LIST.push(['node-waterline-fleet', 'waterline-fleet.mjs'],
  ...['desktop', 'phone'].map(profile => ['kharuun-waterline-flagship-' + profile, 'kharuun-waterline-flagship.cjs', profile, '240']));
LIST.push(...['desktop','phone'].map(profile => ['kharuun-waterline-screen-' + profile, 'kharuun-waterline-screen.cjs', profile, '240']));
LIST.push(...['desktop','phone'].map(profile => ['kharuun-waterline-outcomes-' + profile, 'kharuun-waterline-outcomes.cjs', profile, '240']));
LIST.push(...['desktop','phone'].map(profile => ['kharuun-waterline-air-support-' + profile, 'kharuun-waterline-air-support.cjs', profile, '240']));

LIST.push(...['desktop','phone'].map(profile => ['fleet-commissioning-' + profile, 'fleet-commissioning.cjs', profile, '240']));
LIST.push(...['desktop','phone'].map(profile => ['fleet-hangar-' + profile, 'fleet-hangar.cjs', profile, '240']));
LIST.push(['node-capital-battle-stations', 'capital-battle-stations.mjs']);
LIST.push(['node-military-operations', 'military-operations.mjs'], ['node-kharuun-operation', 'kharuun-operation.mjs'], ['node-kharuun-waterline-render', 'kharuun-waterline-render.mjs'], ['kharuun-waterline-render-visual-phone', 'kharuun-waterline-render-visual.cjs', 'phone', '240'], ['kharuun-waterline-departure', 'kharuun-operation.cjs', '', '240'], ['kharuun-waterline-armor', 'kharuun-operation-armor.cjs', '', '240']);
LIST.push(['kharuun-waterline-departure-phone', 'kharuun-operation.cjs', 'phone', '240'], ['kharuun-waterline-armor-phone', 'kharuun-operation-armor.cjs', 'phone', '240'], ...['desktop','phone'].flatMap(profile => [['kharuun-waterline-air-' + profile,'kharuun-operation-air-navigation.cjs',profile,'240'],['kharuun-waterline-return-' + profile,'kharuun-operation-return.cjs',profile,'240'],['kharuun-waterline-orbit-play-' + profile,'kharuun-operation-orbit-play.cjs',profile,'300'],['kharuun-waterline-full-' + profile,'kharuun-operation-orbit-play.cjs',profile,'surface','full'],['kharuun-waterline-grand-' + profile,'kharuun-operation-orbit-play.cjs',profile,'surface','full','grand'],['kharuun-waterline-independent-' + profile,'kharuun-operation-orbit-play.cjs',profile,'surface','full','independent']]));
LIST.push(['node-kharuun-operation-frigate', 'kharuun-operation-frigate.mjs'],
  ...['desktop', 'phone'].map(profile => ['kharuun-waterline-capital-' + profile, 'kharuun-operation-capital.cjs', profile, '240']));
LIST.push(['node-playtest-funding', 'playtest-funding.mjs'], ['node-starting-credits','starting-credits.mjs'], ['starting-credits-default-desktop','starting-credits-browser.cjs'], ['starting-credits-custom-phone','starting-credits-browser.cjs','phone','custom'], ['starting-credits-zero-desktop','starting-credits-browser.cjs','zero'], ['node-playtest-ordinary-funding', 'playtest-ordinary-funding.mjs'], ['fleet-playtest', 'fleet-playtest.cjs', '', '300'], ['fleet-playtest-ordinary-desktop', 'fleet-playtest-ordinary.cjs', '', '300'], ['fleet-playtest-ordinary-phone', 'fleet-playtest-ordinary.cjs', 'phone', '300']);
LIST.push(['mission-live', 'mission-live.cjs'], ['node-mission-presentation', 'mission-presentation.mjs'], ...['desktop', 'phone', 'phone-wide'].map(n => ['mission-hud-' + n, 'mission-hud.cjs', n]));
LIST.push(['node-deeds', 'deeds.mjs'], ['node-approaches', 'approaches.mjs'], ['node-assist', 'assist.mjs'], ['node-crisis', 'crisis.mjs'], ['node-calls', 'calls.mjs'], ['depth', 'depth.cjs'], ['crisis-phone', 'crisis-phone.cjs']);
LIST.push(['foes', 'foes.cjs'], ['node-fractured-routes', 'fractured-routes.mjs'], ['fractured-routes', 'fractured-routes.cjs'], ['node-first-watch', 'first-watch.mjs'], ['first-watch', 'first-watch.cjs'], ['first-watch-touch', 'first-watch.cjs', 'touch']);
LIST.push(['first-watch-early-public-desktop','first-watch.cjs','early','300'],['first-watch-early-private-desktop','first-watch.cjs','early','private','300'],['first-watch-early-public-touch','first-watch.cjs','touch','early','300'],['first-watch-early-private-touch','first-watch.cjs','touch','early','private','300']);
LIST.push(['asset-quality-visual-desktop','asset-quality-visual.cjs','desktop','300'],['asset-quality-visual-phone','asset-quality-visual.cjs','phone','300']);
LIST.push(['node-expansion-kits','expansion-kits.mjs']);
LIST.push(['node-asset-forge','asset-forge.mjs'],['node-vendor-generator','vendor-generator-recovery.mjs']);
LIST.push(['node-orbital-service-rooms','orbital-service-rooms.mjs']);
LIST.push(['node-orbit-interiors','orbit-interiors.mjs'],['orbit-interiors','orbit-interiors.cjs']);
LIST.push(['spires','spires.cjs'], ['spires-phone','spires.cjs','phone-smoke'], ['node-tower-navigation','tower-navigation.mjs'], ['node-spires-story','spires-story.mjs']);

LIST.push(['node-frontier-glass-entrance','frontier-glass-entrance.mjs']);
LIST.push(['node-cinder-crew','cinder-crew.mjs'],['cinder-crew-desktop','cinder-crew-browser.cjs','desktop'],['cinder-crew-phone','cinder-crew-browser.cjs','phone']);
LIST.push(...['desktop','phone'].map(n=>['material-production-'+n,'material-production.cjs',n,'300']));
LIST.push(['node-crowd-outfits','crowd-outfits.mjs'],['crowd-figures-desktop','crowd-figures.cjs','desktop'],['crowd-figures-phone','crowd-figures.cjs','phone'],['crowd-worlds-desktop','crowd-worlds.cjs','desktop'],['crowd-worlds-phone','crowd-worlds.cjs','phone']);
LIST.push(['node-asset-shard','asset-shard.mjs'],['node-character-lifetime','character-lifetime.mjs']);
LIST.push(['node-animation','animation.mjs'],['animation-live-desktop','animation-live.cjs','desktop'],['animation-live-phone','animation-live.cjs','phone'],['animation-player-desktop','animation-player.cjs','desktop'],['animation-player-phone','animation-player.cjs','phone'],['animation-combat-desktop','animation-player.cjs','desktop','combat'],['animation-combat-phone','animation-player.cjs','phone','combat'],['animation-ride-desktop','animation-ride.cjs','desktop'],['animation-ride-phone','animation-ride.cjs','phone']);
LIST.push(...['lord-malek','carnivorous','odessa','tamsin','brannik','sable','varro','mara','marsh'].map(who => ['character-'+who,'character-models.cjs',who]));
LIST.push(['marsh-character-desktop','marsh-character.cjs','desktop','300'],['marsh-character-phone','marsh-character.cjs','phone','300']);
LIST.push(['node-asset-places','asset-places.mjs'],['node-asset-cache','asset-cache-sw.cjs'],...['desktop','phone'].map(n=>['asset-cache-'+n,'asset-cache.cjs',n]),['kharuun-copper-interior-desktop','kharuun-copper-interior.cjs','desktop'],['kharuun-copper-interior-phone','kharuun-copper-interior.cjs','phone']);
LIST.push(['node-telemetry','telemetry.cjs'],['node-gameplay-metrics','gameplay-metrics.cjs'],['gameplay-metrics-desktop','gameplay-metrics-browser.cjs','desktop','300'],['gameplay-metrics-phone','gameplay-metrics-browser.cjs','phone','300']);
LIST.push(['node-npc-ambient','npc-ambient.cjs'],['npc-ambient-desktop','npc-ambient-browser.cjs','desktop','300'],['npc-ambient-phone','npc-ambient-browser.cjs','phone','300']);
LIST.push(['node-squadron','squadron.mjs']);
// Living Galaxy work (docs/LIVING_GALAXY.md)
LIST.push(['node-territory','territory.mjs'],['territory','territory.cjs','300'],['territory-input-desktop','territory-input.cjs','desktop','300'],['territory-input-phone','territory-input.cjs','phone','300']);
LIST.push(['node-quest-feedback','quest-feedback.mjs'],['quest-investigation-covered','quests.cjs','investigation','--covered','300'],['quest-investigation-phone','quests.cjs','investigation','--phone','300'],['quest-investigation-phone-covered','quests.cjs','investigation','--phone','--covered','300']);
LIST.push(['node-capital-displays','capital-displays.mjs']);
LIST.push(['node-live-displays','live-displays.mjs'],['live-displays-desktop','live-displays-browser.cjs'],['live-displays-phone','live-displays-browser.cjs','phone']);
LIST.push(['node-halden-public-bulletin','halden-public-bulletin.mjs'],['halden-public-bulletin-desktop','live-displays-browser.cjs','bulletin','240'],['halden-public-bulletin-phone','live-displays-browser.cjs','phone','bulletin','240']);
LIST.push(['node-cockpit-instruments','cockpit-instruments.mjs'],['cockpit-desktop','cockpit-browser.cjs'],['cockpit-phone','cockpit-browser.cjs','phone'],['node-district-looks','district-looks.mjs'],['node-district-facades','district-facades.mjs'],['node-halden-visuals','halden-visuals.mjs'],['node-open-road','open-road.mjs'],['node-convergence','convergence.mjs'],['convergence-tender-relay-desktop','convergence-tender-relay.cjs'],['node-saga','saga.mjs'],['node-saga-company-muster','saga-company-muster.mjs'],['node-saga-lamps-company','saga-lamps-company.mjs'],['node-saga-clock-passage','saga-clock-passage.mjs'],['node-saga-heirs-clock','saga-heirs-clock.mjs'],['saga-heirs-clock-phone','saga-heirs-clock.cjs','phone'],['saga-clock-passage-desktop','saga-clock-passage.cjs'],['saga-lamps-company-phone','saga-lamps-company.cjs','phone'],['saga-company-muster-desktop','saga-company-muster.cjs'],['saga-places-desktop','saga-places.cjs'],['convergence-desktop','convergence.cjs'],['convergence-refuse-desktop','convergence.cjs','refuse'],['convergence-recover','convergence-recover.cjs'],['convergence-play-desktop','convergence-play.cjs','until=cv_kharuun','secs=300'],['convergence-play-phone','convergence-play.cjs','phone','b','until=cv_kharuun','secs=300'],['open-road-desktop','open-road.cjs'],['node-open-muster','open-muster.mjs'],['node-open-muster-native','open-muster-native.mjs'],['open-muster-lifecycle','open-muster.cjs'],['open-muster-desktop','open-muster-input.cjs','desktop'],['open-muster-phone','open-muster-input.cjs','phone'],['node-signatures','signatures.mjs'],['signatures-desktop','signatures.cjs'],['node-companions','companions.mjs'],['companions-desktop','companions.cjs'],['node-orbit-battles','orbit-battles.mjs'],['orbit-battles-desktop','orbit-battles.cjs']);
LIST.push(['node-zenith-intelligence','zenith-intelligence.mjs'],['zenith-intelligence-desktop','zenith-intelligence.cjs','desktop'],['zenith-intelligence-phone','zenith-intelligence.cjs','phone']);
LIST.push(['node-flight-power','flight-power.mjs'],['flight-systems-desktop','flight-systems.cjs','desktop','300'],['flight-systems-phone','flight-systems.cjs','phone','300']);
LIST.push(['saga-dialogue-desktop','saga-dialogue-browser.cjs'],['saga-dialogue-phone','saga-dialogue-browser.cjs','--phone']); // existing saga- advisory selector
// The Long Lane: two browser playthroughs, with different answers, for each book a player can open; node-saga reads every answer
for (const id of ['rooms', 'lanterns', 'fleet', 'school', 'lull', 'company', 'shift', 'lastlamps', 'roads', 'seat', 'lamps', 'clock', 'heirs']) LIST.push([`saga-${id}-desktop`, 'saga.cjs', id], [`saga-${id}-other-desktop`, 'saga.cjs', id, '1']);
LIST.push(['saga-heirs-third-desktop', 'saga.cjs', 'heirs', '2']);
LIST.push(['saga-rooms-late-desktop', 'saga.cjs', 'rooms', 'late'], ['saga-seat-after-desktop', 'saga.cjs', 'seat', 'after']); // a shelf book opened while Corrin is missing, and after The Lamp Line
LIST.push(['node-metropolitan-fabric', 'metropolitan-fabric.mjs'], ['node-concord-rows', 'concord-rows.mjs'], ['node-drain-road', 'drain-road.mjs'], ['node-bonds', 'bonds.mjs'], ['node-local-work', 'local-work.mjs'],['local-work-dialogue-desktop','local-work-dialogue.cjs','desktop'],['local-work-dialogue-phone','local-work-dialogue.cjs','phone'], ...['city', 'kharuun', 'worlds'].map(k => ['local-work-' + k, 'local-work.cjs', k, '300']));
LIST.push(['local-work-city-phone', 'local-work.cjs', 'city', 'phone', '300']);
LIST.push(['node-veyra-orbital-expansion','veyra-orbital-expansion.mjs'],['veyra-orbital-expansion-desktop','veyra-orbital-browser.cjs','desktop'],['veyra-orbital-expansion-phone','veyra-orbital-browser.cjs','phone'],['veyra-orbital-views-desktop','veyra-orbital-views.cjs','desktop'],['veyra-orbital-views-phone','veyra-orbital-views.cjs','phone']);
LIST.push(['node-fleet-detail','fleet-detail.mjs'],...['desktop','phone'].map(n=>['fleet-detail-'+n,'fleet-detail-browser.cjs',n]));
LIST.push(['node-rock-collision','rock-collision.mjs']);
LIST.push(['node-targeting','targeting.mjs']);
LIST.push(['node-hull-boxes','hull-boxes.mjs']);
LIST.push(['node-mission-cues','mission-cues.mjs'],['node-mission-cinematic-integration','mission-cinematic-integration.mjs']);
LIST.push(['node-resistance-flight-group','resistance-flight-group.mjs'],['resistance-flight-group-desktop','resistance-flight-group.cjs','desktop','300'],['resistance-flight-group-phone','resistance-flight-group.cjs','phone','relief','300'],['patience-briefing-desktop','patience-briefing.cjs','desktop','300'],['patience-briefing-phone','patience-briefing.cjs','phone','300']);
LIST.push(['node-campaign-cinematics','campaign-cinematics.mjs'],...['desktop','phone'].map(n=>['campaign-cinematics-'+n,'campaign-cinematics.cjs',n]));
LIST.push(['node-audio-immersion','audio-immersion.mjs'], ['node-immersion-presentation','immersion-presentation.mjs']);
for (const device of ['desktop','phone']) { LIST.push(['immersion-'+device,'immersion-browser.cjs',device],['prologue-motion-'+device,'prologue-motion.cjs',device],['prologue-relief-'+device,'prologue-relief.cjs',device],['prologue-footwork-'+device,'prologue-footwork.cjs',device],['prologue-shipboard-'+device,'prologue-shipboard-fresh.cjs',device],['prologue-shipboard-practice-'+device,'prologue-shipboard-fresh.cjs',device,'practice']); }
LIST.push(['prologue-hush-desktop','prologue-hush.cjs','desktop','240'],['prologue-hush-phone','prologue-hush.cjs','phone','240']);
LIST.push(...['desktop','phone'].flatMap(device=>[['prologue-rover-'+device,'prologue-rover.cjs',device,'240'],['prologue-rover-skip-'+device,'prologue-rover.cjs',device,'skip','240']]));
LIST.push(...['desktop','phone'].map(device=>['prologue-projectile-'+device,'prologue-projectile.cjs',device,'240']));
LIST.push(...['desktop','phone'].map(device=>['prologue-flight-practice-'+device,'prologue-flight-practice.cjs',device,'240']));
LIST.push(['node-prologue-shipboard','prologue-shipboard.mjs'],['prologue-shipboard-award','prologue-shipboard-fresh.cjs','desktop','award']);
LIST.push(...['desktop','phone'].map(device=>['prologue-shipboard-navigation-'+device,'prologue-shipboard-fresh.cjs',device,'navigation']));
LIST.push(...['desktop','phone'].map(n=>['map-planets-'+n,'map-planets.cjs',n]));
LIST.push(['node-graphics-diagnostics', 'graphics-diagnostics.mjs'], ['node-sky-light', 'sky-light.mjs'], ['render-fidelity-desktop', 'render-fidelity.cjs', 'tiers=0,2,3', '300'], ['render-fidelity-phone', 'render-fidelity.cjs', 'phone', '300'], ['render-lifecycle-desktop', 'render-lifecycle.cjs', '', '300'], ['render-lifecycle-phone', 'render-lifecycle.cjs', 'phone', '300'], ['fleet-residency-desktop', 'fleet-residency.cjs'], ['fleet-residency-phone', 'fleet-residency.cjs', 'phone']);
LIST.push(...['desktop','phone'].map(profile=>['render-lifecycle-static-city-'+profile,'render-lifecycle-static-city.cjs',profile,'360']));
LIST.push(['node-city-detail-residency','city-detail-residency.mjs'],['node-native-city-detail','native-city-detail.mjs'],...['desktop','phone'].map(profile=>['city-detail-browser-'+profile,'city-detail-browser.cjs',profile,'360']));
LIST.push(['node-gpu-sweep', 'gpu-sweep.mjs']);
LIST.push(['node-surface-overlaps','surface-overlaps.mjs'],['node-pack-surface','pack-surface.mjs']);
LIST.push(['node-five-worlds','five-worlds.mjs'], ['node-metro-anchor-equivalence','metro-anchor-equivalence.mjs']);
LIST.push(['node-ordinary-route-diagnostic','ordinary-route-diagnostic.mjs']);
LIST.push(['node-connected-worlds','connected-worlds.mjs'],['connected-worlds-desktop','connected-worlds-live.cjs','desktop','300'],['connected-worlds-phone','connected-worlds-live.cjs','phone','300']);
LIST.push(['glassway-walk-touch','glassway-walk.cjs','touch']);
for (const id of ['habes-landmarks','chandra-hearing']) {
  LIST.push([id+'-desktop',id+'.cjs'], [id+'-touch',id+'.cjs','touch']);
}
LIST.push(['node-corrowmere','corrowmere.mjs'],['corrowmere-browser','corrowmere-browser.cjs','','300'],['corrowmere-browser-touch','corrowmere-browser.cjs','touch','300'],['node-habes','habes.mjs'],['node-habes-court','habes-court.mjs'],['habes-browser','habes-browser.cjs','','300'],['habes-browser-touch','habes-browser.cjs','touch','300']);
LIST.push(['node-marrowlight-palace-exterior','marrowlight-palace-exterior.mjs']);
LIST.push(['node-elyndra-harbour','elyndra-harbour.mjs']);
LIST.push(['node-pelagic-planter-fidelity','pelagic-planter-fidelity.mjs'],['pelagic-planter-desktop','pelagic-planter-fidelity.cjs','desktop','300'],['pelagic-planter-phone','pelagic-planter-fidelity.cjs','phone','300']);
LIST.push(['elyndra-harbour-desktop','elyndra-harbour-browser.cjs','desktop','300'],['elyndra-harbour-phone','elyndra-harbour-browser.cjs','phone','300'],['elyndra-harbour-recovery-desktop','elyndra-harbour-recovery-browser.cjs','desktop','180'],['elyndra-harbour-recovery-phone','elyndra-harbour-recovery-browser.cjs','phone','180']);
LIST.push(['node-elyndra','elyndra.mjs'],['elyndra-desktop','elyndra.cjs'],['elyndra-phone','elyndra.cjs','phone']);
LIST.push(['habes-orbit-touch','habes-orbit-touch.cjs','','300']);
LIST.push(['habes-first-petition-desktop','habes-first-petition.cjs','desktop','300'],['habes-first-petition-phone','habes-first-petition.cjs','phone','300'],['elyndra-second-tally-desktop','elyndra-second-tally.cjs','desktop','300'],['elyndra-second-tally-phone','elyndra-second-tally.cjs','phone','300']);
LIST.push(['node-chandra-seven','chandra-seven.mjs'],['chandra-seven-browser','chandra-seven-browser.cjs','','300'],['chandra-seven-browser-touch','chandra-seven-browser.cjs','touch','300']);
LIST.push(['chandra-story-browser-desktop','chandra-story-browser.cjs','desktop'],['chandra-story-browser-touch','chandra-story-browser.cjs','touch'],['chandra-story-budget-desktop','chandra-story-budget.cjs','desktop'],['chandra-story-budget-phone','chandra-story-budget.cjs','phone']);
LIST.push(['node-kharuun-irongrave-exteriors','kharuun-irongrave-exteriors.mjs']);
LIST.push(['node-ashwater-ladle-fidelity','ashwater-ladle-fidelity.mjs'],['ashwater-ladle-desktop','ashwater-ladle-fidelity.cjs','desktop','300'],['ashwater-ladle-phone','ashwater-ladle-fidelity.cjs','phone','300']);
LIST.push(['node-kharuun-cistern-fidelity','kharuun-cistern-fidelity.mjs'],['kharuun-cistern-desktop','kharuun-cistern-fidelity.cjs','desktop','300'],['kharuun-cistern-phone','kharuun-cistern-fidelity.cjs','phone','300']);
LIST.push(['node-chandra-narrative','chandra-narrative.mjs'],['node-chandra-story','chandra-story.mjs'],['node-chandra-orbit-immersion','chandra-orbit-immersion.mjs'],['node-chandra','chandra.mjs'],['node-chandra-votive-exteriors','chandra-votive-exteriors.mjs'],['chandra-travel','chandra.cjs'],['chandra-touch','chandra.cjs','phone']);
LIST.push(['halden-navigation-desktop','halden-navigation.cjs','desktop'],['halden-navigation-phone','halden-navigation.cjs','phone']);
LIST.push(['metro', 'metro.cjs'], ['node-metro', 'metro.mjs'], ['node-ambient-motion', 'ambient-motion.mjs'], ['node-halden-work', 'halden-work.mjs'], ['node-vehicle-berths', 'vehicle-berths.mjs'], ['halden-civilization-desktop','halden-civilization.cjs','desktop'],['halden-civilization-phone','halden-civilization.cjs','phone'],['halden-freight-desktop','halden-freight.cjs','desktop'],['halden-freight-phone','halden-freight.cjs','phone'],['node-halden-sanctuary','halden-sanctuary.mjs'],['halden-sanctuary-desktop','halden-sanctuary.cjs','desktop'],['halden-sanctuary-phone','halden-sanctuary.cjs','phone']);
LIST.push(['node-civilian-depth','civilian-depth.mjs'],['node-halden-activity','halden-activity.mjs'],['halden-activity-desktop','halden-activity.cjs','desktop'],['halden-activity-phone','halden-activity.cjs','phone'],['halden-crowd-crossing-desktop','halden-crowd-crossing.cjs','desktop'],['halden-crowd-crossing-phone','halden-crowd-crossing.cjs','phone'],['node-local-counter-context','local-counter-context.mjs'],['node-interior-service-rounds','interior-service-rounds.mjs'],['node-tamsin-followup','tamsin-followup.mjs'],['local-crowd-desktop','local-crowd-routines.cjs','desktop'],['local-crowd-phone','local-crowd-routines.cjs','touch'],['local-counter-desktop','local-counter-context.cjs','desktop'],['local-counter-phone','local-counter-context.cjs','touch'],['card-memory-desktop','card-opponent-memory.cjs','desktop'],['card-memory-phone','card-opponent-memory.cjs','touch'],['tamsin-followup-desktop','tamsin-followup.cjs','desktop'],['tamsin-followup-phone','tamsin-followup.cjs','touch']);
LIST.push(['node-attack-corvette-fitout','attack-corvette-fitout.mjs'], ...['desktop','phone'].flatMap(profile=>['a','b'].map(hull=>['capital-attack-corvette-'+profile+'-'+hull,'attack-corvettes-browser.cjs',profile,hull,'360'])));
LIST.push(...['kharuun','elyndra','chandra','habes'].flatMap(planet=>[['desktop','a'],['phone','b']].map(([profile,hull])=>['capital-attack-corvette-'+planet+'-'+profile+'-'+hull,'attack-corvettes-browser.cjs',profile,hull,'360',planet])));
LIST.push(['node-attack-capital-fitout','attack-capital-fitout.mjs','--registered'], ...[['desktop','veyra-attack-frigate-a'],['phone','elyndra-attack-frigate-b'],['desktop','kharuun-attack-cruiser-a'],['phone','kharuun-attack-cruiser-b'],['desktop','chandra-attack-carrier-a'],['phone','chandra-attack-carrier-b'],['desktop','habes-attack-dreadnought-a'],['phone','habes-attack-dreadnought-b']].map(([profile,id])=>['capital-attack-capital-'+profile+'-'+id,'attack-capital-browser.cjs',profile,id,'360']));
LIST.push(['node-capital-worlds','capital-worlds.mjs'],['node-capital-fleet','capital-fleet.mjs'],['capital-fleet-desktop','capital-fleet.cjs','desktop'],['capital-fleet-phone','capital-fleet.cjs','phone'],['capital-corvettes-desktop','capital-corvettes.cjs','desktop'],['capital-corvettes-phone','capital-corvettes.cjs','phone'],['node-capital-locker','capital-locker.mjs'],['capital-locker-desktop','capital-locker.cjs','desktop'],['capital-locker-phone','capital-locker.cjs','phone']);
LIST.push(['node-orbit-packages','orbit-packages.mjs'],['node-capital-roadmap','capital-roadmap.mjs'],['node-capital-helm','capital-helm.mjs'],['node-capital-minimap','capital-minimap.mjs'],['node-capital-interior','capital-interior.mjs'],['node-capital-hulls','capital-hulls.mjs'],['node-attack-hull-art','attack-hull-art.mjs'],['node-sovereign-carrier-art','sovereign-carrier-art.mjs'],['node-capital-services','capital-services.mjs'],['capital-crew-desktop','capital-crew.cjs','desktop'],['capital-crew-phone','capital-crew.cjs','phone'],['node-capital-resolute','capital-resolute.mjs'],['capital-large-desktop','capital-large.cjs','desktop'],['capital-large-phone','capital-large.cjs','phone'],['capital-resolute-desktop','capital-resolute.cjs','desktop'],['capital-resolute-phone','capital-resolute.cjs','phone']);
LIST.push(['node-vehicle-tiers','vehicle-tiers.mjs'],['vehicle-tiers-desktop','vehicle-tiers-browser.cjs','desktop'],['vehicle-tiers-phone','vehicle-tiers-browser.cjs','phone']);
LIST.push(['node-starfighter-catalog', 'starfighter-catalog.mjs'], ['starfighter-yard', 'starfighter-yard.cjs', '', '300'], ['starfighter-yard-phone', 'starfighter-yard.cjs', 'phone', '300']);
LIST.push(...['desktop','phone'].map(profile => ['starfighter-fidelity-' + profile, 'vehicle-visual-fidelity.cjs', profile, '--starfighters', '240']));
LIST.push(['node-vehicle-tier-fidelity','vehicle-tier-fidelity.mjs'],['node-vehicle-tier-ground-fidelity','vehicle-ground-fidelity.mjs']);
LIST.push(['node-passenger-shuttle-fidelity','passenger-shuttle-fidelity.mjs'],['passenger-shuttle-desktop','passenger-shuttle-fidelity.cjs','desktop','300'],['passenger-shuttle-phone','passenger-shuttle-fidelity.cjs','phone','300']);
LIST.push(['node-civil-freighter-fidelity','civil-freighter-fidelity.mjs'],['civil-freighter-desktop','civil-freighter-fidelity.cjs','desktop','300'],['civil-freighter-phone','civil-freighter-fidelity.cjs','phone','300']);
// Each fixture owns the required preceding class, then buys and boards the named hull.
const capitalBoardingHulls = [
  'pathfinder', 'aegis', 'ascendant', 'imperium', 'sanctuary', 'ark',
  'citadel', 'colossus', 'dominion', 'eternity', 'sovereign-carrier',
];
LIST.push(...capitalBoardingHulls.map(hull => [
  'capital-board-' + hull, 'capital-large.cjs', 'desktop', hull, ...(hull==='sovereign-carrier'?['360']:[]),
]));
LIST.push(['capital-board-sovereign-carrier-phone','capital-large.cjs','phone','sovereign-carrier','360']);
LIST.push(['node-vehicle-capital-fidelity','vehicle-capital-fidelity.mjs']);
LIST.push(['node-transport','transport.mjs'],['node-transport-lifecycle','transport-lifecycle.mjs'],['transport','transport.cjs'],['transport-city','transport-city.cjs'],['transport-fly','transport-fly.cjs'],['transport-touch','transport-touch.cjs','', '300']);
LIST.push(['vehicle-visual-fidelity-desktop','vehicle-visual-fidelity.cjs','desktop','300'],['vehicle-visual-fidelity-phone','vehicle-visual-fidelity.cjs','phone','300']);
LIST.push(['node-ashwater-life','ashwater-life.mjs']);
LIST.push(['node-npc-map','npc-map.mjs'], ['npc-map-desktop','npc-map.cjs','desktop','300'], ['npc-map-phone','npc-map.cjs','phone','300']);
LIST.push(['node-asset-index','asset-index.mjs'],['node-public-exhibitions','public-exhibitions.mjs'],['public-exhibition-desktop','public-exhibition-browser.cjs','desktop'],['public-exhibition-phone','public-exhibition-browser.cjs','phone']);
LIST.push(['node-hush-disciplines', 'hush-disciplines.mjs'], ['node-stillblade-forms','stillblade-forms.mjs'],['node-workshop','workshop.mjs'], ['node-act1-route','act1-route.mjs'], ['stillblade-forms-desktop','stillblade-forms.cjs'],['stillblade-workshop-desktop','stillblade-workshop.cjs','desktop'],['stillblade-workshop-touch','stillblade-workshop.cjs','touch'],['stillblade-workshop-phone','stillblade-workshop.cjs','phone'], ['stillblade-forms-touch','stillblade-forms.cjs','touch'],['act1-mentor','act1-chapters.cjs','mentor','300'],['act1-memories','act1-chapters.cjs','memories','300'],['act1-sanctuary','act1-chapters.cjs','sanctuary','300'],['act1-sanctuary-touch','act1-chapters.cjs','sanctuary','300','touch'],['act1-sanctuary-save','act1-chapters.cjs','sanctuary','300','resume'],['act1-malek','act1-chapters.cjs','malek','300'],['act1-malek-touch','act1-chapters.cjs','malek','300','touch'],['act1-malek-save','act1-chapters.cjs','malek','300','resume'],['act1-duels','act1-chapters.cjs','duels','300'],['act1-first-blade','act1-chapters.cjs','blade','300'],['act1-first-blade-touch','act1-chapters.cjs','blade','300','touch'], ['hush-revised-first','hush.cjs','1','300','revised'],['act1-chapter7-revised','campaign.cjs','7','420','revised'],['act1-chapter8-revised','campaign.cjs','8','420','revised']);
LIST.push(['node-stillblade-sword','stillblade-sword.mjs'],['stillblade-awakening-desktop','stillblade-awakening-browser.cjs','desktop'],['stillblade-awakening-phone','stillblade-awakening-browser.cjs','phone']);
LIST.push(['node-stillblade-expansion','stillblade-expansion.mjs'],['node-stillblade-workshop-expansion','stillblade-workshop-expansion.mjs'],['stillblade-workshop-expansion-desktop','stillblade-workshop-expansion.cjs','desktop','300'],['stillblade-workshop-expansion-phone','stillblade-workshop-expansion.cjs','phone','300']);
LIST.push(['node-blade-gesture','blade-gesture.mjs'],['blade-gesture-portrait','blade-gesture.cjs','portrait','300'],['blade-gesture-landscape','blade-gesture.cjs','landscape','300']);
LIST.push(['quiet-works-desktop','quiet-works-browser.cjs','desktop','300'],['quiet-works-phone','quiet-works-browser.cjs','phone','300']);
LIST.push(['m5-phone','campaign.cjs','5','300','phone'],['m6-phone','campaign.cjs','6','300','phone']);
LIST.push(['m7-phone','campaign.cjs','7','300','phone'],['m8-phone','campaign.cjs','8','300','phone']);
LIST.push(['iron-meridian-docking-desktop','iron-meridian-docking.cjs','desktop','300'],['iron-meridian-docking-phone','iron-meridian-docking.cjs','touch','300']);
// Full revised fresh-route acceptance is opt-in via direct act1-full.cjs;
// routine suites retain bounded chapter-specific jobs rather than repeating it.
LIST.push(['node-native-figure-buffers','native-figure-buffers.mjs'],['node-freed-buffers','freed-buffers.mjs']);
LIST.push(['node-native-vehicle-buffers','native-vehicle-buffers.mjs']);
LIST.push(['node-zenith-exterior','zenith-exterior.mjs'],['zenith-exterior-desktop','zenith-exterior-browser.cjs'],['zenith-exterior-phone','zenith-exterior-browser.cjs','phone']);
LIST.push(['node-natural-assets','natural-assets.mjs'],['node-ground-cover','ground-cover.mjs']);
LIST.push(['node-equipment-appearance','equipment-appearance.mjs'],['node-rpg-systems','rpg-systems.mjs'],['node-rpg-acquisition','rpg-acquisition.mjs'],['node-rpg-survey','rpg-survey.mjs'],['rpg-systems-desktop','rpg-systems-browser.cjs','desktop'],['rpg-systems-phone','rpg-systems-browser.cjs','phone']);
LIST.push(['node-ground-weapons','ground-weapons.mjs'],['node-ground-gear-catalogue','ground-gear-catalogue.mjs'],['node-hero-gun-appearance','hero-gun-appearance.mjs'],['ground-weapons-desktop','ground-weapons.cjs','desktop','300'],['ground-weapons-phone','ground-weapons.cjs','phone','300']);
LIST.push(['ground-weapons-tier1-desktop','ground-weapons.cjs','desktop','300','tier1'],['ground-weapons-tier1-phone','ground-weapons.cjs','phone','300','tier1']);
LIST.push(['node-utility-progression-gear','utility-progression-gear.mjs']);
LIST.push(['node-native-orbital-art','native-orbital-art.mjs'],['native-orbital-flight-desktop','native-orbital-flight.cjs','desktop'],['native-orbital-flight-phone','native-orbital-flight.cjs','phone']);
LIST.push(['node-mini-golf','mini-golf.mjs'],['mini-golf-desktop','mini-golf-browser.cjs','desktop'],['mini-golf-phone','mini-golf-browser.cjs','phone'],['mini-golf-round-desktop','mini-golf-round-browser.cjs','desktop','300'],['mini-golf-round-phone','mini-golf-round-browser.cjs','phone','300']);
const env = { ...process.env, NODE_PATH: [path.join(ROOT, 'node_modules'), process.env.NODE_PATH].filter(Boolean).join(path.delimiter) };
LIST.push(['node-world-lifecycle','world-lifecycle.mjs'],['node-zone-session','zone-session.mjs'],['node-render-service','render-service.mjs'],['node-orbit-stream','orbit-stream.mjs'],['node-asset-catalog','asset-catalog.mjs'],['node-building','building.mjs'],['zone-recovery','zone-recovery.cjs'],['node-habes-collision','habes-collision.mjs'],['node-world-packages-50','world-packages-50.mjs'],['node-planet-package','planet-package.mjs']);
LIST.push(['node-galactic-world-packages','galactic-world-packages.mjs'], ...['desktop','phone'].map(profile =>
  ['asset-production-visual-'+profile,'asset-production-visual.cjs',profile,'300']));
LIST.push(['node-galactic-expansions','galactic-expansions.mjs'],['node-galactic-resources','galactic-resources.mjs'],['node-galactic-preservation','galactic-preservation.mjs'],['node-galactic-campaign-catalogue','galactic-campaign-catalogue.mjs']);
LIST.push(['node-content-contracts','content-contracts.mjs']);
LIST.push(['node-gear-inventory','gear-inventory.mjs']);
LIST.push(['node-chandra-seven-tram-art','chandra-seven-tram-art.mjs'],['chandra-seven-tram-desktop','chandra-seven-tram-browser.cjs','desktop','300'],['chandra-seven-tram-phone','chandra-seven-tram-browser.cjs','phone','300']);
LIST.push(['resistance-flight-continuity-desktop','resistance-flight-continuity.cjs','desktop','300'],['resistance-flight-continuity-phone','resistance-flight-continuity.cjs','phone','300']);
LIST.push(['node-elyndra-harbour-heat-display','elyndra-harbour-heat-display.mjs'],['elyndra-harbour-heat-desktop','elyndra-harbour-heat-browser.cjs','desktop','300'],['elyndra-harbour-heat-phone','elyndra-harbour-heat-browser.cjs','phone','300']);
LIST.push(['node-forge-mini', 'forge-mini.mjs']);
LIST.push(['node-wayfarer-exercises','tutorial-exercises.mjs'],...['desktop','phone'].map(profile=>['wayfarer-services-save-'+profile,'wayfarer-services-save.cjs',profile,'240']));
LIST.push(...['desktop','phone'].map(profile=>['wayfarer-capital-exercises-'+profile,'wayfarer-capital-exercises.cjs',profile,'240']));
LIST.push(...['desktop','phone'].map(profile=>['wayfarer-travel-exercises-'+profile,'wayfarer-travel-exercises.cjs',profile,'240']));
LIST.push(...['desktop','phone'].map(profile=>['wayfarer-fleet-exercises-'+profile,'wayfarer-fleet-exercises.cjs',profile,'240']));
LIST.push(['node-wayfarer-hierarchy','wayfarer-hierarchy.mjs'],...['desktop','phone','portrait'].map(profile=>['wayfarer-hierarchy-'+profile,'wayfarer-hierarchy.cjs',profile]));
LIST.push(['node-wayfarer-codex','wayfarer-codex.mjs'],['node-wayfarer-terminal','wayfarer-terminal.mjs'],...['desktop','phone'].map(profile=>['wayfarer-terminal-'+profile,'wayfarer-terminal-browser.cjs',profile]));
LIST.push(['node-world-access','world-access.mjs'],...['desktop','phone'].map(profile=>['world-access-'+profile,'world-access-browser.cjs',profile,'240']));
LIST.push(['node-planet-world-access','planet-world-access.mjs'],...['desktop','phone'].flatMap(profile=>['small','capital'].map(route=>['planet-world-access-'+profile+'-'+route,'planet-world-access-browser.cjs',profile,route,'300'])));
LIST.push(['planet-world-access-prologue-desktop','planet-world-access-prologue.cjs','desktop','300'],['planet-world-access-prologue-phone','planet-world-access-prologue.cjs','phone','300']);
LIST.push(['node-faction-work-journal','faction-work-journal.mjs'],...['desktop','phone'].map(profile=>['faction-work-journal-'+profile,'faction-work-journal.cjs',profile,'240']));
LIST.push(['node-destination-search','destination-search.mjs'],['node-readability','readability.mjs'],['player-intelligence-desktop','player-intelligence.cjs','desktop'],['player-intelligence-phone','player-intelligence.cjs','phone']);
LIST.push(['live-functional-desktop','live-functional.cjs','desktop'],['live-functional-phone','live-functional.cjs','phone']);
LIST.push(['node-residence-stash','residence-stash.mjs'],['residence-stash-desktop','residence-stash.cjs','desktop'],['residence-stash-phone','residence-stash.cjs','phone'],['orbital-discovery-depth-desktop','orbital-discovery-depth.cjs','desktop'],['orbital-discovery-depth-phone','orbital-discovery-depth.cjs','phone']);
LIST.push(['node-pod-race','pod-race.mjs'],...['desktop','phone'].map(n=>['pod-race-'+n,'pod-race-browser.cjs',n,'300']));
LIST.push(['node-pod-race-fidelity','pod-race-fidelity.mjs']);
LIST.push(['node-chandra-towns','chandra-towns.mjs'],['chandra-towns-browser','chandra-towns-browser.cjs','','300'],['chandra-towns-browser-touch','chandra-towns-browser.cjs','touch','300'],['chandra-parcel-cancel-desktop','chandra-parcel-cancel-browser.cjs','desktop'],['chandra-parcel-cancel-touch','chandra-parcel-cancel-browser.cjs','touch']);
LIST.push(['node-planetary-wildlife','planetary-wildlife.mjs'],['planetary-wildlife-desktop','planetary-wildlife-browser.cjs','desktop','300'],['planetary-wildlife-phone','planetary-wildlife-browser.cjs','phone','300']);
LIST.push(['node-corpse-loot','corpse-loot.mjs'],['corpse-loot-desktop','corpse-loot-browser.cjs','desktop','300'],['corpse-loot-phone','corpse-loot-browser.cjs','phone','300']);
LIST.push(['node-wildlife-studies','wildlife-studies.mjs'],['wildlife-studies-desktop','wildlife-studies-browser.cjs','desktop','300'],['wildlife-studies-phone','wildlife-studies-browser.cjs','phone','300']);
LIST.push(['node-wildlife-rhythms','wildlife-rhythms.mjs'],['planetary-wildlife-expansion-desktop','planetary-wildlife-browser.cjs','desktop','expansion','300'],['planetary-wildlife-expansion-phone','planetary-wildlife-browser.cjs','phone','expansion','300']);
LIST.push(['node-halden-services','halden-services.mjs']);
LIST.push(['node-halden-public-services','halden-public-services.mjs'],['halden-public-services-desktop','halden-public-services.cjs','desktop','300'],['halden-public-services-phone','halden-public-services.cjs','phone','300']);
LIST.push(['node-halden-cell-cabinets','halden-cell-cabinets.mjs'],['halden-cell-cabinets-desktop','halden-cell-cabinets.cjs','desktop','300'],['halden-cell-cabinets-phone','halden-cell-cabinets.cjs','phone','300']);
LIST.push(['node-halden-food-dispensers','halden-food-dispensers.mjs'],['halden-food-dispensers-desktop','halden-food-dispensers.cjs','desktop','300'],['halden-food-dispensers-phone','halden-food-dispensers.cjs','phone','300']);
LIST.push(['node-halden-transit-cabinet','halden-transit-cabinet.mjs'],['halden-transit-cabinet-desktop','halden-transit-cabinet.cjs','desktop','300'],['halden-transit-cabinet-phone','halden-transit-cabinet.cjs','phone','300']);
LIST.push(['node-shop-accessibility','shop-accessibility.mjs'],...['desktop','phone'].map(n=>['shop-accessibility-'+n,'shop-accessibility-browser.cjs',n,'300']));
LIST.push(['node-shop-portal','shop-portal.mjs'],...['desktop','phone'].map(n=>['shop-portal-'+n,'shop-portal-browser.cjs',n,'300']));
LIST.push(...['desktop','phone'].map(n=>['market-rise-dispatch-'+n,'market-rise-dispatch.cjs',n,'300']));
LIST.push(['node-odessa-bay', 'odessa-bay.mjs'], ['odessa-workshop', 'odessa-workshop.cjs'], ['odessa-workshop-phone', 'odessa-workshop.cjs', 'phone']);
LIST.push(['odessa-dispatch-desktop','odessa-dispatch.cjs','desktop','300'],['odessa-dispatch-touch','odessa-dispatch.cjs','touch','300']);
LIST.push(['touch-pulse-charge','touch-pulse-charge.cjs']);
LIST.push(['node-halden-rig-batch','halden-rig-batch.mjs']);
LIST.push(['node-halden-compass-fidelity','halden-compass-fidelity.mjs'],['halden-compass-fidelity-desktop','halden-compass-fidelity.cjs','desktop','300'],['halden-compass-fidelity-phone','halden-compass-fidelity.cjs','phone','300']);
const softwareRelease=args.includes('--software-release');
const softwareBrowserOnly=args.includes('--software-browser-only');
const SLOW = /stillblade-awakening-browser|zenith-intelligence|prologue-relief|prologue-shipboard|capital-lifecycle-(?:helm|long|return)|moved-capital-return-diagnostic|capital-flagship-selection|capital-crew|starting-credits-browser|wayfarer-terminal-browser|fleet-battle|kharuun-operation-orbit-play\.cjs|corrowmere-browser|chandra-seven-browser|chandra-towns-browser|chandra-story-browser|convergence-play|halden-civilization|halden-sanctuary|halden-navigation|local-work-dialogue|kharuun-copper-interior|habes-landmarks|chandra-hearing|glassway-walk|onboarding|opening-choice|kindling|journey|aloft|opentouch|quests|campaign|hush|arena\.cjs|deeplevels\.cjs|interiors\.cjs|deeps\.cjs|saves\.cjs|encounters\.cjs|bounty\.cjs|story\.cjs|kharuun2?\.cjs|surface\.cjs|prologue\.cjs|metro\.cjs|live-functional\.cjs|budget\.cjs|zenith-commercial\.cjs|zenith-express\.cjs|zenith-pavilions\.cjs|zenith-visual\.cjs|footings\.cjs|capital-fleet\.cjs|capital-corvettes\.cjs|capital-locker\.cjs|capital-resolute\.cjs|capital-large\.cjs|open-muster(?:-input)?\.cjs|vehicle-tiers-browser\.cjs|public-exhibition-browser\.cjs/;
const limit = a => (+process.env.VB_TIMEOUT || 170) * (a.some(x => SLOW.test(x)) ? 3 : 1) * 1000;
const worst = rs => rs.find(r => r.kind !== 'pass') || rs[0];

const eligible = LIST.filter(([name, file]) => {
  if (softwareRelease && ['live-desktop','live-phone'].includes(name)) return false;
  if (softwareBrowserOnly && (name === 'syntax' || name.startsWith('node-'))) return false;
  if (tier === '1') return name === 'syntax' || name.startsWith('node-');
  if (tier === '2') return file?.endsWith('.cjs') && !name.startsWith('node-');
  return true;
});
const errors = args.filter(a => a.startsWith('-') && !['--json', '--accept', '--tier=1', '--tier=2', '--tier=3', '--software-release', '--software-browser-only'].includes(a))
  .map(a => `unknown option ${a}`);
if (softwareRelease && (tier !== '3' || accept)) errors.push('--software-release is only for Tier 3 without --accept');
if (softwareBrowserOnly && !softwareRelease) errors.push('--software-browser-only requires --software-release');
if (tiers.length > 1) errors.push('choose one tier');
if (tier === '2' && !only.length) errors.push('Tier 2 requires browser job prefixes');
if (tier === '3' && only.length) errors.push('Tier 3 runs the full suite and takes no prefixes');
if (accept && (tier === '1' || tier === '2')) errors.push('--accept requires --tier=3 or an explicit legacy prefix selection');
for (const prefix of only) {
  if (!prefix || !eligible.some(([name]) => name.startsWith(prefix))) errors.push(`no eligible job matches ${prefix}`);
}
if (errors.length) {
  const error = errors.join('. ');
  if (json) console.log(JSON.stringify({ tier, error, exitCode: 2, artifacts: null }));
  else console.error(error);
  process.exit(2);
}
const selected = eligible.filter(([name]) => (tier === '1' && name === 'syntax') ||
  (only.length ? only.some(prefix => name.startsWith(prefix)) : tier === '3'));
const SNAP = fs.mkdtempSync(path.join(os.tmpdir(), 'veyra-')), T = path.join(SNAP, 'tests'), SHOTS = path.join(T, 'shots');
const jobs = selected.map(([name, file, ...a]) => {
  if (name === 'syntax') return { name, baseKey: name, exec: async () => { // every module through node --check, each bounded
    const rs = [], out = []; for (const f of fs.readdirSync(path.join(SNAP, 'js')).filter(f => f.endsWith('.js'))) { const r = await runProc('node', ['--check', '--input-type=module'], { stdin: fs.readFileSync(path.join(SNAP, 'js', f)), timeoutMs: 30000, env }); rs.push(r); if (r.kind !== 'pass') out.push(`FAIL ${f} (${r.kind})\n${r.out}`); }
    if (!rs.length) return { kind: 'fail', code: 1, signal: null, out: 'FAIL no modules found', ms: 0 };
    return { ...worst(rs), out: out.join('\n'), ms: rs.reduce((s, r) => s + r.ms, 0) };
  } };
  const m = /^m(\d)$/.exec(name), g = /^gfx-(\d)$/.exec(name), argv = [path.join(T, file), ...a];
  return {
    name, baseKey: g ? 'gfx' : name, retry: !g, slow: ['m6', 'm8', 'gfx-1', 'gfx-2', 'gfx-3', 'm7', 'm5'].includes(name),
    result: m ? ['mission', +m[1]] : g ? ['gfx', +g[1]] : null,
    expects: m ? [`campaign${m[1]}.json`] : g ? [`gfx-${g[1]}.json`, `gfx-${g[1]}.expect.json`] : [],
    exec: () => runProc('node', argv, { timeoutMs: limit(argv), env: /^(vehicle-visual-fidelity|starfighter-fidelity)-/.test(name) ? {...env,VB_VEHICLE_BASE_SOURCE_ROOT:ROOT} : env }),
  };
});

(async () => {
  let code = 1, summary, error, artifacts = null;
  try {
    const needsBrowser = selected.some(([name]) => name !== 'syntax' && !name.startsWith('node-'));
    const needsAssets = selected.some(([name]) => name.startsWith('node-transport') || name === 'node-mini-golf' || name === 'node-veyra-orbital-expansion' || name === 'node-orbital-expansion' || name === 'node-connected-worlds' || name === 'node-metro' || name === 'node-halden-sanctuary' || name === 'node-asset-index' || name === 'node-public-exhibitions' || name === 'node-cinder-crew' || name === 'node-fleet-detail' || name === 'node-asset-cache' || name === 'node-asset-library' || name === 'node-material-library' || name === 'node-asset-catalogues' || name === 'node-intake-props' || name === 'node-craft-models' || name === 'node-asset-catalogue-capacity' || name === 'node-asset-places' || name === 'node-kharuun-cistern-fidelity' || name === 'node-prologue' || name === 'node-prologue-shipboard' || name === 'node-chandra' || name === 'node-chandra-seven' || name === 'node-chandra-orbit-immersion' || name === 'node-orbital-service-rooms' || name.startsWith('node-elyndra') || name === 'node-habes' || name === 'node-corrowmere' || name === 'node-zenith');
    const files = needsBrowser ? ['index.html', 'telemetry-config.json', 'asset-showroom.html', 'css', 'js', 'assets', 'tests'] : needsAssets ? ['js', 'assets', 'tests'] : ['js', 'tests'];
    if (selected.some(([name]) => name === 'node-gameplay-metrics' || name === 'node-npc-ambient')) files.push('api');
    if (selected.some(([name]) => name.startsWith('node-galactic-'))) for (const d of ['docs/data', 'tools/galactic-resource-check.mjs', 'assets']) if (!files.includes(d)) files.push(d);
    if (selected.some(([name]) => name === 'node-content-contracts')) for (const d of ['content', 'tools/content']) if (!files.includes(d)) files.push(d);
    if (selected.some(([name]) => name === 'node-gear-inventory')) for (const d of ['content', 'tools/content']) if (!files.includes(d)) files.push(d);
    if (selected.some(([name]) => name === 'node-forge-mini')) for (const d of ['forge-mini', 'assets', 'content']) if (!files.includes(d)) files.push(d);
    if (selected.some(([name]) => name === 'node-saga') && !files.includes('docs/data')) files.push('docs/data'); // the conversion register
    if (selected.some(([name]) => name === 'node-capital-roadmap') && !files.includes('docs/data')) files.push('docs/data/galactic-campaign-catalogue.json');
    if (selected.some(([name]) => name === 'node-flight-hud') && !files.includes('css')) files.push('css');
    if (selected.some(([name]) => ['node-orbit-stream', 'node-freed-buffers', 'node-gpu-sweep'].includes(name))) files.push('tools/build-hull-plans.mjs');
    if (selected.some(([name]) => ['node-asset-catalog', 'node-planet-package', 'node-building', 'node-character-lifetime'].includes(name)) && !files.includes('assets')) files.push('assets');
    if (selected.some(([name]) => name === 'node-asset-forge' || name === 'node-vendor-generator')) for (const d of ['assets', 'tools']) if (!files.includes(d)) files.push(d);
    if (selected.some(([name]) => /^node-(asset-(shard|index|library)|galactic-)/.test(name))) for (const d of ['tools/asset-manifests.mjs', 'tools/registry/characters.mjs', 'assets']) if (!files.includes(d)) files.push(d);
    if (selected.some(([name]) => name === 'node-craft-models') && !files.includes('tools')) for (const d of ['tools/blender/sources.mjs','tools/asset-manifests.mjs']) if (!files.includes(d)) files.push(d);
    if (selected.some(([name]) => name === 'node-asset-cache' || name.startsWith('asset-cache-'))) files.push('sw.js');
    if (selected.some(([name]) => name === 'node-animation') && !files.includes('tools')) files.push('tools/animation/library.json');
    if (selected.some(([name]) => name === 'node-galactic-noir')) for (const f of ['index.html','css','manifest.webmanifest','icon.svg']) if (!files.includes(f)) files.push(f);
    if (selected.some(([name]) => name === 'node-expansion-kits')) for (const d of ['expansions', 'tools', 'assets', 'docs/data', 'index.html', 'sw.js', 'asset-showroom.html', '.vercelignore']) if (!files.includes(d)) files.push(d);
    for (const d of files) fs.cpSync(path.join(ROOT, d), path.join(SNAP, d), { recursive: true, filter: f => !f.endsWith('shots') });
    fs.mkdirSync(SHOTS, { recursive: true });
    ({ code, summary } = await runSuite({
      jobs, shots: SHOTS, baseline: BASE, accept, parallel: +process.env.VB_JOBS || 3,
      log: json ? () => {} : console.log,
    }));
  } catch (e) { error = e.message; code = 1; }
  finally {
    try {
      if (fs.existsSync(SHOTS)) {
        for (const f of ['logs', 'suite.json']) fs.rmSync(path.join(OUTPUT, f), { recursive: true, force: true });
        fs.cpSync(SHOTS, OUTPUT, { recursive: true });
        artifacts = { directory: OUTPUT, logs: path.join(OUTPUT, 'logs'),
          report: summary?.jobs ? path.join(OUTPUT, 'suite.json') : null };
      }
    } catch (e) { error = 'could not copy results: ' + e.message; code = 1; }
    fs.rmSync(SNAP, { recursive: true, force: true });
  }
  {
    const records = summary?.jobs || [];
    const byStatus = summary?.byStatus || {};
    const compact = {
      tier, exitCode: code, durationMs: Date.now() - started,
      total: summary?.total ?? jobs.length, passed: summary?.passed ?? 0,
      uncompleted: jobs.length - records.length,
      jobs: records.map(r => ({ name: r.name, status: r.status,
        durationMs: r.attempts.reduce((ms, a) => ms + a.ms, 0) })),
      failed: records.filter(r => r.status !== 'pass').length, byStatus,
      timedOutAttempts: records.reduce((n, r) => n + r.attempts.filter(a => a.kind === 'timeout').length, 0),
      failures: records.filter(r => r.status !== 'pass').map(r => ({
        name: r.name, status: r.status, reasons: r.problems, notes: r.notes,
        durationMs: r.attempts.reduce((ms, a) => ms + a.ms, 0), attempts: r.attempts,
      })),
      unavailable: records.flatMap(r => r.unavailable.map(reason => ({ name: r.name, reason }))),
      interrupted: summary?.interrupted ?? null, baselineUpdate: summary?.accept ?? null,
      error: error || summary?.error || null, artifacts,
    };
    try {
      fs.mkdirSync(OUTPUT, { recursive: true });
      compact.artifacts = { ...artifacts, summary: path.join(OUTPUT, 'summary.json') };
      const pending = compact.artifacts.summary + '.tmp-' + process.pid;
      fs.writeFileSync(pending, JSON.stringify(compact) + '\n');
      fs.renameSync(pending, compact.artifacts.summary); // readers see a complete verdict or none
    } catch (e) {
      compact.error = [compact.error, 'could not save summary: ' + e.message].filter(Boolean).join('; ');
      compact.exitCode = code = 1;
    }
    if (json) console.log(JSON.stringify(compact));
    else if (compact.error) console.error('BAD   ' + compact.error);
  }
  process.exitCode = code;
})();
