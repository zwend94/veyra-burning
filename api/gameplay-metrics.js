// Public game ingress only; never serves the private report or persists
// incoming requests. Vercel Node standalone function. Disabled by default.
const MAX_PER_MINUTE=120, MAX_PER_HOUR=2400;
const GAME_HOST='veyra-burning.vercel.app';
const GAME_ORIGIN='https://'+GAME_HOST;
const FORWARD_HOST='veyra-command-center-production.up.railway.app';
const MAX_BYTES=4096;
function target(value){
  try{
    const u=new URL(value);
    return value===u.href && u.protocol==='https:' && u.hostname===FORWARD_HOST &&
      u.pathname==='/internal/gameplay-metrics' && !u.username&&!u.password&&!u.port&&!u.search&&!u.hash?u.href:null;
  }catch{return null;}
}
function response(res,status){
  res.setHeader('Cache-Control','no-store');
  res.statusCode=status;res.end();
}
async function readPayload(req) {
  const len=req.headers?.['content-length'];
  if(len!==undefined&&(!/^\d+$/.test(String(len))||+len>MAX_BYTES))return null;
  let body=req.body;
  if(body===undefined){
    let bytes=0;const out=[];
    for await(const chunk of req){const b=Buffer.from(chunk);bytes+=b.length;if(bytes>MAX_BYTES)return null;out.push(b);}
    body=Buffer.concat(out);
  }
  if(Buffer.isBuffer(body))body=body.toString('utf8');
  try{
    if(typeof body==='string'){if(Buffer.byteLength(body)>MAX_BYTES)return null;body=JSON.parse(body);}
    const encoded=JSON.stringify(body);
    if(typeof encoded!=='string'||Buffer.byteLength(encoded)>MAX_BYTES)return null;
    return {body,encoded};
  }catch{return null;}
}
function createHandler({env=process.env,forward=globalThis.fetch,now=Date.now}={}){
  // Defense in depth per warm instance. The Railway ingress enforces the
  // authoritative global/day cap with no IP-based or identity-based buckets.
  let min=-1,hour=-1,minuteCount=0,hourCount=0;
  function permit(){
    const t=now(),m=Math.floor(t/60000),h=Math.floor(t/3600000);
    if(m!==min){min=m;minuteCount=0;}if(h!==hour){hour=h;hourCount=0;}
    if(minuteCount>=MAX_PER_MINUTE||hourCount>=MAX_PER_HOUR)return false;
    minuteCount++;hourCount++;return true;
  }
  return async function handler(req,res){
    const host=req.headers?.host, origin=req.headers?.origin;
    const url=target(env.GAMEPLAY_METRICS_FORWARD_URL), token=env.GAMEPLAY_METRICS_INGEST_TOKEN;
    if(env.VERCEL_ENV!=='production'||env.GAMEPLAY_METRICS_FORWARD!=='1'||
      host!==GAME_HOST||!url||typeof token!=='string'||token.length<32||token.length>256||!(/^[A-Za-z0-9_.~-]+$/).test(token))
      return response(res,404);
    if(req.method!=='POST')return response(res,405);
    if(origin!==GAME_ORIGIN||req.headers?.['sec-fetch-site']!=='same-origin')return response(res,403);
    if(!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers?.['content-type']||''))return response(res,415);
    if(!permit())return response(res,429);
    try{
      const p=await readPayload(req),{validGameplayMetrics}=await import('../js/gameplay-metrics-schema.js');
      if(!p||!validGameplayMetrics(p.body))return response(res,400);
      // Rebuild only headers owned by this server. Never forward client IP,
      // user-agent, cookie, referrer, arbitrary URLs or inbound headers.
      const r=await forward(url,{method:'POST',headers:{'Content-Type':'application/json',
        'Origin':GAME_ORIGIN,'Authorization':'Bearer '+token},body:p.encoded,
        redirect:'error',signal:AbortSignal.timeout(4000)});
      return response(res,r.ok?204:r.status===429?429:503);
    }catch{return response(res,503);}
  };
}
module.exports=createHandler();
module.exports.createHandler=createHandler;
