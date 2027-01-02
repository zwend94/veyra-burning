// Landmark kit rows, read by update-asset-manifest.mjs.
const source='tools/build-landmark-assets.mjs';
const row=(path,family,title,use,solid=true)=>({path,family,title,use,source,facing:'+Z',
  ...(solid?{}:{collision:false}),lod:'Single compact level; place near-only and instance repeats.',
  sourceUrl:'https://github.com/zwend94/veyra-burning/blob/feature/metropolis-landmarks/'+source,
  status:'Generated original GLB; software-rendered in the workbench; physical-device acceptance pending'});
export const rows={
  'dominion-assembly-front':row('buildings/dominion-assembly-front','dominion-landmark','Dominion assembly front','Legislative complex exterior: stepped approach, open central portal, finned wings. Collide the wings and portal piers, not the whole bounds.',false),
  'dominion-assembly-chamber':row('interiors/dominion-assembly-chamber','dominion-landmark','Dominion assembly chamber','Circular chamber: three seat tiers open to +Z, speaker dais, rear piers. Visual room; consumer owns floor and collision.',false),
  'dominion-admin-block':row('buildings/dominion-admin-block','dominion-landmark','Dominion administration block','Government office slab with fins and violet slots; solid building.'),
  'dominion-envoy-residence':row('buildings/dominion-envoy-residence','dominion-landmark','Diplomatic residence','Two-storey envoy house with colonnade and roof terrace; solid building.'),
  'civic-monument':row('environments/civic-monument','dominion-landmark','Civic monument','Unarmed robed figure holding an open ring on a stepped plinth, for plazas.'),
  'civic-plaza-pool':row('environments/civic-plaza-pool','dominion-landmark','Plaza pool','Low octagonal pool with stepped centrepiece and four benches.'),
  'listener-gate':row('buildings/listener-gate','listener-landmark','Listener temple gate','Tall pointed arch under concentric hearing rings between two spires; 6 m clear doorway. Collide spires and piers only.',false),
  'listener-tower':row('buildings/listener-tower','listener-landmark','Listener temple tower','Ringing-stone tower about 36 m with teal slots and an alloy ring crown.'),
  'listener-hall':row('interiors/listener-hall','listener-landmark','Listener entrance hall','Three pointed arches, pillar rows and teal floor channels; 18 m long, open ends.',false),
  'listener-archive':row('interiors/listener-archive','listener-landmark','Listener archive stack','Tuned stones and alloy rods in niches, with a listening table. The order left no writing.'),
  'listener-cell':row('interiors/listener-cell','listener-landmark','Listener meditation chamber','Low dais, six standing stones, an alloy ring overhead and five seats.',false),
  'listener-practice':row('interiors/listener-practice','listener-landmark','Listener training floor','Ringed channels, balance posts and two chime frames for listening drills.',false),
  'listener-chime':row('props/listener-chime','listener-landmark','Listener chime stand','Temple ornament: hanging alloy ring on a stone foot.'),
  'monorail-span':row('environments/monorail-span','metro-transport','Monorail span','16 m track with pylon; repeat along X, deck top at 7 m.',false),
  'monorail-car':row('vehicles/monorail-car','metro-transport','Monorail passenger car','Civil passenger car, length along X. No movement, seating or collision.'),
  'skyport-pad':row('environments/skyport-pad','metro-transport','Skyport landing pad','16 m civil landing deck, top at 1.1 m, edge lamps and a service post.',false),
  'transit-lift':row('buildings/transit-lift','metro-transport','Transit lift entrance','Glazed lift shaft and boarding bridge up to an elevated line. No working lift.',false),
  'residence-stack':row('buildings/residence-stack','metro-district','Residential stack','Five storeys of homes with balconies and lit windows; solid building.'),
  'market-arcade':row('buildings/market-arcade','metro-district','Market arcade','Three open stalls under one roof; repeat every 12 m along X. Collide counters and back wall.',false)
};
