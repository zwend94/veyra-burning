// Official static HTML setup for Vercel Basic Speed Insights.
// The script is same-origin, production-only and contains no credentials.
const fs=require('node:fs');
const {VERCEL,VERCEL_ENV,VERCEL_GIT_COMMIT_SHA:release}=process.env;
const validRelease=/^[a-f0-9]{40}$/.test(release||'');
const speedPath='/_vercel/speed-insights/script.js';
const basic=VERCEL==='1' && VERCEL_ENV==='production' && validRelease;
const speedConfig=basic?{enabled:true,tier:'basic',environment:'production',release,scriptPath:speedPath}:{enabled:false};
fs.writeFileSync('speed-insights-config.json',JSON.stringify(speedConfig)+'\n');
