// Two connected, independently recoverable precincts within Verdant Wells'
// existing spring-fed region. No new planet or replacement district.
export const GREEN=[
 {id:'aureate-terrace',name:'Aureate Terrace',x:1640,z:545,y:8,kind:'exchange',blurb:'A terraced green-market district and cooperative public garden.',
 pad:{x:1588,z:556},spawn:{x:1604,z:551},contact:{x:1640,z:532},market:{x:1658,z:564},home:{x:1617,z:568},record:{x:1665,z:525},secret:{x:1682,z:519}},
 {id:'highwater-court',name:'Highwater Court',x:1940,z:565,y:12,kind:'civic',blurb:'A stone civic campus, orchards and the regional watershed forum.',
 pad:{x:1887,z:576},spawn:{x:1905,z:570},contact:{x:1940,z:550},market:{x:1958,z:588},home:{x:1918,z:588},record:{x:1965,z:547},secret:{x:1981,z:522}}
];
export const GREEN_FLATS=GREEN.map(q=>({x:q.x,z:q.z,r:65,fade:42,y:q.y}));
export const GREEN_GRADES=[
 [[1390,292,0],[1380,380,0],[1430,442,2],[1515,492,4],[1571,526,8],[1590,539,8],[1618,545,8],[1640,545,8]],
 [[1640,545,8],[1640,580,8],[1693,610,8],[1770,620,10],[1840,608,12],[1887,590,12],[1918,565,12],[1940,565,12]]
];
export const GREEN_ROADS=GREEN_GRADES.map(r=>r.map(([x,z])=>[x,z]));
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function greenRoadGrade(x,z){
 let d=1e9,height=0;
 for(const run of GREEN_GRADES)for(let i=1;i<run.length;i++){
  const [a,b,h]=run[i-1],[c,k,j]=run[i],dx=c-a,dz=k-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))),distance=Math.hypot(x-a-dx*t,z-b-dz*t);
  if(distance<d){d=distance;height=h+(j-h)*t;}
 }
 return {height,blend:1-smooth((d-7)/20),distance:d};
}
export const inGreenReserve=(x,z,pad=0)=>GREEN.some(q=>Math.hypot(x-q.x,z-q.z)<69+pad);
export function greenMoisture(x,z){
 if(x<1340||x>2150||z<270||z>735)return 0;
 let g=0;for(const q of GREEN)g=Math.max(g,(1-smooth((Math.hypot(x-q.x,z-q.z)-55)/105))*.94);
 const road=greenRoadGrade(x,z);return Math.max(g,.64*(1-smooth((road.distance-6)/27)));
}
