// Exterior kit for capital hulls and Zenith Station, placed by js/fleet-detail.js.
const source='tools/build-fleet-assets.mjs';
const row=(id,title,use)=>({path:'ships/'+id,family:'fleet-exterior',title,use,source,facing:'-Z',collision:false,
  lod:'Single compact level; merged per hull and only built within range of it.',
  sourceUrl:'https://github.com/zwend94/veyra-burning/blob/feature/capital-zenith-detail/'+source,
  status:'Placed on capital hulls and Zenith by js/fleet-detail.js; software-WebGL checked; physical-device acceptance pending'});
export const rows=Object.fromEntries([
  ['fleet-bridge-tower','Fleet command tower','Stepped bridge tower with lit head for capital hulls.'],
  ['fleet-sensor-mast','Fleet sensor mast','Lattice mast with two array panels and beacons.'],
  ['fleet-dish','Fleet long-range dish','Tilted dish on a yoke for hulls and stations.'],
  ['fleet-armour-bay','Fleet armour bay','Raised armour module with window gallery; tiles along a hull face.'],
  ['fleet-radiator','Fleet radiator bank','Finned heat bank for hull tops, sides and keels.'],
  ['fleet-drive-cowl','Fleet drive cowl','Petal cowl for a 20 m radius drive bell, axis +Z.'],
  ['fleet-gantry','Fleet guidance gantry','Lamp gantry standing out from a hull face.'],
  ['fleet-dome','Observation dome','Ribbed lit dome for hull crowns and station roofs.'],
  ['zenith-crown-spire','Zenith crown spire','Beacon spire and gallery for the Zenith crown.'],
  ['zenith-wing','Zenith collector wing','Outboard collector and radiator wing.'],
  ['zenith-keel','Zenith service keel','Hanging service drum and tether antenna under a station.'],
].map(([id,title,use])=>[id,row(id,title,use)]));
