// Cinematic cast: rigid jointed figures with named clips, inside the library
// profile (no skinning). Smooth normals, colour painted per vertex, no textures.
// Valech follows docs/lore/VALECH.md; the officer keeps the prologue's colours.
// Metres, floor at y=0, facing +Z. node tools/build-cast-assets.mjs
import { pathToFileURL } from 'node:url';
import {writeFileSync} from 'node:fs';
import * as T from '../js/vendor/three/build/three.module.min.js';
import {make,C} from './asset-profile.mjs';

const ball=(w=10,h=8)=>new T.SphereGeometry(.5,w,h);
const tube=(top,bottom,seg=10,open=true)=>new T.CylinderGeometry(top,bottom,1,seg,1,open);
const lathe=(profile,seg=14)=>new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),seg);
const block=new T.BoxGeometry(1,1,1);
const BALL=ball(),SMALL=ball(6,4),HEAD=ball(14,11);
// Recovered original vendor authoring (72f16784): folded, single-sided
// cloth supported by the existing garment, not a second hidden box layer.
function drape(columns,rows){
  const p=[],ix=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
    const x=i/columns-.5,y=j/rows-.5,z=.20+.24*Math.cos(i*Math.PI)*(.85+.15*Math.cos(j*Math.PI/rows));
    p.push(x,y,z);
  }
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const a=j*(columns+1)+i,b=a+1,c=a+columns+1,d=c+1;ix.push(a,b,d,a,d,c);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
const CANVAS_MED=drape(6,3),CANVAS_HIGH=drape(10,5);

// Two tones blended by height, with a faint fixed grain so broad areas do not read as plastic.
const shade=(low,high,y0,y1,grain=.035)=>(x,y,z)=>{
  const t=Math.min(1,Math.max(0,(y-y0)/(y1-y0))),n=Math.sin(x*311.7+y*127.1+z*74.7)*43758.5453,g=1+(n-Math.floor(n)-.5)*grain*2;
  return new T.Color(low).lerp(new T.Color(high),t).multiplyScalar(g);
};

