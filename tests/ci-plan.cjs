const assert = require('node:assert/strict');
const {plan}=require('../tools/ci-plan.cjs');
for(const path of ['js/khfrontier-geometry.js','js/kh-irongrave-exteriors.js','tests/kharuun-irongrave-exteriors.mjs','tests/kharuun-irongrave-exterior-visual.cjs','docs/asset-fidelity/kharuun-irongrave-exteriors/low-phone.jpg']){const p=plan([path]);assert.equal(p.risk,'targeted',path);assert.ok(p.deterministic.includes('node-kharuun-irongrave-exteriors'),path);assert.ok(p.browser.includes('budget-phone')&&p.browser.includes('budget-desktop'),path);}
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
for(const path of ['js/flight-power.js','js/flight-systems.js','js/input.js','css/cockpit.css','tests/flight-power.mjs','tests/flight-systems.cjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-flight-power')&&p.browser.includes('flight-systems-')&&p.browser.includes('primary-fire'),path+' retains real flight controls');}
for(const path of ['js/main.js','js/player.js','js/saves.js','js/fx.js','js/targeting.js']){const p=plan([path]);assert.equal(p.risk,'broad',path+' preserves conservative shared flight gates');assert.ok(p.browser.includes('flight-systems-')&&p.browser.includes('primary-fire'),path);}
assert.ok(plan(['assets/x.glb']).browser.includes('asset-showroom'));
assert.ok(plan(['js/people.js']).browser.includes('marsh-character-'),'named cast changes retain Marsh actual acceptance');
assert.ok(plan(['tests/marsh-character.cjs']).browser.includes('marsh-character-'),'Marsh test remains selected');
for (const path of ['tools/forge/parts.mjs','tools/build-forge-assets.mjs','tools/registry/forge.mjs']) {
  const p = plan([path]); assert.notEqual(p.risk, 'broad', path); assert.ok(p.deterministic.includes('node-asset-forge') && p.browser.includes('asset-quality-visual-'), path);
}

// Registered Cinder ordinary desktop/phone tests must not silently disappear
// when its actual placement module, fixture, asset or shared loader changes.
for (const path of ['js/cinder-crew.js','tests/cinder-crew.mjs','tests/cinder-crew-browser.cjs','tools/build-cinder-cast.mjs','assets/ships/crooked-lantern.glb','js/asset-library.js']) {
  const p=plan([path]);
  assert.equal(p.risk,'targeted',path);
  assert.ok(p.browser.includes('cinder-crew-'),path+' native desktop/phone');
  assert.ok(p.deterministic.includes('node-cinder-crew'),path+' deterministic actual native encounter');
  assert.ok(!p.browser.includes('planet-travel'),path+' no unrelated campaign travel');
}
assert.ok(plan(['js/main.js']).browser.includes('cinder-crew-'),'shared broad smoke includes native Cinder');
assert.ok(!plan(['css/style.css']).browser.includes('cinder-crew-'),'unrelated UI preserves targeted scope');

for(const path of ['js/saga.js','tests/saga.mjs','tests/saga-dialogue-browser.cjs']) { const p=plan([path]); assert.ok(p.browser.includes('saga-')&&p.deterministic.includes('node-saga'),path+' routes saga-dialogue desktop/phone and native regression'); }
assert.ok(plan(['js/saves.js']).browser.includes('opening-choice-torn'));
assert.ok(plan(['js/zenith.js']).browser.includes('zenith-commercial'));
for(const path of ['js/access.js','js/ui.js','js/zenith.js','js/wayfarer-codex.js','tests/world-access.mjs','tests/world-access-browser.cjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-world-access')&&p.browser.includes('world-access-'),path+' retains native and actual access coverage');}
assert.ok(plan(['js/main.js']).browser.includes('world-access-'),'shared main changes retain world-access smoke');
for(const path of ['js/access.js','js/ui.js','js/mapdata.js','tests/planet-world-access.mjs','tests/planet-world-access-browser.cjs','tests/planet-world-access-prologue.cjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-planet-world-access')&&p.browser.includes('planet-world-access-')&&p.deterministic.includes('node-prologue')&&p.browser.includes('world-access-'),path+' retains both runtime access slices');}
for(const path of ['js/main.js','js/player.js']){const p=plan([path]);assert.equal(p.risk,'broad',path);assert.ok(p.browser.includes('planet-world-access-'),path);}
for(const path of ['js/prologue.js','tests/prologue.mjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-prologue')&&p.browser.includes('planet-world-access-prologue-'),path+' retains historical access regression');}
for (const path of ['js/audio-mix.js','js/ambient-stories.js','js/prelude-cue-gate.js','js/cinematic-timeline.js','js/immersion-presentation.js','tests/prologue-motion.cjs','tests/audio-immersion.mjs']) {
  const p=plan([path]); assert.equal(p.risk,'targeted',path); assert.ok(p.browser.includes('immersion-')&&p.browser.includes('prologue-motion-'),path); assert.ok(p.deterministic.includes('node-audio-immersion')&&p.deterministic.includes('node-immersion-presentation'),path);
}
assert.equal(plan(['README.md'],true).mode,'release');
assert.equal(plan([]).mode,'runtime');


assert.ok(plan(['js/civilian-routines.js']).browser.includes('local-crowd-phone'));
assert.ok(plan(['js/city.js']).browser.includes('footings'));

