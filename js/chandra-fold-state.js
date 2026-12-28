const enums={testimony:['public','protected'],practice:['silence','count'],access:['commons','supervised','deferred']};
export function foldState(raw){
 const o=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 let step=Number.isInteger(o.step)&&o.step>=0&&o.step<=6?o.step:0;
 const pick=(k)=>enums[k].includes(o[k])?o[k]:null;
 const testimony=pick('testimony'),practice=pick('practice'),access=pick('access');
 if(step>=3&&!testimony)step=2;if(step>=5&&!practice)step=4;if(step>=6&&!access)step=5;
 const seen=Number.isInteger(o.seen)&&o.seen>=0&&o.seen<=3?o.seen:0;
 const reflections=Number.isInteger(o.reflections)&&o.reflections>=0&&o.reflections<=3?o.reflections:0;
 return {step,testimony:step>=3?testimony:null,practice:step>=5?practice:null,access:step===6?access:null,seen,reflections:step>=4?reflections:0,last:step===6&&Number.isInteger(o.last)&&o.last>=0?o.last:null,adviser:o.adviser===true&&step===6};
}
export function foldAct(raw,kind,arg,base){
 if(base!==9)return null;
 const s=foldState(raw);
 if(kind==='start'&&s.step===0)s.step++;
 else if(kind==='observe'&&s.step===1)s.step++;
 else if(kind==='testimony'&&s.step===2&&enums.testimony.includes(arg)){s.testimony=arg;s.step++;}
 else if(kind==='trace'&&s.step===3)s.step++;
 else if(kind==='reflect'&&s.step===4&&(arg===1||arg===2)&&!(s.reflections&arg))s.reflections|=arg;
 else if(kind==='practice'&&s.step===4&&s.reflections===3&&enums.practice.includes(arg)){s.practice=arg;s.step++;}
 else if(kind==='access'&&s.step===5&&enums.access.includes(arg)){s.access=arg;s.step++;}
 else if(kind==='find'&&(arg===1||arg===2)&&!(s.seen&arg))s.seen|=arg;
 else if(kind==='daily'&&s.step===6&&Number.isInteger(arg)&&arg>=0&&(s.last===null||arg>s.last))s.last=arg;
 else if(kind==='adviser'&&s.step===6&&typeof arg==='boolean'&&arg!==s.adviser)s.adviser=arg;
 else return null;return s;
}
export const foldObjective=raw=>{const s=foldState(raw);return [
 null,{site:'recorder',title:'The Unwritten Margin · I',text:'Visit the recorder’s table north of Margin Grove; examine the two rubbings.'},
 {site:'reader',title:'The Unwritten Margin · I',text:'Bring the rubbings to Isha Drenn in Margin Grove and decide what testimony to preserve.'},
 {site:'sanctuary',title:'The Unwritten Margin · II',text:'Follow the western path to the Hall of the Folded Sky and trace the modern markers.'},
 {site:'keeper',title:'The Unwritten Margin · II',text:'Compare both observations with Keeper Lor Harin; choose a reflective practice.'},
 {site:'reader',title:'The Unwritten Margin · III',text:'Return to Isha in Margin Grove and agree how the public can visit the site.'}
 ][s.step]||null;};