export function figure(id,title,look,tier=0) {
  const m=make(title,{shortColour:true});
  const root=m.group(id);                                  // 0
  const hips=m.group('hips',[0,.87,0],root);               // 1
  const head=m.group('head',[0,.62,.012],hips);            // 2 (tests animate this index)
  const sides=[['R',-1],['L',1]];                          // their right is -X
  const upper={},fore={},leg={};
  for(const [k,s] of sides){upper[k]=m.group('arm.'+k,[s*.215,.47,0],hips);fore[k]=m.group('forearm.'+k,[s*.022,-.285,0],upper[k]);}
  for(const [k,s] of sides)leg[k]=m.group('leg.'+k,[s*.098,.86,0],root);
  const add=(i,g,p,size,colour,o)=>m.add(i,g,...p,...size,colour,o);
  const coat=shade(look.coatLow,look.coat,0,.55),skin=shade(look.skinLow,look.skin,-.08,.2,.05);
  const trousers=shade(look.trouserLow,look.trousers,-.8,0);

  for(const [k] of sides){
    const l=leg[k];
    add(l,tube(.082,.064),[0,-.21,0],[1,.42,1.05],trousers);
    add(l,tube(.064,.05),[0,-.6,.004],[1,.37,1],trousers);
    add(l,tube(.062,.066),[0,-.755,.008],[1,.13,1.04],C.rubber);                 // boot shaft
    add(l,BALL,[0,-.815,.052],[.14,.095,.255],C.rubber);                         // boot
    add(l,block,[0,-.85,.05],[.108,.02,.205],C.charcoal);
    add(l,tube(.066,.066,10),[0,-.694,.008],[1,.022,1.04],look.strap);
  }
  // Torso: soft shoulders that slope into the arms.
  add(hips,lathe([[.001,-.075],[.12,-.07],[.158,-.02],[.156,.08],[.168,.2],[.196,.33],[.212,.43],[.182,.51],[.1,.56],[.052,.575]]),
    [0,0,0],[1,1,.68],coat);
  for(const [,s] of sides)add(hips,BALL,[s*.17,.462,0],[.17,.105,.15],coat,{rz:s*-.38});
  add(hips,tube(.074,.082,12),[0,.575,.004],[1,.05,.92],look.collar);
  add(hips,block,[.012,.315,.126],[.014,.37,.01],look.seam,{rz:.04});             // wrap seam
  add(hips,tube(.161,.161,14),[0,.035,0],[1,.052,.7],C.charcoal);                 // belt
  add(hips,block,[0,.035,.117],[.048,.04,.012],C.silver,{metal:true});
  for(const [,s] of sides)add(hips,block,[s*.075,.44,.128],[.09,.012,.012],look.seam,{rz:s*-.32});
  look.torso?.(add,hips);

  for(const [k,s] of sides){
    const u=upper[k],f=fore[k];
    add(u,tube(.063,.05),[s*.002,-.135,0],[1,.29,1],coat,{rz:s*.035});
    add(u,SMALL,[0,-.004,0],[.122,.11,.124],coat);
    add(u,BALL,[s*.022,-.285,0],[.098,.092,.098],coat);
    const bare=look.turned===k;
    add(f,tube(.05,.044),[0,-.075,0],[1,.15,1],coat);
    if(bare){
      add(f,tube(.053,.052,12,false),[0,-.152,0],[1,.042,1],look.cuff);           // turned-back cuff
      add(f,tube(.043,.031),[0,-.205,0],[1,.1,.92],skin);
    }else{
      add(f,tube(.044,.036),[0,-.19,0],[1,.09,1],coat);
      add(f,tube(.04,.039,12,false),[0,-.24,0],[1,.028,1],look.strap);
    }
    // Hand with the palm toward the body; twisting the forearm turns it up.
    add(f,BALL,[0,-.29,.004],[.036,.085,.074],skin);
    for(let i=0;i<4;i++){const z=.028-i*.019;
      add(f,tube(.0095,.0085,6),[-s*.003,-.347+(i===0||i===3?.004:0),z],[1,.05,1],skin);
      add(f,SMALL,[-s*.003,-.372+(i===0||i===3?.004:0),z],[.017,.019,.017],skin);}
    add(f,tube(.011,.009,6),[-s*.012,-.29,.044],[1,.055,1],skin,{rx:-.55});
    add(f,SMALL,[-s*.012,-.315,.06],[.019,.021,.019],skin);
  }
  if(look.patch)add(upper[look.patch],block,[(look.patch==='R'?-1:1)*.066,-.13,.012],[.014,.085,.07],look.patchColour,{rz:(look.patch==='R'?-1:1)*.06});

  // Head.
  add(head,tube(.058,.064,12),[0,-.045,-.004],[1,.12,.96],skin);
  const headGeo=tier===3?ball(32,24):tier>1?ball(20,15):HEAD;
  add(head,headGeo,[0,.082,.012],[.206,.238,.222],skin);
  add(head,headGeo,[0,.022,.034],[.172,.13,.17],skin);                               // jaw
  add(head,BALL,[0,.12,.092],[.17,.05,.07],skin);                                 // brow
  add(head,tube(.011,.021,8),[0,.066,.124],[1,.075,.9],skin,{rx:-.3});            // nose
  add(head,SMALL,[0,.033,.133],[.052,.03,.032],skin);
  for(const [,s] of sides){
    add(head,SMALL,[s*.044,.094,.108],[.04,.024,.022],look.sclera);
    add(head,SMALL,[s*.043,.093,.119],[.021,.022,.01],look.iris);
    add(head,SMALL,[s*.043,.094,.1235],[.01,.012,.006],0x080606);
    add(head,block,[s*.045,.111,.116],[.048,.011,.018],skin,{rz:s*-.07});         // lid
    add(head,block,[s*.048,.132,.119],[.05,.009,.012],look.brow,{rz:s*-.11});
    add(head,BALL,[s*.106,.072,-.004],[.03,.064,.046],skin);                      // ear
  }
  add(head,block,[0,-.008,.116],[.054,.0075,.012],C.lip);
  add(head,BALL,[0,-.02,.107],[.05,.014,.022],look.lower);
  look.head(add,head);
  if(tier>0&&look.detail)look.detail(add,{hips,head,upper,fore,leg},tier);
  else if(tier>0){
    // Original dockhand workwear: add readable construction and fastening
    // details to the same moving rigid nodes. No rig, clip, actor marks,
    // identity, facial palette or collision changes.
    for(const [,side] of sides){
      const k=side<0?'R':'L';
      add(hips,block,[side*.112,.19,.129],[.084,.092,.024],0x786047,{rz:-side*.12});
      add(hips,block,[side*.112,.236,.143],[.09,.021,.018],0xa3865e,{rz:-side*.12});
      add(hips,block,[side*.097,.385,.142],[.038,.052,.012],0x5d6868);
      add(leg[k],block,[0,-.285,.077],[.079,.13,.019],0x576570);
      add(leg[k],block,[0,-.75,.079],[.074,.037,.016],0x798276);
      add(fore[k],block,[0,-.13,.048],[.072,.048,.015],0x8a6137);
      add(head,block,[side*.086,.139,.105],[.048,.027,.032],0xc99333,{rz:-side*.18});
    }
    add(hips,block,[0,.22,-.254],[.198,.065,.013],0x3e493f);
    add(head,block,[0,.15,.142],[.064,.012,.011],0x6c5736);
    if(tier>1){
      // Sewn hems, segmented pack straps, small relief buckles and cloth
      // folds; smoother head loft keeps the identical original face shape.
      for(const [,side] of sides){
        const k=side<0?'R':'L';
        for(let j=0;j<4;j++)add(hips,block,[side*.103,.295+j*.03,.148],[.056,.008,.009],j%2?0xb8a478:0x615646);
        for(const y of [.11,.15,.19])add(hips,block,[side*.12,y,.146],[.045,.008,.009],0xc4a779,{rz:-side*.1});
        for(let j=0;j<3;j++)add(leg[k],block,[0,-.28+j*.027,.087],[.066,.007,.009],0x383f42);
        add(upper[k],block,[0,-.095,.058],[.082,.026,.014],0xc2a073);
        add(fore[k],block,[0,-.224,.043],[.067,.02,.009],0xb39c75);
        add(head,SMALL,[side*.045,.075,.116],[.034,.013,.013],0x9c6e53);
        // Shallow cap strap, seam blocks and visible metal buckle.
        add(head,block,[side*.088,.16,.104],[.024,.012,.032],0x8c622a,{rz:side*.1});
      }
      for(const x of [-.075,0,.075])add(hips,block,[x,.285,-.25],[.025,.19,.018],0xa89362);
      for(const y of [.19,.235,.28,.325])add(hips,block,[.012,y,.137],[.025,.011,.009],0x493a28,{rz:.04});
    }
  }

  if(tier===3){
    // Small sculpted fasteners, quilted patches and segmented cap trim
    // are attached to their existing animation nodes.
    for(const [k,side] of sides){
      for(let row=0;row<4;row++)for(let col=0;col<4;col++){
        add(hips,SMALL,[side*(.085+.015*col),.162+.018*row,.145],[.018,.019,.012],row%2?0xa38a5e:0x8d724e);
        add(leg[k],SMALL,[(col-1.5)*.016,-.24-row*.026,.09],[.018,.024,.012],row%2?0x667780:0x4b5b66);
      }
      for(let j=0;j<14;j++){
        add(head,SMALL,[side*(.029+j*.006),.154+Math.sin(j*.18)*.009,.146-j*.003],[.012,.01,.011],0xae914f);
      }
      for(let row=0;row<4;row++)
        add(fore[k],tube(.039,.039,20,false),[0,-.215-row*.008,0],[1,.005,1.13],row%2?0x856142:0xb39c75);
    }
  }

  const rest=(n,y)=>[[0,y,0],[0,y+n,0],[0,y,0]];
  const tilt=(z)=>[[0,0,z],[0,0,z*1.25],[0,0,z]];
  const wave=a=>[[0,0,0],[a,0,0],[0,0,0],[-a,0,0],[0,0,0]];
  const bend=a=>[[0,0,0],[a*.2,0,0],[a,0,0],[a*.2,0,0],[0,0,0]];
  m.clips.push({name:'Idle',times:[0,1.8,3.6],tracks:[[hips,'translation',rest(.007,.87)],[upper.R,'rotation',tilt(-.035)],[upper.L,'rotation',tilt(.035)]]});
  m.clips.push({name:'Walk',times:[0,.25,.5,.75,1],tracks:[[leg.R,'rotation',wave(.42)],[leg.L,'rotation',wave(-.42)],
    [upper.R,'rotation',wave(-.3)],[upper.L,'rotation',wave(.3)],[fore.R,'rotation',bend(-.25)],[fore.L,'rotation',bend(-.25)]]});
  m.clips.push({name:'Consult',times:[0,.6,1.2,1.8,2.4],tracks:[
    [head,'rotation',[[0,0,0],[.09,-.13,.015],[.1,-.2,.02],[.035,-.09,0],[0,0,0]]],
    [upper.R,'rotation',[[0,0,0],[-.2,0,-.05],[-.32,0,-.07],[-.2,0,-.05],[0,0,0]]],
    [fore.R,'rotation',[[0,0,0],[-.55,0,0],[-.9,0,0],[-.55,0,0],[0,0,0]]]]});
  // The open hand held out for the other person's copy, and held there.
  const hold=(mid)=>[[0,0,0],mid.map(v=>v*.65),mid,mid,[0,0,0]];
  // Four clips at most: a working figure trades the offer for a two-handed task.
  if(look.work){
    const beat=(a,b)=>[[a,0,0],[b,0,0],[a,0,0],[b,0,0],[a,0,0]];
    m.clips.push({name:'Work',times:[0,.5,1,1.5,2],tracks:[[head,'rotation',beat(.22,.3)],
      [upper.R,'rotation',beat(-.5,-.34)],[upper.L,'rotation',beat(-.34,-.5)],
      [fore.R,'rotation',beat(-.75,-1.15)],[fore.L,'rotation',beat(-1.15,-.75)]]});
  } else m.clips.push({name:'Offer',times:[0,.7,1.3,3.1,4],tracks:[
    [head,'rotation',hold([.07,.06,0])],
    [upper.R,'rotation',hold([-.42,0,.03])],
    [fore.R,'rotation',hold([-1.08,-1.5,0])]]});
  return m.encode();
}