assert.ok(plan(['js/capital-facility.js']).browser.includes('capital-fleet-phone'));
assert.ok(plan(['tests/capital-corvettes.cjs']).browser.includes('capital-corvettes-phone'));
assert.ok(plan(['js/vehicle-tier-ground.js']).browser.includes('vehicle-tiers-phone'));
for(const path of ['js/vehicle-tier-models.js','tests/vehicle-visual-fidelity.cjs','tests/vehicle-ground-fidelity.mjs']){const changed=plan([path]);assert.ok(changed.browser.includes('vehicle-visual-fidelity-desktop'));assert.ok(changed.browser.includes('vehicle-visual-fidelity-phone'));assert.ok(changed.deterministic.includes('node-vehicle-tier-fidelity'));assert.ok(changed.deterministic.includes('node-vehicle-tier-ground-fidelity'));}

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
const gfxRegistration=["+LIST.push(['asset-quality-visual-desktop','asset-quality-visual.cjs','desktop','300'],['asset-quality-visual-phone','asset-quality-visual.cjs','phone','300']);","+LIST.push(['node-native-figure-buffers','native-figure-buffers.mjs']);","+LIST.push(['node-ordinary-route-diagnostic','ordinary-route-diagnostic.mjs']);"];
const gfxDiff='+++ b/tests/suite.cjs\n'+gfxRegistration.join('\n');
assert.ok(registrationOnly(gfxDiff));
assert.ok(!registrationOnly(gfxDiff+'\n-old job'));
assert.ok(!registrationOnly(gfxDiff.replace('300','30')));
const gfxPlan=plan(['tests/suite.cjs','js/asset-places.js','js/asset-quality.js','js/surface-finish.js','js/people.js','js/figure-buffer-pool.js','tests/asset-quality-visual.cjs','tests/native-figure-buffers.mjs','tests/ordinary-route-diagnostic.mjs','tests/cinder-crew.mjs','tools/registry/quality-variants.mjs'],false,{registryOnly:true});
assert.equal(gfxPlan.risk,'targeted');
for(const name of ['asset-quality-visual-','cinder-crew-desktop','cinder-crew-phone','budget-desktop','budget-phone','fleet-detail-desktop','fleet-detail-phone','urban-walk','act1-first-blade'])assert.ok(gfxPlan.browser.includes(name),name);
for(const name of ['node-native-figure-buffers','node-ordinary-route-diagnostic','node-cinder-crew'])assert.ok(gfxPlan.deterministic.includes(name),name);
assert.equal(plan(['tests/suite.cjs','js/main.js'],false,{registryOnly:true}).risk,'broad');
for(const p of ['js/apron-transit.js','js/urban-neighborhood.js','tests/surface-driver.js']){const c=plan([p]);assert.equal(c.risk,'targeted');assert.ok(c.browser.includes('metro'));assert.ok(c.browser.includes('surface-collegium-anchorage'));}

const storyRegistration = "LIST.push(['habes-first-petition-desktop','habes-first-petition.cjs','desktop','300'],['habes-first-petition-phone','habes-first-petition.cjs','phone','300'],['elyndra-second-tally-desktop','elyndra-second-tally.cjs','desktop','300'],['elyndra-second-tally-phone','elyndra-second-tally.cjs','phone','300']);";
const storyDiff='+++ b/tests/suite.cjs\n+'+storyRegistration;
assert.ok(registrationOnly(storyDiff));
for(const diff of [storyDiff+'\n-// removed',storyDiff.replace('300','30'),storyDiff+'\n+assert(false);']) assert.ok(!registrationOnly(diff));
const storyFiles=['tests/suite.cjs','tools/ci-plan.cjs','js/elyndra-archipelago-activity.js','js/elyndra-data.js','js/elyndra-second-tally.js','js/habes-court.js','js/habes-petition.js','tests/elyndra-second-tally.cjs','tests/habes-first-petition.cjs','tests/elyndra.mjs','tests/habes-court.mjs'];
const storyPlan=plan(storyFiles,false,{registryOnly:registrationOnly(storyDiff)});
assert.equal(storyPlan.risk,'targeted');
for(const job of ['elyndra-second-tally-','habes-first-petition-','elyndra-desktop','elyndra-phone','habes-browser','corrowmere-browser','planet-travel','budget-desktop','budget-phone','fleet-detail-desktop','fleet-detail-phone']) assert.ok(storyPlan.browser.includes(job),job);
assert.ok(storyPlan.deterministic.includes('node-saves'));
assert.equal(plan([...storyFiles,'js/main.js'],false,{registryOnly:true}).risk,'broad');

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

