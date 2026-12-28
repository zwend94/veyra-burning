// Atlas large/near text separately to retain all original authored signage
// while avoiding one draw and one texture per sign in the compact city.
// Reuse the game's exact textTexture painter, palette and material boost.
import {THREE,textTexture} from './core.js';
const WIDTH=512,PAD=2,TILE=WIDTH+PAD*2,COLS=3,LIMIT=2048;
function pages(entries){
 const out=[];let page={tiles:[],x:0,y:0,row:0,width:0,height:0};
 function finish(){if(page.tiles.length)out.push(page);page={tiles:[],x:0,y:0,row:0,width:0,height:0};}
 for(const s of [...entries].sort((a,b)=>b.h-a.h)){
  const h=s.h+PAD*2;if(page.x>=COLS){page.y+=page.row;page.x=0;page.row=0;}
  if(page.y+h>LIMIT)finish();
  const ox=page.x*TILE+PAD,oy=page.y+PAD;
  page.tiles.push({...s,ox,oy});page.row=Math.max(page.row,h);page.x++;
  page.width=Math.max(page.width,page.x*TILE);page.height=Math.max(page.height,page.y+h);
 }
 finish();return out;
}
export function buildCompactSignBatches(specs){
 const result=[];
 for(const large of [false,true]){
  const items=specs.filter(s=>(s.w>=12)===large).map(s=>({...s,h:Math.round(WIDTH/(s.options?.ratio||4))}));
  for(const page of pages(items)){
   const cv=document.createElement('canvas');cv.width=page.width;cv.height=page.height;const ctx=cv.getContext('2d');
   const pos=[],uv=[],colors=[];
   for(const s of page.tiles){
    const o=s.options||{},local=textTexture(s.text,{color:s.color,bg:o.bg,w:WIDTH,h:s.h,frame:o.frame});
    // Two pixels padding avoid adjacent glyphs bleeding through the atlas
    // mip levels. The border uses the original image edge, not changed text.
    const img=local.image;ctx.drawImage(img,s.ox,s.oy);
    ctx.drawImage(img,0,0,1,s.h,s.ox-PAD,s.oy,PAD,s.h);
    ctx.drawImage(img,WIDTH-1,0,1,s.h,s.ox+WIDTH,s.oy,PAD,s.h);
    ctx.drawImage(img,0,0,WIDTH,1,s.ox-PAD,s.oy-PAD,WIDTH+PAD*2,PAD);
    ctx.drawImage(img,0,s.h-1,WIDTH,1,s.ox-PAD,s.oy+s.h,WIDTH+PAD*2,PAD);
    local.dispose();
    const c=Math.cos(s.yaw),q=Math.sin(s.yaw),halfW=s.w/2,halfH=s.w/(o.ratio||4)/2,boost=o.boost||1.5;
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
     pos.push(s.x+a*halfW*c,s.y+b*halfH,s.z-a*halfW*q);
     uv.push((s.ox+(a===1?WIDTH:0))/page.width,1-(s.oy+(b===1?0:s.h))/page.height);
     colors.push(boost,boost,boost);
    }
   }
   const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeBoundingSphere();
   const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,vertexColors:true,side:THREE.FrontSide}));
   m.name=large?'Compact landmark signs':'Compact local sign atlas';m.userData.compactSignAtlas={large,count:page.tiles.length,width:page.width,height:page.height};result.push(m);
  }
 }
 return result;
}
