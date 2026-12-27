// Run as an optional host build command (no transpilation/bundling).
const fs = require('node:fs');
const cp = require('node:child_process');
const {SENTRY_DSN, VERCEL_GIT_COMMIT_SHA, VERCEL_ENV, SENTRY_TEST} = process.env;
let release = VERCEL_GIT_COMMIT_SHA;
if (!release && !VERCEL_ENV) release = cp.execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const environment = VERCEL_ENV === 'production' ? 'production' : 'development';
const enabled = !!SENTRY_DSN && /^[a-f0-9]{40}$/.test(release || '');
const config = enabled ? {enabled,dsn:SENTRY_DSN,release,environment,test:!VERCEL_ENV && SENTRY_TEST==='1'} : {enabled:false};
fs.writeFileSync('telemetry-config.json',JSON.stringify(config)+'\n');