// Cadence decisions operate on exact runtime/test tree differences and actual
// completed run metadata, not wall-clock age or PR result assumptions.
(async()=>{
  const {candidates,manualReleaseAttempt,scheduledBaseline,decide,changed}=require('../tools/ci-schedule.cjs');
  const a='a'.repeat(40),b='b'.repeat(40),c='c'.repeat(40);
  const record=(id,head_sha,event='schedule',conclusion='success')=>({id,head_sha,event,conclusion,head_branch:'main',status:'completed',created_at:'2026-12-28T05:'+String(id).padStart(2,'0')+':00Z'});
  const job=(...steps)=>[{name:'Integration validation',steps:steps.map(([name,conclusion])=>({name,conclusion,status:'completed'}))}];
  const gate='Avoid idle scheduled comprehensive runs',defer='Scheduled validation deferred',release='Consolidated release checks';
  assert.equal(scheduledBaseline(job([gate,'success'],[defer,'skipped'])),true);
  assert.equal(scheduledBaseline(job([gate,'success'],[defer,'success'])),false,'deferred schedule is not a baseline');
  assert.equal(scheduledBaseline(job([gate,'failure'])),false,'failed history lookup is not a baseline');
  assert.equal(scheduledBaseline(job([gate,'success'])),true,'prior cadence remains compatible');
  assert.equal(manualReleaseAttempt(job([release,'success'])),true);
  assert.equal(manualReleaseAttempt(job([release,'failure'])),true);
  assert.equal(manualReleaseAttempt(job([release,'skipped'])),false,'ordinary manual/diagnostic run is not a release');
  assert.deepEqual(candidates([record(1,a),record(2,b,'schedule','cancelled'),record(3,b,'pull_request'),record(4,c),record(5,c)],'5').map(r=>r.id),[4,1]);
  const base={runs:[record(1,a)],current:'99',head:b,tip:b,changed:(from,to)=>from!==to,isManualRelease:async()=>false,isScheduledBaseline:async()=>true};
  assert.equal((await decide(base)).active,true,'changed runtime requires comprehensive check');
  assert.equal((await decide({...base,changed:()=>false})).active,false,'docs-only revision skips');
  const same=await decide({...base,head:a,tip:a,runs:[record(1,a,'schedule','failure')]});
  assert.equal(same.active,false);assert.match(same.reason,/failure/);assert.match(same.reason,/not a new pass/);
  assert.equal((await decide({...base,runs:[]})).active,true,'bootstrap a single baseline');
  const stale=await decide({...base,tip:c});assert.equal(stale.active,false);assert.equal(stale.deferred,true);
  const deferredHistory=await decide({...base,runs:[record(1,a),record(2,b)],isScheduledBaseline:async id=>id===1});
  assert.equal(deferredHistory.active,true,'later idle cadence reconsiders deferred exact head');
  const manual=[record(1,a),record(2,b,'workflow_dispatch')];
  assert.equal((await decide({...base,runs:manual,isManualRelease:async()=>true})).active,false,'manual exact release avoids duplicate schedule');
  assert.equal((await decide({...base,runs:manual,isManualRelease:async()=>false})).active,true,'nonrelease manual run cannot suppress schedule');
  await assert.rejects(decide({...base,runs:null}),/Invalid workflow history/);
  await assert.rejects(decide({...base,runs:[record(1,'bad')]}),/Invalid previous workflow revision/);
  await assert.rejects(decide({...base,changed:()=>{throw Error('git unavailable')}}),/git unavailable/);

  // Actual Git tree comparison, independent of commit timestamps. Docs-only
  // commits compare equal; code, tests and backend content each count.
  const {execFileSync}=require('node:child_process'),{tmpdir}=require('node:os'),{join}=require('node:path');
  const dir=fs.mkdtempSync(join(tmpdir(),'veyra-ci-cadence-')),cwd=process.cwd();
  const git=(...args)=>execFileSync('git',args,{cwd:dir,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
  const commit=()=>{git('add','.');git('-c','user.name=CI fixture','-c','user.email=ci@example.invalid','commit','-qm','fixture');return git('rev-parse','HEAD');};
  try{
    git('init','-q');for(const d of ['js','tests','api','docs'])fs.mkdirSync(join(dir,d));
    fs.writeFileSync(join(dir,'js','game.js'),'one');const x=commit();
    fs.writeFileSync(join(dir,'docs','guide.md'),'note');const y=commit();
    fs.writeFileSync(join(dir,'js','game.js'),'two');const z=commit();
    fs.writeFileSync(join(dir,'tests','game.mjs'),'assertion');const test=commit();
    fs.writeFileSync(join(dir,'api','route.js'),'route');const route=commit();
    process.chdir(dir);
    assert.equal(changed(x,y),false);assert.equal(changed(y,z),true);assert.equal(changed(z,test),true);assert.equal(changed(test,route),true);
    assert.throws(()=>changed('deadbeef',route),/Unable to compare/);
    // Invoke the actual CLI with an isolated, network-free Actions API fixture.
    const mock=join(dir,'mock.cjs'),output=join(dir,'output'),summary=join(dir,'summary');
    fs.writeFileSync(mock,`global.fetch=async (url,opt)=>{
      if(process.env.FIXTURE_DENY==='1')return {ok:false,status:403};
      if(!url.startsWith('https://api.github.com/repos/owner/repo/actions/')||opt.headers.Authorization!=='Bearer fixture-read-token')throw Error('unexpected endpoint');
      if(url.includes('event=pull_request'))return {ok:true,json:async()=>({workflow_runs:process.env.FIXTURE_PR==='1'?[{id:12}]:[]})};
      if(url.includes('/jobs?'))return {ok:true,json:async()=>({jobs:[{name:'Integration validation',steps:[{name:'Avoid idle scheduled comprehensive runs',conclusion:'success'}]}]})};
      return {ok:true,json:async()=>({workflow_runs:[{id:1,event:'schedule',status:'completed',conclusion:'failure',head_branch:'main',head_sha:'${route}',created_at:'2026-12-28T05:00:00Z'}]})};
    };`);
    const cli=()=>execFileSync(process.execPath,['--require',mock,join(root,'tools/ci-schedule.cjs')],{cwd:dir,encoding:'utf8',stdio:['ignore','pipe','pipe'],env:{...process.env,GH_TOKEN:'fixture-read-token',GITHUB_REPOSITORY:'owner/repo',GITHUB_RUN_ID:'99',GITHUB_OUTPUT:output,GITHUB_STEP_SUMMARY:summary}});
    cli();assert.equal(fs.readFileSync(output,'utf8'),'active=false\ndeferred=false\n');assert.match(fs.readFileSync(summary,'utf8'),/failure.*not a new pass/);
    fs.unlinkSync(output);process.env.FIXTURE_PR='1';
    try{cli();assert.equal(fs.readFileSync(output,'utf8'),'active=false\ndeferred=false\n','an open PR run never defers the scheduled release');}finally{delete process.env.FIXTURE_PR;}
    fs.unlinkSync(output);process.env.FIXTURE_DENY='1';
    try{assert.throws(cli,/Workflow history unavailable/);assert.ok(!fs.existsSync(output),'unavailable history cannot trigger comprehensive work');}finally{delete process.env.FIXTURE_DENY;}
  }finally{process.chdir(cwd);fs.rmSync(dir,{recursive:true,force:true});}

  const workflow=fs.readFileSync(require('node:path').join(root,'.github/workflows/validation.yml'),'utf8');
  assert.match(workflow,/cron: "17 5 \* \* \*"/);assert.doesNotMatch(workflow,/17,47/);
  assert.match(workflow,/github.event_name == 'schedule' \|\| inputs.release\) && 'veyra-comprehensive-release'/);
  assert.match(workflow,/cancel-in-progress: \$\{\{ github.event_name == 'pull_request' \}\}/);
  assert.match(workflow,/if \[ "\$GITHUB_EVENT_NAME" = schedule \]; then\s+node tools\/ci-schedule.cjs\s+else\s+echo "active=true"/);
  assert.match(workflow,/name: Scheduled validation deferred\n\s+if: steps.activity.outputs.deferred == 'true'/);
  assert.equal(plan(['.github/workflows/validation.yml','tools/ci-schedule.cjs','tools/ci-plan.cjs','tests/ci-plan.cjs','docs/CI_CD.md']).mode,'policy');
  assert.equal(plan(['tools/unknown-schedule.cjs']).risk,'broad');
  console.log('nightly schedule: exact revision, no PR deferral, prior failure, manual release, stale tree, live Git diff and policy wiring all passed');
})().catch(e=>{console.error(e);process.exitCode=1;});

// Workflow policy: software-only browser evidence is a separate real verdict,
// never an Integration validation dependency. Full deterministic checks still run.
{
  const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
  const root=path.join(__dirname,'..');
  const wf=fs.readFileSync(path.join(root,'.github/workflows/validation.yml'),'utf8');
  const section=(a,b)=>wf.slice(wf.indexOf('\n  '+a+':\n'),wf.indexOf('\n  '+b+':\n'));
  const required=section('verify','browser'), browserJob=section('browser','acceptance'), accept=section('acceptance','software_diagnostics');
  assert.match(required,/name: Integration validation/);
  assert.match(required,/--tier=1 \$NODE_JOBS --json/);
  assert.doesNotMatch(required,/playwright install|--tier=2|--tier=3/);
  // Browser evidence runs only by explicit dispatch, remains honest and independent.
  assert.doesNotMatch(browserJob,/continue-on-error|needs: verify|needs.verify.result/);
  assert.match(browserJob,/github.event_name == 'workflow_dispatch' && \(inputs.release \|\| inputs.browser_jobs != ''\)/);
  assert.match(browserJob,/needs: plan/);
  assert.match(browserJob,/fail-fast: false/);
  assert.match(browserJob,/--software-release --software-browser-only --json/);
  assert.match(browserJob,/--tier=2 \$BROWSER_JOBS --json/);
  assert.match(browserJob,/actions\/cache@/);
  // Result summaries are copied even when the suite fails, so failures keep their explicit per-test outcomes.
  assert.match(browserJob,/\|\| rc=\$\?/);assert.match(required,/\|\| rc=\$\?/);
  // One stable aggregate gate that runs always and evaluates actual outcomes.
  assert.match(accept,/name: Acceptance/);assert.match(accept,/needs: \[plan, verify\]/);
  assert.doesNotMatch(accept,/needs\.browser\.result/);assert.match(accept,/--deterministic-only/);
  assert.match(accept,/if: always\(\)/);assert.match(accept,/tools\/ci-verdict.cjs/);
  assert.doesNotMatch(accept,/continue-on-error/);
  // Every job tests the same immutable commit.
  assert.equal((wf.match(/ref: \$\{\{ github.sha \}\}/g)||[]).length>=4,true);
  const src=fs.readFileSync(path.join(root,'tests/suite.cjs'),'utf8');
  const registry=vm.runInNewContext(src.slice(src.indexOf('const LIST ='),src.indexOf('const softwareRelease=')).replace(/^const env = .*;$/m,'')+';LIST');
  const code=src.slice(src.indexOf('const eligible ='),src.indexOf('const errors ='));
  const filter=(tier,softwareRelease,softwareBrowserOnly)=>vm.runInNewContext(code+';eligible',{LIST:registry,tier,softwareRelease,softwareBrowserOnly}).map(x=>x[0]);
  const full=filter('3',true,false), node=filter('1',false,false), browser=filter('3',true,true);
  assert.equal(new Set([...node,...browser]).size,full.length);
  assert.deepEqual([...node,...browser].sort(),[...full].sort());
  assert.ok(browser.includes('budget-phone')&&browser.includes('budget-desktop')&&browser.includes('live-functional-phone')&&browser.includes('live-functional-desktop'));
  assert.ok(!browser.includes('live-phone')&&!browser.includes('live-desktop'));
  const patch=vm.runInNewContext(fs.readFileSync(path.join(root,'tools/ci-plan.cjs'),'utf8').match(/const softwareSplitPatch = Object.freeze\(.*\);/)[0]+';softwareSplitPatch');
  const {registrationOnly}=require('../tools/ci-plan.cjs');
  assert.equal(registrationOnly(patch.join('\n')),true);
  assert.equal(registrationOnly([...patch,'+unexpected assertion change'].join('\n')),false);
  console.log('software-only gate separation: exact full coverage, independent required result, preserved diagnostic verdict');
}

// Exact new wildlife registration only; no alteration of old assertions.
const wildlifeRow=source.split('\n').find(l=>l.startsWith("LIST.push(['node-planetary-wildlife'"));
assert.ok(registrationOnly('+++ b/tests/suite.cjs\n+'+wildlifeRow));
assert.ok(!registrationOnly('+++ b/tests/suite.cjs\n+'+wildlifeRow.replace('300','30')));
const fauna=plan(['js/planetary-wildlife.js','js/wildlife.js','tools/build-wildlife-assets.mjs']);
assert.equal(fauna.risk,'targeted');
assert.ok(fauna.browser.includes('planetary-wildlife-')&&fauna.deterministic.includes('node-planetary-wildlife'));

const studyRow=source.split('\n').find(l=>l.startsWith("LIST.push(['node-wildlife-studies'"));
assert.ok(registrationOnly('+++ b/tests/suite.cjs\n+'+studyRow));
assert.ok(!registrationOnly('+++ b/tests/suite.cjs\n+'+studyRow.replace('300','30')));
const studies=plan(['js/wildlife-studies.js','js/work-boards.js']);
assert.ok(studies.browser.includes('wildlife-studies-')&&studies.deterministic.includes('node-wildlife-studies')&&studies.deterministic.includes('node-local-work'));

const rhythmRow=source.split('\n').find(l=>l.startsWith("LIST.push(['node-wildlife-rhythms'"));
assert.ok(registrationOnly('+++ b/tests/suite.cjs\n+'+rhythmRow));
assert.ok(!registrationOnly('+++ b/tests/suite.cjs\n+'+rhythmRow.replace('300','30')));
assert.ok(plan(['tests/wildlife-rhythms.mjs']).deterministic.includes('node-wildlife-rhythms'));

// Dormant foundations are deterministic-only. An actual engine integration
// still follows existing travel, save, and browser escalation rules.
const galacticAdditions = source.split('\n').filter(line => line.startsWith("LIST.push(['node-galactic-expansions'") ||
  line.includes("name.startsWith('node-galactic-')"));
assert.equal(galacticAdditions.length, 2);
const galacticDiff = galacticAdditions.map(line => '+' + line).join('\n');
assert.ok(registrationOnly(galacticDiff));
assert.ok(!registrationOnly(galacticDiff + '\n+// unexpected runner behavior'));
const galacticPlan = plan(['js/galactic-expansions.js', 'docs/data/mission-conversion.json', 'tests/suite.cjs'],
  false, { registryOnly: true });
assert.equal(galacticPlan.risk, 'targeted');
assert.ok(galacticPlan.deterministic.includes('node-galactic-expansions'));
assert.deepEqual(galacticPlan.browser, []);
assert.equal(plan([...galacticPlan.files, 'js/main.js'], false, { registryOnly: true }).risk, 'broad');
// Only the exact additive native asset-quality jobs qualify for the scoped registration.
const qualityRow="LIST.push(['asset-quality-visual-desktop','asset-quality-visual.cjs','desktop','300'],['asset-quality-visual-phone','asset-quality-visual.cjs','phone','300']);";
assert.ok(registrationOnly('+++ b/tests/suite.cjs\n+'+qualityRow));
assert.ok(!registrationOnly('+++ b/tests/suite.cjs\n+'+qualityRow.replace('300','30')));
for(const path of ['js/mission-cues.js']){const p=plan([path]);assert.ok(p.deterministic.includes('node-resistance-flight-group')&&p.browser.includes('resistance-flight-group-')&&p.browser.includes('patience-briefing-'),path+' retains Stage5 actual witnesses');}
for(const path of ['js/missions.js','js/resistance-flight-group.js','tests/pilot.js','tests/resistance-flight-group.mjs','tests/resistance-flight-group.cjs','tests/patience-briefing.cjs']){const p=plan([path]);assert.equal(p.risk,'broad',path+' preserves conservative fallback');assert.ok(p.browser.includes('resistance-flight-group-')&&p.browser.includes('patience-briefing-'),path);}
for(const path of ['js/mission-cues.js','tests/campaign.cjs','tests/mission-cues.mjs']){const p=plan([path]);assert.ok(p.browser.includes('m5')&&p.browser.includes('m6')&&p.deterministic.includes('node-act1-route'),path+' retains chapter5/6 desktop and touch coverage');}
for(const path of ['js/capitals.js','tests/act1-route.mjs','tests/campaign.cjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-act1-route')&&p.browser.includes('m7')&&p.browser.includes('m8'),path+' retains historical Meridian actual desktop/touch scope');}
assert.ok(plan(['js/missions.js']).browser.includes('m7')&&plan(['js/missions.js']).browser.includes('m8'),'shared missions retains both chapters');
for(const path of ['js/veyra-underground.js','js/veyra-underground-voice.js','tests/veyra-campaign.mjs','tests/quiet-works-browser.cjs']){const p=plan([path]);assert.ok(p.browser.includes('quiet-works-'),path+' retains both actual Quiet Works profiles');assert.ok(p.risk==='broad'||p.deterministic.includes('node-veyra-campaign'),path+' retains native scope');}
const qualityPlan=plan(['js/asset-quality.js','js/asset-places.js','tools/build-cast-assets.mjs','tools/build-cinder-cast.mjs','tools/build-kit-assets.mjs','tools/registry/quality-variants.mjs','tools/update-asset-manifest.mjs','tests/asset-quality-visual.cjs','tests/suite.cjs'],false,{registryOnly:true});
assert.ok(qualityPlan.browser.includes('asset-quality-visual-')&&qualityPlan.browser.includes('budget-phone')&&qualityPlan.deterministic.includes('node-asset-library'));
assert.notEqual(qualityPlan.risk,'broad');

