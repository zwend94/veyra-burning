// Public interiors: actual fixtures, floor-specific sculptural furniture and
// shared game interfaces. Local coordinates; no new save/reward authority.
export const ZENITH_PAVILIONS=Object.freeze([
  {id:'trade-clerk',deck:'undercurrent',x:-14,z:-52,label:'Market ledger and commodity prices',action:'prices'},
  {id:'market-pack',deck:'undercurrent',x:14,z:-52,label:'Undercurrent expedition provisions',action:'market-shop'},
  {id:'market-steward',deck:'undercurrent',x:-14,z:-20,label:'Copperworks fabrication',action:'market-workshop'},
  {id:'garden-table',deck:'meridian',x:-14,z:-52,label:'Circuit Garden strategy table',action:'garden'},
  {id:'arcade-table',deck:'meridian',x:14,z:-52,label:'Skyway slalom arcade',action:'racing'},
  {id:'dial-table',deck:'meridian',x:-14,z:-20,label:'Twin Dials table',action:'dials'},
  {id:'fleet-bench',deck:'exchange',x:-15,z:-12,label:'Ship fitting and paint',action:'fitting'},
  {id:'drive-bench',deck:'exchange',x:15,z:-26,label:'Ground vehicle ownership',action:'garage'},
  {id:'flight-bench',deck:'exchange',x:-15,z:-40,label:'Flight trainer',action:'flight'},
  {id:'suite-gallery',deck:'crown',x:18,z:-58,label:'Jade Salon wardrobe and luxury goods',action:'crown-shop'},
  {id:'crown-garden',deck:'crown',x:-14,z:-33,label:'Leisure strategy salon',action:'garden'},
  {id:'crown-codex',deck:'crown',x:14,z:-33,label:'Gallery cultural collections',action:'journal'},
  {id:'grand-contracts',deck:'grand',x:-14,z:-52,label:'Expedition contracts',action:'contracts'},
  {id:'grand-atlas',deck:'grand',x:14,z:-52,label:'Galactic exploration chart',action:'map'},
  {id:'grand-reflex',deck:'grand',x:-14,z:-20,label:'Holographic reflex arena',action:'targets'}
]);
const floors={undercurrent:-24,meridian:-12,exchange:0,crown:12,grand:60};
export const PAVILION_POINTS=Object.freeze(Object.fromEntries(ZENITH_PAVILIONS.map(p=>['pavilion-'+p.id,[p.x,floors[p.deck],p.z]])));
export const ZENITH_PUBLIC_SHOPS=Object.freeze([
 {id:'s_zenith_copper_pantry',name:'Undercurrent Provisions',spec:'food',faction:'traders',stock:[['steam_bun',8],['compass_pie',5],['night_coffee',4]],buys:['food','drink'],services:['food'],keeper:'Copper market steward',point:'pavilion-market-pack'},
 {id:'s_zenith_copper_works',name:'Copperworks Fabrication',spec:'workshop',faction:'traders',stock:[['scrap',9],['circuit',6],['dock_resin',4]],buys:['material','component'],services:['craft'],recipes:['press_plate','patch_kits','medkits'],keeper:'Copperworks fabricator',point:'pavilion-market-steward'},
 {id:'s_zenith_jade_salon',name:'Jade Salon',spec:'boutique',faction:'traders',stock:[['look_orchid',1],['pilot_visor',1],['reed_charm',1]],buys:['collectible','apparel','trinket'],keeper:'Jade salon stylist',point:'pavilion-suite-gallery'}
]);
// Five stationed guides reuse the five existing visitor slots. Advice is
// local navigation only; no fictitious credits, mission or ability unlocks.
export const ZENITH_HOSTS=Object.freeze([
 {deck:'undercurrent',name:'Copper steward',point:[13,-24,4],text:'Freight comes down here before it ever reaches the shopfronts. Stock your pack at the copper market or use the fabricator for the parts you already own.'},
 {deck:'meridian',name:'Floor entertainer',point:[13,-12,4],text:'Three tables, three different skills. A quiet game of Garden, a run on the Skyway, or a set of Twin Dials. The arcade keeps the same records wherever you play.'},
 {deck:'exchange',name:'Passenger engineer',point:[13,0,4],text:'Your ship stays on its real landing pad. Try the fitting bench or see what transport your credits can buy; the front and rear lifts go back to the hangar.'},
 {deck:'crown',name:'Jade salon host',point:[13,12,4],text:'Take a seat above the arrival hall, browse the atelier or visit the private berth. We have room to catch your breath without leaving the station.'},
 {deck:'grand',name:'Concourse curator',point:[13,60,4],text:'This level looks out across the orbital lanes. Plot the next expedition, check public contracts, or examine the collections. You choose where you fly.'}
]);
export function zenithHostDestinations(deck){return ZENITH_PAVILIONS.filter(p=>p.deck===deck).map(p=>({label:p.label,point:PAVILION_POINTS['pavilion-'+p.id]}));}
const palettes={
 undercurrent:[0x754c29,0xdbad63,0xffd499],
 meridian:[0x382b63,0xc058cf,0x429dff],
 exchange:[0x526d79,0xd8e4e5,0x66e7fa],
 crown:[0x496f58,0xe3debd,0xb5ead0],
 grand:[0x2b4272,0xdde3ed,0xd54a58]
};
// Ten genuine open-entry rooms in both wings, with the attraction inside rather than on
// an exterior bridge. Their side walls separate public circulation, the
// rear wall encloses the staff side, and the open front is never blocked.
export const ZENITH_ROOMS=Object.freeze([
  {pavilion:'market-pack',left:11.4,right:20.2,back:-57.3,front:-48.8,roof:'awning'},
  {pavilion:'arcade-table',left:11.4,right:20.2,back:-57.3,front:-48.8,roof:'stage'},
  {pavilion:'drive-bench',left:11.5,right:20.5,back:-31.4,front:-22.8,roof:'duct'},
  {pavilion:'crown-garden',left:-20.2,right:-9.1,back:-38.2,front:-29.8,roof:'garden'},
  {pavilion:'grand-atlas',left:11.4,right:20.2,back:-57.3,front:-48.8,roof:'ceremonial'},
  {pavilion:'trade-clerk',left:-20.2,right:-11.4,back:-57.3,front:-48.8,roof:'awning'},
  {pavilion:'garden-table',left:-20.2,right:-11.4,back:-57.3,front:-48.8,roof:'stage'},
  {pavilion:'fleet-bench',left:-20.5,right:-11.5,back:-16.5,front:-8.8,roof:'duct'},
  {pavilion:'crown-codex',left:9.1,right:20.2,back:-38.2,front:-29.8,roof:'garden'},
  {pavilion:'grand-contracts',left:-20.2,right:-11.4,back:-57.3,front:-48.8,roof:'ceremonial'}
]);
function publicRooms(k,box,glow){
  for(const room of ZENITH_ROOMS){
    const p=ZENITH_PAVILIONS.find(a=>a.id===room.pavilion),y=floors[p.deck],[base,trim,light]=palettes[p.deck];
    const {left,right,back,front}=room,x=(left+right)/2,z=(back+front)/2,w=right-left,d=front-back;
    // Purpose-specific volumes, not the same hall with a changed tint:
    // copper vendor stalls are low, arcade dividers open over waist height,
    // workshops enclosed, garden salons are planter-height and the Grand
    // rooms rise to a much taller ceremonial cornice.
    const design={awning:[1.8,3.5,3.7],stage:[1.15,4,4.3],duct:[3.12,3.9,4.15],garden:[.94,2.8,3.6],ceremonial:[4.5,5.7,5.95]}[room.roof];
    const [sideHeight,backHeight,header]=design;
    for(const sx of [left,right])box(sx,y+sideHeight/2,z,room.roof==='garden'?.48:.28,sideHeight,d,room.roof==='garden'?0x729576:base);
    box(x,y+backHeight/2,back,w,backHeight,.32,base);
    box(x,y+header,front,w,room.roof==='ceremonial'?.82:.45,.45,trim);
    if(room.roof==='stage'||room.roof==='ceremonial'){
       for(const dx of [-1,1])glow(x+dx*(w/2-.22),y+header-.55,front+.25,.1,1.05,.05,light);
    }else glow(x,y+header-.25,front+.25,w-.6,.10,.05,light);
    if(room.roof==='awning')k.wedge(x,y+4.2,z,w+.65,1.0,d,.95,.45,trim,{flat:true});
    else if(room.roof==='stage')k.taper(x,y+4.85,z,w+.5,.95,d,.52,.85,trim,{flat:true});
    else if(room.roof==='duct')k.wedge(x,y+4.55,z,w+.35,.55,d,.7,.5,trim,{flat:true});
    else if(room.roof==='garden')k.taper(x,y+4.2,z,w+.8,.65,d,.55,.55,trim,{flat:true});
    else k.taper(x,y+6.45,z,w+.8,1.25,d,.92,.72,trim,{flat:true});
  }
}
// Each island's floor is public: its physical countertop/back wall is
// collidable, its roof overhead. Never occupy the actual interaction point.
// The ten former empty flank parcels occupy ~41.8% of the two 12 × 78m
// frontage bands without reducing the actual continuous floor or central
// emergency/retail path. Each island has open seating circulation, not a
// decorative solid block.
export const ARRIVAL_ISLANDS=Object.freeze([-1,1].flatMap(side=>[-54,-40,-26,-12,1].map(z=>({x:side*24,z,side,width:11.5,depth:6.8}))));
export function pavilionGeometry(k,box,glow){
  publicRooms(k,box,glow);
  for(const p of ZENITH_PAVILIONS){
    const {x,z,deck}=p,y=floors[deck],[base,trim,light]=palettes[deck],o={flat:true};
    box(x,y+.65,z-2.25,5.2,1.3,1.8,base);
    k.box(x,y+1.36,z-2.25,5.4,.12,1.95,trim,o);
    glow(x,y+1.42,z-1.29,4,.07,.06,light);
    if(ZENITH_ROOMS.some(room=>room.pavilion===p.id)){
      // Its actual room already supplies the roof/portal and collision.
      // Retain a low decorative raised console case atop the counter.
      k.taper(x,y+1.66,z-2.4,2.2,.48,.75,.72,.64,deck==='crown'?0x6d9767:trim,o);
      continue;
    }
    if(deck==='undercurrent'){
      // Copper market awnings on iron side posts; amber goods and fabric.
      k.wedge(x,y+4.4,z-.8,7,1.5,4.8,.95,.35,trim,o);
      for(const dx of [-3,3])box(x+dx,y+2.05,z-2.9,.22,4.1,.24,base);
      k.box(x,y+1.65,z-2.45,2.6,.5,.7,light,o);
    }else if(deck==='meridian'){
      // Neon club stage canopy: angular silhouette, illuminated stage edge.
      k.taper(x,y+4.15,z-2,6.8,.9,3.6,.6,1.3,base,o);
      glow(x,y+3.75,z-.35,5.7,.12,.12,light);
      for(const dx of [-2.8,2.8])box(x+dx,y+2.1,z-2.95,.3,4.2,.3,trim);
    }else if(deck==='exchange'){
      // Sculpted aluminium workshop cowling, clear glass-like technological strip.
      k.wedge(x,y+3.8,z-2.4,6,.85,3.5,.75,.35,trim,o);
      glow(x,y+3.45,z-1,4.9,.16,.12,light);
      for(const dx of [-2.6,2.6])box(x+dx,y+2,z-2.9,.32,4,.32,base);
    }else if(deck==='crown'){
      // Low jade planting beds and ivory pavilion with a sculptural canopy.
      k.taper(x,y+4.3,z-2.25,6.8,.8,3.6,.75,.75,trim,o);
      for(const dx of [-2.8,2.8])box(x+dx,y+2,z-2.95,.26,4,.26,trim);
      k.taper(x,y+1.8,z-2.3,2.2,.8,.8,.8,.4,0x6d9767,o);
    }else{
      // Ceremonial platinum ribs, royal blue dais and red wayfinding light.
      k.taper(x,y+4.5,z-2.25,6.8,1,3.7,.86,.63,trim,o);
      for(const dx of [-2.8,2.8])box(x+dx,y+2.2,z-2.85,.55,4.4,.55,base);
      glow(x,y+4,z-1,5.5,.16,.1,light);
    }
  }
  // Additional Exchange islands partition the arrival hall into public
  // cross-aisles with furnished seating. Keep all original merchant z rows.
  for(const {side,x,z,width} of ARRIVAL_ISLANDS){
    // Furnished occupied lounge: continuous backed bench and low central
    // table, with an open approach from either cross-aisle.
    box(x,.47,z-2.25,width,.94,1.8,0x61727b);
    box(x,1.15,z-3.02,width,.77,.32,0xc7d5d8);
    box(x,.49,z+1.65,3.6,.98,1.5,0x8fa5aa);
    // Layered roof creates occupied rooms while keeping cross-aisles public.
    const roofX=side*19;box(roofX,4.55,z,17.5,.2,9.4,0x8fa5aa);
    k.wedge(roofX,5.05,z,18,1,9.8,.82,.52,0xc4d2d8,{flat:true});
    glow(roofX,4.41,z+4.5,14,.12,.12,0x87dce1);
  }
}