const valech={coat:0x7b8d97,coatLow:0x55666f,collar:0x2d3940,seam:0x28333a,strap:0x3b3f3c,trousers:0x4a575e,trouserLow:0x333f44,
  skin:0x527bb5,skinLow:0x354f82,sclera:0x9c9599,iris:0xc4831a,brow:0x283d6a,lower:0x405074,turned:'R',cuff:0x6e8088,
  patch:'R',patchColour:0x77848a,
  torso(add,hips){
    // Squared ochre tool apron folding into a narrow hip pouch.
    add(hips,block,[-.012,-.115,.128],[.225,.27,.014],0xa77a3c,{rx:-.055});
    add(hips,block,[-.012,.008,.126],[.232,.03,.02],0x8c6430);
    for(const x of [-.075,-.012,.05])add(hips,block,[x,-.09,.141],[.05,.11,.008],0x946b33,{rx:-.055});
    add(hips,block,[.163,-.055,.062],[.052,.165,.1],0x9a7038,{ry:.55});
    add(hips,block,[.177,.02,.071],[.058,.035,.108],0x7f5a2c,{ry:.55});
    add(hips,block,[.185,-.04,.087],[.012,.02,.012],C.silver,{metal:true});
    // Copper command clasp (worn aboard ship) and dull receipt clips.
    add(hips,tube(.026,.026,10,false),[.082,.4,.133],[1,.012,1],0xb8753f,{rx:Math.PI/2,metal:true});
    add(hips,block,[.082,.4,.143],[.04,.008,.008],0xd49457,{rz:.5,metal:true});
    for(let i=0;i<3;i++)add(hips,block,[-.112+i*.028,.33-i*.006,.128],[.016,.056,.012],0x77807c,{rz:.05,metal:true});
  },
  head(add,head){
    // Low asymmetrical fan of three sand-bone crests; the rear one worn blunt.
    const bone=shade(0x8d7150,0xc9ac7c,.14,.3,.09),crest=(tip,p,size,o)=>add(head,tube(tip,.5,9,false),p,size,bone,o);
    crest(.02,[-.012,.212,.028],[.052,.118,.096],{rx:-.5,rz:.07});
    crest(.02,[.05,.196,-.016],[.042,.1,.084],{rx:-.72,rz:-.44});
    crest(.3,[-.056,.176,-.062],[.044,.076,.078],{rx:-1.0,rz:.55});
    add(head,block,[0,.17,.088],[.018,.02,.055],bone,{rx:.4});
  }};

