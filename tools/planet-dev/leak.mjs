const {R}=await import('./shim.mjs');const {G,V3}=await import(R+'/js/core.js');const {zoneRoot}=await import(R+'/js/world.js');const {createSevenScene}=await import(R+'/js/chandra-seven-scene.js');
const m=n=>{global.gc();global.gc();const u=process.memoryUsage();console.log(n,'heap',(u.heapUsed/1e6).toFixed(1),'ab',(u.arrayBuffers/1e6).toFixed(1));};
const s=createSevenScene(zoneRoot('chandra'));m('far');for(let i=0;i<9;i++)s.update(.01,0,1300);m('city');s.update(.01,0,0);m('released');for(let i=0;i<9;i++)s.update(.01,0,1300);s.update(.01,0,0);m('again');s.dispose();m('disposed');
