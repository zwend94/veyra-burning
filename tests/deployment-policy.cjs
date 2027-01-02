// This is a repository contract, not a claim about provider quota availability.
// Vercel supports minimatch branch patterns; if any matching rule is true,
// deployment is enabled (https://vercel.com/docs/project-configuration/git-configuration).
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),config=JSON.parse(fs.readFileSync(path.join(root,'vercel.json')));
const rules={'*':false,'**':false,main:true,staging:true,'preview/*':true};
assert.deepEqual(config.git.deploymentEnabled,rules,'default deny, exact production/staging, deliberate one-component preview only');
// Node's glob matching covers the same simple slash patterns used in the
// documented provider minimatch rules. Unspecified paths default true, so
// every blocked branch must match a deny and no allow.
const eligible=branch=>{
  const matches=Object.entries(rules).filter(([pattern])=>path.posix.matchesGlob(branch,pattern));
  return !matches.length||matches.some(([,enabled])=>enabled);
};
for(const ref of ['main','staging','preview/approved-build'])assert.equal(eligible(ref),true,ref);
for(const ref of ['master','develop','feature','feature/new','fix/new/deep','audit/x','review/x','codex/branch','preview','preview/nested/ref','staging/other','main-other'])assert.equal(eligible(ref),false,ref);
assert.equal(config.buildCommand,'node tools/sentry-config.cjs','release stamping unchanged');
assert.equal(config.outputDirectory,'.');
assert.ok(!config.github?.autoAlias&&config.github?.autoAlias!==false,'legacy promotion override absent');
const smoke=fs.readFileSync(path.join(root,'.github/workflows/production-smoke.yml'),'utf8');
assert.match(smoke,/deployment\.ref == 'main'/);
assert.doesNotMatch(smoke,/vercel\s+(deploy|--prod)/,'production smoke must not trigger a second build');
const ci=fs.readFileSync(path.join(root,'.github/workflows/validation.yml'),'utf8');
assert.match(ci,/pull_request:/);assert.doesNotMatch(ci,/vercel\s+(deploy|--prod)/,'CI must not deploy preview');
// Local authoring preview and model transport are not production artifacts.
const localOnly=fs.readFileSync(path.join(root,'.vercelignore'),'utf8').split(/\r?\n/);
assert.ok(localOnly.includes('forge-mini'),'Forge Mini local authoring tree excluded from production');
for(const excluded of ['tools/development-mcp','js/development-npc.js'])assert.ok(localOnly.includes(excluded),excluded+' local development path excluded from production');
console.log('PASS bounded production/staging/deliberate preview allowlist, nested wildcard deny, existing Sentry stamp, local authoring exclusion and non-deploying Actions');
