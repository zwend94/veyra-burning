import {THREE} from './core.js';

const flat={flat:true};
const tile=new THREE.PlaneGeometry(1,1);
const tileFacing={rx:-Math.PI/2,...flat};
const boardColors=[0x9cb0a2,0xddd2af];

export function dressAulrenGardenBoard(K,x,z){
 // Sixteen shallow inlays on the real table. The seams stay legible without
 // the tall edges of separate tile blocks or loose play pieces.
 for(let row=0;row<4;row++)for(let column=0;column<4;column++){
  K.add(tile,boardColors[(row+column)%2],x+3.1+column*.6,.983,z+1.1+row*.6,.565,.565,1,tileFacing);
 }
 for(const side of [-1,1])K.box(x+4+side*1.23,.973,z+2,.055,.026,2.42,0xb89c58,flat);
}

export function dressAulrenGreenhouseRoof(K,x,z){
 // Inset cultivated-glass panels follow the existing roof pitch. The south
 // and north eaves frame the original public doorway and back wall.
 const pitch=Math.atan2(1.6,2);
 for(const side of [-1,1]){
  K.box(x,5.34,z+side*10.51,20.8,.095,.06,0xd9c88d,flat);
  for(const offset of [-6.2,-2.1,2.1,6.2]){
   K.box(x+offset,6.42,z+side*9.025,3.74,.028,1.94,0x5f978b,{rx:side*pitch,...flat});
  }
 }
}
