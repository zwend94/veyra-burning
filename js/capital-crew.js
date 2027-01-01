// Deck-local duty roster. The paid recruit ledger remains the only persistent
// crew authority; the ship's ordinary complement is deterministic by hull and
// assigned facilities, never a new inventory or separately simulated NPC pool.
import { deckPlan, roomAt } from './capital-minimap.js';

const role = (job, work, posts, coat, patrol = false) => ({job, work, posts: posts.map(s => 'briefCapital'+s), coat, patrol});
export const CREW_DUTIES = Object.freeze({
  navigator: role('Navigation officer','I keep the passage chart and jump coordinates current. Plot the next capital passage at Navigation.', ['Nav'],0x385d72),
  engineer: role('Engineering officer','I monitor drive temperatures, coolant and the service interval. Report maintenance at the engine console or ship’s office.', ['Engineering','Workshop','Office'],0x92643a),
  weapons: role('Weapons operator','I monitor the battery and shield readiness from the bridge. Actual fleet orders stay with the captain’s console.', ['Nav'],0x46566f),
  communications: role('Communications officer','I keep departure, distress and escort channels clear. The bridge passage computer holds our route.', ['Ops','Nav'],0x355f64),
  security: role('Security officer','I walk this watch route and check the hangar and bridge entrances. Stay clear if hostile boarders arrive.', ['Hangar','Office'],0x4f5964,true),
  maintenance: role('Maintenance technician','I check the deck systems and service equipment. The ship’s office records what needs attention.', ['Workshop','Engineering','Office'],0x83694c,true),
  deckchief: role('Hangar deck chief','I monitor bay approaches, landing pads, servicing and parked craft. Launch and recovery orders are available at the hangar console.', ['Shuttle','Hangar'],0x557747),
  quartermaster: role('Quartermaster','I track freight and equipment. Transfer supplies at the warehouse or see the ship’s office.', ['Warehouse','Stores','Office'],0x776a48),
  medic: role('Medical officer','I keep the medbay ready for casualties. Use the medical station for treatment when the ship provides one.', ['Medbay','Bunk'],0x8a9e9d),
  cook: role('Galley steward','I prepare rations for the next passage. Collect meals at the galley when available.', ['Galley','Office'],0x796855),
  survey: role('Survey specialist','I update the local orbital survey. Pick a destination at the survey table.', ['Survey'],0x587d79),
  hospitality: role('Steward','I maintain passenger facilities and rest areas on this deck.', ['Lounge','Garden'],0x84798d),
});
const NAMES = ['Ari Noll','Tessa Vale','Ren Sato','Ilyan Voss','Kei Orn','Mara Dain','Neris Holt','Vela Rin','Oren Tor','Jessa Tor','Lio Renn','Sela Nox','Tarin Kest','Niva Orl','Nerin Olt','Sari Dene','Eran Tov','Nira Sol'];
const hullName = (hull,index) => {
  const hash=[...hull].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);
  const first=NAMES[(hash+index)%NAMES.length].split(' ')[0];
  const last=NAMES[(Math.floor(hash/NAMES.length)+index*5+Math.floor(index/NAMES.length))%NAMES.length].split(' ')[1];
  return `${first} ${last}`;
};
const BASE = ['navigator','engineer','weapons','communications','security','deckchief'];
const OPTIONAL = [['maintenance','Workshop','Engineering'],['quartermaster','Warehouse','Stores'],['medic','Medbay'],['cook','Galley'],['survey','Survey'],['hospitality','Lounge','Garden']];
const offsets = [0, Math.PI/4,-Math.PI/4,Math.PI/2,-Math.PI/2,3*Math.PI/4,-3*Math.PI/4,Math.PI];
const horizontalClear = (x,z,y,boxes,pad=.5) => !boxes.some(b=>b.y1>y+.05&&b.y0<y+1.85&&x>b.x0-pad&&x<b.x1+pad&&z>b.z0-pad&&z<b.z1+pad);
function routeClear(a,b,boxes){const d=Math.hypot(b[0]-a[0],b[2]-a[2]),steps=Math.ceil(d/.4);for(let i=0;i<=steps;i++){const t=i/(steps||1);if(!horizontalClear(a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t,a[1],boxes))return false;}return true;}

