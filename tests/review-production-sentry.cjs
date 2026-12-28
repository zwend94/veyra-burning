// Owner-authorized one-time live production synthetic smoke. No game/save mutation.
const {chromium}=require('playwright');
const sha='00b9246470ed4a3e31f71f1a9377ba758eee20cc';
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 try{
  const page=await browser.newPage();
  await page.goto('https://veyra-burning.vercel.app/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.VBTelemetry&&window.Sentry&&typeof Sentry.flush==='function',null,{timeout:60000});
  const stamp=await page.evaluate(async()=>{const r=await fetch('/telemetry-config.json',{cache:'no-store'});const x=await r.json();return {release:x.release,environment:x.environment,enabled:x.enabled};});
  if(stamp.release!==sha||stamp.environment!=='production'||!stamp.enabled)throw Error('Production exact stamp mismatch');
  const result=page.waitForResponse(response=>{const h=new URL(response.url()).hostname;return /(?:^|\.)ingest(?:\.[a-z]+)?\.sentry\.io$/.test(h)&&response.request().method()==='POST'&&response.request().postData()?.includes(sha)&&response.request().postData()?.includes('asset-load');},{timeout:30000});
  await page.evaluate(async()=>{window.VBTelemetry.capture('asset-load',new Error('Controlled production monitoring verification'));await Sentry.flush(8000);});
  const response=await result;const lines=response.request().postData().split('\n');const event=lines.map(line=>{try{return JSON.parse(line)}catch{return null}}).find(x=>x?.release===sha&&x?.tags?.channel==='asset-load');
  if(!event||response.status()<200||response.status()>=300||!event.event_id||event.user||event.breadcrumbs||event.request)throw Error('Controlled Sentry event or privacy validation failed');
  console.log(JSON.stringify({verified:true,controlled:true,channel:event.tags.channel,release:event.release,environment:event.environment,eventId:event.event_id,status:response.status()}));
 }finally{await browser.close();}
})().catch(e=>{console.error('Controlled monitoring smoke failed:',e.message);process.exit(1)});
