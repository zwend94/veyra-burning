// Grand Concourse exhibits: intentionally scaled cultural/transport models.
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
]);
export const EXHIBITS=Object.freeze(rows.map(([id,title,side,z,scale,cx,cz,loY])=>{
  const x=side*38,rot=-side*Math.PI/2;
  return Object.freeze({id,title,side,x,z,at:[x-cz*Math.sin(rot)*scale-cx*Math.cos(rot)*scale,60.85-loY*scale,z-cz*Math.cos(rot)*scale+cx*Math.sin(rot)*scale],scale,rot});
}));
export function nearestExhibit(p){
  if(Math.abs(p.y-60)>2)return null;
  let nearest=null,best=7;
  EXHIBITS.forEach((m,i)=>{const d=Math.hypot(p.x-m.x,p.z-m.z);if(d<best){best=d;nearest={m,i};}});
  return nearest;
}
export function exhibitGeometry(box,glow){
  for(const e of EXHIBITS){box(e.x,60.425,e.z,3.6,.85,3.6,0x39354c);glow(e.x,60.32,e.z-e.side*1.81,2.8,.11,.06,0x35d9ef);}
}
