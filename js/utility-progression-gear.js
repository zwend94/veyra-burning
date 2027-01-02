// Original practical utility equipment, separate from weapon tier/rarity.
// These are ordinary passive equipment bonuses through existing RPG stats;
// no new action, unlock, quest, visitor or parallel slot system.
const entry=(id,slot,name,origin,manufacturer,vendor,rarity,quality,value,level,fx,desc,tags)=>({
  id,slot,name,origin,manufacturer,vendor,rarity,quality,value,req:{level},fx,desc,tags,
  drop:false,acquisition:'merchant',visual:{origin,variant:rarity%3}
});
export const UTILITY_PROGRESSION_GEAR=[
  entry('utility_gear_cargo_strap','rig','Halden cargo strap','veyra','Foundry workshops','odessa',0,'standard',95,1,
    {holdCap:1,boostTime:-.01},'A basic civilian cargo restraint: one additional hold unit, with a tiny reduction in boost duration.',['mechanic','orbital']),
  entry('utility_gear_sorting_tool','mainhand','Reach sorting tool','kharuun','Reach field workshops','reach_market',0,'standard',120,1,
    {lootMul:.06,dashCooldown:.025},'Helps sort ordinary salvage at the cost of slightly slower dash recovery. Does not reveal concealed cargo.',['outfitter']),
  entry('utility_gear_lift_calibrator','mainhand','Crownwater lift calibrator','elyndra','Coastal craft guilds','crownwater-stores',1,'professional',415,7,
    {packTime:.075,packClimb:.4,hpMax:-3},'An expedition tool that improves boost-pack traversal but adds weight.',['outfitter']),
  entry('utility_gear_relief_kit','mainhand','Glassmere relief kit','habes','Glassmere Atelier','habes-glassmere-stores',3,'masterwork',1390,14,
    {hpRegen:1.6,hpMax:6,packTime:-.04},'A deliberate field-care kit for slower humanitarian journeys. Improves ordinary recovery and health with a small traversal cost.',['medical','outfitter']),
];
