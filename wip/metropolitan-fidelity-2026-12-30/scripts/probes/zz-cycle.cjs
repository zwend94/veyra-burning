(async()=>{const cp=require('child_process');const q=+process.argv[2]||0,[b,p]=await require('./lib.cjs').open(q?{w:960,h:540}:{w:844,h:390,touch:true});
const rss=()=>{try{return cp.execSync("ps -eo rss,args | grep 'type=renderer\\|type=gpu' | grep -v grep | awk '{printf \"%d \", $1/1024}'").toString()}catch{return ''}};
await p.startHalden();await p.waitForTimeout(300);
for(let k=0;k<5;k++){const r=await p.evaluate(async q=>{const {G,cam,renderer,step}=VB;if(G.quality!==q){G.quality=q;VB.remake();}VB.spawnAt('anchorage');const {placePlayer}=await import('/js/player.js');placePlayer(-1120,33,-1252,0);
for(let i=0;i<12;i++){step(1/30);if(i%3===0)VB.draw();await new Promise(r=>setTimeout(r,150));}cam.position.set(-1130,36,-1252);cam.lookAt(-1010,48,-1262);cam.updateMatrixWorld(true);VB.draw();const m=renderer.info;return [m.render.calls,m.memory.geometries,m.memory.textures,m.programs.length];},q);console.log(k,'city',r.join(),'rss',rss());
await p.evaluate(()=>{VB.spawnAt('cinder');for(let i=0;i<6;i++)VB.step(1/30);VB.draw();});console.log(k,'orbit rss',rss());}
await b.close();})().catch(e=>{console.log(String(e).slice(0,200));process.exit(1);});
