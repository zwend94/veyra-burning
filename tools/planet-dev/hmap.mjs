import {writeFileSync} from 'node:fs';
const {R}=await import('./shim.mjs');
const D=await import(R+'/js/corrowmere-data.js');
const x0=-920,x1=860,z0=-640,z1=640,S=2.5,w=(x1-x0)/S|0,h=(z1-z0)/S|0,b=Buffer.alloc(w*h*3);let dry=0;
for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=x0+i*S,v=z0+j*S,[x,z]=D.W(u,v),y=D.isleHeight(x,z)??-34,yy=D.isleHeight(x+4,z+4)??-34,k=(j*w+i)*3,sh=1+Math.max(-.6,Math.min(.6,(y-yy)/8));if(D.isleDry(x,z))dry+=S*S;
 let c=y<-22?[30,60,110]:y<-17?[200,190,140]:y<40?[90,130,70]:y<90?[120,120,90]:[150,145,140];if(D.isleRoad(u,v)<5||D.onMole(x,z))c=[210,190,150];
 for(let q=0;q<3;q++)b[k+q]=Math.max(0,Math.min(255,c[q]*sh));}
for(const [k,s] of [...Object.entries(D.SPOTS),...D.LAMPS.map(l=>[l.id+'-lamp',l.at])]){const [x,z]=D.W(...s);console.log(k,s.join(),D.isleHeight(x,z).toFixed(1),D.isleDry(x,z));const i=(s[0]-x0)/S|0,j=(s[1]-z0)/S|0;for(let a=-2;a<3;a++)for(let c=-2;c<3;c++){const o=((j+a)*w+i+c)*3;b[o]=255;b[o+1]=0;b[o+2]=0;}}
console.log('dry',dry);let len=0;for(const r of [...D.ISLE_ROADS,D.ISLE_TRAIL])for(let i=1;i<r.length;i++)len+=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);console.log('roads',len|0);
writeFileSync(process.argv[2]||'/tmp/corrowmere.ppm',Buffer.concat([Buffer.from(`P6 ${w} ${h} 255\n`),b]));
