// Dependency-aware conservative risk selection for the exact merge tree.
// Unknown or shared code escalates rather than silently losing coverage.
const { execFileSync } = require('node:child_process');
const { appendFileSync } = require('node:fs');
const areas = {
  ui: ['player-intelligence-desktop', 'player-intelligence-phone', 'mobile-ux-', 'mobile-flight-layout', 'onboarding-phone', 'onboarding-phone-wide'],
  travel: ['planet-travel', 'zenith-commercial', 'zenith-express-', 'chandra-travel', 'chandra-touch', 'elyndra-desktop', 'elyndra-phone', 'habes-browser', 'orbital-discovery-depth-'],
  city: ['metro', 'surface-urban', 'urban-walk','footings'],
  civilian: ['local-crowd-desktop','local-crowd-phone','local-counter-desktop','local-counter-phone'],
  narrative: ['prologue-desktop', 'prologue-phone', 'campaign-cinematics-', 'opening-choice-torn', 'opening-choice-signed', 'onboarding'],
  capital: ['capital-fleet-desktop','capital-fleet-phone'],
  vehicles: ['vehicle-tiers-desktop','vehicle-tiers-phone'],
  orbitalArt: ['native-orbital-flight-desktop','native-orbital-flight-phone'],
  golf: ['mini-golf-desktop','mini-golf-phone','mini-golf-round-desktop','mini-golf-round-phone'],
  exhibitions: ['public-exhibition-desktop','public-exhibition-phone'],
  act1: ['act1-first-blade','act1-sanctuary-save','act1-malek-save','act1-duels','stillblade-forms-touch'],
  rpg: ['rpg-systems-desktop','rpg-systems-phone','shop','safehouse','residence-stash-'],
  assets: ['asset-showroom', 'quality', 'budget-phone', 'budget-desktop'],
};
const groups = {
  ui: /^(css\/|js\/(ui|input|map|readability|destination-search|flight-hud|objective-tracker)|tests\/(mobile|touch|map|input|objective-tracker))/,
  travel: /^(js\/(space|orbit|universe|zenith|caps|capitals|celestial|veyra|kharuun|elyndra|chandra|habes|fleet|vehicle)|tests\/(planet-|orbit|zenith|chandra|elyndra|habes|fleet|kharuun))/,
  city: /^(js\/(city|district|metro|road|surface|transport|world|crowd)|tests\/(metro|road|surface|urban|glassway))/,
  civilian: /^(js\/(civilian-routines|crowd|tamsin|cards|interiorlife|shop|missions)|tests\/(local-crowd|local-counter|civilian-depth|tamsin-followup|card-opponent|interior-service))/,
  narrative: /^(js\/(mission|campaign|prologue|onboarding|saves|rpg|journal|dialogue|relation)|tests\/(mission|campaign|prologue|onboarding|opening|saves|character|relations))/,
  capital: /^(js\/(capital|capitals|hangar|saves)|tests\/capital-fleet)/,
  vehicles: /^(js\/(vehicle|fleet|garage|hangar|ships|kharuun)|tests\/vehicle-tier)/,
  orbitalArt: /^(js\/(planet-art|celestial-view)|tests\/native-orbital-)/,
  golf: /^(js\/(mini-golf|footings|footlife)|tests\/mini-golf)/,
  exhibitions: /^(asset-showroom\.html|js\/(public-exhibition|asset-index|asset-places|asset-showroom|ui)|tests\/(public-exhibition|asset-index))/,
  act1: /^(js\/(act1|hush|stillblade|melee|powers|missions|people|saves)|tests\/(act1|hush|stillblade))/,
  rpg: /^(js\/(rpg|catalog|item-families|equipment|inventory|invui|shop|merchants|safehouse|player|saves)|tests\/(rpg|equipment|commerce|residence-stash|safehouse))/,
  assets: /^(assets\/|asset-showroom\.html|js\/(asset|gfx|post|weather|celestial|planet-art|city|world|zenith|chandra|elyndra|habes|space|kharuun|people|crowd|equipment-appearance|static-buffers|rig-shadow)|tests\/(asset|budget|gfx|quality|gpu-check))/,
};
// Each feature is mapped to its existing deterministic dependencies, not a
// universal Tier 1 run. Cross-system, persistence and unknown changes retain
// full Tier 1 plus all established browser smoke areas.
const deterministic = {
  ui: ['node-input-aim','node-objective-tracker','node-flight-hud','node-notification-priority','node-galactic-noir','node-mapdata','node-onboarding','node-destination-search','node-readability'],
  travel: ['node-universe','node-five-worlds','node-orbital','node-orbit-facilities','node-orbital-expansion','node-celestial','node-zenith','node-vehicle-state','node-kharuun-','node-chandra','node-elyndra','node-habes','node-saves'],
  city: ['node-city-cache','node-road','node-bridge','node-surface-','node-metro','node-mapdata','node-liftmarks','node-deeplevels','node-interiors','node-rover'],
  civilian: ['node-civilian-depth','node-local-counter-context','node-interior-service-rounds','node-tamsin-followup','node-relations','node-cards','node-commerce','node-jobplay','node-factions'],
  narrative: ['node-veyra-campaign','node-mission-cues','node-mission-cinematic-integration','node-campaign-cinematics','node-prologue','node-onboarding','node-relations','node-jobplay','node-jobflight','node-saves'],
  capital: ['node-capital-fleet','node-fleet','node-hangar','node-orbital','node-saves'],
  vehicles: ['node-vehicle-tiers','node-vehicle-state','node-fleet','node-rover','node-saves','node-hangar'],
  orbitalArt: ['node-native-orbital-art','node-celestial','node-universe','node-orbital','node-gpu-check'],
  golf: ['node-mini-golf','node-deeplevels','node-road','node-saves'],
  exhibitions: ['node-asset-index','node-public-exhibitions','node-asset-places','node-asset-library','node-zenith'],
  act1: ['node-act1-route','node-hush-disciplines','node-stillblade-forms','node-veyra-campaign','node-saves','node-prologue','node-mission-cues'],
  rpg: ['node-residence-stash','node-rpg-','node-equipment-appearance','node-catalog','node-items','node-commerce','node-econ','node-saves','node-relations'],
  assets: ['node-asset-library','node-asset-places','node-asset-index','node-gpu-check','node-city-cache','node-metro','node-chandra','node-habes','node-elyndra','node-native-orbital-art','node-zenith'],
};
const dataChecks = {
  'js/lines.js': ['node-civilian-depth','node-veyra-campaign','node-mission-cues','node-onboarding'],
  'js/catalog.js': deterministic.rpg,
  'js/item-families.js': deterministic.rpg,
  'js/merchants.js': ['node-commerce','node-catalog','node-econ','node-rpg-','node-saves'],
  'js/economy.js': ['node-econ','node-commerce','node-contracts','node-saves','node-rpg-'],
  'assets/CREDITS.md': ['node-asset-library','node-asset-index','node-asset-places'],
};
// Policy-only edits still run the required Integration validation job and
// orchestration fixtures, but cannot justify replaying the game. No wildcard
// exemption for CI or tools: unknown CI files escalate.
const policyOnly = new Set(['.github/workflows/validation.yml','tools/ci-plan.cjs','tests/ci-plan.cjs','tools/check-doc-links.cjs','tests/doc-links.cjs']);
const all = Object.keys(areas);
const critical = /^(index\.html|manifest\.webmanifest|sw\.js|vercel\.json|js\/(main|core|player|saves|missions|universe|world)\.js$|js\/vendor\/|tests\/(suite|runner|lib|baseline)|\.github\/)/;
const docs = f => /\.md$/i.test(f) && !f.startsWith('assets/');
const unique = x => [...new Set(x)];
// Strictly recognize this one additive registration checkpoint; any removal,
// assertion/runner change, other registration or ambiguous patch stays broad.
const registeredCheckpoint = "LIST.push(['node-residence-stash','residence-stash.mjs'],['residence-stash-desktop','residence-stash.cjs','desktop'],['residence-stash-phone','residence-stash.cjs','phone'],['orbital-discovery-depth-desktop','orbital-discovery-depth.cjs','desktop'],['orbital-discovery-depth-phone','orbital-discovery-depth.cjs','phone']);";
function registrationOnly(diff) {
  const changed=diff.split('\n').filter(l=>/^[+-]/.test(l)&&!/^\+\+\+ |^--- /.test(l));
  return changed.length===1 && changed[0]==='+'+registeredCheckpoint;
}
function plan(files, release = false, options = {}) {
  const policy=f=>policyOnly.has(f)||(f==='tests/suite.cjs'&&options.registryOnly===true);
  if (release) return { mode:'release', risk:'release', deterministic:[], browser:[], files };
  if (files.length && files.every(docs)) return { mode:'documentation', risk:'documentation', deterministic:[], browser:[], files };
  if (files.length && files.every(f=>docs(f)||policy(f))) return { mode:'policy', risk:'policy', deterministic:[], browser:[], files };
  const matched = new Set(), node = [], unknown = [];
  for (const f of files) {
    if (docs(f)||policy(f)) continue;
    if (Object.hasOwn(dataChecks,f)) { node.push(...dataChecks[f]); continue; }
    const keys = all.filter(k => groups[k].test(f));
    if (critical.test(f) || !keys.length) { unknown.push(f); continue; }
    keys.forEach(k=>matched.add(k));
  }
  if (!files.length || unknown.length) return { mode:'runtime', risk:'broad', reasons:unknown, deterministic:['node-'],browser:unique(['live-functional-desktop','live-functional-phone',...all.flatMap(k=>areas[k])]), files };
  const affected=[...matched];
  const browser=affected.length?unique(['live-functional-desktop','live-functional-phone',...affected.flatMap(k=>areas[k])]):[];
  return { mode:'runtime', risk:affected.length?'targeted':'data', affected, deterministic:unique([...node,...affected.flatMap(k=>deterministic[k])]), browser, files };
}
function changed(base, head) {
  // No shell interpolation. No external PR data is evaluated as code.
  return execFileSync('git',['diff','--name-only','--no-renames','-z',base,head],{encoding:'utf8'}).split('\0').filter(Boolean);
}
if (require.main === module) {
  const [base, head, mode] = process.argv.slice(2);
  if (!base || !head || (mode && mode !== '--release')) throw Error('usage: node tools/ci-plan.cjs BASE HEAD [--release]');
  const files=changed(base,head);
  const registryOnly=files.includes('tests/suite.cjs') && registrationOnly(execFileSync('git',['diff','--unified=0',base,head,'--','tests/suite.cjs'],{encoding:'utf8'}));
  const p = plan(files, mode === '--release', {registryOnly});
  console.log(JSON.stringify(p));
  if(process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'mode='+p.mode+'\nrisk='+p.risk+'\ndeterministic='+p.deterministic.join(' ')+'\nbrowser='+p.browser.join(' ')+'\n');
}
module.exports={plan,registrationOnly};
