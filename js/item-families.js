// Production catalogue extension, original names grounded in the five-world art bible.
// Each role changes an actual RPG stat vector; rarity and manufacturing quality are independent.
import { UTILITY_PROGRESSION_GEAR } from './utility-progression-gear.js';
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
// Physical ground equipment takes dedicated slots; the legacy gun modifier and
// mainhand accessory keep their meanings. Tier describes a weapon's selected
// gameplay profile, not a gear rarity or manufacturing quality. All damage,
// cadence and other fictional combat effects come from the canonical resolver,
// never from arbitrary item-authored engine numbers.
const GUN_FAMILIES = [
  ['pulse','primary','Pulse carbine',
    [['Quill Streetlight','veyra','Balanced service pulse for the occupied city.','Ash Relay','kharuun','A sustained pulse role tuned for cooler, lower-impact play.'],
     ['Reef Lantern','elyndra','Versatile carbine used with coastal relief crews.','Votive Watch','chandra','A sustained pulse role for long civic patrols.'],
     ['Jade Oath','habes','Precision-built consortium service carbine.','Foundry Still','veyra','A sustained pulse role for repeated defensive encounters.'],
     ['Crownwater Beacon','elyndra','Expedition-grade balanced pulse profile.','Habes Gloaming','habes','A high-tier sustained pulse role with a lower impact trade-off.']]],
  ['sidearm','sidearm','Sidearm',
    [['Quill Candle','veyra','Compact balanced sidearm for new resistance recruits.','Garden Wisp','chandra','An economical, slower-tempo sidearm role.'],
     ['Ash Dispatch','kharuun','Field-pattern sidearm for long frontier routes.','Harbour Dew','elyndra','An economical coastal sidearm role trading tempo for resource use.'],
     ['Votive Promise','chandra','Civic service pattern balanced for repeated field work.','Ivory Seal','habes','A deliberate sidearm role with economical fictional heat use.'],
     ['Glass District Oath','veyra','Senior resistance-pattern balanced sidearm.','Reach Waywatch','kharuun','A high-tier economical sidearm role for deliberate encounters.']]],
  ['scattergun','scattergun','Scattergun',
    [['Quill Broadlight','veyra','Balanced close-range scatter role for city work.','Reef Breaker','elyndra','Wider pulse spread trades extra game heat for coverage.'],
     ['Jade Courtyard','habes','Balanced close-range role from consortium workshops.','Reach Cinderbell','kharuun','Wide spread role for frontier defensive encounters.'],
     ['Ash Ward','kharuun','Balanced field scatter pattern.','Votive Chorus','chandra','Wider pulse spread trades extra game heat for coverage.'],
     ['Votive Bastion','chandra','Senior civic-pattern balanced scatter role.','Foundry Hearth','veyra','A high-tier broad pulse role with a resource-use trade-off.']]],
  ['longbolt','longbolt','Longbolt',
    [['Quill Farline','veyra','Balanced single-bolt role for new recruits.','Jade Watchglass','habes','Higher single impact trades slower, warmer game cadence.'],
     ['Canopy Horizon','elyndra','Coastal longbolt balanced for precise play.','Votive Sundial','chandra','Deliberate stronger-impact role with slower game cadence.'],
     ['Reach Starfield','kharuun','Balanced expedition longbolt role.','Glassmere Vesper','habes','Higher single impact trades slower, warmer game cadence.'],
     ['Jade Farwatch','habes','Senior consortium-pattern balanced longbolt role.','Reef Eventide','elyndra','A high-tier stronger-impact role with a slower, warmer trade-off.']]],
];
const roman = ['I','II','III','IV'];
const VENDORS = Object.fromEntries(WORLDS.map(([origin,place,manufacturer,vendor])=>[origin,{place,manufacturer,vendor}]));
const WEAPON_LEVELS=[1,5,10,16], WEAPON_VALUES=[160,490,1150,2650];
const GEAR_MARKS=['standard','professional','advanced','masterwork'];
export const GROUND_GEAR = [];
for (const [family,slot,label,levels] of GUN_FAMILIES) {
  for (const [i,row] of levels.entries()) {
    for (const [j,variant] of ['balanced','specialist'].entries()) {
      const tier=i+1,[name,origin,desc]=row.slice(j*3,j*3+3);
      const {manufacturer,vendor}=VENDORS[origin];
      // Some regional specialist patterns cost more, but rarity and manufacturing
      // quality deliberately vary within a tier and never select the combat profile.
      const quality=GEAR_MARKS[Math.min(3,i+(variant==='specialist'&&i<2?1:0))];
      const rarity=variant==='specialist'?[1,1,3,4][i]:[0,1,2,3][i];
      const req={level:WEAPON_LEVELS[i]+(variant==='specialist'&&i>0?1:0)};
      if(tier===4&&variant==='specialist')req.faction=['traders',8];
      GROUND_GEAR.push(gear('ground_'+family+'_t'+tier+'_'+variant,slot,rarity,WEAPON_VALUES[i]+j*[55,100,200,400][i],name+' — '+label+' '+roman[i],{},{
        origin,manufacturer,quality,vendor,acquisition:'merchant',weapon:{family,tier,variant},req,tags:['outfitter'],
        desc:desc+' '+label+' tier '+roman[i]+'. '+(variant==='balanced'?'Balanced profile.':'Specialist profile with a deliberate trade-off.')
      }));
    }
  }
}
// Fill meaningful gaps rather than making another copy of every regional suit.
// These are ordinary apparel/accessory pieces using existing real stat effects.
// A hand-held nonweapon tool remains in mainhand; it can coexist with the four
// weapon slots. Hush relics remain hidden before their established revelation.
const FIELD_EQUIPMENT = [
  ['relay_meter','mainhand','Veyra relay meter','veyra','standard',0,110,1,{scanRange:18},'Hand-held survey aid for concealed ordinary cargo. Does not expose protected discoveries.'],
  ['tide_scope','mainhand','Crownwater tide scope','elyndra','professional',1,280,5,{scanRange:32,dashCooldown:.035},'More survey reach, at the cost of slower recovery between dashes.'],
  ['civic_reader','mainhand','Votive civic reader','chandra','advanced',2,620,10,{scanRange:48,focusMax:3,dashCooldown:.05},'Longer ordinary cargo surveys and a little reserve focus; cumbersome on the move.'],
  ['quiet_chart','mainhand','Glassmere still chart','habes','masterwork',3,1480,16,{scanRange:60,focusRegen:.6,dashCooldown:.07},'A masterwork survey instrument, useful on a deliberate expedition rather than a hurried retreat.'],
  ['field_hood','head','Reach wind hood','kharuun','masterwork',3,1290,13,{hpMax:9,gunSpread:-.07,focusRegen:-.2},'Weatherproof field hood with a small health and steadiness benefit; heavy around the ears.'],
  ['deck_gloves','hands','Halden deck gloves','veyra','advanced',3,1190,12,{hpMax:7,heatCool:.045,focusMax:-2},'Protective work gloves give up a little focus for practical comfort.'],
  ['reef_treads','boots','Coral walk treads','elyndra','masterwork',3,1320,14,{packClimb:.8,packTime:.1,dashCooldown:.04},'Better boost-pack traversal, but heavier on foot.'],
  ['garden_trousers','legs','Votive garden trousers','chandra','masterwork',3,1180,12,{dmgTaken:-.045,packTime:.065,hpMax:-2},'Reinforced clothing for uneven paths with a modest traversal benefit.'],
  ['jade_satchel','back','Jade relief satchel','habes','masterwork',3,1420,14,{hpRegen:2,focusMax:4,dashCooldown:.05},'Relief equipment helps recovery, but the padded pack slows repeated dashes.'],
  ['work_guard','offhand','Reach service guard','kharuun','standard',0,92,1,{dmgTaken:-.015},'Simple practical bracer for new travelers.'],
  ['water_bracer','offhand','Coastal water bracer','elyndra','masterwork',3,1350,13,{dmgTaken:-.06,focusCost:.04},'A protective coastal bracer that makes sustained focus a little more demanding.'],
  ['foundry_lens','visor','Foundry survey visor','veyra','masterwork',3,1370,13,{scanRange:27,gunSpread:-.08,focusRegen:-.2},'Survey visibility and steadiness, with a small focus-recovery cost.'],
  ['terrace_pendant','neck','Terrace keeper pendant','habes','masterwork',3,1400,14,{hpRegen:2.6,focusMax:3},'A restorative travel ornament from the terraces.'],
  ['ceramic_mark','ring','Votive kiln mark','chandra','masterwork',3,1220,13,{focusMax:7,hpMax:4},'A finely finished civic craft mark carried by traveling artisans.'],
  ['salt_scanner','utility','Reach route scanner','kharuun','professional',1,310,5,{scanRange:56},'An intermediate survey scanner for ordinary cargo.'],
  ['reef_scanner','utility','Crownwater route scanner','elyndra','masterwork',3,1500,16,{scanRange:82,dashCooldown:.045},'A long-range ordinary cargo scanner; cannot reveal protected discoveries.'],
  ['still_seal','relic','Votive still seal','chandra','advanced',2,680,9,{focusRegen:.7,senseRange:5,hpMax:-2},'A contemporary object of reflection; reveals no ancient secrets.','hush'],
  ['tide_seal','relic','Glassmere tide seal','habes','masterwork',3,1590,15,{focusRegen:.9,senseRange:7,hpMax:-4},'A masterwork contemporary reflection piece, with no claim about suppressed history.','hush'],
  ['travel_charm','charm','Reach journey marker','kharuun','professional',1,320,5,{lootMul:.07,hpMax:4},'A small memento for long salvage journeys.'],
  ['rescue_harness','rig','Crownwater relief harness','elyndra','masterwork',3,1480,14,{holdCap:4,boostTime:-.06},'Extra ship hold space for relief cargo, at a small boost-duration cost.'],
];
for(const [id,slot,name,origin,quality,rarity,value,level,fx,desc,flag] of FIELD_EQUIPMENT){
  const {manufacturer,vendor}=VENDORS[origin];
  GROUND_GEAR.push(gear('ground_gear_'+id,slot,rarity,value,name,fx,{
    origin,manufacturer,quality,visual:{origin,variant:rarity%3},vendor,acquisition:'merchant',req:{level,...(flag&&{flag})},
    tags:[slot==='relic'?'artifact':'outfitter'],desc
  }));
}
export const REGIONAL_STOCK = new Map();
for(const it of [...EXPANDED_GEAR,...EXPANDED_CONSUMABLES,...GROUND_GEAR,...UTILITY_PROGRESSION_GEAR]){
  if(!REGIONAL_STOCK.has(it.vendor))REGIONAL_STOCK.set(it.vendor,[]);
  REGIONAL_STOCK.get(it.vendor).push([it.id,it.slot?1:4,...(it.req?[it.weapon&&it.req.faction?{...it.req,rep:it.req.faction}:it.req]:[])]);
}