// Native storefront activation: exact additive registration, substantive sources still select gameplay acceptance.
const storefrontAdded=source.split('\n').find(l=>l.startsWith("LIST.push(['node-shop-accessibility'"));
const storefrontDiff='+++ b/tests/suite.cjs\n+'+storefrontAdded;
assert.ok(registrationOnly(storefrontDiff));
assert.ok(!registrationOnly(storefrontDiff+'\n+// extra unreviewed edit'));
const storefrontPlan=plan(['js/shop-accessibility.js','js/storefronts.js','js/districts.js','tests/shop-accessibility.mjs','tests/shop-accessibility-browser.cjs','tests/suite.cjs','tools/ci-plan.cjs'],false,{registryOnly:registrationOnly(storefrontDiff)});
assert.equal(storefrontPlan.risk,'targeted');
for(const test of ['node-shop-accessibility','node-commerce','node-saves','node-interiors'])assert.ok(storefrontPlan.deterministic.includes(test),test);
for(const test of ['shop-accessibility-desktop','shop-accessibility-phone','shop','shop-touch','budget-phone','budget-desktop'])assert.ok(storefrontPlan.browser.includes(test),test);
assert.ok(plan(['js/main.js']).browser.includes('shop-accessibility-phone'));

// Shop portal touches the shared interior transition: retain its broad fallback;
// direct portal fixtures select the complete local acceptance group.
const portalRow=source.split('\n').find(l=>l.startsWith("LIST.push(['node-shop-portal'"));
const portalDiff='+++ b/tests/suite.cjs\n+'+portalRow;
assert.ok(registrationOnly(portalDiff));
assert.ok(!registrationOnly(portalDiff+'\n+// unrelated edit'));
const haldenServiceRow=source.split('\n').find(l=>l.startsWith("LIST.push(['node-halden-services'"));
assert.ok(registrationOnly('+++ b/tests/suite.cjs\n+'+haldenServiceRow));
for(const path of ['js/halden-public-bulletin.js','js/world-screens.js','js/liberation.js','js/territory.js','tests/halden-public-bulletin.mjs','tests/live-displays-browser.cjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-halden-public-bulletin')&&p.browser.includes('halden-public-bulletin-'),path+' retains civic board coverage');}
assert.ok(plan(['js/main.js']).browser.includes('halden-public-bulletin-'),'shared main retains civic board smoke');
const civicBulletinRow=source.split('\n').find(l=>l.startsWith("LIST.push(['node-halden-public-bulletin'"));
assert.ok(registrationOnly('+++ b/tests/suite.cjs\n+'+civicBulletinRow));
assert.ok(!registrationOnly('+++ b/tests/suite.cjs\n+'+civicBulletinRow+'\n+// unrelated edit'));
const portalPlan=plan(['js/shop-portal.js','tests/shop-portal.mjs','tests/shop-portal-browser.cjs','tests/suite.cjs','tools/ci-plan.cjs'],false,{registryOnly:registrationOnly(portalDiff)});
assert.equal(portalPlan.risk,'targeted');
for(const test of ['node-shop-portal','node-halden-services','node-interiors','node-veyra-geometry','node-commerce','node-saves','node-native-figure-buffers'])assert.ok(portalPlan.deterministic.includes(test),test);
for(const test of ['shop-portal-desktop','shop-portal-phone','interiors','shop','shop-touch','budget-phone','budget-desktop'])assert.ok(portalPlan.browser.includes(test),test);
for(const path of ['js/odessa-workshop.js','tests/odessa-workshop.cjs','tests/odessa-dispatch.cjs']){const p=plan([path]);assert.equal(p.risk,'broad',path+' preserves existing conservative workshop acceptance');assert.ok(p.browser.includes('odessa-workshop')&&p.browser.includes('odessa-dispatch-'),path);}
for(const path of ['js/districts.js','js/storefronts.js','js/halden-service-api.js']){const p=plan([path]);assert.ok(p.deterministic.includes('node-halden-public-services')&&p.browser.includes('halden-public-services-'),path+' retains actual public dispatch');}
for(const path of ['js/halden-public-services.js','tests/halden-public-services.cjs','tests/halden-public-services.mjs']){const p=plan([path]);assert.equal(p.risk,'broad',path);assert.ok(p.browser.includes('halden-public-services-'),path);}
assert.equal(plan(['js/interiors.js']).risk,'broad');
for(const path of ['js/first-watch.js','tests/first-watch.mjs','tests/first-watch.cjs']){const p=plan([path]);assert.equal(p.risk,'broad',path+' preserves existing conservative acceptance');assert.ok(p.browser.includes('first-watch'),path);}
for(const path of ['js/quests.js','js/quest-lines.js','tests/quests.cjs','tests/quest-feedback.mjs']){const p=plan([path]);assert.equal(p.risk,'broad',path+' retains conservative shared quest scope');assert.ok(p.deterministic.includes('node-')&&p.browser.includes('quest-investigation'),path);}

