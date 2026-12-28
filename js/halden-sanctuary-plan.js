// The surveyed reserved Halden cell (0,0) border: north pad x144..176, deck z>=40.
// A pedestrian opening aligns with the existing x232 street, no teleport.
export const HALDEN_SANCTUARY_CUT={place:'halden',wall:{x0:176,y0:0,z0:40.05,x1:280,y1:1.1,z1:40.35},axis:'x',lo:226,hi:238};
export const SANCTUARY={x0:194,x1:276,z0:2,z1:40,entry:[232,0,40],name:'The Listening Court'};
const b=(x0,y0,z0,x1,y1,z1)=>[x0,y0,z0,x1,y1,z1];
const row=(id,x,y,z,boxes,range=140)=>({id,at:[x,z],y,boxes,range,solid:false});
const hall=[];for(const x of [-5.9,5.9])for(const z of [-6.5,0,6.5])hall.push(b(x-.76,.2,z-.76,x+.76,7.05,z+.76));
const practice=[];for(let i=0;i<7;i++){const a=i*.9+.3,r=2.4+(i%2)*.7,x=Math.cos(a)*r,z=Math.sin(a)*r;practice.push(b(x-.25,.18,z-.25,x+.25,.68+(i%3)*.35,z+.25));}for(const x of [-5.4,5.4])for(const z of [-3.4,-1,1.4])practice.push(b(x-.16,.18,z-.16,x+.16,2.98,z+.16));
const cell=[b(-1.6,.2,-1.6,1.6,.42,1.6)];for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6,x=Math.cos(a)*4.3,z=Math.sin(a)*4.3;cell.push(b(x-.46,.2,z-.46,x+.46,3.8,z+.46));}
export const QUIET_STATIONS=[{name:'Arrival chime',model:[207,0,33],at:[207,0,30.9],wait:2.2,hint:'West courtyard, beside the entrance.'},{name:'Hall chime',model:[236,0,5],at:[236,0,7.1],wait:2.8,hint:'Through the nave, just inside the north walk.'},{name:'Archive chime',model:[250,0,9],at:[250,0,11.1],wait:3.3,hint:'East courtyard, beside the public archive.'}];
export const SANCTUARY_MODELS=[row('listener-gate',232,-.35,36,[b(-10,.35,-2.6,-3,19.1,3.4),b(3,.35,-2.6,10,19.1,3.4)],300),row('listener-hall',232,-.2,19,hall),row('listener-practice',210,-.18,21,practice),row('listener-cell',210,-.2,8,cell),row('listener-archive',260,0,7,[b(-4.5,0,-1.9,4.5,5.85,1.85)]),row('listener-tower',266,0,27,[b(-5.796,0,-5.796,5.796,35.95,5.796)],420),...QUIET_STATIONS.map(({model:[x,y,z]})=>row('listener-chime',x,y,z,[b(-.821,0,-.821,.821,2.86,.821)]))];
export const sanctuaryInside=p=>p.x>SANCTUARY.x0&&p.x<SANCTUARY.x1&&p.z>SANCTUARY.z0&&p.z<SANCTUARY.z1&&p.y>-2&&p.y<8;
export const newQuietRound=()=>({index:0,listening:false,held:0,done:false});
export function beginListening(r){if(r.done||r.listening)return false;r.listening=true;r.held=0;return true;}
// Existing movement and interaction. No power acquisition, save state or reward.
export function quietTick(r,dt,{distance,speed,paused=false}={}){if(r.done||!r.listening||paused)return null;if(!Number.isFinite(distance)||distance>2.3||!Number.isFinite(speed)||speed>.28){r.listening=false;r.held=0;return 'interrupted';}r.held+=Math.min(.15,Math.max(0,Number.isFinite(dt)?dt:0));if(r.held+1e-6<QUIET_STATIONS[r.index].wait)return null;r.listening=false;r.held=0;r.index++;r.done=r.index===QUIET_STATIONS.length;return r.done?'complete':'next';}