const officer={coat:0x8c8f7a,coatLow:0x666a5a,collar:0xc1a775,seam:0x3c3f35,strap:0xc1a775,trousers:0x6b574f,trouserLow:0x4a3c37,
  skin:0x66413a,skinLow:0x4a2e29,sclera:0x8f7a6c,iris:0x1b100c,brow:0x10262a,lower:0x573029,
  torso(add,hips){
    add(hips,block,[-.092,.4,.132],[.062,.03,.012],0xc1a775);                       // watch tab
    add(hips,block,[-.092,.4,.14],[.04,.007,.006],C.cool,{glow:true});
    add(hips,block,[.145,-.035,.084],[.075,.1,.055],0x3f433a,{ry:.5});
    add(hips,block,[-.165,.02,.05],[.045,.13,.065],C.charcoal,{ry:-.4});            // handset
    add(hips,block,[-.19,.07,.062],[.012,.012,.012],C.warm,{glow:true});
    for(const x of [-.104,.104])add(hips,block,[x,.27,.127],[.03,.47,.012],0x55503e,{rz:x*-.9});
  },
  head(add,head){
    const hair=shade(0x0f2124,0x21454a,.08,.24,.12);
    add(head,BALL,[0,.118,-.012],[.228,.2,.232],hair);
    add(head,SMALL,[0,.075,-.052],[.214,.186,.156],hair);
    add(head,SMALL,[0,.07,-.128],[.085,.082,.085],hair);                              // tied knot
    add(head,block,[-.108,.07,.012],[.014,.06,.05],C.silver);                        // comms bead
    add(head,block,[-.114,.07,.038],[.006,.012,.012],C.cool);
  }};

