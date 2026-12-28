// Optional geographic field work; existing campaign and revelation matrix
// unchanged. One result per physically observed location.
export const FIELD_IDS=['pelagic-reef-overlook','verdant-high-canopy','shattered-east-watch','cinder-saddle-watch'];
export const FIELD_CHOICES={
 'pelagic-reef-overlook':['public','protected'],
 'verdant-high-canopy':['habitat','trail'],
 'shattered-east-watch':['notice','witness'],
 'cinder-saddle-watch':['warning','uncertain']
};
export function cleanArchipelagoSurvey(raw){
 const f=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{},choices={};
 for(const id of FIELD_IDS){if(FIELD_CHOICES[id].includes(f.choices?.[id]))choices[id]=f.choices[id];}
 const count=Object.keys(choices).length;
 return{choices,count,platform:f.platform===true,reported:count===FIELD_IDS.length&&f.reported===true};
}
export function archipelagoAct(raw,kind,id,value){
 const f=cleanArchipelagoSurvey(raw);
 if(kind==='observe'&&FIELD_IDS.includes(id)&&!f.choices[id]&&FIELD_CHOICES[id].includes(value)){f.choices[id]=value;f.count++;}
 else if(kind==='platform'&&!f.platform)f.platform=true;
 else if(kind==='report'&&f.count===FIELD_IDS.length&&!f.reported)f.reported=true;
 else return null;return f;
}
