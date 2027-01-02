// Wayfarer's Codex: a read-only, on-demand player guide. Existing journal
// discoveries, mission journal and vehicle/merchant catalogues remain authoritative.
// No scene loading, save mutation, UI, network, or persistent search index.
import { CODEX } from './journal.js';
import { CAPITAL_HULLS } from './capital-catalog.js';
import { CAPITAL_AVAILABLE, CAPITAL_REQUIRES, CAPITAL_RECRUITS, CAPITAL_ROLES } from './capital-state.js';
import { CAPITAL_MODULES, COMMAND_TIERS, FIGHTER_ORDERS } from './capital-command.js';
import { TIER_FLIGHT, TIER_GROUND } from './vehicle-tiers.js';
import { STARFIGHTERS } from './starfighter-catalog.js';
import { MODS, SLOTS as SHIP_SLOTS } from './fleet.js';
import './transport-catalog.js';
import { transportEntries, transportEconomy } from './transport.js';
import { facilityAccess, SPINDLE_ACCESS_KEY, worldAccessTargets, worldAccessDecision } from './access.js';
import { CONSUMABLES, GEAR, PARTS, VALUABLES, OUTFITS } from './catalog.js';
import { DISCIPLINES } from './hush-disciplines.js';
import { BLADE_FORMS, BLADE_COLORS } from './stillblade-forms.js';
import { BOOKS, kindOf } from './saga-books.js';
import { bookState, finished, isOpen } from './saga-state.js';
import { FIELD_STUDIES } from './wildlife-studies.js';
import { SPECIES } from './planetary-wildlife-data.js';
import { normalizeSearch } from './destination-search.js';

