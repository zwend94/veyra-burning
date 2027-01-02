// Original Stillblade workshop expansion. Eight fictional ribbon archetypes use
// the existing six geometry/pose families and the established combat resolver.
// Each archetype has four calibrated tiers; tier changes the fictional combat
// profile and frame component bonus, but never duplicates geometry by tier.
const archetype=(id,name,pose,shape,profile,desc,bonus)=>Object.freeze({
  id,name,pose,shape:Object.freeze({...shape,skin:Object.freeze(shape.skin)}),
  profile:Object.freeze(profile),desc,bonus:Object.freeze(bonus)
});
export const BLADE_ARCHETYPES=Object.freeze([
  archetype('service','Service Ribbon','standard',{type:'standard',len:1.10,skin:{m:0x9daab0,wrap:0x27333b}},
    {lightDmg:1,lightTime:1,heavyDmg:1,heavyTime:1,reach:1,arc:1,deflect:1,charge:1},
    'A balanced service ribbon: dependable timing, familiar reach and no specialized sweep.',{focusRegen:.12}),
  archetype('lantern','Lantern Short Ribbon','standard',{type:'standard',len:.72,skin:{m:0xa77b40,wrap:0x433125}},
    {lightDmg:.84,lightTime:.77,heavyDmg:.86,heavyTime:.82,reach:.72,arc:1.14,deflect:.91,charge:.85,lunge:.76,chain:4},
    'A compact short ribbon for quick sequences; reduced reach and impact reward careful movement.',{chainDmg:.025}),
  archetype('horizon','Horizon Long Ribbon','cant',{type:'standard',len:1.42,skin:{m:0x98b6b6,wrap:0x303e41}},
    {lightDmg:1.05,lightTime:1.18,heavyDmg:1.14,heavyTime:1.19,reach:1.25,arc:.88,deflect:.82,charge:1.16,lunge:1.08},
    'A long single ribbon with extra reach and deliberate recovery; less forgiving guard timing.',{lungeRange:.15}),
  archetype('countercurrent','Countercurrent Staff','counterpoise',{type:'staff',len:.88,width:.92,rearLen:.83,skin:{m:0xc0c5c1,wrap:0x344b4e}},
    {lightDmg:.94,lightTime:1.11,heavyDmg:1.04,heavyTime:1.14,reach:.97,arc:1.15,deflect:.87,charge:1.13,lunge:.69,rear:66,guardArc:.43},
    'Two opposed ribbons sweep fore and aft; deliberate pursuit and narrow guard timing.',{chainDmg:.02}),
  archetype('twinwake','Twinwake Refrain','duet',{type:'dual',len:.81,width:.84,skin:{m:0xd0a35b,wrap:0x463b30}},
    {lightDmg:.83,lightTime:.78,heavyDmg:.88,heavyTime:.88,reach:.8,arc:1.18,deflect:.82,charge:.87,lunge:.77,chain:5,guardArc:.46},
    'Two hand-held short ribbons alternate in an extended sequence; lower impact and short reach.',{chainDmg:.025}),
  archetype('gateward','Gateward Brackets','bolster',{type:'bracket',len:.94,width:1.19,skin:{m:0x819ba5,wrap:0x353e4a}},
    {lightDmg:.91,lightTime:1.13,heavyDmg:1.03,heavyTime:1.2,reach:.9,arc:1.03,deflect:1.36,charge:1.24,lunge:.82,guardArc:.27},
    'Offset ribbon brackets favor a forgiving guard, at the cost of draw time and reach.',{deflectWindow:.012}),
  archetype('reed','Reed Duellist','cant',{type:'cant',len:1.16,width:.66,curve:.085,skin:{m:0xb7a87e,wrap:0x432c30}},
    {lightDmg:.91,lightTime:.91,heavyDmg:.98,heavyTime:.95,reach:1.12,arc:.58,deflect:1.12,charge:.92,lunge:1.13,riposte:1.34,cap:1,guardArc:.6},
    'A curved ribbon for precise duels and timed guard replies; poor crowd coverage.',{riposteDmg:.025}),
  archetype('breakwater','Breakwater Slab','ballast',{type:'slab',len:1.27,width:1.61,curve:-.025,skin:{m:0x7f9396,wrap:0x463a35}},
    {lightDmg:1.15,lightTime:1.32,heavyDmg:1.26,heavyTime:1.32,reach:1.16,arc:1.2,deflect:.75,charge:1.34,lunge:.68,chain:2,guardArc:.54},
    'A broad heavy ribbon with forceful, slower sweeps and a shorter sequence; guard timing is demanding.',{bladeDmg:.018})
]);
const RANKS=Object.freeze([
  {tier:1,roman:'I',rarity:0,level:1,value:220,quality:'standard'},
  {tier:2,roman:'II',rarity:1,level:5,value:540,quality:'professional'},
  {tier:3,roman:'III',rarity:2,level:10,value:1190,quality:'advanced'},
  {tier:4,roman:'IV',rarity:3,level:16,value:2600,quality:'advanced'}
]);
const round=v=>Math.round(v*10000)/10000;
export const BLADE_EXPANSION=Object.freeze(BLADE_ARCHETYPES.flatMap(a=>RANKS.map((r,i)=>{
  const p={...a.profile};
  // Incremental mastery of the construction, not a new move engine. Specific
  // role limitations (arc, reach, maximum targets, rear and chain) stay fixed.
  for(const k of ['lightDmg','heavyDmg'])p[k]=round((p[k]??1)*(1+.025*i));
  for(const k of ['lightTime','heavyTime','charge'])p[k]=round((p[k]??1)*(1-.012*i));
  p.deflect=round((p.deflect??1)*(1+.013*i));
  const bonus=Object.fromEntries(Object.entries(a.bonus).map(([k,v])=>[k,round(v*(1+.15*i))]));
  return Object.freeze({id:'workshop_'+a.id+'_t'+r.tier,archetype:a.id,archetypeName:a.name,
    name:a.name+' '+r.roman,item:'Frame, '+a.name+' '+r.roman,desc:a.desc+' Construction tier '+r.roman+'.',
    tier:r.tier,rarity:r.rarity,level:r.level,value:r.value,quality:r.quality,
    pose:a.pose,shape:a.shape,profile:Object.freeze(p),bonus:Object.freeze(bonus)});
})));
const COMPONENTS=[
  ['crystal','blade','Relay Resonance','A balanced contemporary keystone crystal; a little strength and reserve focus.',{bladeDmg:.045,focusMax:3},{}],
  ['crystal','blade','Lantern Resonance','A crystal that favors a faster sequence and gives up a little focus capacity.',{chainDmg:.12,heavyCharge:-.04,focusMax:-2},{}],
  ['crystal','blade','Civic Resonance','A crystal for measured timed guards; sustained impact is reduced slightly.',{deflectWindow:.025,riposteDmg:.12,bladeDmg:-.035},{}],
  ['crystal','blade','Stillwater Resonance','A refined contemporary crystal for focus and decisive follow-up; a slower heavy charge.',{focusRegen:.8,finisherDmg:.13,heavyCharge:.065},{flag:'hush'}],
  ['hilt','grip','Corded Relay Hilt','A service hilt makes the guard slightly steadier.',{deflectWindow:.018},{}],
  ['hilt','grip','Ceramic Reed Hilt','A deliberate duelling hilt; a small reach advantage and lower chain impact.',{lungeRange:.55,riposteDmg:.08,chainDmg:-.035},{}],
  ['hilt','grip','Gatekeeper Hilt','A hilt adapted for longer guard practice with a slower heavy charge.',{deflectWindow:.03,focusCost:-.045,heavyCharge:.06},{}],
  ['hilt','grip','Tidebound Hilt','A contemporary artisan hilt with a wider focus reserve, deliberate finish and slower recovery.',{focusMax:9,finisherDmg:.12,heavyCharge:.045},{flag:'hush'}],
];
// The existing inventory blade/grip slots and equipmentWorkshop quality path
// are the only ownership/upgrade systems. The cosmetic hue palette remains
// independent: no crystal can bypass the original color or Hush reveals.
export const BLADE_COMPONENTS=Object.freeze(COMPONENTS.map(([kind,slot,name,desc,fx,req],i)=>{
  const r=RANKS[i%4],tier=r.tier;
  return Object.freeze({id:'blade_workshop_'+kind+'_t'+tier,slot,tier,kind,name,desc,
    rarity:r.rarity,quality:r.quality,value:[180,500,1090,2200][i%4],
    fx:Object.freeze(fx),req:Object.freeze({flag:'blade',level:r.level,...req}),
    tags:Object.freeze(['blade']),drop:false,acquisition:'merchant or workshop',origin:'veyra',manufacturer:'Odessa workshop',
    vendor:'s_zenith_outfitter',recipe:Object.freeze({at:'odessa',needs:Object.freeze({lumen:1+tier,scrap:kind==='hilt'?tier+1:tier,ore:tier}),cost:[105,280,640,1250][i%4]})});
}));
