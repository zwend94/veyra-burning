// Glassmere: the Kept Crown's palace complex, the audience hall interior,
// the ceremonial avenue and the residential gardens around it. Built around
// the existing public routes, story positions and landing pad, which stay
// exactly where they were (habes-data POINTS).
import {HC} from './habes-kit.js';

export function buildGlassmere(H,height){
 const {K,box,block,column,villa,dome,tower,lamp,statue,fountain,hedge,bed}=H,tree=H.nativeTree,gbed=H.nativeBed,o={flat:true};
 // Rear royal residence and the Crown Spire: the silhouette from the avenue.
 block(0,0,-89,96,1.2,30,HC.shade);block(0,1.2,-89,92,17,26,HC.ivory);
 box(0,19,-89,95,1.2,29,HC.brass,false);block(0,19.6,-91,62,9,18,HC.ivory);box(0,29,-91,65,1,21,HC.brass,false);
 K.taper(0,31.6,-91,63,4.2,19,.6,.4,HC.roof,o);
 for(let x=-42;x<=42;x+=6){column(x,1.2,-75.4,12,.55);K.box(x,7,-75.9,1.2,6,.1,HC.lamp,{glow:1.1});}
 box(0,13.6,-75.4,92,1.4,2.2,HC.ivory,false);
 for(let x=-26;x<=26;x+=6.5)K.box(x,24,-81.9,2,4,.1,HC.lamp,{glow:1.2});
 tower(0,33.8,-91,5.5,36,HC.jade);dome(0,69.8,-91,6.4,HC.jade);
 for(const s of [-1,1]){
   tower(s*49,0,-102,5,40,HC.jade);tower(s*49,0,-76,4,30,HC.roof);
   // Ceremonial wings flank the forecourt; their arcades face the gardens.
   // Kept north of z -60 so the court garden arcades proposed in PR 150
   // (x 55..89, z -58..-10) have their ground to themselves.
   block(s*65,0,-82,22,1,40,HC.shade);block(s*65,1,-82,20,14,36,HC.ivory);box(s*65,15.4,-82,22,.8,38,HC.brass,false);
   K.taper(s*65,17.6,-82,21,3.6,37,.5,.7,HC.roof,o);
   for(let z=-98;z<=-68;z+=6){column(s*54.2,1,z,10,.45);K.box(s*54.95,6,z+3,.1,5,1.6,HC.lamp,{glow:1.1});}
 }
 // Audience dome lantern, ribs and spire above the existing drum and dome.
 for(let i=0;i<12;i++){const a=i*Math.PI/6;K.box(Math.cos(a)*6.4,23,-57+Math.sin(a)*6.4,.35,4.8,.35,HC.brass,{ry:-a,rx:Math.sin(a)*.55,rz:-Math.cos(a)*.55,flat:true});}
 K.cyl(0,27.2,-57,1.9,2.3,3.2,HC.ivory,{seg:12,flat:true});K.cyl(0,27.2,-57,2,2,1.4,HC.jadeLamp,{seg:12,glow:1.5});
 K.cyl(0,31,-57,.08,1.2,4.4,HC.brass,{seg:8,flat:true});
 // Front: attic, pediment and pilasters above the open doorway.
 box(0,11,-42.7,56,4,1.3,HC.ivory,false);box(0,13.2,-42.5,58,.5,1.74,HC.brass,false);
 K.taper(0,15.6,-42.6,42,4.6,1.4,.02,1,HC.ivory,o);K.box(0,15.2,-41.9,8,2.2,.1,HC.jade,o);
 for(const s of [-1,1])for(const x of [12.6,17,21.4,25.8])K.box(s*x,4.6,-42.35,.9,8.6,.35,HC.stone,o);
 // Audience hall interior: coffered jade ceiling, chandeliers, pilasters,
 // banners, the throne on its dais and witness benches clear of the aisle.
 for(let x=-24;x<=24;x+=6)K.box(x,12.2,-56.5,.45,.55,26,HC.brass,o);
 for(let z=-68;z<=-45;z+=4.6)K.box(0,12.2,z,52,.55,.45,HC.brass,o);
 for(let x=-21;x<=21;x+=6)for(let z=-65.7;z<=-47;z+=4.6)K.box(x,12.46,z,4.6,.05,3.4,HC.jadeLamp,{glow:1.08});
 for(const z of [-49,-57,-64]){K.tor(0,9.6,z,2.2,.12,HC.brass,{rx:Math.PI/2,seg:24,rs:5,flat:true});K.tor(0,9.6,z,1.9,.1,HC.lamp,{rx:Math.PI/2,seg:20,rs:4,glow:2});K.cyl(0,11,z,.03,.03,2.6,HC.brass,{seg:4,flat:true});}
 for(const s of [-1,1])for(let z=-67;z<=-47;z+=5)box(s*25.9,6,z,.7,12,1.1,HC.stone);
 for(let x=-18;x<=18;x+=6)if(Math.abs(x)>4){K.box(x,6.4,-69.2,2.6,8,.12,HC.jade,o);K.box(x,10.5,-69.15,2.9,.35,.16,HC.brass,o);K.box(x,2.3,-69.15,2.6,.2,.14,HC.brass,o);}
 block(0,.4,-65.6,2,1,1.5,HC.brass);box(0,3.4,-66.4,2.4,5,.45,HC.ivory);box(0,6.1,-66.4,3.2,.5,.6,HC.brass,false);
 K.sph(0,6.9,-66.4,1.4,1.2,.5,HC.jadeLamp,{glow:1.5});
 for(const s of [-1,1])for(let z=-60;z<=-48;z+=4){box(s*19,.42,z,4.2,.84,.8,HC.jadeDeep);box(s*19,.95,z-.38,4.2,.8,.12,HC.jadeDeep);}
 K.box(0,.045,-52,3.4,.05,17,HC.jade,o);for(const s of [-1,1])K.box(s*1.85,.05,-52,.18,.06,17,HC.brass,o);
 // Ceremonial avenue: lanterns, statues of charter founders, cypress rows,
 // flower beds and the two forecourt fountains.
 for(let z=34;z<=82;z+=8)for(const s of [-1,1])lamp(s*18.6,0,z);
 for(let z=-28;z<=-4;z+=12)for(const s of [-1,1])lamp(s*17.5,0,z);
 for(const z of [42,66])for(const s of [-1,1])statue(s*23,0,z,s*Math.PI/2);
 for(let z=34;z<=82;z+=6)for(const s of [-1,1])tree(s*27,0,z,'cypress',.9);
 for(const s of [-1,1]){
   for(let z=36;z<=80;z+=11)gbed(s*37,0,z,8,7,z%2?HC.bloom:0xd8b44e);
   fountain(s*46,0,-18,3.4);
   for(const z of [-28,-8])hedge(s*52,0,z,5,5,1);
   for(const z of [-28,-6])gbed(s*45,0,z,2.6,2.6,HC.blossom);
 }
 // Wealthy residential gardens between the forecourt and the ring road,
 // and estates beyond it on the rising ground.
 for(const s of [-1,1]){
   for(const z of [8,34,62,88])villa(s*88,0,z,14,12,8,1,z%4?HC.roof:HC.jadeDeep);
   for(const z of [21,48,76])tree(s*80,0,z,'bloom',.9);
   for(const z of [-60,-25,10,45,80]){const x=s*140,g=Math.min(height(x-8,z-7),height(x+8,z+7),height(x,z));villa(x,g,z,16,12,9,1);tree(x+s*14,height(x+s*14,z+9),z+9,'broad',1.1);}
 }
 for(let x=-36;x<=36;x+=12)tree(x,0,-118,'cypress',1.3);
 for(let x=-90;x<=90;x+=15)if(Math.abs(x)>60)tree(x,0,-112,'broad',1.2);
}