// Two townspeople on the same joints: told apart by hat, load and length.
const dockhand={coat:0xb27a3e,coatLow:0x87592c,collar:0x3a4449,seam:0x4c3a24,strap:0x2d3940,trousers:0x4c5b66,trouserLow:0x333e46,
  skin:0xb98865,skinLow:0x8a6048,sclera:0xb09a86,iris:0x2a1a10,brow:0x3a2418,lower:0x8a5444,work:true,
  torso(add,hips){
    for(const x of [-.1,.1])add(hips,block,[x,.33,.128],[.04,.4,.014],0x2d3940,{rz:x*-.5});
    add(hips,block,[0,.24,.125],[.3,.035,.02],0xd9c27a);                            // reflective band
    add(hips,block,[0,.27,-.19],[.26,.34,.13],0x6b5a3a);add(hips,block,[0,.46,-.19],[.28,.07,.15],0x4f4330); // pack
    add(hips,block,[-.16,-.04,.06],[.05,.14,.08],C.charcoal,{ry:-.4});add(hips,block,[.165,-.02,.055],[.045,.1,.07],0x6c737a,{ry:.4});
  },
  head(add,head){
    add(head,BALL,[0,.165,.004],[.236,.13,.246],0xd9a441);                           // hard cap
    add(head,block,[0,.142,.128],[.15,.018,.07],0xb98a30,{rx:.12});
    add(head,block,[0,.176,.122],[.045,.034,.018],0xf6f0cf);
    add(head,BALL,[0,.08,-.052],[.2,.16,.14],0x2a1c14);
  }};
