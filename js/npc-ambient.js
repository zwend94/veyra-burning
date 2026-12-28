// A single request per authored context per document, only after an explicit
// player choice. Offline, preview and non-production origins stay local.
import {AMBIENT_ORIGIN,AMBIENT_PATH,ambientFallback,validAmbientResponse,readAmbientJson} from './npc-ambient-schema.js';
export function createAmbientClient({origin=globalThis.location?.origin,transport=globalThis.fetch}={}){
  const prompts=new Map(); // at most the three immutable approved contexts
  return function ask(context){
    if(!ambientFallback(context)||origin!==AMBIENT_ORIGIN||typeof transport!=='function')return Promise.resolve(null);
    if(prompts.has(context))return prompts.get(context);
    // Reserve before transport starts, even when it fails. No retry.
    const attempt=Promise.resolve().then(async()=>{
      try{
        const r=await transport(AMBIENT_PATH,{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({v:1,context}),credentials:'omit',referrerPolicy:'no-referrer',
          cache:'no-store',redirect:'error',signal:AbortSignal.timeout(2500)});
        if(!r?.ok)return null;
        const value=await readAmbientJson(r,512);
        return validAmbientResponse(value)?value.line:null;
      }catch{return null;}
    });
    prompts.set(context,attempt);return attempt;
  };
}
export const requestAmbientLine=createAmbientClient();
// A late response is text-only and may update only the original live panel.
// No callbacks, flags, save/quest or other game state enter the request.
export async function applyAmbientLine(context,{current,show,ask=requestAmbientLine}){
  try { const line=await ask(context); if(line&&current())show(line); } catch { /* authored fallback remains */ }
}
