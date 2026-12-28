// Optional static release stamp. Never writes an unvalidated credential to a public artifact.
const fs = require('node:fs');
const cp = require('node:child_process');
const {SENTRY_DSN, VERCEL, VERCEL_GIT_COMMIT_SHA, VERCEL_ENV, SENTRY_TEST, SENTRY_ENABLE_PRODUCTION} = process.env;
const hosted = !!(VERCEL || VERCEL_ENV);
let release = VERCEL_GIT_COMMIT_SHA;
if (!release && !hosted) {
  try { release = cp.execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim(); }
  catch {} // local source archive without Git still serves the game
}
const knownHost = !hosted || ['production','preview','development'].includes(VERCEL_ENV);
const environment = VERCEL_ENV === 'production' ? 'production' : 'development';
const validRelease = /^[a-f0-9]{40}$/.test(release || '');
const validDsn = /^https:\/\/[a-f0-9]+@o4512670724325376\.ingest\.us\.sentry\.io\/4512670784749568$/.test(SENTRY_DSN || '');
const allowed = environment !== 'production' || SENTRY_ENABLE_PRODUCTION === '1';
const enabled = knownHost && validRelease && validDsn && allowed;
const config = {enabled};
if (knownHost && validRelease) Object.assign(config,{release,environment});
if (enabled) Object.assign(config,{dsn:SENTRY_DSN,test:!hosted && SENTRY_TEST==='1'});
fs.writeFileSync('telemetry-config.json',JSON.stringify(config)+'\n');

require('./speed-insights-config.cjs');
