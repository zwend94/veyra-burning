// Production catalogue extension, original names grounded in the five-world art bible.
// Each role changes an actual RPG stat vector; rarity and manufacturing quality are independent.
export const QUALITIES = ['makeshift','standard','professional','advanced','masterwork'];
export const QUALITY = Object.freeze(Object.fromEntries(QUALITIES.map((id,i)=>[id,{rank:i,improvement:[.9,1,1.08,1.15,1.22][i]}])));
const WORLDS = [
 ['veyra','Halden','Foundry workshops','quill','s_halden','s_sump',['Dock','Transit','Glasswork']],
 ['kharuun','Ashwater','Reach field workshops','reach_market','nim','reach_market',['Dust','Ridge','Survey']],
 ['elyndra','Crownwater','Coastal craft guilds','crownwater-stores','verdant-reach-stores','skyroot-highlands-stores',['Reef','Canopy','Skyroot']],
 ['chandra','Votive','Ceramic Exchange','chandra-ceramics','chandra-garden-store','chandra-ceramics',['Ceramic','Garden','Civic']],
 ['habes','Glassmere','Glassmere Atelier','habes-glassmere-stores','habes-quiet-isle-salon','habes-glassmere-stores',['Jade','Terrace','Ivory']]
];
// Profiles deliberately offer different small benefits, not straight-line power escalation.
const ROLES = [
 ['work','Work',0,'standard',1,{head:{hpMax:3},coat:{hpMax:7,dashCooldown:.045},hands:{hpMax:3},legs:{dmgTaken:-.025},boots:{dashCooldown:-.035},back:{hpRegen:1}}],
 ['field','Field',1,'professional',3,{head:{senseRange:2},coat:{dashCooldown:-.05,hpMax:-2},hands:{focusMax:3},legs:{packClimb:.3},boots:{packTime:.08},back:{hpMax:4}}],
 ['formal','Formal',2,'advanced',5,{head:{focusRegen:.2},coat:{hpRegen:1.5},hands:{focusMax:5},legs:{hpMax:4},boots:{dashCooldown:-.06},back:{focusRegen:.3}}]
];
const PIECES={head:'Headpiece',coat:'Jacket',hands:'Gloves',legs:'Trousers',boots:'Boots',back:'Pack'};
const gear=(id,slot,rarity,value,name,fx,meta)=>({id,slot,rarity,value,name,fx,desc:meta.desc,tags:meta.tags,drop:false,...meta});
const supplies=(id,sub,rarity,value,name,fx,meta)=>({id,kind:'use',sub,rarity,stack:5,value,name,fx,...meta});
export const EXPANDED_GEAR=[], EXPANDED_CONSUMABLES=[];
for(const [origin,place,manufacturer,vendor,food,hush,names] of WORLDS){
  for(const [i,[role,label,rarity,quality,level,stats]] of ROLES.entries()){
    const family=origin+'_'+role;
    for(const [j,[slot,fx]] of Object.entries(stats).entries()){
      // Civ-specific specialization occupies one piece per set; all other values remain bounded.
      const variation=slot==='back'?[{hpRegen:.3},{hpMax:2},{focusRegen:.1},{focusMax:2},{dashCooldown:-.015}][WORLDS.findIndex(w=>w[0]===origin)]:{};
      EXPANDED_GEAR.push(gear(family+'_'+slot,slot,rarity,80+rarity*100+j*7,names[i]+' '+label+' '+PIECES[slot],{...fx,...variation},{
        origin,manufacturer,family,quality,visual:{origin,variant:i},vendor,acquisition:i===0&&slot==='coat'?'merchant or regional delivery reward':'merchant',...(i===0&&slot==='coat'?{contextDrop:['job']}:{}),req:{level},tags:['outfitter'],desc:place+' '+label.toLowerCase()+' equipment; tailored for local daily use.'
      }));
    }
  }
  const hushTypes=[
    ['keystone','blade','Resonant Keystone',{focusMax:5,bladeDmg:-.025},'blade',2],
    ['grip','grip','Quiet Hilt',{focusCost:-.035},'blade',3],
    ['relic','relic','Listening Seal',{senseRange:4,focusRegen:.25},'hush',4],
    ['robe','coat','Meditation Wrap',{focusRegen:.6,hpMax:-2},'hush',4],
    ['talisman','neck','Still Talisman',{focusMax:6},'hush',5]
  ];
  for(const [i,[key,slot,name,fx,flag,level]] of hushTypes.entries()){
    EXPANDED_GEAR.push(gear(origin+'_hush_'+key,slot,1,185+i*20,place+' '+name,fx,{origin,manufacturer,quality:'professional',family:origin+'_hush',attune:['blade','relic'].includes(slot),visual:{origin,variant:i%3},vendor:hush,acquisition:'merchant',req:{flag,level},tags:['blade','artifact'],desc:'A contemporary local craft, offered only after the corresponding Hush teaching. Its origin is not evidence about ancient mysteries.'}));
  }
  for(const [i,[suffix,name,fx,sub,value]] of [
    ['ration','Trail Ration',{heal:23},'food',26],
    ['infusion','Restorative Infusion',{heal:12,buff:{secs:75,fx:{hpRegen:2}}},'drink',35],
    ['tonic','Still Tonic',{focus:22},'medical',55]
  ].entries()) EXPANDED_CONSUMABLES.push(supplies(origin+'_'+suffix,sub,i===2?1:0,value,place+' '+name,fx,{origin,manufacturer,quality:'standard',vendor:i===2?hush:food,acquisition:'merchant',tags:[sub==='medical'?'medical':'food'],...(i===2?{req:{flag:'hush'}}:{}),desc:'Locally prepared '+name.toLowerCase()+'.'}));
  // Each world has its own practical accessory specialization; these are actual
  // existing stat consumers, not catalogue-only names.
  const local=[
    ['utility','Service Scanner',{scanRange:42},'general',0],
    ['ring','Travel Ring',{hpMax:3},'general',0],
    ['neck','Field Pendant',{hpRegen:1},'general',0],
    ['offhand','Work Bracer',{dmgTaken:-.025},'outfitter',1],
    ['visor','Survey Lens',{scanRange:12},'outfitter',1],
    ['utility','Deep Survey Scanner',{scanRange:68},'general',2],
    ['ring','Craft Mark',{focusMax:4},'general',1],
    ['neck','Restoration Pendant',{hpRegen:2},'general',2],
    ['offhand','Transit Bracer',{dashCooldown:-.04},'outfitter',2],
  ];
  const affinity=[{packTime:.025},{hpMax:2},{hpRegen:.3},{focusMax:2},{dashCooldown:-.012}][WORLDS.findIndex(w=>w[0]===origin)];
  for(const [i,[slot,name,fx,tag,rarity]] of local.entries()){
    const id=origin+'_local_'+i;
    EXPANDED_GEAR.push(gear(id,slot,rarity,85+rarity*110+i*6,place+' '+name,{...fx,...affinity},{origin,manufacturer,quality:rarity===2?'advanced':rarity===1?'professional':'standard',visual:{origin,variant:i%3},vendor,acquisition:'merchant',req:{level:rarity+1},tags:[tag],desc:'A local practical accessory with a measured benefit. '+(fx.scanRange?'Detects uncollected ordinary cargo during a survey; does not reveal protected Hush discoveries.':'Can be inspected with the rest of your equipment.')}));
  }
  const shipyards={veyra:'odessa',kharuun:'copper_ledger_stores',elyndra:'crownwater-stores',chandra:'chandra-parallax-store',habes:'habes-quay-stores'};
  const fittings=[
    ['ship','Hull Weave',{shipHull:.06,shipSpeed:-.025}],
    ['ship','Transit Insulation',{shipShield:.07,shipHull:-.025}],
    ['rig','Survey Cargo Brace',{holdCap:2,boostTime:-.035}],
    ['rig','Long Journey Coupling',{boostTime:.09,shipSpeed:-.015}]
  ];
  for(const [i,[slot,name,fx]] of fittings.entries()){
    EXPANDED_GEAR.push(gear(origin+'_fitting_'+i,slot,1,220+i*35,place+' '+name,fx,{origin,manufacturer,quality:'professional',vendor:shipyards[origin],acquisition:'merchant',req:{level:3},tags:['mechanic','orbital'],desc:'Fitting for independent civilian journeys; a trade-off rather than an unconditional upgrade.'}));
  }
  for(const [i,[key,slot,name,fx]] of [
    ['beads','ring','Quiet Beads',{focusRegen:.2}],
    ['loop','offhand','Meditation Loop',{focusCost:-.025}],
    ['veil','head','Reflection Veil',{senseRange:3,focusMax:3}]
  ].entries()){
    EXPANDED_GEAR.push(gear(origin+'_hush_'+key,slot,2,245+i*20,place+' '+name,fx,{origin,manufacturer,quality:'advanced',family:origin+'_hush',visual:{origin,variant:i},vendor:hush,acquisition:'merchant',req:{flag:'hush',level:5},tags:['blade','artifact'],desc:'A contemporary tool for reflection, never an ancient revelation.'}));
  }
  for(const [i,[suffix,name,fx,sub,value]] of [
    ['meal','Keeper Meal',{heal:38},'food',42],
    ['brew','Rest Brew',{buff:{secs:110,fx:{hpRegen:3}}},'drink',32],
    ['patch','Field Patch',{heal:33},'medical',46],
    ['focusleaf','Focus Leaves',{focus:30,buff:{secs:60,fx:{focusRegen:1}}},'medical',78]
  ].entries())EXPANDED_CONSUMABLES.push(supplies(origin+'_'+suffix,sub,i===3?1:0,value,place+' '+name,fx,{origin,manufacturer,quality:'standard',vendor:i===3?hush:food,acquisition:'merchant',tags:[sub==='medical'?'medical':'food'],...(i===3?{req:{flag:'hush'}}:{}),desc:'Locally made '+name.toLowerCase()+'.'}));
}
export const REGIONAL_STOCK = new Map();
for(const it of [...EXPANDED_GEAR,...EXPANDED_CONSUMABLES]){
  if(!REGIONAL_STOCK.has(it.vendor))REGIONAL_STOCK.set(it.vendor,[]);
  REGIONAL_STOCK.get(it.vendor).push([it.id,it.slot?1:4,...(it.req?[it.req]:[])]);
}
