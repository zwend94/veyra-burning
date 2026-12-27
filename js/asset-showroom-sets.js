// World units are metres; collision is authored separately from visual GLBs.
// A before view uses coarse stand-ins, identical camera/light/controls.
export const SETS={
  'external-samples':{
    name:'External asset intake / licensed cargo and solar equipment',camera:[1.7,6.5,.32,-.06],room:[-9,9,-7,7],sky:'orbit',
    assets:[['external-kaykit-cargo-a',[-2.3,0,0],.25,1,[1.5,1.56,1.561]],['external-kaykit-solarpanel',[2.2,0,0],-.35,1,[3,1.236,1.5]]],
    blocks:[[-3.35,-1.25,-1,1],[.45,3.95,-1.25,1.25]]
  },
  bridge:{
    name:'Measured Horizon / command bridge',camera:[2.45,4.9,.43,-.045],room:[-9.56,9.56,-7.55,7.58],sky:'orbit',texture:'relay-brushed-panels',
    // Warm light under the halo, cool light at the viewport: [x,y,z,colour,intensity,range].
    lights:[[0,3.4,-1.7,0xffc98a,22,12],[0,2.6,-6.4,0x8edadd,16,11]],
    assets:[
      ['horizon-bridge',[0,0,0],0,1,[20,4.9,16]],
      ['bridge-dressing',[0,0,0],0,1,[15,2,6]],
      // The prologue's actor marks (js/prologue-bridge.js).
      ['valechtunic',[-.82,0,-2.27],.29,1,[.63,1.86,.40],'Consult'],
      ['line-officer',[1.23,0,-2.57],-.36,1,[.65,1.8,.39],'Consult'],
      ['witness-terminal',[-4.91,0,.22],.35,1,[.65,.96,.56]]
    ],
    blocks:[[-2.25,1.75,-1.97,.03],[-7.1,-5.4,-6.15,-4.95],[5.4,7.1,-6.15,-4.95],[-7.3,-5.9,-3,-1.6],[5.9,7.3,-3,-1.6],
      [-5.9,-5.2,-1.8,-1.1],[5.2,5.9,-1.8,-1.1],[-5.3,-4.54,-.13,.59]]
  },
  cast:{
    name:'Cinematic cast / Valech, officer and the two returns',camera:[.25,2.75,.03,-.2],room:[-6,6,-5,6],sky:'studio',
    assets:[['valech-command',[-.65,0,0],.3,1,[.6,1.76,.4],'Offer'],['officer-quill',[.75,0,-.15],-.38,1,[.6,1.72,.4],'Consult'],
      ['receipt-returns',[.05,.92,.75],0,.8,[1.26,.04,.42]]],
    blocks:[[-1,-.3,-.35,.35],[.4,1.1,-.5,.2],[-.45,.55,.55,.95]]
  },
  flagship:{
    name:'Measured Horizon / close-range hull',camera:[3.3,8.6,.36,-.04],room:[-12,12,-12,12],sky:'orbit',
    assets:[['measured-horizon-capital',[0,1.5,-7],-.62,.085,[61.1,40.4,173.1]]],
    blocks:[[-7,7,-12,0]]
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
  },
  interiors:{
    name:'Ship corridor, bulkhead door and lamps',camera:[-1.2,5.4,-.03,-.04],room:[-9,9,-11,9],sky:'studio',
    assets:[['corridor-section',[-2.6,0,-1],0,1,[3,3,4]],['corridor-section',[-2.6,0,-5],0,1,[3,3,4]],
      ['bulkhead-door',[1.9,0,-1.6],-.22,1,[3.6,3.1,.5],'Cycle'],['deck-lamp',[-.55,0,1.3],0,1,[.48,2.5,.48]],['deck-lamp',[4.5,0,.4],0,1,[.48,2.5,.48]]],
    blocks:[[-4.2,-3.95,-7,1],[-1.25,-1,-7,1],[.1,3.7,-2.2,-1],[-.8,-.3,1.05,1.55],[4.25,4.75,.15,.65]]
  },
  streets:{
    name:'Veyra / facade bays, storefront and skywalk',camera:[.9,6.8,.07,.05],room:[-13,13,-4.4,11],sky:'veyra',
    assets:[['facade-bay',[-4.9,0,-4.4],0,1,[3.4,6.7,.9]],['facade-bay-shop',[-1.6,0,-4.4],0,1,[3.4,6.7,1.4]],
      ['facade-bay',[1.7,0,-4.4],0,1,[3.4,6.7,.9]],['storefront-provisions',[6,0,-4],-.08,1,[5.4,3.74,.9]],
      ['skywalk-span',[-7.6,.62,1.2],1.25,1,[8,1.77,2.4]],['deck-lamp',[3.7,0,-.6],0,1,[.48,2.5,.48]]],
    blocks:[[-6.6,3.4,-4.4,-3.6],[3.3,8.7,-4.4,-3.2],[-9.4,-5.8,-2.9,5.3],[3.45,3.95,-.85,-.35]]
  },
  metropolis:{
    name:'Veyra / stacked towers and an elevated road',camera:[3,27,.1,.26],room:[-10,10,-2,30],sky:'skyline',
    // One of each module: a skyline of many towers needs instancing by its consumer.
    assets:[['tower-podium',[-17,0,-24],.42,1,[25.2,8.45,27]],['tower-shaft-warm',[-17,8.45,-24],.42,1,[20.6,16,21.5]],
      ['tower-crown',[-17,24.45,-24],.42,1,[20.8,13.3,20.8]],
      ['tower-shaft-glass',[24,0,-40],-.5,1,[19.1,16,19.1]],['tower-shaft-glass',[24,16,-40],-.5,1,[19.1,16,19.1]],
      ['tower-far',[5,-4,-88],-.3,1,[24.4,80,24.4]],
      ['road-deck',[13,8,6],0,1,[12,2.8,16]],['road-junction',[13,8,-6],0,1,[16,6.4,16]],
      ['road-pylon',[13,6.4,6],0,1,[8.4,24,4.4]]],
    blocks:[[-31,-3,-40,-8],[10,38,-54,-26],[11.5,14.5,4.5,7.5]]
  },
  sidewalk:{
    name:'Veyra / transit stop and street planting',camera:[.4,6.4,.03,-.06],room:[-12,12,-9,10],sky:'veyra',
    assets:[['transit-stop',[-2.4,0,-1.2],.18,1,[6.4,2.9,2.6]],['street-tree',[2.3,0,-.8],0,1,[2.4,4.5,2.3]],
      ['street-tree',[5.2,0,-3.4],1.7,.88,[2.4,4.5,2.3]],['street-tree',[-7,0,-3],3.1,1.1,[2.4,4.5,2.3]],
      ['deck-lamp',[4.2,0,1.2],0,1,[.48,2.5,.48]],['road-deck',[0,.72,-12],Math.PI/2,1,[12,2.8,16]]],
    blocks:[[-5.6,.8,-2.6,.2],[1.2,3.4,-1.9,.3],[4.2,6.2,-4.4,-2.4],[-8.2,-5.8,-4.2,-1.8],[3.95,4.45,.95,1.45]]
  },
  tavern:{
    name:'RPG interior / tavern with townspeople',camera:[.5,3.6,.05,-.1],room:[-6,6,-5,7],sky:'studio',
    lights:[[-1.6,2.2,.4,0xffb45e,9,8],[2.3,2,.8,0xffb45e,7,7]],
    assets:[['tavern-bar',[-1,0,-1.8],0,1,[4.4,2.7,2.2]],['market-vendor',[-1.5,0,-2.3],.15,1,[.6,1.75,.4],'Offer'],
      ['table-set',[2.1,0,.2],.3,1,[2.2,3,2]],['dockhand',[.55,0,-.35],-.5,1,[.65,1.75,.5],'Work']],
    blocks:[[-3.2,1.2,-3.3,-1.05],[1,3.2,-.8,1.3],[.2,.9,-.7,0]]
  },
  zenithRetail:{
    name:'Zenith / luxury retail and restaurant',camera:[0,7,0,-.04],room:[-12,12,-10,10],sky:'studio',
    assets:[['zenith-retail-counter',[-5,0,-5],0,1,[9,4,3.01]],['zenith-restaurant-bar',[5,0,-5],0,1,[5.64,2.82,2.62]],
      ['zenith-dining-booth',[7,0,1],-.2,1,[4,2.5,2.22]],['zenith-gallery-gate',[0,0,-.8],0,1,[8,5,1.61]]],
    blocks:[[-9.5,-.5,-6.95,-6.25],[-8.2,-5.6,-4.8,-4],[-4.4,-1.8,-4.8,-4],
       [2.15,7.85,-6.4,-3.63],[5,9,-.7,1.65],[-4,-2.92,-1.55,-.05],[2.92,4,-1.55,-.05]]
  },
  zenithLeisure:{
    name:'Zenith / suite, games and concourse',camera:[0,6.3,0,-.08],room:[-11,11,-10,10],sky:'studio',
    assets:[['zenith-berth-suite',[-5.5,0,-4.5],0,1,[7.03,2.5,5]],['zenith-game-console',[3.5,0,-2],0,1,[2.5,2,1.6]],
      ['zenith-concourse-barrier',[3.5,0,-6],0,1,[8,3,.5]]],
    blocks:[[-8.75,-5.1,-7,-4.08],[-4,-2,-6.95,-5.9],[-4.2,-2,-4.45,-3.7],[-9,-6.3,-3.4,-2], [2.25,4.75,-2.8,-1.2],[-.5,7.5,-6.25,-5.75]]
  },
  metroAmenities:{
    name:'Veyra / civic arcade and transit amenities',camera:[0,10,0,-.04],room:[-13,13,-10,13],sky:'veyra',
    assets:[['metro-corner-storefront',[-7,0,-4],0,1,[8.03,5,8.03]],['metro-civic-colonnade',[3.5,0,-7.8],0,1,[12,5.76,3.74]],
      ['metro-transit-platform',[4,0,-1],0,1,[12,4.19,5.02]],['metro-sidewalk-service',[-4,0,4],0,1,[4.37,1.75,1.52]]],
    blocks:[[-11,-10.7,-8,0],[-11,-3,-8,-7.7],[-10.85,-7.8,-.55,.05],[-2.95,-2.65,-7.8,-4.7],
      [-2.5,-1.7,-9.7,-8.9],[3.17,3.83,-9.7,-8.9],[8.63,9.37,-9.7,-8.9],[-2,10,-3.5,-2.95],[-6.4,-4.35,3.3,4.05],[-3.8,-2,3.25,4.05]]
  },
  government:{
    name:'Veyra / Dominion civic landmarks',camera:[0,30,0,.08],room:[-34,34,-26,34],sky:'veyra',
    assets:[['dominion-assembly-front',[0,0,-9],0,1,[28,20.6,10]],['dominion-admin-block',[-24,0,-4],.35,1,[12,17.9,9]],
      ['dominion-envoy-residence',[23,0,-2],-.35,1,[14,8,11]],['civic-monument',[-8,0,8],0,1,[6.8,10,6.8]],
      ['civic-plaza-pool',[9,0,10],0,1,[14,2.8,14]]],
    blocks:[[-13.4,-4,-12,-6.5],[4,13.4,-12,-6.5],[-30,-18,-10,2],[16,30,-8,4],[-11.4,-4.6,4.6,11.4],[3.8,14.2,4.8,15.2]]
  },
  assembly:{
    name:'Veyra / assembly chamber',camera:[0,19,0,-.05],eye:4,floor:false,room:[-14,14,-12,21],sky:'studio',
    assets:[['dominion-assembly-chamber',[0,0,0],0,1,[22.8,7.8,22.8]]],
    blocks:[[-11.4,11.4,-11.4,-3]]
  },
  temple:{
    name:'Listener / temple gate and tower',camera:[0,32,0,.14],room:[-30,30,-28,36],sky:'veyra',
    assets:[['listener-gate',[0,0,0],0,1,[20,19.5,6]],['listener-tower',[-19,0,-12],0,1,[12,36,12]],
      ['listener-tower',[19,0,-12],0,1,[12,36,12]],['listener-chime',[-5,0,9],0,1,[1.7,2.9,1.7]],['listener-chime',[5,0,9],0,1,[1.7,2.9,1.7]]],
    blocks:[[-9.7,-3.2,-1.2,1.2],[3.2,9.7,-1.2,1.2],[-25,-13,-18,-6],[13,25,-18,-6],[-5.9,-4.1,8.1,9.9],[4.1,5.9,8.1,9.9]]
  },
  sanctum:{
    name:'Listener / hall, archive and chambers',camera:[0,22,0,-.04],eye:3,room:[-22,22,-18,25],sky:'studio',
    assets:[['listener-hall',[0,0,-2],0,1,[13.3,9,18]],['listener-archive',[0,0,-14],0,1,[9,5.9,3.7]],
      ['listener-cell',[-14,0,2],0,1,[10,4.1,10]],['listener-practice',[14,0,2],0,1,[12,3.2,12]]],
    blocks:[[-6.7,-5.1,-11,7],[5.1,6.7,-11,7],[-4.5,4.5,-16,-12.3],[-19,-9,-3,7],[8,20,-4,8]]
  },
  transit:{
    name:'Veyra / transport pieces',camera:[0,30,0,.06],room:[-30,30,-16,34],sky:'veyra',
    assets:[['monorail-span',[-16,0,-6],0,1,[16,7.1,2.4]],['monorail-span',[0,0,-6],0,1,[16,7.1,2.4]],
      ['monorail-car',[-6,7.12,-6],0,1,[10.5,2.95,2.4]],['transit-lift',[13,0,-6],0,1,[5,10.3,8]],
      ['skyport-pad',[-7,0,9],0,1,[18.6,4,16]]],
    blocks:[[-17.2,-14.8,-7.2,-4.8],[-1.2,1.2,-7.2,-4.8],[10.6,15.4,-8.4,-3.6],[-15,1,1,17]]
  },
  homes:{
    name:'Veyra / homes and street trade',camera:[0,20,0,.08],room:[-22,22,-14,24],sky:'veyra',
    assets:[['residence-stack',[-10,0,-4],.2,1,[11,17,8]],['market-arcade',[4,0,0],0,1,[12,4.6,4.4]],
      ['residence-stack',[18,0,-7],-.3,1,[11,17,8]]],
    blocks:[[-16,-4,-9,1],[-2,10,-2.4,1.2],[12,22,-12,-2]]
  },
  portalFits:{
    name:'Surveyed ceremonial fittings',camera:[0,18,0,.04],room:[-27,27,-9,24],sky:'veyra',
    assets:[['dominion-assembly-portal-fit',[-9,0,-3],0,1,[16,16,6]],['listener-portal-fit',[9,0,-3],0,1,[16,18,4]],['dominion-standard-fit',[0,0,7],0,1,[2.4,13,.7]]],
    blocks:[[-17,-13,-6,0],[-5,-1,-6,0],[1,5,-5,-1],[13,17,-5,-1],[-.35,.35,6.65,7.35]]
  },
  zenithHubFittings:{
    name:'Zenith / hub fittings',camera:[0,9,0,0],room:[-11,11,-8,15],sky:'studio',
    assets:[['zenith-hub-lift-door',[0,0,-5],0,1,[4,4.4,.4]],['zenith-hub-observatory-console',[-4.6,0,0],0,1,[5.8,1.3,1.8]],['zenith-hub-maintenance-console',[4.6,0,0],0,1,[5.8,1.3,1.8]]],
    blocks:[[-2,-1.5,-5.2,-4.8],[1.5,2,-5.2,-4.8],[-7.5,-1.7,-.9,.9],[1.7,7.5,-.9,.9]]
  },
  kharuunRegionalFittings:{
    name:'Kharuun / regional survey life',camera:[0,9,0,.04],room:[-12,12,-8,12],sky:'kharuun',
    assets:[['glass-expanse-salvage',[-5,0,-3],0,1,[4.8,1.25,3.6]],['redscar-wash-gauge',[0,0,-4],0,1,[1.8,1.68,1.35]],['irongrave-verifier-desk',[4,0,-3],0,1,[1.48,1.57,.88]],['kharuun-field-surveyor',[1,0,0],0,1,[.572,1.728,.411],'Consult']],
    blocks:[[-7.4,-2.6,-4.8,-1.2],[-.9,.9,-4.7,-3.3],[3.26,4.74,-3.44,-2.56]]
  },
  civilizationFittings:{
    name:'Civilization architecture / regional material studies',camera:[0,11,0,.06],room:[-16,16,-8,13],sky:'studio',
    assets:[['elyndra-field-canopy',[-10,0,-3],0,1,[8.04,3.99,5]],['chandra-garden-arcade',[0,0,-3],0,1,[8,4.59,3.95]],['habes-reception-terrace',[10,0,-3],0,1,[8,5.1,3.515]]],
    blocks:[[-14,-13.3,-5.5,-4.8],[-6.7,-6,-5.5,-4.8],[-4,-3.3,-4.95,-4.25],[3.3,4,-4.95,-4.25],[6,6.7,-3.4,-2.6],[13.3,14,-3.4,-2.6]]
  },
  researchCraft:{
    name:'Elyndra / peaceful observation craft',camera:[0,10,0,-.08],room:[-12,12,-9,14],sky:'studio',
    assets:[['elyndra-monitoring-skiff',[0,.5,-1],0,1,[7.9,1.35,7.125]]],blocks:[[-4,4,-5,3]]
  },
  station:{
    name:'Free station / hub, ring and docking arm',camera:[0,9,0,-.3],eye:6,floor:false,room:[-12,12,-4,14],sky:'orbit',
    // Four of the ring's eight segments, to show the join and the open side.
    assets:[['station-hub',[0,2.2,-6],0,.13,[22.8,37.5,22.8]],
      ...[0,1,2,3].map(i=>['station-ring',[0,2.2,-6],Math.PI/4*i+Math.PI*.62,.13,[33.7,8,32.8]]),
      ['docking-arm',[0,2.2,-6],Math.PI*.25,.13,[6.4,8.5,29.5]],['cargo-tug',[4.4,3,-1.5],.9,.16,[7.2,5,16]],
      ['relief-shuttle',[-4.6,1.4,-1],-.7,.16,[10,3.3,12.2]]],
    blocks:[]
  },
  hangar:{
    name:'Hangar bay / shuttle on the pad',camera:[3.4,13,.2,-.04],room:[-11,11,-9,17],sky:'studio',
    assets:[['hangar-bay',[0,0,-2],Math.PI,1,[25.2,10.6,20.6]],['relief-shuttle',[-.6,1.77,-1.6],2.4,1,[10,3.3,12.2]],
      ['cargo-crate',[7,0,-6],.3,1,[1.21,.82,.81]],['cargo-crate',[8.3,0,-5],-.5,1,[1.21,.82,.81]],
      ['deck-lamp',[-9,0,4],0,1,[.48,2.5,.48]]],
    blocks:[[-12,-11,-12,8],[11,12,-12,8],[-5.5,4.5,-6,3],[6.3,9,-6.6,-4.4],[-9.25,-8.75,3.75,4.25]]
  },
  ruins:{
    name:'Forgotten Reach / ruin court',camera:[.6,12,.04,.05],room:[-14,14,-12,15],sky:'kharuun',texture:'kharuun-packed-sand',
    assets:[['ruin-arch',[0,0,-5],0,1,[15.2,8.6,2]],['ruin-wall',[-9.5,0,-1],1.25,1,[8.5,3.8,3.4]],['ruin-wall',[10,0,0],-1.35,1,[8.5,3.8,3.4]],
      ['ruin-column',[-4,0,.6],0,1,[2.2,3.9,2]],['ruin-column',[4.3,0,.2],2.4,1,[2.2,3.9,2]],['ruin-stela',[2.4,0,3.6],-.35,1,[2.6,3.75,1.1]]],
    blocks:[[-7.6,-3,-6,-4],[3,7.6,-6,-4],[-11,-8,-5,3],[8.5,11.5,-4,4],[-5.2,-2.8,-.4,1.6],[3.1,5.5,-.8,1.2],[1,3.8,3,4.2]]
  },
  regions:{
    name:'Kharuun / water works and landforms',camera:[.8,13,.04,.04],room:[-14,14,-12,16],sky:'kharuun',texture:'kharuun-packed-sand',
    assets:[['kharuun-windpump',[-3.6,0,-1],.35,1,[4,9.6,4.5],'Turn'],['kharuun-cistern',[2.6,0,1],-.25,1,[5.8,3.2,6.4]],
      ['redscar-spire',[10,0,-10],.4,1,[9,11,7]],['glass-outcrop',[-9,0,-4],0,1,[5,3.6,4.5]]],
    blocks:[[-5.4,-1.8,-2.8,.8],[-.4,5.6,-2,4.2],[5,14.5,-13,-6],[-11.8,-6.2,-6.6,-1.4]]
  },
  settlement:{
    name:'Kharuun / settlement kit',camera:[.8,8.4,.08,-.07],room:[-13,13,-11,12],sky:'kharuun',texture:'kharuun-packed-sand',
    assets:[['kharuun-hab',[-4,0,-3.4],.35,1,[6.3,4.05,6.3]],['kharuun-condenser',[2.7,0,-3],-.3,1,[3.5,4.55,3.5]],
      ['kharuun-stall',[.1,0,.6],-.18,1,[3,2.52,2]],['kharuun-scrub',[4.4,0,1.3],0,1,[2.2,1.2,2]],
      ['kharuun-scrub',[-4.3,0,2.3],1.9,.85,[2.2,1.2,2]],['kharuun-scrub',[6.2,0,-2.4],3.6,1.15,[2.2,1.2,2]],
      ['kharuun-wind-ledge',[8.2,0,-7.6],-.4,1,[7.48,2.98,5.65]]],
    blocks:[[-7.2,-.8,-6.6,-.2],[1,4.4,-4.7,-1.3],[-1.5,1.7,-.5,1.7],[4.6,11.8,-10,-5.2]]
  }
};
export function walkAssetRoom(spec,x,z,dx,dz,pad=.28) {
  const free=(a,b)=>a>=spec.room[0]+pad&&a<=spec.room[1]-pad&&b>=spec.room[2]+pad&&b<=spec.room[3]-pad&&!spec.blocks.some(([l,r,t,d])=>a>l-pad&&a<r+pad&&b>t-pad&&b<d+pad);
  // Split even large input steps so a thin wall cannot be tunneled through.
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12));
  for(let i=0;i<n;i++){if(free(x+dx/n,z))x+=dx/n;if(free(x,z+dz/n))z+=dz/n;}
  return [x,z];
}
