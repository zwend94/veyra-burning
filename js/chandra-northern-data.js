// Native Chandra high-country geography: a connected ring of existing roads,
// not another planet or fast-travel map. Central settlement coordinates stay fixed.
export const NORTHERN_LIMIT=900;
export const NORTHERN_ROAD=[[-445,-264],[-445,-289],[-505,-360],[-580,-425],[-607,-498],[-560,-603],[-475,-655],[-355,-711],[-227,-738],[-170,-768],[-75,-778],[67,-765],[175,-730],[288,-666],[400,-590],[454,-489],[430,-380],[390,-280],[325,-185]];
export const NORTHERN_PAD=[375,-566],NORTHERN_SPAWN=[386,-568],NORTHERN_CIRCLE=[423,-604];
export const NORTHERN_SPURS=[[[400,-590],[400,-576],[400,-570],NORTHERN_SPAWN,NORTHERN_PAD]];
export const NORTHERN_SITES={
 ridge:[-560,-603], shelter:[-170,-768], village:[400,-590],
};
export const NORTHERN_CHART=[
 ['chandra-amethyst-ridge','Amethyst Ridge','A high public footpath through dense dark woodland and layered slate.',NORTHERN_SITES.ridge],
 ['chandra-slate-hollow','Slate Hollow','A weathered covered refuge beside the northern watershed.',NORTHERN_SITES.shelter],
 ['chandra-watershed-hamlet','Watershed Hamlet','A secluded civic field community on the road toward Lakecrest.',NORTHERN_SITES.village],
 ['chandra-reflection-circle','Watershed Reflection Circle','A public contemporary observation circuit beside the refuge. Ground, shaded arc and open sky.',NORTHERN_CIRCLE],
];
export const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const bell=(x,z,cx,cz,sx,sz)=>Math.exp(-(((x-cx)/sx)**2+((z-cz)/sz)**2));
export function northernWeight(x,z){return z>=-280?0:ease((-z-280)/245)*ease((Math.hypot(x,z)-475)/180);}
export function northernHeight(x,z,h,road){
 const w=northernWeight(x,z);if(!w)return h;
 const mountain=118*bell(x,z,-340,-590,140,180)+92*bell(x,z,65,-570,125,155)+78*bell(x,z,-690,-420,105,145)+95*bell(x,z,538,-290,150,120);
 const shelves=17*Math.sin(x*.018+z*.013)*Math.cos(z*.022)+11*Math.sin(x*.031-z*.015);
 const channel=35*bell(x,z,260,-510,160,220);
 const wild=(44+mountain+shelves-channel)*w;
 // Shoulder cuts are gradual, with the original collision sampler used on
 // both sides. The three compact approach courts remain nearly level.
 h+=wild*(.57+.43*ease((road-7)/48));
 for(const [sx,sz] of Object.values(NORTHERN_SITES)){
  const d=Math.hypot(x-sx,z-sz),base=42+22*bell(sx,sz,-450,-590,300,240);
  if(d<54)h+=(base-h)*(1-ease((d-13)/41));
 }
 // Broad, level landing clearing; the same surface supports every craft
 // sampler corner rather than only painting a platform over a slope.
 for(const [q,r,shoulder] of [[NORTHERN_PAD,20,43],[NORTHERN_CIRCLE,8,24]]){
  const d=Math.hypot(x-q[0],z-q[1]);if(d<shoulder)h+=(42-h)*(1-ease((d-r)/(shoulder-r)));
 }
 return h;
}
// Preserve the existing approximately 12m central terrain samples, extend
// only the outer ring to cover the larger traversal boundary.
export function northernGrid(v){
 const a=Math.abs(v);return Math.sign(v)*(a<=600?a:600+(a-600)*3.4);
}

export const TERRAIN_SEGMENTS=124, TERRAIN_SIZE=1453.125;
const step=TERRAIN_SIZE/TERRAIN_SEGMENTS,half=TERRAIN_SIZE/2;
const axis=Array.from({length:TERRAIN_SEGMENTS+1},(_,i)=>northernGrid(i*step-half));
const rawAxis=v=>Math.sign(v)*(Math.abs(v)<=600?Math.abs(v):600+(Math.abs(v)-600)/3.4);
export function gridSurface(x,z,sample){
 const i=Math.max(0,Math.min(TERRAIN_SEGMENTS-1,Math.floor((rawAxis(x)+half)/step)));
 const j=Math.max(0,Math.min(TERRAIN_SEGMENTS-1,Math.floor((rawAxis(z)+half)/step)));
 const u=(x-axis[i])/(axis[i+1]-axis[i]),v=(z-axis[j])/(axis[j+1]-axis[j]);
 const a=sample(axis[i],axis[j]),b=sample(axis[i+1],axis[j]),c=sample(axis[i],axis[j+1]),d=sample(axis[i+1],axis[j+1]);
 // PlaneGeometry's two triangles meet along the NE/SW diagonal.
 return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);
}
