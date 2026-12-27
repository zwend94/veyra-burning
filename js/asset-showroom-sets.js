// World units are metres; collision is authored separately from visual GLBs.
// A before view uses coarse stand-ins, identical camera/light/controls.
export const SETS={
  bridge:{
    name:'Measured Horizon / command bridge',camera:[2.45,4.9,.43,-.045],room:[-9.56,9.56,-7.55,7.58],sky:'orbit',texture:'relay-brushed-panels',
    // Warm light under the halo, cool light at the viewport: [x,y,z,colour,intensity,range].
    lights:[[0,3.4,-1.7,0xffc98a,22,12],[0,2.6,-6.4,0x8edadd,16,11]],
    assets:[
      ['horizon-bridge',[0,0,0],0,1,[20,4.9,16]],
      ['bridge-dressing',[0,0,0],0,1,[15,2,6]],
      ['valechtunic',[-2.35,0,-3.43],.12,1,[.63,1.86,.40],'Consult'],
      ['line-officer',[4.72,0,-6.45],-.4,1,[.65,1.8,.39],'Consult'],
      ['witness-terminal',[-4.91,0,.22],.35,1,[.65,.96,.56]]
    ],
    blocks:[[-2.1,2.1,-2.8,-.6],[-7.1,-5.4,-6.15,-4.95],[5.4,7.1,-6.15,-4.95],[-7.3,-5.9,-3,-1.6],[5.9,7.3,-3,-1.6],
      [-5.9,-5.2,-1.8,-1.1],[5.2,5.9,-1.8,-1.1],[-5.3,-4.54,-.13,.59]]
  },
  fleet:{
    name:'Relief flagship and courier hangar',camera:[2.65,11,.25,-.07],room:[-12,12,-12,12],sky:'orbit',
    assets:[['measured-horizon',[0,.75,-5.6],-.31,.075,[61,36,173]],['relay-courier',[5,1.0,2.5],.51,1,[5.17,1.69,6.46]],
      ['witness-terminal',[-3.7,0,5],0,1,[.65,.96,.56]]],
    blocks:[[-4,4,-12,1], [1.4,8.6,-1.67,6.65],[-4.1,-3.3,4.68,5.32]]
  },
  exchange:{
    name:'Exchange / modular storefronts',camera:[6.2,10,.39,.015],room:[-13,13,-3.6,13],sky:'veyra',
    assets:[['exchange-storefront',[-4.7,0,-2.6],0,1,[9.2,4.4,2.9]],['exchange-storefront',[4.8,0,-2.6],0,1,[9.2,4.4,2.9]],
      ['terrace-runabout',[-2.75,0,4.1],-1.3,1,[2.16,1.56,3.96]],['line-officer',[2.55,0,.93],.1,1,[.65,1.8,.39],'Walk']],
    blocks:[[-9.4,9.45,-3.6,-1.22],[-5,-.5,2.5,5.7]]
  },
  kharuun:{
    name:'Kharuun / wind-cut survey stop',camera:[5.7,8.9,.41,-.08],room:[-12,12,-11,11],sky:'kharuun',texture:'kharuun-packed-sand',
    assets:[['kharuun-wind-ledge',[0,0,-2.1],.25,1,[7.48,2.98,5.65]],['kharuun-wind-ledge',[-7.2,0,-7.4],-.12,.66,[7.48,2.98,5.65]],
      ['relay-courier',[6,.7,-5.5],.21,.8,[5.17,1.69,6.46]],['witness-terminal',[-3.7,0,3],.1,1,[.65,.96,.56]]],
    blocks:[[-4.3,4.3,-5.1,1],[-10,-4.2,-10,-4.5],[3.6,8.4,-8.5,-2.5],[-4.1,-3.3,2.68,3.32]]
  },
  consoles:{
    name:'Console family / command and holographic displays',camera:[.35,2.5,.06,-.24],room:[-9,9,-7,9],sky:'studio',
    assets:[['command-console',[-2.05,0,-1.9],.14,1,[1.4,1.4,.63]],['station-helm',[.05,0,-2.25],0,1,[1.6,1.4,.63]],
      ['station-twin',[2,0,-1.9],-.18,1,[1.4,1.4,.63]],['station-compact',[3.45,0,-1.05],-.55,1,[.9,1.4,.63]],
      ['holo-table',[-3.9,0,.9],.9,1,[4.01,1,2.01]]],
    blocks:[[-2.9,-1.2,-2.4,-1.4],[-.8,.9,-2.6,-1.85],[1.2,2.8,-2.4,-1.4],[2.9,4,-1.5,-.6],[-5.6,-2.2,-1,2.8]]
  },
  industry:{
    name:'Furniture and industrial plant',camera:[.3,2.9,0,-.3],room:[-9,9,-7,9],sky:'studio',
    assets:[['command-chair',[-2,0,.3],.55,1,[.69,1.25,.69]],['cargo-crate',[-.35,0,-.4],.2,1,[1.21,.82,.81]],
      ['cargo-crate',[-.45,.82,-.45],-.3,.8,[1.21,.82,.81]],['pump-skid',[2.15,0,-.5],-.28,1,[2.2,1.25,.9]]],
    blocks:[[-2.45,-1.55,-.15,.75],[-1.05,.35,-.95,.15],[.95,3.35,-1.35,.35]]
  }
};
export function walkAssetRoom(spec,x,z,dx,dz,pad=.28) {
  const free=(a,b)=>a>=spec.room[0]+pad&&a<=spec.room[1]-pad&&b>=spec.room[2]+pad&&b<=spec.room[3]-pad&&!spec.blocks.some(([l,r,t,d])=>a>l-pad&&a<r+pad&&b>t-pad&&b<d+pad);
  // Split even large input steps so a thin wall cannot be tunneled through.
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12));
  for(let i=0;i<n;i++){if(free(x+dx/n,z))x+=dx/n;if(free(x,z+dz/n))z+=dz/n;}
  return [x,z];
}