// Dormant content inventory uses the exact registration and existing native isolation.
for(const path of ['js/content-contracts.js','js/content-character.js','content/index.json','tools/content/inventory.mjs','tests/content-contracts.mjs']){const p=plan([path]);assert.equal(p.risk,'targeted',path);assert.ok(p.deterministic.includes('node-content-contracts')&&p.deterministic.includes('node-galactic-expansions'),path);assert.equal(p.browser.length,0,path);}
for(const path of ['forge-mini/js/adapter.js','forge-mini/mcp-server.mjs','tests/forge-mini.mjs','tests/forge-mini-browser.cjs','.mcp.json']){const p=plan([path]);assert.equal(p.risk,'targeted',path);assert.ok(p.deterministic.includes('node-forge-mini')&&p.deterministic.includes('node-content-contracts'),path);assert.equal(p.browser.length,0,path);}
for(const path of ['js/vehicle-passenger-fidelity.js','js/ships.js','tests/passenger-shuttle-fidelity.mjs','tests/passenger-shuttle-fidelity.cjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-passenger-shuttle-fidelity'),path);assert.ok(p.browser.includes('passenger-shuttle-')&&p.browser.includes('vehicle-tiers-desktop'),path);}
for(const path of ['js/ground-weapon-profiles.js','js/hero-gun-appearance.js','tests/ground-weapons.mjs','tests/ground-gear-catalogue.mjs','tests/hero-gun-appearance.mjs','tests/ground-weapons.cjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-ground-weapons')&&p.deterministic.includes('node-ground-gear-catalogue')&&p.deterministic.includes('node-hero-gun-appearance'),path);assert.ok(p.browser.includes('ground-weapons-')&&p.browser.includes('rpg-systems-desktop')&&p.browser.includes('rpg-systems-phone'),path);}
for(const path of ['js/elyndra-planter-art.js','js/elyndra-reef-village-scene.js','tests/pelagic-planter-fidelity.mjs','tests/pelagic-planter-fidelity.cjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-pelagic-planter-fidelity')||p.deterministic.includes('node-'),path);assert.ok(p.browser.includes('pelagic-planter-'),path);}
for(const path of ['js/kharuun-ladle-art.js','js/khscene.js','tests/ashwater-ladle-fidelity.mjs','tests/ashwater-ladle-fidelity.cjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-ashwater-ladle-fidelity')||p.deterministic.includes('node-'),path);assert.ok(p.browser.includes('ashwater-ladle-'),path);}
for(const path of ['js/utility-progression-gear.js','tests/utility-progression-gear.mjs','js/catalog.js','js/item-families.js']){const p=plan([path]);assert.ok(p.deterministic.includes('node-utility-progression-gear')&&p.deterministic.includes('node-commerce')&&p.deterministic.includes('node-saves'),path);assert.ok(p.browser.includes('rpg-systems-desktop')&&p.browser.includes('rpg-systems-phone'),path);}
for(const path of ['js/districts.js','js/halden-public-services.js','js/halden-services.js','js/storefronts.js','tests/halden-cell-cabinets.mjs','tests/halden-cell-cabinets.cjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-halden-cell-cabinets')||p.deterministic.includes('node-'),path);assert.ok(p.browser.includes('halden-cell-cabinets-'),path);}
for(const path of ['js/crowd.js','js/rig-batch.js','tests/halden-rig-batch.mjs','tests/halden-sanctuary.cjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-halden-rig-batch')||p.deterministic.includes('node-'),path);assert.ok(p.browser.includes('halden-sanctuary-'),path);}
for(const path of ['js/corpse-loot.js','js/corpse-loot-state.js','js/combat.js','js/wildlife.js','tests/corpse-loot.mjs','tests/corpse-loot-browser.cjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-corpse-loot')||p.deterministic.includes('node-'),path);assert.ok(p.browser.includes('corpse-loot-'),path);}
for(const path of ['js/stillblade-expansion.js','js/stillblade-forms.js','tests/stillblade-expansion.mjs','tests/stillblade-workshop-expansion.mjs','tests/stillblade-workshop-expansion.cjs','js/catalog.js','js/rpg.js','js/rpgui.js','js/merchants.js']){const p=plan([path]);assert.ok(p.deterministic.includes('node-stillblade-expansion')&&p.deterministic.includes('node-stillblade-workshop-expansion')||p.deterministic.includes('node-'),path);assert.ok(p.browser.includes('stillblade-workshop-expansion-'),path);}
for(const path of ['js/blade-gesture.js','tests/blade-gesture.mjs','tests/blade-gesture.cjs','js/input.js','js/ui.js']){const p=plan([path]);assert.ok(p.deterministic.includes('node-blade-gesture')||p.deterministic.includes('node-'),path);assert.ok(p.browser.includes('blade-gesture-'),path);}
for(const path of ['tests/kharuun-cistern-fidelity.mjs','tests/kharuun-cistern-fidelity.cjs','assets/props/kharuun-cistern-medium.glb','js/asset-quality.js','tools/registry/quality-variants.mjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-kharuun-cistern-fidelity')||p.deterministic.includes('node-kharuun-')||p.deterministic.includes('node-'),path);assert.ok(p.browser.includes('kharuun-cistern-'),path);}
for(const path of ['js/zenith-intelligence.js','js/open-road.js','tests/zenith-intelligence.mjs','tests/zenith-intelligence.cjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-zenith-intelligence')&&p.deterministic.includes('node-open-road'),path);assert.ok(p.browser.includes('zenith-intelligence-'),path);}
for(const path of ['js/districts.js','js/halden-compass-fidelity.js','tests/halden-compass-fidelity.mjs','tests/halden-compass-fidelity.cjs','tests/native-figure-buffers.mjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-halden-compass-fidelity')||p.deterministic.includes('node-'),path);assert.ok(p.browser.includes('halden-compass-fidelity-'),path);}
for(const path of ['js/vehicle-freighter-fidelity.js','js/ships.js','tests/civil-freighter-fidelity.mjs','tests/civil-freighter-fidelity.cjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-civil-freighter-fidelity')||p.deterministic.includes('node-'),path);assert.ok(p.browser.includes('civil-freighter-')&&p.browser.includes('passenger-shuttle-'),path);}
for(const path of ['js/stillblade-sword.js','js/stillblade-awakening.js','tests/stillblade-sword.mjs','tests/stillblade-awakening-browser.cjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-stillblade-sword')&&p.deterministic.includes('node-stillblade-forms'),path);assert.ok(p.browser.includes('stillblade-awakening-')&&p.browser.includes('act1-first-blade'),path);}
for(const path of ['js/halden-public-services.js','js/halden-services.js','js/storefronts.js','tests/halden-food-dispensers.mjs','tests/halden-food-dispensers.cjs']){const p=plan([path]);assert.ok((p.deterministic.includes('node-halden-food-dispensers')&&p.deterministic.includes('node-halden-cell-cabinets'))||p.deterministic.includes('node-'),path);assert.ok(p.browser.includes('halden-food-dispensers-')&&p.browser.includes('halden-cell-cabinets-'),path);}
for(const path of ['js/habes-orbit.js','js/habes-palace-art.js','tests/marrowlight-palace-exterior.mjs']){const p=plan([path]);assert.ok(p.deterministic.includes('node-marrowlight-palace-exterior')&&p.deterministic.includes('node-habes'),path);assert.ok(p.browser.includes('habes-browser'),path);}
for(const path of ['js/halden-public-services.js','js/halden-services.js','js/storefronts.js','tests/halden-transit-cabinet.mjs','tests/halden-transit-cabinet.cjs']){const p=plan([path]);assert.ok((p.deterministic.includes('node-halden-transit-cabinet')&&p.deterministic.includes('node-halden-food-dispensers')&&p.deterministic.includes('node-halden-cell-cabinets'))||p.deterministic.includes('node-'),path);assert.ok(p.browser.includes('halden-transit-cabinet-')&&p.browser.includes('halden-food-dispensers-')&&p.browser.includes('halden-cell-cabinets-'),path);}
const forgeRegistration=source.split('\n').filter(l=>l.startsWith("LIST.push(['node-forge-mini'")||l.includes("selected.some(([name]) => name === 'node-forge-mini')"));
assert.equal(forgeRegistration.length,2);assert.ok(registrationOnly('+++ b/tests/suite.cjs\n'+forgeRegistration.map(l=>'+'+l).join('\n')));
assert.ok(!registrationOnly('+++ b/tests/suite.cjs\n'+forgeRegistration.map(l=>'+'+l).join('\n')+'\n+// unrelated edit'));
const dormantRegistration=source.split('\n').filter(l=>l.startsWith("LIST.push(['node-content-contracts'")||l.includes("selected.some(([name]) => name === 'node-content-contracts')"));
assert.equal(dormantRegistration.length,2);assert.ok(registrationOnly('+++ b/tests/suite.cjs\n'+dormantRegistration.map(l=>'+'+l).join('\n')));
assert.ok(!registrationOnly('+++ b/tests/suite.cjs\n'+dormantRegistration.map(l=>'+'+l).join('\n')+'\n+// unrelated edit'));

// Preserve recurring coverage for the independently verified registry, tram, convoy and harbour slices.
for(const [path,native,browser] of [["tests/gear-inventory.mjs","node-gear-inventory",null],["tests/chandra-seven-tram-art.mjs","node-chandra-seven-tram-art","chandra-seven-tram-"],["js/chandra-seven-tram-art.js","node-chandra-seven-tram-art","chandra-seven-tram-"],["tests/elyndra-harbour-heat-display.mjs","node-elyndra-harbour-heat-display","elyndra-harbour-"],["js/elyndra-harbour-display.js","node-elyndra-harbour-heat-display","elyndra-harbour-"],["tests/resistance-flight-continuity.cjs","node-","resistance-flight-continuity-"],["js/resistance-flight-group.js","node-","resistance-flight-continuity-"]]){const p=plan([path]);assert.ok(p.deterministic.includes(native),path+' native');if(browser)assert.ok(p.browser.includes(browser),path+' browser');}
