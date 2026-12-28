// Select checks conservatively for the exact merge tree. Unknown, deleted and
// renamed paths are never treated like docs. A shared change gets all smoke areas.
const { execFileSync } = require('node:child_process');
const { appendFileSync } = require('node:fs');
const areas = {
  ui: ['player-intelligence-desktop', 'player-intelligence-phone', 'mobile-ux-', 'mobile-flight-layout', 'onboarding-phone', 'onboarding-phone-wide'],
  travel: ['planet-travel', 'zenith-commercial', 'zenith-express-', 'chandra-travel', 'elyndra-desktop', 'habes-browser'],
  city: ['metro', 'surface-urban', 'urban-walk','footings'],
  civilian: ['local-crowd-desktop','local-crowd-phone','local-counter-desktop','local-counter-phone'],
  narrative: ['prologue-desktop', 'prologue-phone', 'campaign-cinematics-desktop', 'opening-choice-torn', 'onboarding'],
  capital: ['capital-fleet-desktop','capital-fleet-phone','capital-corvettes-desktop','capital-corvettes-phone'],
  vehicles: ['vehicle-tiers-desktop','vehicle-tiers-phone'],
  orbitalArt: ['native-orbital-flight-desktop','native-orbital-flight-phone'],
  golf: ['mini-golf-desktop','mini-golf-phone','mini-golf-round-desktop','mini-golf-round-phone'],
  exhibitions: ['public-exhibition-desktop','public-exhibition-phone'],
  act1: ['act1-first-blade','act1-sanctuary-save','act1-malek-save','act1-duels','stillblade-forms-touch'],
  rpg: ['rpg-systems-desktop','rpg-systems-phone'],
  assets: ['asset-showroom', 'quality', 'budget-phone', 'budget-desktop'],
};
const groups = {
  ui: /^(css\/|js\/(ui|input|map|readability|destination-search|flight-hud|objective-tracker)|tests\/(mobile|touch|map|input|objective-tracker))/,
  travel: /^(js\/(space|orbit|universe|zenith|caps|capitals|celestial|veyra|kharuun|elyndra|chandra|habes|fleet|vehicle)|tests\/(planet-|orbit|zenith|chandra|elyndra|habes|fleet|kharuun))/,
  city: /^(js\/(city|district|metro|road|surface|transport|world|crowd)|tests\/(metro|road|surface|urban|glassway))/,
  civilian: /^(js\/(civilian-routines|crowd|tamsin|cards|interiorlife|shop|missions)|tests\/(local-crowd|local-counter|civilian-depth|tamsin-followup|card-opponent|interior-service))/,
  narrative: /^(js\/(mission|campaign|prologue|onboarding|saves|rpg|journal|dialogue|relation)|tests\/(mission|campaign|prologue|onboarding|opening|saves|character|relations))/,
  capital: /^(js\/(capital|capitals|hangar|saves)|tests\/capital-(fleet|corvettes|worlds))/,
  vehicles: /^(js\/(vehicle|fleet|garage|hangar|ships|kharuun)|tests\/vehicle-tier)/,
  orbitalArt: /^(js\/(planet-art|celestial-view)|tests\/native-orbital-)/,
  golf: /^(js\/(mini-golf|footings|footlife)|tests\/mini-golf)/,
  exhibitions: /^(asset-showroom\.html|js\/(public-exhibition|asset-index|asset-places|asset-showroom|ui)|tests\/(public-exhibition|asset-index))/,
  act1: /^(js\/(act1|hush|stillblade|melee|powers|missions|people|saves)|tests\/(act1|hush|stillblade))/,
  rpg: /^(js\/(rpg|catalog|item-families|equipment|inventory|invui|shop|merchants|player|saves)|tests\/(rpg|equipment|commerce))/,
  assets: /^(assets\/|tools\/|asset-showroom\.html|js\/(asset|gfx|post|weather|celestial|city|world|zenith|chandra|elyndra|habes|space|kharuun)|tests\/(asset|budget|gfx|quality|gpu-check))/,
};
const all = Object.keys(areas);
const critical = /^(index\.html|manifest\.webmanifest|sw\.js|vercel\.json|js\/(main|core|player|vendor\/)|tests\/(suite|runner|lib|baseline)|\.github\/)/;
const docsOnly = files => files.length > 0 && files.every(f => /\.md$/i.test(f) && !f.startsWith('assets/'));
function plan(files, release = false) {
  if (!release && docsOnly(files)) return { mode:'documentation', deterministic:'', browser:[], files };
  if (release) return { mode:'release', deterministic:'', browser:[], files };
  const matched = new Set();
  for (const f of files) {
    if (/\.md$/i.test(f) && !f.startsWith('assets/')) continue;
    const keys = all.filter(k => groups[k].test(f));
    if (critical.test(f) || !keys.length) { all.forEach(k=>matched.add(k)); break; }
    keys.forEach(k=>matched.add(k));
  }
  if (!matched.size) all.forEach(k=>matched.add(k));
  return { mode:'runtime', deterministic:'node-', browser:[...new Set(['live-functional-desktop','live-functional-phone', ...[...matched].flatMap(k=>areas[k])])], files };
}
function changed(base, head) {
  // No shell interpolation. No external PR data is evaluated as code.
  return execFileSync('git',['diff','--name-only','--no-renames','-z',base,head],{encoding:'utf8'}).split('\0').filter(Boolean);
}
if (require.main === module) {
  const [base, head, mode] = process.argv.slice(2);
  if (!base || !head || (mode && mode !== '--release')) throw Error('usage: node tools/ci-plan.cjs BASE HEAD [--release]');
  const p = plan(changed(base, head), mode === '--release');
  console.log(JSON.stringify(p));
  if(process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'mode='+p.mode+'\nbrowser='+p.browser.join(' ')+'\n');
}
module.exports={plan};
