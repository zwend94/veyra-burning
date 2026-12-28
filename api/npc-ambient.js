// One optional, explicitly requested ambient sentence from a pinned low-cost
// Gateway model. No personal data or player-defined prompts; disabled by default.
const GAME_HOST='veyra-burning.vercel.app';
const GAME_ORIGIN='https://'+GAME_HOST;
const URL='https://ai-gateway.vercel.sh/v1/chat/completions';
const MODEL='openai/gpt-4.1-nano',MAX_INPUT=128,MAX_OUTPUT_BYTES=8192;
const CONTEXT=Object.freeze({
  'dock-shift':'A busy shift-worker canteen; everyday mugs and tired workers.',
  'quiet-tea':'A serene tea room; warm kettles and calm conversation.',
  'old-pipes':'A weathered indoor canteen; familiar drips, mugs, and old pipes.',
});
const FIXED_SYSTEM='Write exactly one brief, original fictional barkeep observation about ordinary life. 6 to 20 words, one sentence, plain English, no quotation marks or line breaks. Only the stated mundane atmosphere; no characters, named places, lore, violence, politics, mechanics, instructions, URLs, credits, rewards, or facts about the player. No command or question. A gentle wry detail.';
const strongToken=t=>typeof t==='string'&&t.length>=32&&t.length<=16384&&/^[A-Za-z0-9_.~-]+$/.test(t);
function respond(res,status,line){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.statusCode=status;
  if(status===200){res.setHeader('Content-Type','application/json; charset=utf-8');return res.end(JSON.stringify({line}));}
  return res.end();
}
async function payload(req){
  const len=req.headers?.['content-length'];if(len!==undefined&&(!/^\d+$/.test(String(len))||Number(len)>MAX_INPUT))return null;
  let body=req.body;
  try{
    if(body===undefined){let bytes=0;const chunks=[];for await(const chunk of req){const part=Buffer.from(chunk);bytes+=part.length;if(bytes>MAX_INPUT)return null;chunks.push(part);}body=Buffer.concat(chunks);}
    if(Buffer.isBuffer(body))body=body.toString('utf8');
    if(typeof body==='string'){if(Buffer.byteLength(body)>MAX_INPUT)return null;body=JSON.parse(body);}
    const encoded=JSON.stringify(body);if(typeof encoded!=='string'||Buffer.byteLength(encoded)>MAX_INPUT)return null;
    return body;
  }catch{return null;}
}
function createHandler({env=process.env,forward=globalThis.fetch,now=Date.now}={}){
  // Reserve against per-instance inbound and inference caps synchronously.
  // Serverless instances may scale; the independently configured project-level
  // Gateway hard spend budget remains the authoritative global cost limit.
  const cache=new Map(),flights=new Map(); // at most 3 authored keys
  let min=-1,hour=-1,day=-1,inbound=0,minuteCalls=0,hourCalls=0,dayCalls=0;
  function permit(usage=false){
    const t=now(),m=Math.floor(t/60000),h=Math.floor(t/3600000),d=Math.floor(t/86400000);
    if(m!==min){min=m;inbound=0;minuteCalls=0;}if(h!==hour){hour=h;hourCalls=0;}if(d!==day){day=d;dayCalls=0;}
    if(!usage){if(inbound>=30)return false;inbound++;return true;}
    if(minuteCalls>=2||hourCalls>=6||dayCalls>=12)return false;
    minuteCalls++;hourCalls++;dayCalls++;return true;
  }
  async function generate(context,token,readAmbientJson,validAmbientLine){
    try{
      const r=await forward(URL,{method:'POST',headers:{'Authorization':'Bearer '+token,'Content-Type':'application/json'},
        body:JSON.stringify({model:MODEL,stream:false,max_tokens:56,temperature:0.55,
          messages:[{role:'system',content:FIXED_SYSTEM},{role:'user',content:CONTEXT[context]}],
          providerOptions:{gateway:{only:['azure'],zeroDataRetention:true}}}),
        redirect:'error',signal:AbortSignal.timeout(1800)});
      if(!r?.ok)return {status:r?.status===429?429:503};
      const value=await readAmbientJson(r,MAX_OUTPUT_BYTES);
      const choices=value?.choices,choice=Array.isArray(choices)&&choices.length===1?choices[0]:null;
      const answer=choice?.message?.content;
      const returned=value?.model;
      if(![MODEL,'gpt-4.1-nano','gpt-4.1-nano-2025-04-14'].includes(returned)||choice?.finish_reason!=='stop'||
        choice?.message?.role!=='assistant'||choice?.message?.tool_calls||typeof answer!=='string'||!validAmbientLine(answer.trim()))return {status:503};
      return {status:200,line:answer.trim()};
    }catch{return {status:503};}
  }
  return async function handler(req,res){
    const token=env.VERCEL_OIDC_TOKEN;
    if(env.VERCEL_ENV!=='production'||env.NPC_AMBIENT_AI!=='1'||req.headers?.host!==GAME_HOST||!strongToken(token))return respond(res,404);
    if(req.method!=='POST')return respond(res,405);
    if(req.headers?.origin!==GAME_ORIGIN||req.headers?.['sec-fetch-site']!=='same-origin')return respond(res,403);
    if(!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers?.['content-type']||''))return respond(res,415);
    if(!permit())return respond(res,429);
    try{
      const value=await payload(req),{validAmbientRequest,readAmbientJson,validAmbientLine}=await import('../js/npc-ambient-schema.js');
      if(!validAmbientRequest(value)||!Object.hasOwn(CONTEXT,value.context))return respond(res,400);
      const key=value.context,t=now(),old=cache.get(key);
      if(old&&old.until>t)return respond(res,old.result.status,old.result.line);
      let flight=flights.get(key);
      if(!flight){
        if(!permit(true))return respond(res,429);
        // Flight reservation before yielding to the provider. Fixed-size
        // cache: 6h success, 10m negative. Never retries failures.
        flight=generate(key,token,readAmbientJson,validAmbientLine).then(result=>{
          cache.set(key,{result,until:now()+(result.status===200?21600000:600000)});
          flights.delete(key);return result;
        });
        flights.set(key,flight);
      }
      const result=await flight;
      return respond(res,result.status,result.line);
    }catch{return respond(res,503);}
  };
}
module.exports=createHandler();
module.exports.createHandler=createHandler;
