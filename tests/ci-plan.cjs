const assert = require('node:assert/strict');
const {plan}=require('../tools/ci-plan.cjs');
assert.equal(plan(['docs/KHARUUN.md','README.md']).mode,'documentation');
assert.equal(plan(['assets/CREDITS.md']).risk,'data');
assert.deepEqual(plan(['assets/CREDITS.md']).browser,[]);
for (const f of ['js/main.js','js/mystery-new.js','tests/suite.cjs','.github/workflows/pr.yml','vercel.json','foo']) {
  const p=plan([f]); assert.deepEqual(p.deterministic,['node-']); assert.ok(p.browser.includes('budget-phone') && p.browser.includes('metro') && p.browser.includes('planet-travel') && p.browser.includes('prologue-phone'));
}
assert.ok(plan(['css/style.css']).browser.includes('mobile-flight-layout'));
assert.ok(!plan(['css/style.css']).browser.includes('live-functional-desktop'));
assert.ok(plan(['js/input.js']).browser.includes('live-functional-desktop'));
assert.ok(!plan(['css/style.css']).browser.includes('live-desktop'));
assert.ok(!plan(['css/style.css']).browser.includes('planet-travel'));
assert.ok(plan(['assets/x.glb']).browser.includes('asset-showroom'));
assert.ok(plan(['js/saves.js']).browser.includes('opening-choice-torn'));
assert.ok(plan(['js/zenith.js']).browser.includes('zenith-commercial'));
assert.equal(plan(['README.md'],true).mode,'release');
assert.equal(plan([]).mode,'runtime');


assert.ok(plan(['js/civilian-routines.js']).browser.includes('local-crowd-phone'));
assert.ok(plan(['js/city.js']).browser.includes('footings'));

assert.ok(plan(['js/capital-facility.js']).browser.includes('capital-fleet-phone'));
assert.ok(plan(['tests/capital-corvettes.cjs']).browser.includes('capital-corvettes-phone'));
assert.ok(plan(['js/vehicle-tier-ground.js']).browser.includes('vehicle-tiers-phone'));
assert.ok(plan(['js/public-exhibitions.js']).browser.includes('public-exhibition-phone'));

// A gallery merge once dropped the readability settings and map typing guard.
for (const path of ['js/ui.js','js/mapui.js','js/readability.js','js/destination-search.js']) {
  const {browser}=plan([path]);
  for (const profile of ['desktop','phone'])
    assert.ok(browser.includes('player-intelligence-'+profile),path+' '+profile);
}

assert.ok(plan(['js/act1-campaign.js']).browser.includes('act1-sanctuary-save'));
assert.ok(plan(['js/rpg.js']).browser.includes('rpg-systems-phone'));

