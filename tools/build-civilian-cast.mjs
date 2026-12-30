// Four Veyra civilians on the established jointed rig, told apart by outline
// first (pack, hood, tool rig, long coat) and colour second. Each has medium and
// high detail on the same nodes and clips. node tools/build-civilian-cast.mjs
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import * as T from '../js/vendor/three/build/three.module.min.js';
import { C } from './asset-profile.mjs';
import { figure } from './build-cast-assets.mjs';

const ball = new T.SphereGeometry(.5,10,8), small = new T.SphereGeometry(.5,6,4), block = new T.BoxGeometry(1,1,1);
const tube = (top,bottom,seg=12,open=true) => new T.CylinderGeometry(top,bottom,1,seg,1,open);
// Rows of small stitched or riveted pieces, used by the higher detail levels.
const row = (add, node, n, at, size, colour) => { for (let i = 0; i < n; i++) add(node, block, at(i), size, colour); };

export const LOOKS = {
  'civilian-porter': { title: 'Street porter', coat:0x5f6f52,coatLow:0x434f3a,collar:0xc9b98f,seam:0x2f3628,strap:0x6b4a30,trousers:0x6b5a48,trouserLow:0x473b2f,
    skin:0x8a5a40,skinLow:0x63402e,sclera:0xab9684,iris:0x1c100a,brow:0x211510,lower:0x6e3f34,work:true,turned:'R',cuff:0xc9b98f,
    torso(add,h){
      for (const x of [-.135,.135]) { add(h,block,[x,.3,.128],[.045,.48,.016],0x6b4a30); add(h,block,[x,.36,-.2],[.035,.82,.035],0x6b5038); }
      add(h,block,[0,.2,-.24],[.34,.34,.17],0x8a6a44); add(h,block,[0,.47,-.23],[.3,.18,.15],0x4d6670);
      add(h,tube(.085,.085,12,false),[0,.64,-.21],[1,.46,1],0x9c4a3c,{rz:Math.PI/2});       // bedroll
      for (const x of [-.13,.13]) add(h,tube(.09,.09),[x,.64,-.21],[1,.03,1],0x3a2a1c,{rz:Math.PI/2});
      add(h,block,[0,.22,-.345],[.035,.05,.012],0xc2a772);
    },
    head(add,head){ add(head,ball,[0,.17,-.004],[.24,.09,.25],0x6c5a44); add(head,block,[0,.157,.122],[.16,.018,.07],0x55462f,{rx:.16}); add(head,small,[0,.075,-.055],[.205,.15,.13],0x1c120c); },
    detail(add,{hips,leg,head},tier){ for (const k of ['R','L']) add(leg[k],block,[0,-.3,.076],[.09,.11,.02],0x54442f);
      add(hips,block,[0,.22,-.332],[.2,.14,.02],0x6f5334);
      if (tier>1) { row(add,hips,6,i=>[-.14+i*.056,.34,-.33],[.026,.012,.012],0xd2bd88); row(add,hips,5,i=>[-.12+i*.06,.035,.122],[.022,.052,.012],0x8a6a44);
        for (const x of [-.135,.135]) row(add,hips,7,i=>[x,.1+i*.065,.14],[.02,.01,.008],0xc2a772); row(add,head,5,i=>[-.06+i*.03,.19,.11],[.012,.012,.014],0x3d3122); } } },
  'civilian-elder': { title: 'Lower-city elder', coat:0x6a5568,coatLow:0x483a48,collar:0xb7a58a,seam:0x32283a,strap:0xb7a58a,trousers:0x45414c,trouserLow:0x302d36,
    skin:0xa87a62,skinLow:0x7c5744,sclera:0xb8a594,iris:0x2a2320,brow:0xa9a49c,lower:0x855446,
    torso(add,h){
      add(h,tube(.165,.29,14),[0,-.24,0],[1,.4,.72],0x574557);                             // long coat
      add(h,tube(.292,.292,14),[0,-.445,0],[1,.02,.72],0xb7a58a);
      add(h,tube(.11,.23,12),[0,.5,-.005],[1,.15,.8],0x7a6a58);                            // shoulder mantle
      add(h,block,[0,.12,.135],[.012,.55,.012],0x32283a);
      add(h,block,[-.2,-.06,.02],[.07,.2,.2],0x6b4a30); add(h,block,[-.02,.22,.128],[.026,.56,.012],0x4a3322,{rz:.72});
    },
    head(add,head){ add(head,ball,[0,.105,-.03],[.27,.29,.25],0x5c4a5c); add(head,ball,[0,.175,.02],[.262,.15,.23],0x6a5568); add(head,small,[0,.19,-.12],[.13,.13,.17],0x5c4a5c);
      add(head,block,[0,-.035,.108],[.075,.05,.03],0xbdb7ad); },
    detail(add,{hips,fore},tier){ for (const k of ['R','L']) add(fore[k],tube(.045,.045),[0,-.215,0],[1,.035,1],0xb7a58a);
      add(hips,block,[-.238,-.05,.02],[.012,.09,.14],0x8a6a44); add(hips,small,[.05,.45,.132],[.035,.035,.016],0xd9a441,{metal:true});
      if (tier>1) { row(add,hips,8,i=>[0,-.06+i*.062,.146],[.022,.022,.01],0xc2a772); row(add,hips,9,i=>[-.16+i*.04,-.39,.198-Math.abs(i-4)*.008],[.022,.028,.008],0xd9c9a0);
        row(add,hips,4,i=>[.075+i*.02,.47-i*.012,.135],[.012,.05,.008],0x9c4a3c); } } },
  'civilian-mechanic': { title: 'Street mechanic', coat:0xa4582f,coatLow:0x763d22,collar:0x2d3940,seam:0x4a2716,strap:0x2d3940,trousers:0xa4582f,trouserLow:0x5e3420,
    skin:0xc09070,skinLow:0x8e644b,sclera:0xc0ac9a,iris:0x25323a,brow:0x5a3520,lower:0x915a4a,work:true,patch:'L',patchColour:0x6ff0e0,
    torso(add,h){
      add(h,tube(.172,.172,14),[0,-.005,0],[1,.08,.74],0x3a3228);                          // tool belt
      for (const [x,z,hh] of [[-.18,.03,.17],[-.11,.12,.11],[.12,.11,.13],[.185,.02,.2]]) add(h,block,[x,-.08,z],[.07,hh,.06],0x55463a);
      for (const x of [-.11,-.09,.13]) add(h,block,[x,-.005,.15],[.012,.09,.012],C.silver,{metal:true});
      add(h,block,[-.19,.5,0],[.15,.07,.17],0x55616b,{rz:.32});                            // shoulder guard
      add(h,block,[.02,.3,.132],[.11,.09,.014],0x2d3940); add(h,block,[0,.24,-.175],[.2,.22,.09],0x55616b);
      add(h,tube(.028,.028,8,false),[.11,.3,-.19],[1,.42,1],C.silver,{metal:true});
    },
    head(add,head){ add(head,ball,[0,.14,-.015],[.228,.16,.232],0x8a4a26); add(head,small,[0,.18,-.075],[.12,.11,.12],0x8a4a26);
      add(head,tube(.118,.118,16),[0,.152,.004],[1,.028,1.02],0x2d3940);
      for (const x of [-.045,.045]) { add(head,tube(.033,.033,10,false),[x,.152,.124],[1,.028,1],C.silver,{rx:Math.PI/2}); add(head,small,[x,.152,.14],[.048,.048,.012],0x6ff0e0); } },
    detail(add,{hips,leg,fore,upper},tier){ for (const k of ['R','L']) { add(leg[k],block,[0,-.45,.072],[.1,.13,.028],0x55616b); add(fore[k],tube(.047,.042),[0,-.2,0],[1,.09,1],0x3a3228); }
      if (tier>1) { for (const k of ['R','L']) { row(add,leg[k],4,i=>[0,-.2-i*.03,.082],[.07,.008,.01],0x4a2716); row(add,fore[k],3,i=>[0,-.17-i*.03,.048],[.05,.01,.008],0xc2a772); }
        row(add,hips,6,i=>[-.075+i*.03,.36,.142],[.018,.012,.008],0xc2a772); row(add,hips,5,i=>[-.07+i*.035,.2,-.215],[.02,.1,.008],0x2d3940); } } },
  'civilian-scholar': { title: 'Collegium clerk', coat:0xcfc3a4,coatLow:0xa99d80,collar:0x2f6f66,seam:0x8a7f66,strap:0x2f6f66,trousers:0x4a4f62,trouserLow:0x333747,
    skin:0x6a4232,skinLow:0x4a2e22,sclera:0x99877a,iris:0x140b07,brow:0x17100c,lower:0x5a3129,
    torso(add,h){
      add(h,tube(.163,.235,14),[0,-.22,0],[1,.34,.7],0xbfb294);                            // coat tails
      add(h,tube(.165,.165,14),[0,.05,0],[1,.1,.72],0x2f6f66);                             // sash
      add(h,block,[.06,-.12,.14],[.05,.26,.012],0x2f6f66,{rz:.08});
      for (const x of [-.075,.075]) add(h,block,[x,.33,.13],[.05,.44,.012],0x2f6f66,{rz:x*-1.1});
      add(h,block,[.215,.1,.05],[.055,.25,.19],0x7a3b3a); add(h,block,[.215,.1,.05],[.04,.23,.198],0xe8dcc0);   // ledger
    },
    head(add,head){ add(head,tube(.103,.118,14,false),[0,.198,-.006],[1,.07,1.03],0x2f6f66); add(head,tube(.121,.121,14),[0,.168,-.006],[1,.018,1.03],0xd9a441);
      add(head,small,[0,.085,-.055],[.21,.17,.13],0x120c08);
      for (const x of [-.045,.045]) add(head,tube(.027,.027,10),[x,.094,.13],[1,.008,1],0xd9a441,{rx:Math.PI/2}); add(head,block,[0,.098,.131],[.034,.006,.006],0xd9a441); },
    detail(add,{hips,fore},tier){ for (const k of ['R','L']) add(fore[k],tube(.043,.045),[0,-.2,0],[1,.06,1],0x2f6f66);
      add(hips,small,[0,.05,.135],[.06,.06,.02],0xd9a441,{metal:true}); add(hips,block,[-.2,.02,.05],[.04,.12,.09],0x4a3322);
      if (tier>1) { row(add,hips,7,i=>[0,.14+i*.055,.134],[.016,.016,.01],0xd9a441); row(add,hips,9,i=>[-.14+i*.035,-.36,.163-Math.abs(i-4)*.007],[.018,.022,.008],0x2f6f66);
        row(add,hips,3,i=>[.245,.03+i*.07,.05],[.01,.02,.2],0xd9a441); } } },
};

export const buildCivilian = (id, tier) => figure(id, LOOKS[id].title, LOOKS[id], tier);
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const id of Object.keys(LOOKS)) for (const [tier, suffix] of [[0,''],[1,'-medium'],[2,'-high']]) {
    const bytes = buildCivilian(id, tier);
    writeFileSync(new URL('../assets/characters/' + id + suffix + '.glb', import.meta.url), bytes);
    console.log(id + suffix, bytes.length);
  }
}