const CATEGORIES=Object.freeze([
 ['all','All entries'],['getting-started','Getting started'],['controls','Controls'],['travel','Travel and navigation'],['combat','Combat'],['progression','RPG and progression'],['missions','Campaigns and missions'],['activities','Activities and exploration'],['commerce','Merchants and credits'],['vehicles','Vehicles'],['fleet','Capital ships and fleets'],['equipment','Equipment and fitting'],['hush','The Hush and Stillblade'],['places','Places'],['people','People'],['factions','Factions'],['creatures','Wildlife'],
].map(([id,label])=>Object.freeze({id,label})));
export const codexCategories=()=>CATEGORIES.map(c=>({...c}));
const labels=Object.fromEntries(CATEGORIES.map(c=>[c.id,c.label]));
const cap=s=>s[0]?.toUpperCase()+s.slice(1);
const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const arr=v=>Array.isArray(v)?v:[];
const text=v=>typeof v==='string'?v:'';
const strings=v=>arr(v).filter(v=>typeof v==='string'&&v);
const own=(o,k)=>plain(o)&&Object.hasOwn(o,k)?o[k]:undefined;
const money=n=>Number.isFinite(n)?`${n.toLocaleString('en-US')} credits`:'';
const req=(flag,message)=>({flag,message});
const place=(zone,id,label)=>Object.freeze({zone,id,label});
// These are published map destinations only. No raw coordinates, secret
// interior, generic name-to-ID guess or remote flight is authorized here.
const P=Object.freeze({
 halden:place('city','halden','Halden Terrace'),glass:place('city','glass','Glass Market'),canopy:place('city','canopy','Canopy Gardens'),sump:place('city','sump','The Sump'),footings:place('city','braxton-golf',"Braxton's Mini Golf"),concord:place('city','concord','Concord of Measures'),anchorage:place('city','anchorage','The Anchorage'),collegium:place('city','collegium','Orrery Collegium'),legation:place('city','legation','Legation Terraces'),keelside:place('city','keelside','Keelside'),pier:place('city','pier','Lantern Pier'),foundry:place('city','foundry','Ember Foundry'),
 cinder:place('space','cinder','Cinder Dock'),zenith:place('space','zenith','The Zenith Exchange'),patience:place('space','patience','Long Patience'),belt:place('space','belt','Karrow Belt'),
 ashwater:place('kharuun','ashwater','Ashwater'),wells:place('kharuun','wells','Verdant Wells'),mast:place('kharuun','mast','Condenser Mast'),reach:place('kharuun','reach','Forgotten Reach'),redscar:place('kharuun','redscar','Redscar Canyon'),irongrave:place('kharuun','irongrave','Irongrave'),dry:place('kharuun-orbit','dry-measure','Dry Measure'),copper:place('kharuun-orbit','copper-ledger','Copper Ledger'),
 crownwater:place('elyndra','crownwater','Crownwater'),shattered:place('elyndra','shattered-coast','Shattered Coast'),openwater:place('elyndra-orbit','open-water-station','Open Water Observatory'),chart:place('elyndra-orbit','chart-assembly','Chart Assembly'),
 votive:place('chandra','chandra-votive','Votive Capital'),orchard:place('chandra','chandra-orchard','Orchard Rise'),sevenbridge:place('chandra','chandra-sevenbridge','Sevenbridge'),parallax:place('chandra-orbit','chandra-parallax','Parallax Station'),
 glassmere:place('habes','glassmere','Glassmere'),silverfall:place('habes','silverfall','Silverfall Retreat'),marrowlight:place('habes-orbit','marrowlight-exchange','Marrowlight Exchange'),
});
const publicByKey=new Map(Object.values(P).map(r=>[r.zone+'/'+r.id,r]));
const validKey=v=>typeof v==='string'&&/^[a-z][a-z0-9_-]*$/i.test(v)&&v.length<120;
const localRoute=(zone,id,c)=>{
 if(!validKey(zone)||!validKey(id))return null;
 const known=publicByKey.get(zone+'/'+id);
 const rows=arr(c.places).filter(r=>r?.id===id&&r.zone===zone);
 if(rows.length){const r=rows[0];if(rows.length!==1||!r.name||r.hidden||r.secret||r.under||r.remote||r.locked||r.access)return null;return place(zone,id,r.name);}
 return known?{...known}:null;
};
const at=(p,c)=>p?localRoute(p.zone,p.id,c):null;
const facilities=(f,c)=>strings(f).map(s=>s.split('/')).filter(a=>a.length===2).map(([zone,id])=>localRoute(zone,id,c)).filter(Boolean);
const bestRoute=(rows,c)=>rows.find(r=>r.zone===c.zone)||rows[0]||null;
const controls=(keys,touch)=>['Desktop: '+keys,'Touch: '+touch];
const MOVE=controls('W/A/S/D and mouse; E to interact; Shift to sprint; Space to jump.','Left thumbstick and look area; tap the displayed action, Boost and Up as offered.');
const FLY=controls('W/S throttle; mouse steer; Space rise; C descend; Shift boost; E to land/board.','Speed slider; stick/look to steer; Up/Down; Boost; Land/Board when prompted.');
const MAP=controls('M opens chart; select an available destination; J starts skip drive when in range and eligible.','Map → destination; Skip when available; follow the marker.');
const INTERACT=controls('E when the named interaction appears.','Tap the named action prompt.');
const MENU=controls('Esc or P → menu; M map; I character/inventory.','Pause, Map and Character buttons.');
const HELM=controls('E take/leave helm; W/A/S/D steer; X changes axes; arrows pitch/roll; Space all stop; V view; M Navigation.','Use helm stick, throttle/axis mode, View, Navigation, All stop and Leave the wheel buttons.');
const FIRE=controls('Left click or Ctrl to fire; R or Tab targets; Q launches a locked small-craft missile.','Fire, Target and Missile buttons; drag Fire or look to aim.');
const FLEET_FIRE=controls('Left click primary; right click secondary; Q cycles installed ordnance; R selects target; 2 Broadside; G fighters; 9 fleet orders.','Primary, Fire secondary, secondary selector, Target, Broadside, Fighters and Fleet buttons.');
const G=(id,category,title,summary,opts={})=>Object.freeze({id:'guide:'+id,category,title,summary,...opts});
// A concise how-to for each current system; exact data-backed catalogue rows
// below fill individual equipment, vehicles, stores, missions and discoveries.
const GUIDES=Object.freeze([
 G('start','getting-started','Your first journey','Finish The Uncounted Run tutorial. Back on Halden Terrace, talk to Odessa in her workshop, board the Kestrel and follow the named delivery/objective markers. Liberation of Veyra is the recommended opening campaign: after the delivery, follow Brannik and Tamsin at the Broken Compass. The Convergence is a separate later campaign; choose it deliberately when ready.',{route:P.halden,controls:MOVE,related:['guide:legacy-story','guide:flight','guide:quest-journal','guide:world-access','guide:convergence'],tags:'tutorial onboarding new player workshop beginner'}),
 G('codex','getting-started','Using the Wayfarer’s Codex','Browse categories or search by feature, person, ship, activity or destination. A local public destination may offer a waypoint. Undiscovered lore stays sealed until the original journal discovery is earned; an entry never grants access or awards.',{controls:MENU,tags:'encyclopedia help guide tutorial search waypoint'}),
 G('world-access','getting-started','World Access: play at your own pace',`Open World is the default for new and existing saves. Settings → Gameplay → World Access also offers optional Campaign Progression and Developer Override. These modes affect only connected access controls, not every mission or destination. Ownership, safe travel, valid mission state, equipment requirements and actual released content still apply. Changing access modes never completes a mission or grants a reward.`,{controls:MENU,related:['guide:zenith','guide:legacy-story','guide:quest-journal'],tags:'open world access campaign progression developer override settings narrative gates restrictions unlock safety'}),
 G('save','getting-started','Save, Continue and recovery','Use the existing save slots and Continue. Completed jobs, ownership, purchases, discoveries and major choices are stored by their original systems. Reloading does not grant a second payment. Keep a separate slot before experimenting.',{controls:MENU,tags:'save load restore persistence respawn checkpoint'}),
 G('movement','controls','Walking, interacting and camera','Move, look and follow the on-screen interaction prompt; doors, people and vehicle seats advertise their actual action. The map shows public routes; use the view control to change supported camera perspectives.',{controls:MOVE,tags:'walk run jump door entrance exit npc talk controls keyboard mobile'}),
 G('inventory-controls','controls','Character, inventory and quick-use','Open Character to inspect equipment, skills, inventory and active effects. Equip compatible slots and keep consumables on hand. The quick-use buttons use the selected quick item; do not confuse them with flight controls.',{controls:controls('I Character; B quick use; 5 and 6 additional quick slots.','Character menu and visible quick-use buttons.'),tags:'medkit stim health inventory equipment quickbar'}),
 G('flight','travel','Small-craft flight and landing','Board your parked craft at an accessible pad. Rise, steer and use throttle or boost; slow and descend near an eligible pad, then use the Land/Set down prompt. Not all craft are space-capable.',{route:P.halden,controls:FLY,tags:'spaceship fighter flying landing atmospheric descent takeoff dock pitch yaw'}),
 G('orbit','travel','Orbit, atmosphere and interplanetary skip drive','Climb beyond atmosphere in a space-capable craft. Open the orbital chart and select another registered world, then use Skip; approach the destination world to descend, and land on its accessible pad. Not every station is a dockable destination.',{gate:req('orbit','Complete the early orbital flight unlock.'),route:P.anchorage,controls:MAP,tags:'hyperspace hyperspeed warp fast travel planet surface orbit skip drive'}),
 G('orbit-docking','travel','Dock at orbital stations','Approach a public station and use its docking/landing prompt once eligible. Walk its services and hangar, then depart aboard your parked craft. Cinder Dock and the Zenith Exchange are Veyra orbital hubs.',{gate:req('orbit','Complete the early orbital flight unlock.'),route:P.cinder,controls:FLY,tags:'space station dock hangar arrival departure orbit'}),
 G('zenith','travel','Zenith Exchange and its lifts','Use the orbital public hangar or the Anchorage passenger cabin. The cabin follows World Access and checks ordinary travel safety; a safe cabin return remains available if you change modes while on board. Zenith Express lifts connect public decks and return you to the hangar; your craft stays parked in its original berth.',{worldAccessFeature:SPINDLE_ACCESS_KEY,route:P.zenith,controls:INTERACT,tags:'zenith station spindle lift express arrival deck shopping crown grand concourse'}),
 G('city-rides','travel','Taxi, lifts, stairs and public transit','Use public metro stops, accessible lifts and signed routes. Hail available air taxis instead of assuming every civilian prop can be driven. Metro and passenger services follow their existing stop-to-stop access rules.',{route:P.anchorage,controls:controls('H to call the available transport; E to board/interact; M to chart local routes.','Call/Board action and Map; choose an available stop.'),tags:'metro taxi train subway elevator public transport cab city vertical'}),
 G('surface-vehicles','vehicles','Local ground vehicles and rentals','Use the nearby named vehicle interaction, rental or purchase counter. Park before leaving, and use the dealer’s recall where supported. A surface-only rover or district speeder cannot skip to another planet.',{route:P.ashwater,controls:controls('W/S throttle; A/D steer; Shift boost; E get out.','Stick steer/throttle; Boost; Get out/board prompt.'),tags:'drive speeder vehicle rent borrow commandeer rover parking purchase'}),
 G('ship-purchase','vehicles','Buy and change spacecraft','Speak with Cassius at Glass Market or visit an orbital shipyard. Browse the craft actually listed at that facility, purchase if eligible and choose the active hull in Hangar/Fleet. Ownership does not turn decorations or NPC craft into player ships.',{route:P.glass,controls:INTERACT,tags:'buy ship hangar dealer starfighter purchase garage fleet price'}),
 G('small-combat','combat','Small-craft combat and missile lock','Use the target reticle and target selection to identify enemies. Fire installed guns and wait for a valid missile lock before launch. Take evasive action, watch shields, heat and stores, then dock or repair if needed.',{controls:FIRE,tags:'shoot aim lock reticle projectile gun laser primary secondary missile fighter evade barrel roll'}),
 G('foot-combat','combat','On-foot combat and ranged weapons','Use equipped weapons, aim, fire, dodge and take cover. Select weapon slots; use pulse charges and healing items only when available. A different key binding may be selected for keyboard aim.',{controls:controls('Left click/Ctrl fire; right click or configured Aim key (default U) aim; 1–4 select weapons; Shift dodge/sprint; G pulse charge.','Fire, Aim, weapon controls, Boost/dodge and Charge as offered.'),tags:'blaster grenade melee aim aim key pistol scattergun longbolt weapon heal dodge'}),
 G('wanted','combat','Wanted levels and hostile factions','Unlawful actions or attacks on neutral people raise local heat. Break line of sight, avoid pursuit and use legitimate recovery/bribery options when offered. Faction hostility can affect whether a merchant deals with you.',{controls:MENU,tags:'police dominion heat wanted crime pursuit hostile reputation'}),
 G('progression','progression','XP, levels and skill trees','Earn experience through ordinary jobs, campaigns and achievements. Character shows available points, ranks, prerequisites and equipment. Invest in Blade, Hush, Gunhand or Pilot; Hush/Stillblade trees depend on narrative unlocks.',{controls:MENU,tags:'rpg skills level xp talent trees specialization perks'}),
 G('gear','equipment','Gear slots, outfits and loadouts','Use Character to inspect gear, sort the inventory and equip valid slots. Merchants, jobs and crafting supply different gear; compare effects and satisfy the stated level or story requirements before equipping.',{controls:MENU,tags:'armor armour outfit clothing weapon equipment helmet boots slots inventory loot'}),
 G('craft','equipment','Crafting and workbenches','At a merchant with Craft service, read the recipe, component costs and prerequisites. Use salvage or purchased components to make the item; the real transaction consumes only the listed materials and preserves the result in inventory.',{route:P.halden,controls:INTERACT,tags:'crafting recipes workshop dismantle salvage upgrade workbench crafting materials Odessa'}),
 G('ship-fitting','equipment','Ship fitting and appearance','Open a Hangar/Fitting service. Select your owned ship, choose compatible guns, engine, armor, shield, reactor, sensors, skip drive or utility slot, and purchase/fix eligible modules. Paint and patterns are separate from flight statistics.',{route:P.cinder,controls:INTERACT,tags:'ship upgrade modules custom fittings shipyard paint livery hull shield engine scanner'}),
 G('hush','hush','The Hush: awakening and powers','The Hush awakens through the early story, not from reading this guide. After unlocking it, use the power selector and cast your learned discipline. Push and pull have direct foot controls; ability ranks and focus are in Character.',{gate:req('hush','Follow the campaign through the Hush awakening.'),route:P.canopy,controls:controls('F push; R pull; Z power selector; T cast when learned.','Power selector, Cast, Push/Pull controls appear when learned.'),tags:'force powers magic telekinesis push pull focus awakening abilities'}),
 G('stillblade','hush','Stillblade forms and colors','Earn the Stillblade through the story first. Equip its form/frame in Character or the workshop options; the game’s form rank, mastery and color choices remain separate. Use melee guard and timed attacks to deflect and counter.',{gate:req('blade','Earn the Stillblade in the campaign.'),route:P.halden,controls:controls('Select the Stillblade weapon slot; left click attack, hold Aim to guard.','Select the Stillblade; Fire to strike and Aim to guard.'),tags:'lightsaber blade light sword duel saber customization color frame mastery'}),
 G('standing','progression','Factions, relationships and standing','Choices, jobs and conversations affect faction standing, personal relationships and local prices. Character/Journal report the current state; a repeated conversation is not always a new reputation reward.',{controls:MENU,tags:'reputation faction alignment calm fury relationship companion rank'}),
 G('companions','progression','Recruit and command companions','Earn an Ally relationship and satisfy the character’s story requirement. Talk to Tamsin at the Broken Compass, Deke on Long Patience, or Keeper Ilse at the Tacet House. A single active field companion can follow, wait, or support you; they can recover after falling.',{route:P.halden,controls:INTERACT,tags:'partner companion recruit followers ally Tamsin Deke Ilse wait guard escort'}),
 G('owned-homes','progression','Residences, secure stash and rest','Use an available residence or safehouse purchase/lease prompt, then its amenities to rest, use storage and change wardrobe. Ownership and lawful access are preserved separately from ship ownership.',{route:P.zenith,controls:INTERACT,tags:'housing apartment property house safehouse home bed rest locker wardrobe owned storage stash'}),
 G('capital-buy','fleet','Buy a walkable capital ship','At an orbital public shipyard choose Shipyard, not the small-craft Fleet list. Fifteen hulls span corvette to dreadnought; larger tiers have ownership prerequisites and the yard shows the price. Deploy the owned hull in the orbit where it is stored.',{gate:req('orbit','Complete the early orbital flight unlock.'),route:P.zenith,controls:INTERACT,tags:'capital ship purchase corvette frigate cruiser battlecruiser carrier dreadnought flagship shipyard fleet'}),
 G('capital-helm','fleet','Captain’s chair and capital helm','Dock at your deployed capital ship, walk to the bridge, and use the captain’s helm. The bridge, outside and tactical views share the same ship. Plot navigation, steer, stop or leave the wheel; take care to clear surrounding hulls.',{needsCapital:true,route:P.zenith,controls:HELM,tags:'take helm captain chair bridge pilot view chase tactical navigation pitch yaw roll capital ship'}),
 G('capital-combat','fleet','Capital ship combat in every view','While at the wheel, select a target and use the shared battle panel. Fire only installed primary/secondary/broadside systems; ordnance, stores, cooldowns, lock and fleet orders persist when switching views. A ship without a particular installed mount cannot use it.',{needsCapital:true,controls:FLEET_FIRE,tags:'fleet battle lock target targeting ion missile proton torpedo broadside reticle combat bridge external tactical'}),
 G('capital-wings','fleet','Assign fighters and launch squadrons','The owned-fighter Squadron sheet assigns compatible existing craft to available hangar cradles. Buy or transfer vessels at the yard; use Fleet orders to launch, patrol, escort, attack, recall or recover surviving craft. Tier and hangar modules govern capacity.',{needsCapital:true,route:P.zenith,controls:controls('9 Fleet orders; G launches/recalls fighters while helming.','Fleet and Fighters buttons; Squadron sheet at the yard.'),tags:'fighter deployment starfighters purchase owned fighter escort hangar launch recall fighter capacity'}),
 G('capital-escorts','fleet','Commission owned capital ships as escorts','Deploy a flagship that supports lower-tier escorts. Use Fleet formation/commissioning at a public yard to assign an eligible existing owned hull instead of purchasing it twice; give orders from the helm and check actual tier capacity and damage.',{needsCapital:true,route:P.cinder,controls:controls('9 opens the fleet order sheet at the helm.','Fleet button; formation and order choices.'),tags:'escort owned corvette frigate cruiser commission formation fleet orders battles'}),
 G('capital-service','fleet','Capital services, crew, stores and modules','Public shipyards fit eligible hull modules, recruit crew and restore supplies/repairs. Owned ship interiors contain actual accessible rooms, storage and services; some need assigned crew and upkeep. Check the current hull and yard requirements.',{needsCapital:true,route:P.zenith,controls:INTERACT,tags:'shipyard modules fleet fuel repair engineering quarters crew hire medic medbay hangar livery cargo'}),
 G('quest-journal','missions','Missions, objectives and campaign journal','Pause → Missions shows Active, Available and Completed with actual giver, destination and steps. Map → Missions points to the active objective; follow the HUD objective marker and return to the named giver for settlement.',{controls:MENU,tags:'mission quest objectives campaign journal map tracker diamond waypoint side quest'}),
 G('convergence','missions','The Convergence','This separate later campaign can be deliberately chosen from Odessa’s conversation at Halden after the essential tutorial. Ask about the opposite of a delivery to begin the missing relief ship investigation. Follow its actual objectives across the five worlds and its public hearings; choices are remembered. Liberation of Veyra comes first in the recommended chronology, not as an imposed completion lock.',{minStory:1,route:P.halden,controls:INTERACT,related:['guide:legacy-story','guide:quest-journal','guide:world-access'],tags:'later campaign refugee convoy new hope Odessa relief ship investigation'}),
 G('legacy-story','missions','Liberation of Veyra: opening campaign','Begin with Odessa’s Kestrel delivery to Marsh in Canopy Gardens. Return to Brannik at Halden’s Broken Compass, speak to Tamsin in the back booth and decide whether to join the Kindling. Follow the actual objectives to Long Patience, report to Commander Varro, then meet Deke for First Blood’s refugee escort. Existing Veyra chapters continue through their original givers and journal markers; the wider Liberation campaign is being developed incrementally. To watch a chapter scene again, return to its speaker and choose Review Liberation story scenes. Replaying a scene preserves your current mission progress.',{route:P.halden,controls:INTERACT,related:['guide:start','guide:quest-journal','guide:flight','guide:world-access','guide:convergence'],tags:'Liberation of Veyra opening Act I Broken Compass Brannik Tamsin Kindling Break Atmosphere Long Patience Varro First Blood Deke refugee escort city beneath Iron Meridian'}),
 G('dry-line','missions','The Dry Line: Kharuun campaign','Talk to Warden Hadda Roun by Ashwater’s well. The local water dispute leads to Juno, the Broken Back and Condenser Mast. Read and decide the meter account, then report through the existing campaign; further regional stories use the same local journal.',{route:P.ashwater,controls:INTERACT,tags:'Kharuun desert Hadda water campaign Dry Line Irongrave ledger Thirsting World'}),
 G('waterline','missions','Hold the Waterline: connected fleet operation','After finishing Kharuun’s initial water campaign, speak with Warden Hadda Roun or read the Waterline dispatch from your owned capital bridge in Kharuun orbit. The existing pilot/flagship/ground routes link orbital, air and ground objectives, Titan relief delivery and a final receipt. Use the active operation’s directions.',{route:P.ashwater,gate:{path:['kharuun','step'],min:5,message:'Complete the initial Kharuun campaign (The Dry Line).'},controls:INTERACT,tags:'grand battle blockade ground operation fleet air support Titan Hadda orbital objective'}),
 G('elyndra-story','missions','Elyndra: the Open Measure','At Crownwater’s public court, speak with Keeper Sere Iral to begin the observation charter. Travel to named island research sites, read records and report through the actual local campaign.',{route:P.crownwater,controls:INTERACT,tags:'Elyndra ocean volcanic Crownwater survey academic campaign'}),
 G('chandra-story','missions','Chandra: civic campaign','Visit Votive Capital’s Assembly of Tables and follow the local civic hearing, records, public services and liaison objectives. Orchard Rise, Lakecrest and Sevenbridge provide distinct additional work.',{route:P.votive,controls:INTERACT,tags:'Chandra republic Votive civic hearing sevenbridge northern woods campaign'}),
 G('habes-story','missions','Habes: the court and orbital Consortium','Begin in Glassmere’s public court; follow the court records, petition and house choices through the local campaign. Marrowlight Exchange offers separate orbital services and public passage work. Available choices appear in the journal and named NPC dialogue.',{route:P.glassmere,controls:INTERACT,tags:'Habes Crown Consortium court royal Aulren Tessivar Marrowlight campaign diplomacy'}),
 G('jobs','activities','Repeatable contracts and practical work','Ledger at Halden offers ordinary work. Additional named givers and boards offer cargo, passenger runs, bounty, salvage, races, rescues, orbital contracts and local activities. Choose a listed job and follow its own objective and payment conditions.',{route:P.halden,controls:INTERACT,tags:'jobs missions contracts bounty cargo passenger salvage credits work repeatable Ledger'}),
 G('local-veyra','activities','The Concord round','Start at a public route stop in the Concord neighborhoods. Deliver to the marked sequence of doors on foot or using legitimate transport; timing and daily work affect rewards and goodwill.',{route:P.concord,controls:INTERACT,tags:'Veyra local work courier delivery timed jobs reputation'}),
 G('local-kharuun','activities','The water round','At Ashwater or Verdant Wells, fill your supply and carry water to the named town tanks. Supplies diminish while travelling; thirsty tanks pay more. The boards report remaining capacity and you can return for later rounds.',{route:P.ashwater,controls:INTERACT,tags:'water jobs pump local work tanks delivery Kharuun'}),
 G('local-elyndra','activities','Reef tending','Visit the reef beds at Shattered Coast. Read the condition shown for each bed and choose the matching care. Progress and rewards are governed by the existing day and observation state.',{route:P.shattered,controls:INTERACT,tags:'Elyndra reef gardening conservation local activities'}),
 G('local-chandra','activities','The open petition','Visit the public Votive petition stand. Read the case, distinguish evidence from hearsay and choose an appropriate answer. Daily results affect trust.',{route:P.votive,controls:INTERACT,tags:'Chandra court petition judging daily local work'}),
 G('local-habes','activities','The court season','Visit the Glassmere court table to review its daily house work. Balance the competing houses and existing favors; the record carries forward across visits.',{route:P.glassmere,controls:INTERACT,tags:'Habes court house daily local work factions prestige'}),
 G('wildlife','activities','Observe wildlife and report surveys','Approach an animal without disturbing it, hold the observation prompt from a safe position and record its earned journal entry. Find the four regional survey boards, record their required species and report the evidence; one-time survey rewards are not duplicated.',{route:P.ashwater,controls:INTERACT,tags:'animals nature wildlife study species conservation habitat exploration observation survey'}),
 G('minigolf','activities','Braxton’s Mini Golf','Travel down to the Footings square and speak with Braxton. Play the nine-hole course; completed rounds record a scorecard and personal best. Use the actual golf sheet controls.',{route:P.footings,controls:INTERACT,tags:'golf mini golf sports Footings Braxton game recreation nine holes'}),
 G('saltwind','activities','Saltwind Circuit pod racing','Speak to Ressa Venn at the Broken Compass on Halden. Board the charter to Kharuun’s circuit, select a rental and use the race controls; club heats and results have their own records. Your campaign ship is not moved.',{route:P.halden,controls:INTERACT,tags:'pod race racing salt canyon charter racer Ressa Venn motorsports competitive'}),
 G('sky-races','activities','Sky races and piloting trials','Ask Jinx at Glass Market for available racing work. Follow gates and the timed course in your own craft; improve driving/flight skills and return to the marshal according to the actual race objective.',{route:P.glass,controls:FLY,tags:'races trials flying racing Jinx records'}),
 G('undertow','activities','Undertow and local leisure','Ask the Zenith steward for Undertow or visit a supported local venue. Existing leisure games and rivals use their own sheets, stakes, and saved results.',{route:P.zenith,controls:INTERACT,tags:'cards game gambling leisure tavern Undertow casino dice Fennimore'}),
 G('trade','commerce','Commerce, buying, selling and commodities','Talk to a merchant, browse its catalogue and select quantities. The actual shop controls stock, reputation, barter, service and price; trade commodities through listed markets and compare prices in the relevant worlds.',{route:P.glass,controls:INTERACT,tags:'buy sell money vendor store trading economy market goods cargo food repairs faction pricing'}),
 G('starting-credits','commerce','Starting credits after the tutorial','In Settings → Gameplay, change Starting Credits to a nonnegative whole number, or reset to the 10,000,000 default. A new ordinary campaign receives the amount once when the Halden tutorial chapter completes, separately from its normal reward. Older saves and fleet playtest banks are unaffected; later settings changes do not repay it.',{tags:'starting money new game tutorial credits settings funding'}),
 G('fund-odessa','commerce','One million credits: Odessa','The ordinary-save playtest funding choice is offered by Odessa in her Halden workshop once per eligibility. Claim 1,000,000 credits. To re-enable it, use the Arrival Provisions choice at Zenith; this does not create a second automatic grant.',{route:P.halden,fund:'playtestFunding',controls:INTERACT,tags:'money credits test funding million grant reset Odessa playtest'}),
 G('fund-marsh','commerce','Ten million credits: Marsh','The ordinary-save fleet funding choice is offered by Marsh at Canopy Gardens once per eligibility. Claim 10,000,000 credits. Reset the grant eligibility at Zenith’s Arrival Provisions; the isolated fleet playtest bank is separate.',{route:P.canopy,fund:'playtestFleetFunding',controls:INTERACT,tags:'money credits ten million 10m ten million fleet grant reset Marsh playtest'}),
 G('fund-reset','commerce','Reset funding at Zenith Arrival Provisions','At the Zenith arrival clerk/Arrival Provisions counter, select the playtest funding reset for the corresponding giver, then return to Odessa or Marsh to claim again. Ordinary saves only; no credits are granted merely by resetting eligibility.',{route:P.zenith,ordinary:true,controls:INTERACT,tags:'reset credits funding arrival clerk provisions Odessa Marsh million'}),
 G('repair','commerce','Repair, heal, refuel and restock','At a listed mechanic, medical counter or repair service, check the actual offer. Ship shield and hull recovery, supplies, food and consumables use existing repair/commerce rules. Use a safe residence or station service where available.',{route:P.cinder,controls:INTERACT,tags:'healing medicine stim medkit repair fuel shield recovery missiles upgrade shop'}),
]);