const vendor={coat:0x7d4a55,coatLow:0x58343d,collar:0xd8c9a6,seam:0x40262c,strap:0xd8c9a6,trousers:0x3d4a46,trouserLow:0x29332f,
  skin:0x7d5340,skinLow:0x5a3a2c,sclera:0x9a8474,iris:0x1d110b,brow:0x2b1b12,lower:0x6c3b33,
  torso(add,hips){
    add(hips,tube(.17,.215,14),[0,-.19,0],[1,.3,.72],0x6d3f49);                      // long coat skirt
    add(hips,block,[0,-.14,.152],[.2,.34,.012],0xd8c9a6,{rx:-.1});                   // trading apron
    for(const x of [-.05,.05])add(hips,block,[x,-.1,.165],[.07,.075,.012],0xb9a784,{rx:-.1});
    add(hips,block,[0,.47,.122],[.2,.05,.03],0xe85d9a,{rz:.18});                     // scarf
    add(hips,block,[.19,-.08,-.02],[.06,.18,.17],0x6b4a30);add(hips,block,[.02,.24,.128],[.028,.5,.012],0x4a3322,{rz:-.72});
  },
  head(add,head){
    add(head,BALL,[0,.172,-.008],[.232,.14,.236],0x2f8f8a);                          // wrapped head cloth
    add(head,tube(.118,.116,14),[0,.158,-.004],[1,.04,1.02],0xd9a441);
    add(head,SMALL,[.07,.19,-.09],[.09,.1,.09],0x2f8f8a);
  },
  detail(add,{hips,head},tier){
    // An independent trader, not another freight worker. The palette and
    // original head-wrap/berry coat/apron silhouette stay canonical.
    const canvas=(x,y,z)=>new T.Color(0xb9a784).lerp(new T.Color(0xf1dfba),.48+.24*Math.cos(x*68)+.12*y);
    add(hips,tier>1?CANVAS_HIGH:CANVAS_MED,[0,-.14,.157],[.186,.27,.008],canvas,{rx:-.1});
    // Folded berry tunic edging, pocket flaps and a real rolled textile hem.
    for(const s of [-1,1]){
      add(hips,block,[s*.051,-.071,.168],[.068,.018,.008],0xe2cfaa,{rx:-.08});
      add(hips,block,[s*.127,.31,.12],[.022,.21,.012],0xa96875,{rz:s*.14});
    }
    add(hips,tube(.209,.208,14),[0,-.323,0],[1,.018,.72],0xa96875);
    // Real layered wrapped cloth with alternating teal bands around the
    // existing head form; no added costume, changed face or material draw.
    add(head,tube(.119,.117,14),[0,.181,-.008],[1,.022,1],0x4eaaa0,{rz:.055});
    add(head,tube(.114,.118,14),[0,.204,-.008],[1,.017,1],0x205e60,{rz:-.075});
    add(head,SMALL,[.071,.187,-.084],[.09,.045,.075],0x47978f,{rz:-.4});
    if(tier>1){
      // High gains smoother face and jaw above, sculpted cheek planes,
      // diagonal textile creases and tactile brass/cloth seam construction.
      for(const s of [-1,1]){
        add(head,SMALL,[s*.067,.062,.091],[.061,.038,.043],shade(0x704836,0x966c55,.04,.09,.015),{rz:-s*.18});
        add(head,SMALL,[s*.044,.083,.119],[.042,.011,.012],shade(0x6a4738,0x936a52,.07,.093,.02));
        add(hips,block,[s*.075,-.19,.164],[.015,.14,.008],0x948066,{rx:-.1});
        add(hips,block,[s*.076,.474,.144],[.065,.024,.008],0xf1a5bc,{rz:.18});
        for(const y of [.17,.215,.26])add(hips,block,[s*.116,y,.137],[.037,.008,.008],0xd9a69b,{rz:s*.14});
      }
      add(head,tube(.107,.113,16),[0,.221,-.008],[1,.014,1],0x68b7ac,{rz:.09});
      add(head,block,[.064,.184,.076],[.036,.035,.012],0xd9a441,{rz:-.25});
      add(hips,block,[.025,.245,.143],[.037,.035,.012],0xb48e50,{metal:true,rz:-.72});
    }
  }};

export const dockhandUltra = () => figure('dockhand','Dockhand',dockhand,3);

const out=(path,bytes)=>{if(process.argv.includes('--quality-variants')===/(?:dockhand|market-vendor)-(medium|high)\.glb$/.test(path))writeFileSync(new URL('../assets/'+path,import.meta.url),bytes);};
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  out('characters/valech-command.glb',figure('valech-command','Commander Edrin Valech, shipboard',valech));
  out('characters/officer-quill.glb',figure('officer-quill','Officer Neri Quill',officer));
  out('characters/dockhand.glb',figure('dockhand','Dockhand',dockhand));
  for(const [tier,label] of [[1,'medium'],[2,'high']])out('characters/dockhand-'+label+'.glb',figure('dockhand','Dockhand',dockhand,tier));
  out('characters/market-vendor.glb',figure('market-vendor','Market vendor',vendor));
  for(const [tier,label] of [[1,'medium'],[2,'high']])out('characters/market-vendor-'+label+'.glb',figure('market-vendor','Market vendor',vendor,tier));

  // Regional civilian on the established rig, not a named story character.
  const surveyor={coat:0x776d50,coatLow:0x56503d,collar:0x485d5e,seam:0x393e37,strap:0x7ba49b,trousers:0x52544b,trouserLow:0x3e4037,
    skin:0x9d7452,skinLow:0x705037,sclera:0xc5b9a4,iris:0x304a48,brow:0x352b23,lower:0x85584b,work:true,
    torso(add,h){
      add(h,block,[0,.33,.135],[.25,.18,.02],0x4e6765);
      for(const x of [-.09,.09])add(h,block,[x,.48,.13],[.045,.1,.018],0xbba46d,{rz:-x});
      add(h,block,[.14,-.05,.071],[.085,.18,.09],0x677575);
      add(h,block,[0,.24,-.178],[.24,.31,.12],0x3b5155);
    },
    head(add,h){
      add(h,BALL,[0,.17,0],[.232,.13,.242],0x545f56);
      add(h,block,[0,.14,.115],[.21,.03,.085],0x798780);
      add(h,BALL,[0,.09,-.06],[.19,.17,.14],0x3c2e26);
    }
  };
  out('characters/kharuun-field-surveyor.glb',figure('kharuun-field-surveyor','Kharuun field surveyor',surveyor));
}
