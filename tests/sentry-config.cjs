const assert=require('node:assert/strict'), fs=require('node:fs'), os=require('node:os'), path=require('node:path'), {execFileSync}=require('node:child_process');
const script=path.join(__dirname,'../tools/sentry-config.cjs');
const deployment=require('../vercel.json');
assert.equal(deployment.buildCommand,'node tools/sentry-config.cjs');
assert.equal(deployment.outputDirectory,'.');
assert.deepEqual(deployment.git.deploymentEnabled,{'*':false,'**':false,main:true,staging:true,'preview/*':true});
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'veyra-sentry-config-'));
const release='a'.repeat(40),dsn='https://abc@o4512670724325376.ingest.us.sentry.io/4512670784749568';
const env={PATH:process.env.PATH};
function run(vars){execFileSync(process.execPath,[script],{cwd:dir,env:{...env,...vars}});return JSON.parse(fs.readFileSync(path.join(dir,'telemetry-config.json'),'utf8'));}
try {
 const prod={VERCEL:'1',VERCEL_ENV:'production',VERCEL_GIT_COMMIT_SHA:release};
 assert.deepEqual(run(prod),{enabled:false,release,environment:'production'});
 assert.deepEqual(run({...prod,SENTRY_DSN:dsn}),{enabled:false,release,environment:'production'});
 assert.deepEqual(run({...prod,SENTRY_DSN:dsn,SENTRY_ENABLE_PRODUCTION:'1',SENTRY_TEST:'1'}),{enabled:true,release,environment:'production',dsn,test:false});
 assert.deepEqual(run({...prod,VERCEL_ENV:'preview',SENTRY_DSN:dsn,SENTRY_TEST:'1'}),{enabled:true,release,environment:'development',dsn,test:false});
 for (const bad of ['secret-token','https://abc:private@o4512670724325376.ingest.us.sentry.io/4512670784749568','https://abc@o111.ingest.us.sentry.io/222',dsn+'?token=secret']) {
  assert.deepEqual(run({...prod,SENTRY_DSN:bad,SENTRY_ENABLE_PRODUCTION:'1'}),{enabled:false,release,environment:'production'});
 }
 assert.deepEqual(run({...prod,VERCEL_GIT_COMMIT_SHA:'latest',SENTRY_DSN:dsn,SENTRY_ENABLE_PRODUCTION:'1'}),{enabled:false});
 assert.deepEqual(run({VERCEL:'1',VERCEL_GIT_COMMIT_SHA:release,SENTRY_DSN:dsn}),{enabled:false});
 assert.deepEqual(run({VERCEL_GIT_COMMIT_SHA:release,SENTRY_DSN:dsn,SENTRY_TEST:'1'}),{enabled:true,release,environment:'development',dsn,test:true});
 assert.deepEqual(run({}),{enabled:false});
 console.log('Sentry release stamp: exact SHA, host separation, explicit production gate, DSN safety and fail-open tests passed');
} finally {fs.rmSync(dir,{recursive:true,force:true});}