const missing=(message='Complete its listed prerequisite.')=>({status:'locked',reason:message});
const open=()=>({status:'available',reason:''});
const undiscovered=()=>({status:'undiscovered',reason:'Discover this record through ordinary gameplay first.'});
const valueAt=(c,path)=>path.reduce((x,k)=>own(x,k),c.flags);
const haveHull=c=>Object.keys(c.flags?.capitalFleet?.owned||{}).some(id=>CAPITAL_AVAILABLE.includes(id)&&c.flags.capitalFleet.owned[id]?.owned===true);
const ownedHull=(c,id)=>c.flags?.capitalFleet?.owned?.[id]?.owned===true;
const hasTier=(c,tier)=>CAPITAL_AVAILABLE.some(id=>CAPITAL_HULLS[id].tier===tier&&ownedHull(c,id));
const level=c=>Number.isFinite(c.level)?c.level:Number.isFinite(c.rpg?.level)?c.rpg.level:1;
const standing=(c,id)=>Number(c.standing?.[id]??c.rpg?.standing?.[id])||0;
const known=(ctx,id)=>arr(ctx.discoveries).includes(id)||arr(ctx.journal?.codex).includes(id);
function eligibility(r,c){
 if(r.fund||r.ordinary){if(c.flags?.playtestMode==='fleet')return missing('The isolated fleet playtest bank does not use ordinary-save funding.');if(r.fund&&c.flags?.[r.fund]===true)return missing('Already claimed. Reset eligibility at Zenith Arrival Provisions.');}
 if(r.minStory!=null&&!(c.story>=r.minStory))return missing('Complete the opening journey first.');
 if(r.gate){if(r.gate.flag&&!c.flags?.[r.gate.flag]||r.gate.path&&!(valueAt(c,r.gate.path)>=r.gate.min))return missing(r.gate.message);}
 if(r.needsCapital&&!haveHull(c))return missing('Acquire and deploy a capital ship first.');
 return open();
}
const accessNote=(key,c)=>{
 const d=worldAccessDecision(c.worldAccess,key,{technical:true,progression:!!c.flags?.orbit,progressionWhy:'Complete your first orbital flight to use the Spindle cabin in Campaign Progression.'});
 // This is a read-only narrative preview for the cabin, not a boarding
 // authorization or a lock on the entire station article/public hangar.
 return d.ok?'Cabin: current narrative setting permits entry; technical checks still apply at the cabin.':'Cabin: '+d.why;
};
const publicReq=(r,c)=>[
 ...(r.worldAccessFeature?[accessNote(r.worldAccessFeature,c)]:[]),...(r.gate?.message?[r.gate.message]:[]),...(r.minStory?['Complete the opening journey.']:[]),...(r.needsCapital?['Own a capital ship.']:[]),...(r.ordinary||r.fund?['Ordinary save, not the isolated fleet playtest bank.']:[]),...strings(r.prerequisites),
];
function row(r,st=open(),waypoint=null){
 const status=st.status,summary=text(r.summary),locked=text(st.reason);
 return {id:r.id,title:text(r.title),category:r.category,summary,description:summary,controls:strings(r.controls),prerequisites:[...new Set([...strings(r.prerequisites),...(locked?[locked]:[])])],status,reason:locked,waypoint:status==='available'&&waypoint?{...waypoint}:null,related:strings(r.related),tags:text(r.tags),...(r.progress?{progress:r.progress}:{}),...(r.owned!==undefined?{owned:r.owned}:{})};
}
function itemRequirement(d,c){
 const r=d?.req||{},need=[];if(r.flag)need.push('Unlock '+r.flag+' through the story.');if(r.level)need.push('Level '+r.level+'.');if(Array.isArray(r.faction))need.push('Standing '+r.faction[1]+' with '+r.faction[0]+'.');
 if(r.flag&&!c.flags?.[r.flag])return [missing(need[0]),need];if(r.level&&level(c)<r.level)return [missing('Requires level '+r.level+'.'),need];if(Array.isArray(r.faction)&&standing(c,r.faction[0])<r.faction[1])return [missing(need.at(-1)),need];return [open(),need];
}
const rankOfSkill=(c,id)=>Number(c.skillRanks?.[id]??c.rpg?.skills?.[id])||0;
const align=c=>Number(c.align??c.rpg?.align)||0;
function skillEligibility(d,c){
 if(d.level&&level(c)<d.level)return missing('Requires level '+d.level+'.');
 const absent=strings(d.req).find(id=>!rankOfSkill(c,id));if(absent)return missing('Requires '+(c.skills?.[absent]?.name||absent)+'.');
 if(d.align&&((d.align.side==='calm'?align(c):-align(c))<d.align.at))return missing('Requires '+cap(d.align.side)+' '+d.align.at+'.');
 return open();
}
const entriesOf=o=>plain(o)?Object.entries(o):[];
const records=o=>Array.isArray(o)?o:plain(o)?Object.values(o):[];
const fallbackItems=Object.fromEntries([...CONSUMABLES,...GEAR,...PARTS,...VALUABLES,...OUTFITS].filter(v=>v?.id).map(v=>[v.id,v]));
const itemTable=c=>({...fallbackItems,...Object.fromEntries(records(c.items).filter(v=>v?.id).map(v=>[v.id,v]))});
const legacyPlaces=Object.freeze({halden:P.halden,glass:P.glass,canopy:P.canopy,concord:P.concord,legation:P.legation,anchorage:P.anchorage,collegium:P.collegium,keelside:P.keelside,pier:P.pier,foundry:P.foundry,cinder:P.cinder,ashwater:P.ashwater,wells:P.wells});
const publicNPC=Object.freeze({odessa:P.halden,marsh:P.canopy,brannik:P.halden,tamsin:P.halden,quill:P.glass,cassius:P.glass,ngozi:P.canopy,grist:P.sump,sable:P.sump,moth:P.sump,jinx:P.glass,pim:P.sump,fennimore:P.sump,varro:P.patience,deke:P.patience,hob:P.cinder,oriel:P.collegium,wenna:P.collegium,tobin:P.collegium,ames:P.keelside,cobb:P.keelside,brisk:P.keelside,quellan:P.legation});
const catForLore=cat=>cat==='ships'?'vehicles':cat==='hush'?'hush':labels[cat]?cat:'places';
const sealedName={people:'Undiscovered person',places:'Undiscovered place or account',factions:'Undiscovered faction',vehicles:'Undiscovered vessel',hush:'Undiscovered Hush record',creatures:'Undiscovered wildlife'};
function publicPlaces(c){
 const rows=new Map();for(const p of Object.values(P)){const route=at(p,c);if(!route)continue;rows.set(p.zone+'/'+p.id,row({id:'place:'+p.zone+':'+p.id,category:'places',title:route.label,summary:'Public map destination. Use the local map to approach an accessible arrival or landing area.',controls:MAP,tags:p.zone},open(),route));}
 for(const p of arr(c.places)){
  if(!validKey(p?.id)||!validKey(p.zone)||!p.name||p.hidden||p.secret||p.under||p.remote||p.locked||p.access||p.cap||!p.pads?.length&&p.kind!=='place')continue;
  const k=p.zone+'/'+p.id;if(rows.has(k))continue;
  // Unknown lore records retain their original discovery gate. Public rows
  // without an undisclosed journal entry can still be indexed by chart name.
  if(own(CODEX,p.id)&&!known(c,p.id))continue;
  const route=localRoute(p.zone,p.id,c);if(!route)continue;
  rows.set(k,row({id:'place:'+p.zone+':'+p.id,category:'places',title:p.name,summary:'Public map destination. Use the local chart and ordinary access prompts.',controls:MAP,tags:p.zone},open(),route));
 }
 return [...rows.values()];
}
function lore(c){
 const all=[...Object.values(CODEX)];
 // The wildlife registry is pure and can expose the existence of entries
 // without disclosing a name or habitat until its normal observation grant.
 const have=new Set(all.map(e=>e.id));for(const s of SPECIES)if(!have.has('fauna-'+s.id))all.push({id:'fauna-'+s.id,cat:'creatures',title:s.name,text:s.description});
 return all.filter(e=>validKey(e.id)&&typeof e.title==='string').map(e=>{
  const category=catForLore(e.cat),earned=known(c,e.id),id='lore:'+e.id;
  if(!earned)return row({id,category,title:sealedName[category]||'Undiscovered record',summary:'This journal record becomes readable after its original discovery.'},undiscovered());
  let route=null;if(e.cat==='places'){
   // Opt-in legacy route only. Exact map rule title is checked here and the
   // UI still resolves the live chart row, never this registry's coordinates.
   if(Array.isArray(e.map)&&e.map.length===2){const r=localRoute(e.map[0],e.map[1],c);if(r?.label===e.title)route=r;}
   else if(e.map===undefined&&legacyPlaces[e.id]?.label===e.title)route=at(legacyPlaces[e.id],c);
  }
  return row({id,category,title:e.title,summary:text(e.text)},open(),route);
 });
}
function actualMissions(c){
 const m=c.missionJournal;if(!plain(m))return [];
 const result=new Map();for(const [kind,status] of [['completed','completed'],['available','available'],['active','active']])for(const d of arr(m[kind])){
  if(typeof d?.id!=='string'||!d.title)continue;
  const key=d.id==='story'?`story:${Number.isInteger(c.story)?c.story:0}`:d.id.replace(/^(offer|job|done):/,'');
  if(!key||key.length>160)continue;
  const desc=[d.text,d.sub,d.giverName&&'Offered by '+d.giverName,d.place&&'Destination: '+d.place].filter(v=>typeof v==='string'&&v).join(' · ');
  const route=d.giver&&publicNPC[d.giver]?at(publicNPC[d.giver],c):null;
  result.set('mission:'+key,row({id:'mission:'+key,category:'missions',title:d.title,summary:desc||'Read the existing Missions journal for its recorded state.',controls:MENU,tags:[d.cls,d.giverName,d.place,status].filter(Boolean).join(' '),progress:status},open(),status==='available'?route:null));
 }
 return [...result.values()];
}
function sagaRows(c){
 const rows=[],flags=c.flags||{};
 for(const b of BOOKS){
  const done=finished(flags,b.id),opened=done||isOpen(flags,b.id),s=bookState(flags,b.id),deps=b.needs.map(id=>id==='cv'?'The Convergence':BOOKS.find(q=>q.id===id)?.title||id);
  const prereq=deps.map(n=>'Finish '+n+'.');
  const st=opened?open():missing('Finish the required previous campaign.');
  rows.push(row({id:'campaign:'+b.id,category:'missions',title:b.title,summary:opened?text(b.hint)||'Continue this campaign through its named giver.':'This campaign opens only after its preceding books. Read the mission journal when it becomes available.',prerequisites:prereq,controls:INTERACT,tags:'Long Lane campaign book'+(opened?' '+b.giver:''),progress:done?'completed':opened?'available':'locked'},st,opened&&!done?at(publicNPC[b.giver],c):null));
  // Future chapter names and plot hints are not leaked through the encyclopedia.
  for(const [n,ch] of b.chapters.entries()){
   const complete=n<s.done&&opened,available=opened&&!done&&n===s.done,disclosed=complete||available;
   rows.push(row({id:'mission:'+kindOf(b.id,n),category:'missions',title:disclosed?ch.title:b.title+' · Chapter '+(n+1),summary:disclosed?text(ch.hint):'Continue the earlier chapters to reveal this mission.',prerequisites:['Complete the preceding chapters.'],controls:INTERACT,progress:complete?'completed':available?'available':'locked',tags:'Long Lane campaign '+b.title},disclosed?open():missing('Earlier chapter not completed.'),available?at(publicNPC[b.giver],c):null));
  }
 }
 return rows;
}
function vehicles(c){
 const all={...TIER_FLIGHT,...STARFIGHTERS,...TIER_GROUND,...(plain(c.vehicles)?c.vehicles:{})};
 // The existing engine catalogue includes NPC-only and story craft. Do not
 // advertise them as purchasable simply because they have a shape/stat block.
 const purchased=arr(c.owned),rows=[];
 for(const [id,d] of entriesOf(all)){
  if(!d?.name||!validKey(id))continue;
  const ground=Object.hasOwn(TIER_GROUND,id),space=d.space!==false&&!ground,owned=purchased.includes(id)||ground&&Object.values(c.flags?.kharuun?.ground||{}).some(v=>v?.type===id);
  const sale=ground?true:space?(d.price>0||id==='kestrel'):Object.hasOwn(TIER_FLIGHT,id)||['skycar','wasp'].includes(id);
  const access=facilityAccess(d.sale?.access,{story:c.story,flags:c.flags,rpg:{standing:c.standing??c.rpg?.standing}});
  const status=owned||sale&&access.ok?open():missing(sale?access.why:'Not listed for public acquisition.');
  const routes=ground?[at(P.ashwater,c)]:arr(d.sale?.facilities).length?facilities(d.sale.facilities,c):space?[at(P.glass,c)]:[at(P.glass,c)];
  const stats=[d.kind||(!space?'Surface vehicle':'Spacecraft'),Number.isFinite(d.tier)&&'Tier '+d.tier,Number.isFinite(d.price)&&d.price>0&&money(d.price),Number.isFinite(d.hull)&&'Hull '+d.hull,Number.isFinite(d.shield)&&'Shields '+d.shield,Number.isFinite(d.max)&&'Speed '+d.max+' m/s',Number.isFinite(d.hold)&&'Cargo '+d.hold,Array.isArray(d.guns)&&d.guns.length+' gun mount(s)',Number.isFinite(d.missiles)&&d.missiles+' missiles'].filter(x=>x!==false&&x!=null&&x!==''&&typeof x!=='number').join(' · ');
  const summary=[text(d.desc),stats,owned?'Already owned.':sale?(id==='kestrel'?'Story starter craft.':'Check the actual dealer’s listing and eligibility.'):'Not a public purchase: this catalogue also defines NPC and story craft.'].filter(Boolean).join(' ');
  rows.push(row({id:'vehicle:'+id,category:'vehicles',title:d.name,summary,controls:ground?INTERACT:FLY,owned,prerequisites:sale&&!owned&&d.price>0?[money(d.price)]:[],tags:[d.kind,d.hangarRole,d.yard,'vehicle ship hull spacecraft buy dealer'].filter(Boolean).join(' ')},status,sale?bestRoute(routes.filter(Boolean),c):null));
 }
 for(const d of transportEntries()){
  const access=d.access?.mode||'restricted',economy=transportEconomy(d),available=d.live!==false&&!['restricted','story'].includes(access);
  const where=d.zones==='*'?'Registered surface placements':arr(d.zones).map(cap).join(', ');
  const st=available?open():missing(text(d.access?.why)||'This vehicle is not directly available to drive.');
  rows.push(row({id:'transport:'+d.id,category:'vehicles',title:d.title,summary:[where,`Access: ${access}.`,economy?.purpose,access==='purchase'?money(economy.price):access==='rent'?money(economy.rent)+' for '+economy.rentMinutes+' minutes':'',text(d.access?.why),available?'Locate an actual local named transport interaction.':text(d.reason)].filter(Boolean).join(' '),controls:available?INTERACT:[],tags:`${d.cls} ${access} vehicle transport ${where}`},st));
 }
 return rows;
}
function fleets(c){
 const rows=[],yards=Object.values(P).filter(p=>['cinder','zenith','dry-measure','copper-ledger','open-water-station','chart-assembly','chandra-parallax','marrowlight-exchange'].includes(p.id)).map(p=>at(p,c)).filter(Boolean),yard=bestRoute(yards,c);
 const rank=COMMAND_TIERS[CAPITAL_HULLS[c.flags?.capitalFleet?.active]?.tier]?.rank||0;
 for(const id of CAPITAL_AVAILABLE){const d=CAPITAL_HULLS[id],t=COMMAND_TIERS[d.tier],r=CAPITAL_REQUIRES[d.tier],owned=ownedHull(c,id),needed=r&&!hasTier(c,r)&&!owned;
  const status=!c.flags?.orbit&&!owned?missing('Complete the early orbital flight unlock.'):needed?missing('Own a '+r+' first.'):open();
  rows.push(row({id:'capital:'+id,category:'fleet',title:d.name,summary:[`${t.label} · ${money(d.price)} · ${d.length} m`,d.role,d.deck,d.handling,`${d.berths} crew berths; ${Number.isFinite(t.fighters)?`${t.fighters} base combat craft and ${t.auxiliary} base auxiliary craft${t.room?`, +${t.room} to each with hangar extension`:''}`:'Unlimited stored combat and auxiliary craft; active deployments are bounded. Commission or transfer owned craft in Squadron. Use Board by shuttle for eligible local owned capital hulls'}. ${t.slots} fitting slots`,owned?'Already owned.':'At a public shipyard, check its current purchase offer.'].join('. '),controls:INTERACT,owned,prerequisites:[...(r?['Own a '+r+'.']:[]),money(d.price)],tags:`${d.tier} ${t.label} ${d.maker} capital ship fleet buy helm`},status,yard));
 }
 for(const [id,d] of entriesOf(CAPITAL_MODULES))rows.push(row({id:'capital-module:'+id,title:d.name,category:'equipment',summary:d.effect+' Cost: '+money(d.cost)+' per hull rank.',controls:INTERACT,prerequisites:['Capital ship tier '+d.from+' or higher; free fitting slot.'],tags:'capital ship module upgrade '+id},!rank||rank<d.from?missing('Requires a compatible active capital hull.'):open(),yard));
 for(const [id,d] of entriesOf(CAPITAL_RECRUITS)){const job=CAPITAL_ROLES[d.role];rows.push(row({id:'capital-crew:'+id,title:d.name,category:'fleet',summary:`${job.name}. ${job.effect} Hire fee ${money(d.fee)}. Recruit in the ${d.home.replace('-orbit','')} orbit at a supported public shipyard.`,prerequisites:['Own a capital ship and have crew berth capacity.'],controls:INTERACT,tags:'hire recruit crew '+d.role},haveHull(c)?open():missing('Acquire a capital ship first.'),bestRoute(yards.filter(p=>p.zone===d.home),c)));}
 for(const [id,description] of entriesOf(FIGHTER_ORDERS))rows.push(row({id:'fleet-order:'+id,title:description,category:'fleet',summary:'Choose this fighter order from the shared fleet orders sheet when a compatible wing is assigned and the order is eligible.',controls:FLEET_FIRE,tags:'fighter escort squadron fleet order '+id},haveHull(c)?open():missing('Own a compatible flagship and wing first.')));
 return rows;
}
function equipment(c,items){
 const rows=[];
 for(const [id,d] of entriesOf({...MODS,...(plain(c.shipModules)?c.shipModules:{})})){
  if(!d?.name)continue;const [st,prereq]=itemRequirement(d,c),earn=d.earned;
  rows.push(row({id:'ship-module:'+id,title:d.name,category:'equipment',summary:[text(d.desc),SHIP_SLOTS[d.slot]&&'Slot: '+SHIP_SLOTS[d.slot]+'.',money(d.price),earn&&'Earned: '+earn,d.fits&&'Fits '+d.fits.join(', ')+'.'].filter(Boolean).join(' '),prerequisites:[...prereq,...(earn?[earn]:[])],controls:INTERACT,tags:`ship fitting module ${d.slot} ${d.maker||''}`},earn&&!arr(c.flags?.mods??c.mods).includes(id)?missing(earn):st,at(P.cinder,c)));
 }
 for(const [id,d] of entriesOf(items)){
  if(!validKey(id)||!d?.name||['quest','trade','key'].includes(d.kind)||d.earned&&!arr(c.inventory).some(i=>i?.id===id))continue;
  if(['blade','grip','frame'].includes(d.slot)&&!c.flags?.blade)continue;
  const [st,prereq]=itemRequirement(d,c);if(d.req?.flag&&!c.flags?.[d.req.flag])continue;
  rows.push(row({id:'item:'+id,title:d.name,category:'equipment',summary:[text(d.desc),d.slot&&'Slot: '+d.slot+'.',d.sub&&'Type: '+d.sub+'.'].filter(Boolean).join(' ')||'An existing inventory item. Inspect it in Character for its actual effects.',prerequisites:prereq,controls:MENU,tags:[d.kind,d.slot,d.sub,...strings(d.tags),'inventory gear equipment'].filter(Boolean).join(' ')},st));
 }
 for(const d of DISCIPLINES){const st=!c.flags?.hush?missing('Learn the Hush in the story.'):skillEligibility({...d,align:d.side?{side:d.side,at:30}:null},c);rows.push(row({id:'discipline:'+d.id,title:d.name,category:'hush',summary:d.desc,prerequisites:['Hush unlocked; level '+d.level+'.','Requires '+d.req.join(', ')+'.'],controls:MENU,tags:'Hush power skill '+d.id},st));}
 for(const d of BLADE_FORMS)rows.push(row({id:'blade-form:'+d.id,title:d.item||d.name||d.id,category:'hush',summary:text(d.desc),prerequisites:['Stillblade unlocked.','Level '+d.level+'.'],controls:MENU,tags:'stillblade form frame mastery'},!c.flags?.blade||level(c)<d.level?missing('Unlock the Stillblade and meet its level requirement.'):open(),at(P.halden,c)));
 for(const d of BLADE_COLORS){const owned=d.src==='start'||arr(c.flags?.stillblade?.owned??c.flags?.stillblade?.colors).includes(d.id),available=!!c.flags?.blade&&(owned||d.src==='bench'&&level(c)>=d.level),source=d.src==='bench'?`Available from ${d.at==='quill'?'Quill at Glass Market':'Odessa at Halden'} for ${money(d.cost)}, level ${d.level}.`:d.src==='tone'?'Earnt through the original blade tone choice.':d.src==='mastery'?'Earnt through blade mastery.':d.src==='reserved'?'Not sold in ordinary shops; reserved for a qualifying future grant.':'Starting color.';
  rows.push(row({id:'blade-color:'+d.id,title:(d.name||cap(d.id))+' Stillblade color',category:'hush',summary:source+' Color is cosmetic.',controls:MENU,tags:'stillblade blade crystal lightsaber color customization'},available?open():missing(c.flags?.blade?source:'Earn the Stillblade first.'),d.src==='bench'?at(d.at==='quill'?P.glass:P.halden,c):null));}
 for(const [id,d] of entriesOf(c.skills))if(d?.name)rows.push(row({id:'skill:'+id,title:d.name,category:'progression',summary:text(d.desc),prerequisites:[...(d.level?['Level '+d.level+'.']:[]),...strings(d.req)],controls:MENU,tags:'skill tree character progression'},skillEligibility(d,c)));
 return rows;
}
function merchants(c,items){
 const rows=[];for(const m of records(c.merchants)){
  if(!validKey(m?.id)||!m.name)continue;
  if(m.hidden&&!c.flags?.merch?.[m.id]?.seen){rows.push(row({id:'merchant:'+m.id,title:'Undiscovered merchant',category:'commerce',summary:'Find this merchant through ordinary gameplay.'},undiscovered()));continue;}
  const essential=m.spec==='medical'||m.spec==='mechanic'||strings(m.services).some(s=>['craft','repair','upgrade'].includes(s));
  const st=standing(c,m.faction)<=-50&&!essential?missing('Will not deal with someone this faction calls an enemy.'):m.rep&&standing(c,m.rep[0])<m.rep[1]?missing('Requires standing '+m.rep[1]+' with '+m.rep[0]+'.'):open();
  const services=strings(m.services),stock=arr(m.stock).filter(x=>Array.isArray(x)&&!x[2]&&!items[x[0]]?.req?.flag).map(x=>items[x[0]]?.name).filter(Boolean);
  const p=localRoute(m.zone,m.place,c),summary=[m.keeper?'Keeper: '+m.keeper:'',p?.label||m.place,m.spec&&'Type: '+m.spec,services.length?'Services: '+services.join(', '):'',m.goods?'Commodity trading.':'',stock.length?'Example public catalogue: '+stock.slice(0,18).join(', '):'','Availability, current price, restock and access are decided by the actual merchant.'].filter(Boolean).join('. ');
  rows.push(row({id:'merchant:'+m.id,title:m.name,category:'commerce',summary,controls:INTERACT,tags:[m.spec,m.world,m.zone,m.keeper,m.who,...services,...stock].filter(Boolean).join(' ')},st,p));
 }
 return rows;
}
function studies(c){return Object.values(FIELD_STUDIES).map(d=>row({id:'study:'+d.zone,title:d.title,category:'activities',summary:d.brief+' Accept the regional board, observe both required species and submit its evidence-based answer. The existing survey pays its reward once.',controls:INTERACT,prerequisites:['Accept the survey and record both observations.'],tags:`wildlife field survey conservation ${d.zone}`},open(),localRoute(d.zone,d.place,c)));}
// Build only when the terminal/menu opens (and refresh each query against
// current data/save). Maps preserve stable IDs and reject duplicate sources.
export function codexEntries(context={}){
 const c=plain(context)?context:{},items=itemTable(c),rows=new Map();
 const append=list=>{for(const r of list)if(r?.id&&!rows.has(r.id))rows.set(r.id,r);};
 append(GUIDES.map(g=>row({...g,summary:g.id==='guide:world-access'?g.summary+' Registered access controls: '+worldAccessTargets().map(t=>t.label).join('; ')+'.':g.summary,prerequisites:publicReq(g,c)},eligibility(g,c),at(g.route,c))));
 append(publicPlaces(c));append(lore(c));append(studies(c));append(vehicles(c));append(fleets(c));append(equipment(c,items));append(merchants(c,items));
 // The live mission read model takes precedence over catalogue metadata; both
 // use the same stable mission key (offer/job/done transitions do not duplicate).
 append(actualMissions(c));append(sagaRows(c));
 return [...rows.values()];
}
export function wayfarerCodexEntry(id,context={}){return codexEntries(context).find(r=>r.id===id)||null;}
// Match each search word against disclosed fields only. Prefer an exact title,
// then title/word prefix, then metadata. Same-region available results win ties.
const norm=s=>text(s).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}\s-]+/gu,' ').replace(/\s+/g,' ').trim();
function rankRow(r,q,words,c){
 let score=0;if(q){
 const title=norm(r.title),tags=norm(r.tags),category=norm(labels[r.category]),primary=[title,tags,category];
 const unmatched=words.filter(w=>!primary.some(f=>f.includes(w)));
 if(unmatched.length){const secondary=[norm(r.summary),...r.prerequisites.map(norm),...r.controls.map(norm),norm(r.waypoint?.label)];if(unmatched.some(w=>!secondary.some(f=>f.includes(w))))return -Infinity;}
 if(q){if(title===q)score+=200;else if(title.startsWith(q))score+=80;else if(title.includes(q))score+=45;for(const w of words){if(title.split(' ').includes(w))score+=15;else if(title.includes(w))score+=8;if(tags.includes(w))score+=5;if(category.includes(w))score+=2;}}}
 if(r.status==='available')score+=10;if(r.status==='undiscovered')score-=15;if(r.waypoint?.zone===c.zone)score+=6;
 return score;
}
export function queryWayfarerCodex({query='',category='all',context={},limit}={}){
 const c=plain(context)?context:{},q=norm(normalizeSearch(query)),words=q.split(' ').filter(Boolean),valid=category==='all'||Object.hasOwn(labels,category);
 if(!valid)return [];
 const rows=codexEntries(c).filter(r=>category==='all'||r.category===category).map(r=>({r,score:rankRow(r,q,words,c)})).filter(v=>Number.isFinite(v.score)).sort((a,b)=>b.score-a.score||a.r.title.localeCompare(b.r.title)||a.r.id.localeCompare(b.r.id)).map(v=>v.r);
 return Number.isInteger(limit)&&limit>=0?rows.slice(0,limit):rows;
}