for (const path of ['js/lines.js','js/catalog.js','js/item-families.js','js/economy.js','js/merchants.js']) {
  const p=plan([path],false,{dataOnlyPaths:[path]}); assert.equal(p.risk,'data',path); assert.ok(p.deterministic.length,path);
  assert.ok(!p.deterministic.includes('node-'),path); assert.deepEqual(p.browser,[],path);
  const unknownImpact=plan([path]); assert.equal(unknownImpact.risk,'targeted',path);
  assert.ok(unknownImpact.deterministic.length&&unknownImpact.browser.length,path+' fail-closed');
}
const policy=plan(['.github/workflows/validation.yml','tools/ci-plan.cjs','tests/ci-plan.cjs','docs/BROWSER_VERIFICATION.md']);
assert.equal(policy.mode,'policy'); assert.deepEqual(policy.browser,[]);
const mixed=plan(['js/catalog.js','js/ui.js'],false,{dataOnlyPaths:['js/catalog.js']}); assert.equal(mixed.risk,'targeted'); assert.ok(mixed.deterministic.includes('node-catalog')); assert.ok(mixed.browser.includes('mobile-ux-'));
for (const path of ['js/saves.js','js/missions.js','js/world.js','js/universe.js','tools/unknown.cjs','tests/unknown.cjs']) assert.equal(plan([path]).risk,'broad',path);
const visuals=plan(['js/planet-art.js']); assert.ok(visuals.browser.includes('native-orbital-flight-phone')); assert.ok(visuals.browser.includes('budget-phone')); assert.ok(visuals.browser.includes('budget-desktop')); assert.ok(!visuals.browser.includes('live-functional-phone'));
const controls=plan(['js/input.js']); assert.ok(controls.browser.includes('mobile-flight-layout')); assert.ok(controls.browser.includes('live-functional-phone')); assert.ok(controls.deterministic.includes('node-input-aim'));
assert.ok(!plan(['docs/KHARUUN.md','js/saves.js']).browser.includes('live-phone'));
assert.equal(plan(['js/saves.js'],true).mode,'release');
// Read the checked-in runner's declarative list without executing any tests.
// Every configured prefix must select a real job of the proper tier; unknown
// paths cannot silently yield an empty selection.
const fs=require('node:fs'), vm=require('node:vm'), source=fs.readFileSync(require('node:path').join(__dirname,'suite.cjs'),'utf8');
const registry=vm.runInNewContext(source.slice(source.indexOf('const LIST ='),source.indexOf('const softwareRelease=')).replace(/^const env = .*;$/m,'')+';LIST');
for (const p of [plan(['js/main.js']), ...fs.readdirSync(require('node:path').join(__dirname,'../js')).filter(f=>f.endsWith('.js')).map(f=>plan(['js/'+f]))]) {
  for (const n of p.deterministic) assert.ok(registry.some(([name])=>name.startsWith('node-')&&name.startsWith(n)), 'missing Node prefix '+n);
  for (const n of p.browser) assert.ok(registry.some(([name,file])=>file?.endsWith('.cjs')&&!name.startsWith('node-')&&name.startsWith(n)), 'missing browser prefix '+n);
}
console.log('CI path plan checks passed; configured prefixes resolve to real jobs');
const {registrationOnly}=require('../tools/ci-plan.cjs');
const added=source.split('\n').find(l=>l.startsWith("LIST.push(['node-residence-stash'"));
assert.ok(registrationOnly('+++ b/tests/suite.cjs\n+'+added));
assert.ok(!registrationOnly('+++ b/tests/suite.cjs\n-'+added+'\n+'+added));
assert.ok(!registrationOnly('+++ b/tests/suite.cjs\n+'+added+'\n+const ignored = true;'));
assert.equal(plan(['tests/suite.cjs','tools/ci-plan.cjs'],false,{registryOnly:true}).mode,'policy');
assert.equal(plan(['tests/suite.cjs','tools/ci-plan.cjs']).risk,'broad');
assert.ok(plan(['js/safehouse.js']).deterministic.includes('node-residence-stash'));
assert.ok(plan(['js/safehouse.js']).browser.includes('residence-stash-'));
assert.ok(plan(['js/orbital-activities.js']).deterministic.includes('node-orbital-expansion'));
assert.ok(plan(['js/orbital-activities.js']).browser.includes('orbital-discovery-depth-'));

// Exact ambient job registration + additive snapshot inclusion only. Any
// additional or changed assertion, runner, import, schema or ambiguous patch
// remains broad. Actual UI, civilians, exhibitions and ambient tests all run.
const ambientAdded=source.split('\n').find(l=>l.startsWith("LIST.push(['node-npc-ambient'"));
const ambientSnapshotNew=source.split('\n').find(l=>l.includes("name === 'node-gameplay-metrics' || name === 'node-npc-ambient'"));
const ambientSnapshotOld=ambientSnapshotNew.replace(" || name === 'node-npc-ambient'",'');
const ambientDiff='+++ b/tests/suite.cjs\n+'+ambientAdded+'\n-'+ambientSnapshotOld+'\n+'+ambientSnapshotNew;
assert.ok(registrationOnly(ambientDiff));
for(const altered of [ambientDiff+'\n+assert(false);',ambientDiff+'\n+const fs = require("fs");',ambientDiff+'\n+const schema = {};',ambientDiff+'\n-const run = true;',ambientDiff.replace("'300'","'30'"),ambientDiff.replace('node-npc-ambient','node-other'),ambientDiff.replace('files.push','files.pop'),ambientDiff+'\n+// ambiguous']) assert.ok(!registrationOnly(altered),'must escalate changed registration');
const ambientFiles=['js/ui.js','js/interiorlife.js','js/npc-ambient.js','js/npc-ambient-schema.js','api/npc-ambient.js','tests/npc-ambient.cjs','tests/npc-ambient-browser.cjs','tests/suite.cjs','tools/ci-plan.cjs','tests/ci-plan.cjs'];
const ambientPlan=plan(ambientFiles,false,{registryOnly:registrationOnly(ambientDiff)});
assert.equal(ambientPlan.risk,'targeted');
for(const area of ['ui','civilian','exhibitions','ambient'])assert.ok(ambientPlan.affected.includes(area),area);
assert.ok(ambientPlan.deterministic.includes('node-npc-ambient'));
for(const job of ['npc-ambient-desktop','npc-ambient-phone','local-crowd-desktop','player-intelligence-phone','public-exhibition-phone'])assert.ok(ambientPlan.browser.includes(job),job);
assert.equal(plan(ambientFiles).risk,'broad');
assert.equal(plan([...ambientFiles,'api/unknown-ambient.js'],false,{registryOnly:true}).risk,'broad');
assert.equal(plan([...ambientFiles,'js/main.js'],false,{registryOnly:true}).risk,'broad');






