// Local stdio only. One in-flight mutating/read tool request, bounded JSON
// framing and explicit cancellation. No external network listener.
import { openForge } from './node-host.mjs';
import { boundedJSON, plain, MAX_JSON_BYTES } from './js/bounds.js';
const i=process.argv.indexOf('--scope'),scopes=(i<0?'core,character-designer':process.argv[i+1]||'').split(',');
if(scopes.some(s=>!['core','character-designer'].includes(s)))throw new Error('Invalid scope');
const forge=await openForge();
const send=m=>{
  let line=JSON.stringify(m);
  if(Buffer.byteLength(line)>MAX_JSON_BYTES*2)line=JSON.stringify({jsonrpc:'2.0',id:m.id??null,error:{code:-32603,message:'Tool response exceeds limit'}});
  process.stdout.write(line+'\n');
};
const err=(id,code,message)=>send({jsonrpc:'2.0',id,error:{code,message:String(message).slice(0,300)}});
let active=null;
async function receive(line){
 let m;try{m=JSON.parse(line);boundedJSON(m);}catch(e){return err(null,-32700,'Invalid or oversized request');}
 if(!plain(m)||m.jsonrpc!=='2.0'||typeof m.method!=='string'||(m.id!==undefined&&m.id!==null&&typeof m.id!=='string'&&typeof m.id!=='number'))return err(null,-32600,'Invalid JSON-RPC request');
 const reply=result=>m.id!==undefined&&send({jsonrpc:'2.0',id:m.id,result}),fail=(code,message)=>m.id!==undefined&&err(m.id,code,message);
 const p=m.params??{};
 if(!plain(p))return fail(-32602,'params must be an object');
 try {
  if(m.method==='notifications/cancelled'){if(active&&p.requestId===active.id)active.controller.abort();return;}
  if(m.method.startsWith('notifications/'))return;
  if(m.id===undefined)return;
  if(m.method==='initialize')return reply({protocolVersion:['2025-06-18','2025-03-26','2024-11-05'].includes(p.protocolVersion)?p.protocolVersion:'2025-06-18',capabilities:{tools:{}},serverInfo:{name:'forge-mini',version:'1'}});
  if(m.method==='ping')return reply({});
  if(m.method==='tools/list')return reply({tools:forge.toolsFor(scopes)});
  if(m.method==='tools/call'){
   if(typeof p.name!=='string'||!plain(p.arguments??{}))return fail(-32602,'Expected tool name and argument object');
   if(active)return fail(-32000,'Forge is busy; retry after current request or cancel it');
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),600000);active={id:m.id,controller};
   try{
    const out=await forge.callTool(p.name,p.arguments??{},scopes,{signal:controller.signal});
    if(controller.signal.aborted)return fail(-32800,'Tool cancelled');
    return reply({content:[{type:'text',text:JSON.stringify(out)}],structuredContent:Array.isArray(out)?{results:out}:out,isError:out?.ok===false});
   }finally{clearTimeout(timer);active=null;}
  }
  return fail(-32601,'Unknown method');
 }catch(e){return fail(e.name==='AbortError'||e.name==='TimeoutError'?-32800:-32602,e.message);}
}
// Do not let an attacker retain an unlimited unterminated stdin line. Discard
// that line until its delimiter and resume accepting later small requests.
let pending='',discard=false;
process.stdin.setEncoding('utf8');
process.stdin.on('data',chunk=>{
 const pieces=chunk.split('\n');
 for(const [i,piece] of pieces.entries()){
  const end=i<pieces.length-1;
  if(!discard){
   if(Buffer.byteLength(pending)+Buffer.byteLength(piece)>MAX_JSON_BYTES){pending='';discard=true;err(null,-32700,'Request line exceeds byte limit');}
   else pending+=piece;
  }
  if(end){if(!discard&&pending.trim())void receive(pending);pending='';discard=false;}
 }
});
process.stdin.on('end',()=>{if(!discard&&pending.trim())void receive(pending);pending='';active?.controller.abort();});
