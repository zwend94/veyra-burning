import { imp } from '/home/claude/veyra-burning/tests/node-dom.mjs';
const { G, V3, THREE } = await imp('core.js'), F = await imp('metropolitan-plan.js');
const { DISTRICTS, buildDistrict } = await imp('districts.js');
G.zone='city';G.mode='foot';G.quality=2;G.vehicles=[];G.npcs={};G.handles=[];G.flags={};G.time=0;G.cargo={};G.credits=0;
G.player={alive:true,pos:V3(),vel:V3(),body:{p:V3(),v:V3(),w:.35,h:1.8,ground:true}};
G.api={interact(o){G.handles.push(o);return o},placeAtPoint(){},shop(){},save(){}};
const d=DISTRICTS.find(d=>d.id==='anchorage');const p=buildDistrict(d,{surfaceRoads:true});
console.log('keys',Object.keys(p));console.log('pads',JSON.stringify(p.pads));console.log('spots',JSON.stringify(p.spots));console.log('parked',JSON.stringify(p.parked)?.slice(0,800));
console.log('npcs',JSON.stringify(Object.entries(G.npcs).map(([k,v])=>[k,v.pos||v.p||v.body?.p])).slice(0,1500));
console.log('handles',G.handles.map(h=>[h.label||h.text||'',h.pos&&[h.pos.x,h.pos.y,h.pos.z].map(Math.round)].join(' ')).join('|'));
const all=[...F.fabricBoxes].filter(b=>b.x1>-1240&&b.x0<-1000&&b.z1>-1246&&b.z0<-1000&&b.y1>30.2&&b.y0<37);
const hit=(x,z,r,l)=>l.filter(b=>b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r&&b.y0<31.8&&b.y1>30.45);
const f=b=>['x',b.x0,b.x1,'y',b.y0,b.y1,'z',b.z0,b.z1].map(v=>typeof v=='number'?+v.toFixed(2):v).join(' ');
for(const b of all) for(const q of p.boxes) if(b.x0<q.x1&&b.x1>q.x0&&b.z0<q.z1&&b.z1>q.z0&&b.y0<q.y1-.05&&b.y1>q.y0+.05&&q.y1>30.3) console.log('OVERLAP',f(b),'|',f(q));
// flood fill 0.25m from (-1110,-1018)
const S=.25,W=1000,x0=-1245,z0=-1250,free=(i,j)=>{const x=x0+i*S,z=z0+j*S;return x>-1240&&x<-1000&&z>-1240&&z<-1000&&!hit(x,z,.35,all).length&&!hit(x,z,.35,p.boxes).length};
const g=new Uint8Array(W*W);for(let i=0;i<W;i++)for(let j=0;j<W;j++)g[j*W+i]=free(i,j)?1:0;
const st=[[Math.round((-1110-x0)/S),Math.round((-1018-z0)/S)]];console.log('spawn free',g[st[0][1]*W+st[0][0]]);
while(st.length){const [i,j]=st.pop();if(i<0||j<0||i>=W||j>=W||g[j*W+i]!==1)continue;g[j*W+i]=2;st.push([i+1,j],[i-1,j],[i,j+1],[i,j-1]);}
const a=(x,z)=>g[Math.round((z-z0)/S)*W+Math.round((x-x0)/S)];console.log('gate',a(-1145,-1239));
let iso={};for(let i=0;i<W;i++)for(let j=0;j<W;j++)if(g[j*W+i]===1){const k=Math.round((x0+i*S)/5)*5+','+Math.round((z0+j*S)/5)*5;iso[k]=(iso[k]||0)+1}console.log('isolated',JSON.stringify(iso));
const L=hit(-1130,-1100,0,all);for(const b of all)if(b.x0<-1125&&b.x1>-1135&&b.z0<-1000&&b.z1>-1240&&b.y1>30.2)console.log('lane',f(b));
console.log(all.length);console.log('dressing',Object.keys(p).join());
console.log(all.filter(b=>b.z0<-1235&&b.x0<-1130).map(f).join('\n'));
