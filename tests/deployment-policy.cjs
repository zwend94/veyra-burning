// This is a repository contract, not a claim about provider quota availability.
// Vercel supports minimatch branch patterns; if any matching rule is true,
// deployment is enabled (https://vercel.com/docs/project-configuration/git-configuration).
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),config=JSON.parse(fs.readFileSync(path.join(root,'vercel.json')));
assert.deepEqual(config.git.deploymentEnabled,{'**':false,main:true},'only main is permitted; all slash-containing/future refs disabled');
assert.equal(config.buildCommand,'node tools/sentry-config.cjs','release stamping unchanged');
assert.equal(config.outputDirectory,'.');
assert.ok(!config.github?.autoAlias&&config.github?.autoAlias!==false,'legacy promotion override absent');
const smoke=fs.readFileSync(path.join(root,'.github/workflows/production-smoke.yml'),'utf8');
assert.match(smoke,/deployment\.ref == 'main'/);
assert.doesNotMatch(smoke,/vercel\s+(deploy|--prod)/,'production smoke must not trigger a second build');
const ci=fs.readFileSync(path.join(root,'.github/workflows/validation.yml'),'utf8');
assert.match(ci,/pull_request:/);assert.doesNotMatch(ci,/vercel\s+(deploy|--prod)/,'CI must not deploy preview');
console.log('PASS strict main-only deployment config, nested branch wildcard, existing Sentry release stamp and non-deploying Actions');
