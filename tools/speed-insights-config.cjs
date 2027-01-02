// Free Basic Speed Insights only, explicitly staged by the release coordinator.
// Public path is supplied from the project's actual dashboard instructions;
// never guess a Vercel intake path or publish a token/URL with credentials.
const fs=require('node:fs');
const {VERCEL,VERCEL_ENV,VERCEL_GIT_COMMIT_SHA:release}=process.env;
const validRelease=/^[a-f0-9]{40}$/.test(release||'');
const speedPath=process.env.SPEED_INSIGHTS_SCRIPT_PATH;
const basic=VERCEL==='1' && VERCEL_ENV==='production' && validRelease &&
  process.env.SPEED_INSIGHTS_ENABLE_BASIC==='1' &&
  /^\/(?:[a-zA-Z0-9_-]+\/){1,3}script\.js$/.test(speedPath||'');
const speedConfig=basic?{enabled:true,tier:'basic',environment:'production',release,scriptPath:speedPath}:{enabled:false};
fs.writeFileSync('speed-insights-config.json',JSON.stringify(speedConfig)+'\n');
