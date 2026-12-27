// Existing Three Names quest aftercare through actual published service callbacks.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:n(s,c)}`));
const {G}=await import('../js/core.js'),Rel=await import('../js/relations.js'),{createTamsin,names}=await import('../js/tamsin.js'),{upgrade}=await import('../js/saves.js');
let pages,done,menu,saves=0;
const H={later:f=>()=>f?.(),converse:(p,d)=>{pages=p;done=d;},choose:(who,sub,text,opts)=>{menu={who,sub,text,opts}},toast:()=>{}};
const t=createTamsin(H);G.api={save:()=>saves++};G.credits=320;
const setup=(end,told,v=40,fac={})=>{G.flags={fac,rel:{tamsin:{v}},arc:{names:{end,told,heard:true}}};pages=done=menu=null;saves=0};
const option=()=>t.services('tamsin',false).find(o=>o.t==='Ask about the three names');
setup(null,null);assert.ok(!option());assert.equal(t.services('tamsin',false).some(q=>q.t==='Three Names'),true,'unresolved friend keeps original quest service');
const greetings=new Set();
for(const [end,told] of [['stayed','all'],['stayed','part'],['stepped','none'],['stepped','all'],['stepped',undefined]]){
 setup(end,told);assert.ok(option());greetings.add(t.greet('tamsin'));
 assert.equal(t.services('tamsin',false).some(q=>q.t==='Three Names'),false,'completed job cannot restart');
}
assert.equal(greetings.size,5,'historically distinct outcomes get contextual named reply');
setup('stayed','all');option().f();assert.ok(pages?.length&&!done&&!menu,'honest resolution has read-only conversation');assert.equal(saves,0);
setup('stayed','part');option().f();assert.equal(menu.sub,'Three names, afterwards');menu.opts.find(q=>/leave/i.test(q.t)).f();assert.equal(Rel.value('tamsin'),40);assert.equal(saves,0);
option().f();menu.opts.find(q=>/Tell her/.test(q.t)).f();assert.equal(Rel.value('tamsin'),40,'no event until conversation completed');
const callback=done;callback();assert.equal(Rel.value('tamsin'),44);assert.equal(Rel.seen('tamsin','names_followup'),true);assert.equal(saves,1);
callback();assert.equal(saves,1,'duplicate completion refused');assert.equal(Rel.value('tamsin'),44);
assert.equal(names().end,'stayed');assert.equal(names().told,'part');assert.equal(G.credits,320,'no second payout');
const save=upgrade({v:2,credits:G.credits,story:0,ship:'kestrel',owned:['kestrel'],flags:JSON.parse(JSON.stringify(G.flags))},{kestrel:{}});
G.flags=save.flags;assert.match(t.greet('tamsin'),/speak plainly/);menu=pages=done=null;option().f();assert.ok(pages?.length&&!done&&!menu,'saved acknowledgment cannot reap relationship again');
setup('stepped','none',-28,{in:{dominion:1}});assert.ok(!option());assert.match(t.greet('tamsin'),/licence/);
setup('stepped','none',14);option().f();menu.opts.find(q=>/Tell her/.test(q.t)).f();assert.ok(pages[0][1].includes('trail went cold'));const stale=done;
setup('stepped',undefined,14);stale();assert.equal(saves,0);assert.equal(Rel.value('tamsin'),14,'stale completion cannot alter another save/outcome');
setup('stepped','none',14);option().f();menu.opts.find(q=>/Tell her/.test(q.t)).f();done();assert.equal(Rel.value('tamsin'),18);assert.equal(names().end,'stepped');assert.equal(names().told,'none');
console.log('ok named Three Names outcome greetings, actual service choices, completion guard, faction refusal, no duplicate reward, existing save roundtrip');
