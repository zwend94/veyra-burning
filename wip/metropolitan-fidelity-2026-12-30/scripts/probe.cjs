(async()=>{const [b,p]=await require('/home/claude/veyra-burning/tests/lib.cjs').open({w:960,h:540});
await p.startHalden();await p.waitForTimeout(300);
console.log(await p.evaluate(()=>JSON.stringify({q:VB.G.quality,set:VB.G.set,pl:VB.G.places.filter(x=>x.zone==='city').map(x=>[x.id,x.name,Math.round(x.x??x.pos.x),Math.round(x.y??x.pos.y),Math.round(x.z??x.pos.z)])})));
await p.shot('probe');await b.close()})().catch(e=>{console.log(e);process.exit(1)})
