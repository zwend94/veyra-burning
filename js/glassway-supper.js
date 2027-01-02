// Six Minutes Fast. A supper call shared by the west kitchen and two
// signals above the east ramp. No board slot, goods, timers or rewards.
import {G,V3} from './core.js';
import {GLASSWAY_ANCHOR,gx,gz} from './glassway-layout.js';
const [cx,cy,cz]=GLASSWAY_ANCHOR;

const crews={
  docks:{label:'Call the Anchorage shift',color:0xffad42,
    reply:'Last winch is down. We can see the single light. Save the burnt ones for me.',
    after:'They sent the tin back polished. There was a little brass boat inside for my boy.'},
  market:{label:'Call the market porters',color:0x64e6dc,
    reply:'Two lights! Hold the handcart. First hot meal we’ve had sitting down in a week.',
    after:'They left me a crate of cracked cups. Every one holds tea if you tilt it right.'}
};
const state=()=>{
  const v=G.flags?.glasswaySupper;
  return v==='ready'||v==='docks'||v==='market'?v:null;
};

export function glasswaySupper(hatch,deckY,layout=null){
  const [siteX,siteY,siteZ]=layout?.anchor??GLASSWAY_ANCHOR;
  const sites=[
    {id:'cook',pos:V3(...hatch),r:3.2},
    {id:'docks',pos:V3(...(layout?.docks??[gx(32.4),deckY+.65,gz(-21)])),r:2.6},
    {id:'market',pos:V3(...(layout?.market??[gx(34),deckY+.65,gz(-31)])),r:2.6}
  ];
  let owner=null,stage=null;
  function release(){
    for(const s of sites){s.handle?.remove();s.handle=null;}
    owner=null;
  }
  function label(id){
    if(id==='cook')return !stage?'Answer the supper bell':stage==='ready'?'Ask for directions':'Visit the night cook';
    if(!stage)return 'Read the supper lamp';
    return stage==='ready'?crews[id].label:stage===id?'Listen to the crew':'Check the dark lamp';
  }
  function use(s,handle){
    const p=G.player;
    if(!handle||handle!==s.handle||owner!==G.flags||stage!==state()||G.mode!=='foot'||G.zone!=='city'||
       !p?.alive||G.prologueActive||G.crossing||G.frozen||Math.abs(p.pos.y-s.pos.y)>1.8||
       Math.hypot(p.pos.x-s.pos.x,p.pos.z-s.pos.z)>s.r)return;
    const id=s.id,radio=G.api.radio;
    if(id==='cook'){
      if(!stage){
        G.flags.glasswaySupper='ready';
        radio('Night cook',layout?'Market clock’s six minutes fast. One tray of buns. Take the market terrace ramp. First lamp for docks, last for porters.':'Market clock’s six minutes fast. One tray of buns. Take the east terrace’s south ramp. First lamp for docks, last for porters.');
      }else if(stage==='ready')return radio('Night cook','Glassway terrace. First lamp calls the dock shift. The pair at the far end calls the porters.');
      else return radio('Night cook',crews[stage].after);
    }else{
      if(!stage)return radio('Stamped brass','For the supper call, ring at the striped hatch beside Glassway provisions.');
      if(stage!=='ready'&&stage!==id)return radio('Night cook','One tray, one crew. Come back to the hatch. They’ve left something.');
      if(stage===id)return radio(id==='docks'?'Anchorage':'Glass Market',crews[id].reply);
      G.flags.glasswaySupper=id;
      radio(id==='docks'?'Anchorage':'Glass Market',crews[id].reply);
    }
    // Invalidate even a queued second press before the next streaming tick.
    release();
    G.api.save();
  }
  function update(){
    const p=G.player?.pos;
    if(!p||!G.api?.interact||G.zone!=='city'||G.mode!=='foot'||G.prologueActive||
       Math.abs(p.x-siteX)>80||Math.abs(p.z-siteZ)>80||Math.abs(p.y-siteY)>15){
      if(owner)release();
      return;
    }
    if(owner===G.flags&&stage===state())return;
    release();owner=G.flags;stage=state();
    for(const s of sites){
      const handle=G.api.interact({zone:'city',footOnly:true,pos:s.pos,r:s.r,label:label(s.id),f:()=>use(s,handle)});
      s.handle=handle;
    }
  }
  return {update,release,state,draw:(k,phase)=>drawSupper(k,hatch,deckY,phase,layout)};
}