// Never create a crew post inside furniture, in the centre walking lane, on a
// service prompt, or another crew post. Choose positions by the authored room
// and real deck colliders, including the fit-out registered on mount.
export function planCapitalCrew({hull,cap,pl,definition,recruits=[],props=cap.dock.props||[]}) {
  const tier = ['corvette','frigate','cruiser','carrier','dreadnought','supercarrier'].indexOf(definition.tier);
  const plan=deckPlan({id:hull,cap,pl}), origin=cap.pos, used=[], posts=Object.entries(pl.spots).filter(([k])=>k.startsWith('briefCapital'));
  const roles=[...BASE];
  if(tier>=1)roles.push('maintenance');
  for(const [id,...keys] of OPTIONAL)if(!roles.includes(id)&&keys.some(k=>pl.spots['briefCapital'+k]))roles.push(id);
  if(tier>=2)roles.push('security');
  if(tier>=3)roles.push('deckchief','maintenance');
  if(tier>=4)roles.push('weapons','communications');
  // Future supercarrier shifts remain bounded and use whatever stations its
  // authored deck actually supplies; no Tier VI content is registered here.
  if(tier>=5)roles.push('navigator','engineer','security','deckchief','maintenance','quartermaster','medic','communications');
  const assigned = recruits.map(r=>({...r, paid:true}));
  // A signed-on specialist replaces the ordinary watchkeeper in that role;
  // an extra signed-on specialist gets a separate post, never loses a berth.
  const slots=roles.map((id,index)=>{
    const i=assigned.findIndex(r=>r.role===id);return i<0?{id:'watch-'+index,role:id,name:hullName(hull,index)}:assigned.splice(i,1)[0];
  });
  slots.push(...assigned);
  for(const [i,slot] of slots.entries()) {
    const duty=CREW_DUTIES[slot.role];if(!duty)continue;
    const key=duty.posts.find(k=>pl.spots[k]), anchor=pl.spots[key];if(!anchor)continue;
    const room=roomAt(plan,anchor.x-origin.x,anchor.z-origin.z);if(!room)continue;
    const baseYaw=cap.dock.spots?.[key]?.[3]??(anchor.x>origin.x?-Math.PI/2:Math.PI/2);
    const safe=(x,z,y)=>{const xx=x-origin.x,zz=z-origin.z;return xx>room.x0+.8&&xx<room.x1-.8&&zz>room.z0+.8&&zz<room.z1-.8&&Math.abs(xx)>2.2&&horizontalClear(x,z,y,pl.boxes)&&posts.every(([,q])=>Math.hypot(x-q.x,z-q.z)>3.35)&&used.every(q=>Math.hypot(x-q.x,z-q.z)>1.65&&(!q.route||q.route.every(r=>Math.hypot(x-r[0],z-r[2])>1.65)));};
    let pos=null,workstation=null;
    // Real registered desks, not the captain's chair. Bridge and operations
    // officers stand at a distinct existing command console facing its screen.
    if(['navigator','weapons','communications','engineer','deckchief','survey'].includes(slot.role)) {
      const consoleRows=props.filter(p=>['command-console','station-twin','holo-table'].includes(p.id)&&p.x>room.x0&&p.x<room.x1&&p.z>room.z0&&p.z<room.z1&&!used.some(q=>q.workstation===p))
        .sort((a,b)=>Math.hypot(a.x+origin.x-anchor.x,a.z+origin.z-anchor.z)-Math.hypot(b.x+origin.x-anchor.x,b.z+origin.z-anchor.z));
      choose: for(const console of consoleRows)for(const radius of [1.2,1.55,1.9,2.3,2.8,3.3])for(const angle of [console.yaw,console.yaw+Math.PI,console.yaw+Math.PI/4,console.yaw-Math.PI/4]){
        const x=origin.x+console.x+Math.sin(angle)*radius,z=origin.z+console.z+Math.cos(angle)*radius;
        if(safe(x,z,anchor.y)){pos=[x,anchor.y,z];workstation=console;break choose;}
      }
    }
    for(const radius of [3.6,4.5,5.5,7,9,11,13,15,18]) {
      if(pos)break;
      for(const offset of offsets) {
        const angle=baseYaw+Math.PI+offset, x=anchor.x+Math.sin(angle)*radius,z=anchor.z+Math.cos(angle)*radius;
        if(safe(x,z,anchor.y)){pos=[x,anchor.y,z];break;}
      }
      if(pos)break;
    }
    if(!pos)continue;
    let route=null;
    if(duty.patrol)for(const dz of [-4,4,-6,6]){const point=[pos[0],pos[1],pos[2]+dz];if(safe(point[0],point[2],point[1])&&routeClear(pos,point,pl.boxes)){route=[pos,point];break;}}
    const yaw=workstation?Math.atan2(origin.x+workstation.x-pos[0],origin.z+workstation.z-pos[2]):Math.atan2(anchor.x-pos[0],anchor.z-pos[2]);
    used.push({...slot,key,workstation,job:duty.job,work:duty.work,coat:duty.coat,x:pos[0],y:pos[1],z:pos[2],yaw,route,seed:900+i*13+definition.length});
  }
  return used;
}

// Crew never become a witness or a civilian victim. The predicate is narrow:
// only the actual private ship's authored duty roster carries this marker.
export const protectedCrew = person => person?.capitalDuty?.protected === true;

// Advance a short, collision-proved patrol; never react to ambient gunfire.
// Patrols pause naturally during shipboard conversations and for the player.
export function advanceCrewDuty(a,p,dt) {
  const duty=a.capitalDuty, route=duty.route;if(!route){a.yaw=duty.yaw;return 0;}
  if(duty.wait>0){duty.wait-=dt;return 0;}
  const target=route[duty.next], dx=target[0]-a.x,dz=target[2]-a.z,D=Math.hypot(dx,dz);
  if(D<.08){duty.next=1-duty.next;duty.wait=1.5;return 0;}
  if(Math.hypot(p.x-a.x,p.z-a.z)<1.3&&(p.x-a.x)*dx+(p.z-a.z)*dz>0)return 0;
  const step=Math.min(D,dt*1.15);a.yaw=Math.atan2(dx,dz);a.x+=dx/D*step;a.z+=dz/D*step;return dt>0?step/dt:0;
}