// Actual repository source fixtures: identical pathname, safe data record
// edits versus executable/mixed/ambiguous changes.
const {dataOnly}=require('../tools/ci-plan.cjs');
const root=require('node:path').join(__dirname,'..');
function edit(path,from,to,expect){
  const old=fs.readFileSync(require('node:path').join(root,path),'utf8');
  assert.ok(old.includes(from),path+' fixture source moved: '+from);
  assert.equal(dataOnly(path,old,old.replace(from,to)),expect,path+': '+from);
}
edit('js/economy.js','base: 22','base: 23',true);
edit('js/economy.js','const DRIFT = 0.4','const DRIFT = 0.5',false);
edit('js/economy.js','export function buyPrice(flags, who, good, m = 1)','export function buyPrice(flags, who, good, m = 2)',false);
edit('js/economy.js','base: 22','base: 22 + getPrice()',false);
edit('js/merchants.js',",1,250,'food drink'",",1,251,'food drink'",true);
edit('js/merchants.js','+n || 1','+n || 2',false);
edit('js/item-families.js','head:{hpMax:3}','head:{hpMax:4}',true);
edit('js/item-families.js','improvement:[.9,1,1.08,1.15,1.22]','improvement:[.9,1,1.08,1.15,1.23]',false);
edit('js/catalog.js',"'food', 0, 8, 8, 'Steam bun'","'food', 0, 8, 9, 'Steam bun'",true);
edit('js/catalog.js','stack: 20, value','stack: 21, value',false);
edit('js/lines.js','Aurel Vosk','Aurel Voss',true);
edit('js/lines.js','Aurel Vosk','Aurel Voss\n',false);
assert.equal(dataOnly('js/unknown.js','const VALUE = 1;','const VALUE = 2;'),false);
assert.equal(dataOnly('js/economy.js',null,'anything'),false);
assert.ok(!plan(['js/ui.js']).browser.includes('live-functional-desktop'));
assert.ok(!plan(['js/mini-golf.js']).browser.includes('live-functional-phone'));
assert.ok(plan(['js/core.js']).browser.includes('live-functional-phone'));
console.log('data literal vs executable changes and targeted live-scope fixtures passed');
// The bounded observability migration must prove every approved seam; the
// same filenames with unrelated HTML/SW/build changes remain broad.
const {infrastructureOnly}=require('../tools/ci-plan.cjs');
const policyFiles=['vercel.json','index.html','sw.js','tools/sentry-config.cjs','tools/speed-insights-config.cjs','speed-insights-config.json','tests/deployment-policy.cjs','tests/sentry-config.cjs','tests/speed-insights.cjs'];
const before={
  'vercel.json':JSON.stringify({git:{deploymentEnabled:{'**':false,main:true}},buildCommand:'node tools/sentry-config.cjs',outputDirectory:'.'}),
  'index.html':'<body><script type="module" src="js/main.js"></script></body>',
  'sw.js':"const NO_HTTP_CACHE = /\\.(js|css|html)$/;\nif (url.pathname.endsWith('/telemetry-config.json')) return;\nif (!url.pathname.endsWith('/telemetry-config.json')) save();",
  'tools/sentry-config.cjs':'existing();\n'
};
const after={
  'vercel.json':JSON.stringify({git:{deploymentEnabled:{'*':false,'**':false,main:true,staging:true,'preview/*':true}},buildCommand:'node tools/sentry-config.cjs',outputDirectory:'.'}),
  'index.html':before['index.html'].replace('</body>','\n<script id="vb-speed-insights">optional();</script></body>'),
  'sw.js':before['sw.js'].replace('const NO_HTTP_CACHE = /\\.(js|css|html)$/;','const NO_HTTP_CACHE = /\\.(js|css|html)$/;\nconst MONITOR_CONFIG = /\\/(?:telemetry|speed-insights)-config\\.json$/;').replaceAll("url.pathname.endsWith('/telemetry-config.json')",'MONITOR_CONFIG.test(url.pathname)'),
  'tools/sentry-config.cjs':before['tools/sentry-config.cjs']+"\nrequire('./speed-insights-config.cjs');\n",
  'tools/speed-insights-config.cjs':'newOptionalConfig();',
  'speed-insights-config.json':'{"enabled":false}'
};
const read=(side,file)=>(side==='base'?before:after)[file]??null;
assert.ok(infrastructureOnly(policyFiles,read));
assert.equal(plan(policyFiles,false,{infrastructureOnly:true}).risk,'infrastructure');
assert.equal(plan(policyFiles).risk,'broad');
assert.ok(!infrastructureOnly([...policyFiles,'js/player.js'],read));
for(const file of ['index.html','sw.js','tools/sentry-config.cjs','vercel.json']){
  const prior=after[file];after[file]+=' unexpected();';
  assert.ok(!infrastructureOnly(policyFiles,read),file+' unrelated change must fail closed');
  after[file]=prior;
}
console.log('bounded observability checkpoint, unrelated seam rejection and broad fallback fixtures passed');