function drawSupper(k,[x,y,z],deck,phase,layout){
  const hz=a=>layout?z+a+12:gz(a);
  const dark=0x304747,brass=0xbd8244,ivory=0xf0d6a1,flat={flat:true};
  const crew=crews[phase];
  // The hatch hugs the south face of the existing west block. The tray
  // empties and the band over the hatch answers the selected signal.
  k.box(x,y+1.85,hz(-15.91),4.8,2.85,.16,dark,flat);
  k.box(x,y+1.02,hz(-15.64),4.6,.13,.7,brass,flat);
  for(let i=-3;i<=3;i++)k.box(x+i*.76,y+3.3,hz(-15.21),.76,.17,1.66,i%2?0xb04232:ivory,{rx:.2,flat:true});
  k.box(x,y+2.74,hz(-15.78),4.5,.16,.1,crew?.color||ivory,{glow:crew?1.6:.42});
  k.cyl(x-1.45,y+1.43,hz(-15.64),.38,.38,.68,brass,{seg:8,flat:true});
  k.taper(x-1.45,y+1.86,hz(-15.64),.8,.18,.8,.4,.4,dark,flat);
  k.box(x+.6,y+1.13,hz(-15.62),2.25,.09,.55,dark,flat);
  if(!crew)for(let i=-2;i<=2;i++)k.taper(x+.6+i*.41,y+1.29,hz(-15.62),.38,.23,.37,.55,.55,ivory,flat);
  // Leave their thank-you on the emptied serving tray.
  if(phase==='docks'){
    k.taper(x+.6,y+1.3,hz(-15.62),.86,.24,.24,1.55,1.35,brass,flat);
    k.box(x+.6,y+1.76,hz(-15.62),.035,.72,.04,brass,flat);
    k.taper(x+.88,y+1.76,hz(-15.62),.48,.54,.03,.06,1,ivory,flat);
  }else if(phase==='market'){
    for(let i=-1;i<=1;i++){
      const cx=x+.6+i*.55;
      k.taper(cx,y+1.37,hz(-15.62),.28,.38,.26,1.3,1.3,ivory,{flat:true,rz:i*.13});
      k.box(cx+.2,y+1.37,hz(-15.62),.12,.12,.07,brass,flat);
    }
  }
  // A brass clock and a hand bell under the canopy.
  k.cyl(x+.2,y+2.11,hz(-15.76),.47,.47,.13,brass,{seg:12,rx:Math.PI/2,flat:true});
  k.cyl(x+.2,y+2.11,hz(-15.68),.4,.4,.04,ivory,{seg:12,rx:Math.PI/2,flat:true});
  k.box(x+.3,y+2.25,hz(-15.64),.04,.36,.03,dark,{rz:-.63,flat:true});
  k.box(x+.32,y+2.11,hz(-15.64),.25,.05,.03,dark,flat);
  k.box(x+1.73,y+2.72,hz(-15.31),.04,1,.04,dark,flat);
  k.cyl(x+1.73,y+2.12,hz(-15.31),.11,.26,.31,brass,{seg:8,flat:true});
  k.box(x+1.73,y+1.91,hz(-15.31),.078,.14,.08,ivory,flat);
  // Single and double shades are distinct without relying on colour.
  for(const [id,lx,lz,count] of (layout?.lamps??[['docks',gx(31),gz(-21),1],['market',gx(34),gz(-32),2]])){
    const strength=phase===id ? 2.2 : phase==='ready' ? .65 : crew ? .025 : .14;
    k.box(lx,deck+1.78,lz,.18,1.2,.18,dark,flat);
    k.box(lx,deck+2.4,lz,1.2,.12,.33,brass,flat);
    for(let i=0;i<count;i++){
      const cx=lx+(i-(count-1)/2)*.64;
      k.taper(cx,deck+2.91,lz,.56,.18,.56,.6,.6,brass,flat);
      k.box(cx,deck+2.65,lz,.39,.38,.39,crews[id].color,{glow:strength});
    }
  }
}
