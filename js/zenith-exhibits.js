// Zenith gallery exhibits: intentionally scaled cultural/transport models.
 // Physical plinth is authoritative collision. Models never alter native world
 // collision or progression. Exactly one nearby model uses the shared dressing pool.
const rows=Object.freeze([
  ["relay-courier", "Relay courier", -1, -75, 0.433437, 0.0, -0.375, -0.46],
  ["tower-shaft-warm", "Residential tower shaft", -1, -65, 0.130233, 0.0, 0.45, 0],
  ["tower-far", "Distant tower", -1, -55, 0.035, 0.0, 0.0, 0],
  ["road-deck", "Elevated road span", -1, -45, 0.173482, 0.0, 0.0, -1.6],
  ["road-junction", "Elevated road junction", -1, -35, 0.175, 0.0, 0.0, -1.8],
  ["corridor-section", "Ship corridor section", -1, -25, 0.7, 0.0, 0.0, 0],
  ["dominion-assembly-front", "Dominion assembly front", -1, -15, 0.1, 0.0, 0.45, 0],
  ["dominion-assembly-chamber", "Dominion assembly chamber", -1, -5, 0.124422, 0.0, -0.148, 0],
  ["listener-gate", "Listener temple gate", -1, 5, 0.14, 0.0, 0.4, 0],
  ["listener-hall", "Listener entrance hall", 1, -75, 0.155556, 0.0, 0.0, 0],
  ["listener-cell", "Listener meditation chamber", 1, -65, 0.285481, 0.0, 0.0, 0],
  ["listener-practice", "Listener training floor", 1, -55, 0.233333, 0.0, 0.0, 0],
  ["monorail-span", "Monorail span", 1, -45, 0.175, 0.0, 0.0, 0],
  ["monorail-car", "Monorail passenger car", 1, -35, 0.267686, 0.0, 0.0, 0],
  ["skyport-pad", "Skyport landing pad", 1, -25, 0.15057, 1.452, 0.0, 0],
  ["transit-lift", "Transit lift entrance", 1, -15, 0.271845, 0.0, 1.25, 0],
  ["market-arcade", "Market arcade", 1, -5, 0.233333, 0.0, -0.225, 0],
  ["metro-corner-storefront", "Corner store shell", 1, 5, 0.348606, 0.014, 0.016, 0],
  ["dominion-assembly-portal-fit", "Surveyed assembly entrance", -1, -66, 0.175, 0.0, 0.0, 0, -24],
  ["listener-portal-fit", "Surveyed Listener portal", -1, -46, 0.155556, 0.0, 0.0, 0, -24],
  ["dominion-standard-fit", "Ceremonial standard", -1, -26, 0.215385, 0.0, 0.0, 0, -24],
  ["zenith-hub-lift-door", "Zenith lift doorway overlay", -1, -6, 0.636364, 0.0, 0.0, 0, -24],
  ["zenith-hub-observatory-console", "Zenith observation console", 1, -66, 0.482759, 0.0, 0.0, 0, -24],
  ["zenith-hub-maintenance-console", "Zenith maintenance console", 1, -46, 0.482759, 0.0, 0.0, 0, -24],
  ["metro-sidewalk-service", "Sidewalk amenity island", 1, -26, 0.640732, -0.205, 0.0775, 0, -24],
  ["glass-expanse-salvage", "Glass Expanse salvage pile", 1, -6, 0.583333, 0.0, 0.0, 0, -24],
  ["redscar-wash-gauge", "Redscar wash gauge", -1, -66, 1, 0.0, -0.075, 0, -12],
  ["irongrave-verifier-desk", "Irongrave verifier desk", -1, -46, 1, 0.0, 0.0, 0, -12],
  ["kharuun-field-surveyor", "Kharuun field surveyor", -1, -26, 1, 0.0, -0.0325, -0.003, -12],
  ["elyndra-field-canopy", "Elyndra field canopy", -1, -6, 0.348259, 0.0, 0.0, 0, -12],
  ["chandra-garden-arcade", "Chandra garden arcade", 1, -66, 0.35, 0.0, -0.225, 0, -12],
  ["habes-reception-terrace", "Habes reception terrace", 1, -46, 0.35, 0.0, 0.0075, 0, -12],
  ["elyndra-monitoring-skiff", "Elyndra monitoring skiff", 1, -26, 0.35443, 0.0, -0.4375, -0.45, -12],
]);
const collection=rows.map(([id,title,side,z,scale,cx,cz,loY,y=60])=>{
  const x=side*38,rot=-side*Math.PI/2;
  return Object.freeze({id,title,side,x,y,z,at:[x-cz*Math.sin(rot)*scale-cx*Math.cos(rot)*scale,y+.85-loY*scale,z-cz*Math.cos(rot)*scale+cx*Math.sin(rot)*scale],scale,rot});
});

// Six fitting demonstrations use the same one-display lease window.
const craft = [
  ['civilian','Civilian shuttle fittings',-1,-80],
  ['industrial','Industrial barge fittings',1,-80],
  ['scientific','Scientific survey craft fittings',-1,-11],
  ['luxury','Luxury shuttle fittings',1,-11],
  ['commercial','Commercial freighter fittings',-1,10],
  ['patrol','Patrol craft fittings',1,10],
].map(([demonstration,title,side,z])=>{
  const x=side*41,y=60;
  return Object.freeze({id:'fittings-'+demonstration,demonstration,title,side,x,y,z,at:[x,y+2.65,z],scale:1,rot:-side*Math.PI/2});
});
export const EXHIBITS=Object.freeze([...collection,...craft]);
// The same measured approach is used for gallery interaction and asset
// stream selection. Public displays remain purely educational.
export const exhibitApproach=e=>[e.side*(e.demonstration?37:34),e.y,e.z];
export function nearestExhibit(p){
  let nearest=null,best=7;
  EXHIBITS.forEach((m,i)=>{if(Math.abs(p.y-m.y)>2)return;const d=Math.hypot(p.x-m.x,p.z-m.z);if(d<best){best=d;nearest={m,i};}});
  return nearest;
}
export function exhibitGeometry(box,glow){
  for(const e of collection){box(e.x,e.y+.425,e.z,3.6,.85,3.6,0x39354c);glow(e.x,e.y+.32,e.z-e.side*1.81,2.8,.11,.06,0x35d9ef);}
}
