// Genuine, persisted dockside services for Halden's Keys Cut and Steam Wash
// shutters. Reuses rpg.js stat bonuses, inventory/commerce credit authorities
// and Format-2 G.flags persistence without modifying saves.js or adding fake wares.
import { G, V3 } from './core.js';
import * as R from './rpg.js';
import { spend, earn, listing, buy } from './commerce.js';
import { applyStats } from './player.js';
import { env } from './city.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import { openServiceInterior, serviceInteriorView, nearServicePoint } from './halden-service-interiors.js';
import { NIGHT_BUNK_PRICE, haldenServiceApi } from './halden-service-api.js';
import { missions } from './missions.js';
import { isFree } from './liberation.js';
import { HALDEN_TRANSIT_STOPS, transitDestinations } from './halden-activity-plan.js';

export { NIGHT_BUNK_PRICE };
export const SPARE_KEY_PRICE = 65;
export const TUMBLER_KIT_PRICE = 35;
export const TUMBLER_KIT_SECS = 600;
export const CHIT_NET_PAY = 80;
export const CHIT_BENCH_FEE = 15;
export const CHIT_GROSS_PAY = CHIT_NET_PAY + CHIT_BENCH_FEE;
export const STEAM_WASH_PRICE = 30;
export const STEAM_WASH_SECS = 600;
export const DEEP_DECON_PRICE = 55;
export const DEEP_DECON_SECS = 900;

const LOCKSMITH_KEEPERS = ['Dora Fell', 'Tomas Penn'];
const WASH_KEEPERS = ['Faye Holm'];

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const serviceClock = (flags = G.flags) => (Number.isFinite(flags?.econ?.clock) && flags.econ.clock >= 0 ? flags.econ.clock : 0);

export function cleanHaldenServices(raw) {
  if (!plain(raw)) return null;
  const out = {};
  if (raw.spareKey === 1) out.spareKey = 1;
  if (Number.isFinite(raw.lockKitUntil) && raw.lockKitUntil > 0 && raw.lockKitUntil <= 1e9) out.lockKitUntil = raw.lockKitUntil;
  if (Number.isFinite(raw.washUntil) && raw.washUntil > 0 && raw.washUntil <= 1e9 && (raw.washTier === 1 || raw.washTier === 2)) {
    out.washUntil = raw.washUntil;
    out.washTier = raw.washTier;
  }
  if (Number.isInteger(raw.keysCount) && raw.keysCount > 0) out.keysCount = raw.keysCount;
  if (Number.isInteger(raw.washesCount) && raw.washesCount > 0) out.washesCount = raw.washesCount;
  return Object.keys(out).length ? out : null;
}

function writeServices(mutator) {
  const cur = cleanHaldenServices(G.flags?.haldenServices) || {};
  mutator(cur);
  const next = cleanHaldenServices(cur);
  if (next) (G.flags ||= {}).haldenServices = next;
  else if (G.flags && Object.hasOwn(G.flags, 'haldenServices')) delete G.flags.haldenServices;
  return next;
}

export function haldenServiceStatus(flags = G.flags) {
  const s = cleanHaldenServices(flags?.haldenServices), now = serviceClock(flags);
  const lockKitLeft = s?.lockKitUntil > now ? s.lockKitUntil - now : 0;
  const washLeft = s?.washUntil > now ? s.washUntil - now : 0;
  return {
    spareKey: s?.spareKey === 1,
    lockKitLeft,
    washTier: washLeft > 0 ? s.washTier : 0,
    washLeft,
    keysCount: s?.keysCount || 0,
    washesCount: s?.washesCount || 0,
  };
}

let bonusRegistered = false;
if (!bonusRegistered) {
  bonusRegistered = true;
  R.extraBonus.push(key => {
    const s = cleanHaldenServices(G.flags?.haldenServices);
    if (!s) return 0;
    const now = serviceClock(G.flags);
    let sum = 0;
    if (key === 'lootMul') {
      if (s.spareKey === 1) sum += .1;
      if (s.lockKitUntil > now) sum += .15;
    }
    if (s.washUntil > now) {
      if (s.washTier === 1) {
        if (key === 'hpRegen') sum += 4;
        else if (key === 'dashCooldown') sum -= .08;
      } else if (s.washTier === 2) {
        if (key === 'hpRegen') sum += 5;
        else if (key === 'dashCooldown') sum -= .12;
        else if (key === 'dmgTaken') sum -= .05;
      }
    }
    return sum;
  });
}

// The actual existing RPG recipe is the sole authority for cost, capacity,
// materials and output. There is no empty-cell inventory/durability simulation.
export function offerCellCharge(keeper, name, available, choose, mul = 1, cabinet = false) {
  if (!available()) return false;
  const recipe = 'cells', session = G.flags;
  const cost = R.craftCost(recipe, mul), quote = R.canCraft(recipe, mul), state = G.rpg;
  let used = false;
  choose({name:keeper, sub:name, text:cabinet?'This cabinet charges one shield cell from one lumen and one coolant. Bring materials from any supply counter.':'The charging bench makes a ready-to-use shield cell from one lumen and one coolant. Bring both materials, or buy sealed supplies at the counter.', opts:[
    {t:`Charge a shield cell (${cost} cr)`,
      note:quote.ok?'Uses 1 lumen + 1 coolant; grants 1 shield cell.':quote.why,
      off:!quote.ok,
      f(){
        if (used || G.flags !== session || G.rpg !== state || !available() || !R.canCraft(recipe, mul).ok) return false;
        const made = R.craft(recipe, mul);
        if (!made.ok) return false;
        used = true;
        audio.sfx('buy');
        G.api?.save?.();
        ui.toast(`Shield cell charged. −${cost} cr (1 lumen + 1 coolant)`, 'good');
        return true;
      }},
    {t:'Not now'}
  ]});
  return true;
}

// Alter real clothing already worn by the player; never fabricate a durability
// state, gear ID, price, or quality system. Revalidate the exact fitting quote.
export function offerApparelAlteration(keeper, name, available, choose) {
  if (!available()) return false;
  const session = G.flags, state = R.rpgState();
  let used = false;
  const opts = ['coat', 'boots'].map(slot => {
    const item = R.equippedItem(slot);
    if (!item || R.def(item.id)?.sub !== 'apparel') return {t:slot==='coat'?'No coat fitted':'No boots fitted',note:'Equip an owned garment first.',off:true};
    const uid = item.uid, quality = R.itemQuality(item), quote = R.equipmentQuote(uid, 'upgrade');
    return {t:`Alter ${item.name}${quote.ok?' ('+quote.cost+' cr)':''}`,
      note:quote.ok?`Improve ${quality} to ${quote.quality}; ${quote.scrap} scrap required.`:quote.why,off:!quote.ok,
      f(){
        if (used || !quote.ok || G.flags !== session || G.rpg !== state || !available() || R.equippedItem(slot)?.uid !== uid || R.itemQuality(R.equippedItem(slot)) !== quality) return false;
        const live = R.equipmentQuote(uid, 'upgrade');
        if (!live.ok || live.quality !== quote.quality || live.cost !== quote.cost || live.scrap !== quote.scrap) return false;
        const result = R.equipmentWorkshop(uid, 'upgrade');
        if (!result.ok) return false;
        used = true;
        applyStats();
        audio.sfx('buy');
        G.api?.save?.();
        ui.toast(`${item.name} altered to ${result.quality}. −${result.cost} cr / ${result.scrap} scrap`, 'good');
        return true;
      }};
  });
  choose({ name:keeper, sub:name, text:'We can improve the quality of your worn coat or boots with scrap and a fitting fee. Keep the same garment, with a finer cut and stronger stitching.', opts:[...opts,{t:'Not now'}] });
  return true;
}

export function openKeysCutService(keeper, name, available, choose, pointName = 'counter') {
  if (!available()) return false;
  const st = haldenServiceStatus();
  const chits = R.itemCount('chit');
  const hushNote = (G.flags.blade || G.flags.hush) ? ' Brass and steel tumblers only — Listener keystones belong on a workstone like Odessa\'s.' : '';
  const session = G.flags;
  const valid = () => G.flags === session && available();
  let used = false;

  choose({
    name: pointName === 'bench' ? 'Key-cutting lathe' : keeper,
    sub: name,
    text: (pointName === 'bench'
      ? keeper + ' checks the brass wheel and calipers. "Spare dock passkeys, precision tumbler kits, or clean unsealing for salvaged credit chits."'
      : '"Brass tumblers, locker passkeys and clean unsealing — no forced latches and no broken credit seals."') + hushNote,
    opts: [
      {
        t: st.spareKey ? 'Spare Halden passkey (already cut)' : `Cut spare Halden passkey (${SPARE_KEY_PRICE} cr)`,
        note: st.spareKey ? 'On your keyring (+10% salvage yield). No duplicate charge.' : 'Permanent keyring passkey: +10% salvage and material yield.',
        off: st.spareKey || G.credits < SPARE_KEY_PRICE,
        f() {
          if (used || !valid() || haldenServiceStatus().spareKey || !spend(SPARE_KEY_PRICE)) return false;
          used = true;
          writeServices(s => { s.spareKey = 1; s.keysCount = (s.keysCount || 0) + 1; });
          applyStats();
          audio.sfx('buy');
          G.api?.save?.();
          ui.toast(`Spare Halden passkey cut. −${SPARE_KEY_PRICE} cr (+10% salvage yield)`, 'good');
          return true;
        },
      },
      {
        t: st.lockKitLeft > 60 ? 'Master tumbler kit (active)' : `Fit master tumbler kit (${TUMBLER_KIT_PRICE} cr)`,
        note: st.lockKitLeft > 60 ? 'Already fitted and sharp (+15% salvage yield).' : '10-minute field latch kit: +15% salvage and material yield.',
        off: st.lockKitLeft > 60 || G.credits < TUMBLER_KIT_PRICE,
        f() {
          if (used || !valid() || haldenServiceStatus().lockKitLeft > 60 || !spend(TUMBLER_KIT_PRICE)) return false;
          used = true;
          const until = serviceClock() + TUMBLER_KIT_SECS;
          writeServices(s => { s.lockKitUntil = until; s.keysCount = (s.keysCount || 0) + 1; });
          applyStats();
          audio.sfx('buy');
          G.api?.save?.();
          ui.toast(`Master tumbler kit fitted. −${TUMBLER_KIT_PRICE} cr (+15% salvage yield for 10m)`, 'good');
          return true;
        },
      },
      {
        t: `Unseal credit chit (+${CHIT_NET_PAY} cr net)`,
        note: chits > 0 ? `Held: ${chits}. Opens one sealed credit chit after a ${CHIT_BENCH_FEE} cr bench fee (+${CHIT_GROSS_PAY} cr gross / +${CHIT_NET_PAY} cr net).` : 'Requires a sealed credit chit from salvage or jobs.',
        off: chits < 1 || G.credits < CHIT_BENCH_FEE,
        f() {
          if (used || !valid() || R.itemCount('chit') < 1 || G.credits < CHIT_BENCH_FEE) return false;
          if (R.takeItem('chit', 1) !== 1) return false;
          if (!spend(CHIT_BENCH_FEE)) {
            R.addItem('chit', 1);
            return false;
          }
          used = true;
          earn(CHIT_GROSS_PAY, 'service');
          writeServices(s => { s.keysCount = (s.keysCount || 0) + 1; });
          applyStats();
          audio.sfx('buy');
          G.api?.save?.();
          ui.toast(`Credit chit unsealed cleanly. −${CHIT_BENCH_FEE} cr fee, +${CHIT_GROSS_PAY} cr gross (+${CHIT_NET_PAY} cr net)`, 'good');
          return true;
        },
      },
      { t: 'Not now' },
    ],
  });
  return true;
}

export function openSteamWashService(keeper, name, available, choose, pointName = 'counter') {
  if (!available()) return false;
  const st = haldenServiceStatus();
  const needsPhysicalClean = (G.player?.hp ?? 100) < (G.player?.maxHp ?? 100) || (G.player?.energy || 0) > 0;
  const tier1Redundant = st.washTier >= 1 && st.washLeft > 60 && !needsPhysicalClean;
  const tier2Redundant = st.washTier >= 2 && st.washLeft > 60 && !needsPhysicalClean;
  const session = G.flags;
  const valid = () => G.flags === session && available();
  let used = false;

  const runWash = async (tier, price, secs, healAmt, toastText) => {
    if (used || !valid() || G.credits < price) return false;
    if (tier === 1 && haldenServiceStatus().washTier >= 1 && haldenServiceStatus().washLeft > 60 && !((G.player?.hp ?? 100) < (G.player?.maxHp ?? 100) || (G.player?.energy || 0) > 0)) return false;
    if (tier === 2 && haldenServiceStatus().washTier >= 2 && haldenServiceStatus().washLeft > 60 && !((G.player?.hp ?? 100) < (G.player?.maxHp ?? 100) || (G.player?.energy || 0) > 0)) return false;
    used = true;
    if (!await ui.fade(true, .35)) return false;
    if (!valid() || !spend(price)) { ui.fade(false, .5); return false; }
    if (G.player) {
      G.player.energy = 0;
      G.player.hot = false;
      if (G.api?.heal) G.api.heal(healAmt);
      else G.player.hp = Math.min(G.player.maxHp || 100, (G.player.hp || 0) + healAmt);
    }
    const now = serviceClock();
    writeServices(s => {
      const activeTier = s.washUntil > now && (s.washTier === 1 || s.washTier === 2) ? s.washTier : 0;
      // A basic wash may still clean/heal an injured player with a live
      // premium seal, but cannot extend the more expensive premium effect.
      if (tier >= activeTier) {
        s.washTier = tier;
        s.washUntil = Math.max(s.washUntil || 0, now + secs);
      }
      s.washesCount = (s.washesCount || 0) + 1;
    });
    applyStats();
    audio.sfx('buy');
    G.api?.save?.();
    ui.fade(false, .5);
    ui.toast(toastText, 'good');
    return true;
  };

  choose({
    name: pointName === 'press' ? 'Steam press' : keeper,
    sub: name,
    text: pointName === 'press'
      ? keeper + ' checks the pressure gauge. "Live steam strips soot, clears weapon fouling and sets a clean press into heavy canvas."'
      : '"Live steam for your coat, boots and sidearm grip. Keeps the dock grime off your skin; it will not erase a Dominion patrol file."',
    opts: [
      {
        t: tier1Redundant ? 'Steam wash & press (fresh)' : `Steam wash & press (${STEAM_WASH_PRICE} cr)`,
        note: tier1Redundant ? 'Your kit is already fresh from the press.' : 'Clears weapon fouling, +25 health, 10m press (+4 hp/s recovery, −8% dash wait).',
        off: tier1Redundant || G.credits < STEAM_WASH_PRICE,
        f: () => runWash(1, STEAM_WASH_PRICE, STEAM_WASH_SECS, 25, `Steam wash & press complete. −${STEAM_WASH_PRICE} cr (+25 hp, 10m press)`),
      },
      {
        t: tier2Redundant ? 'Deep decon & waxed seal (fresh)' : `Deep decon & waxed seal (${DEEP_DECON_PRICE} cr)`,
        note: tier2Redundant ? 'Your kit already carries a fresh waxed seal.' : 'Clears fouling, +45 health, 15m waxed seal (+5 hp/s recovery, −12% dash wait, −5% damage taken).',
        off: tier2Redundant || G.credits < DEEP_DECON_PRICE,
        f: () => runWash(2, DEEP_DECON_PRICE, DEEP_DECON_SECS, 45, `Deep decon & waxed seal complete. −${DEEP_DECON_PRICE} cr (+45 hp, 15m seal)`),
      },
      { t: 'Not now' },
    ],
  });
  return true;
}

export function offerNightBunkRest(name, sub, available, choose) {
  if (!available()) return false;
  const session = G.flags;
  const valid = () => G.flags === session && available();
  let used = false;
  choose({
    name,
    sub,
    text: 'Rest until morning. Your health, focus and pulse charges will recover. One rest costs ' + NIGHT_BUNK_PRICE + ' credits. No ownership, locker or travel privileges.',
    opts: [
      {
        t: 'Rest until morning (' + NIGHT_BUNK_PRICE + ' cr)',
        off: G.credits < NIGHT_BUNK_PRICE,
        async f() {
          if (used || !valid() || G.credits < NIGHT_BUNK_PRICE || !G.api?.save || !G.api?.heal) return false;
          used = true;
          if (!await ui.fade(true, .45)) return false;
          if (!valid() || !spend(NIGHT_BUNK_PRICE)) { ui.fade(false, .5); return false; }
          env.t = .8;
          G.api.heal(G.player.maxHp);
          G.player.focus = G.player.focusMax;
          G.player.charges = G.player.chargeMax ?? 3;
          G.api.save();
          ui.fade(false, .7);
          ui.toast('Rested until morning. −' + NIGHT_BUNK_PRICE + ' cr', 'good');
          return true;
        },
      },
      { t: 'Not now' },
    ],
  });
  return true;
}

export function makeKeysCutPortal(site, id, variant, choose, near) {
  const front = V3(site.front.x, site.front.y, site.front.z);
  const name = 'Keys Cut · ' + (site.lot + 1) + '-' + (site.face + 1);
  const keeper = LOCKSMITH_KEEPERS[variant % LOCKSMITH_KEEPERS.length];
  const door = { front, ox: Math.sin(site.yaw), oz: Math.cos(site.yaw) };

  return {
    get zone() { return G.mode === 'foot' ? 'city' : ''; },
    footOnly: true,
    pos: front,
    r: 2.4,
    label: 'Enter ' + name,
    async f() {
      if (!near(front, 2.4)) return false;
      return openServiceInterior({ id, name, keeper, look: 'cobb', serviceKind: 'locksmith', place: 'halden', variant }, door, (rm, pointName) => {
        const label = pointName === 'bench' ? 'Use key-cutting lathe' : 'Talk to ' + keeper;
        const point = rm.uses.find(u => u.label === label);
        const available = () => !!point && serviceInteriorView() === rm && nearServicePoint(point.pos, point.r) && !G.crossing && !G.prologueActive && !(G.heat >= 1);
        openKeysCutService(keeper, name, available, choose, pointName);
      });
    },
    remove() {},
  };
}

export function makeSteamWashPortal(site, id, variant, choose, near) {
  const front = V3(site.front.x, site.front.y, site.front.z);
  const name = 'Steam Wash · ' + (site.lot + 1) + '-' + (site.face + 1);
  const keeper = WASH_KEEPERS[variant % WASH_KEEPERS.length];
  const door = { front, ox: Math.sin(site.yaw), oz: Math.cos(site.yaw) };

  return {
    get zone() { return G.mode === 'foot' ? 'city' : ''; },
    footOnly: true,
    pos: front,
    r: 2.4,
    label: 'Enter ' + name,
    async f() {
      if (!near(front, 2.4)) return false;
      return openServiceInterior({ id, name, keeper, look: 'marsh', serviceKind: 'wash', place: 'halden', variant }, door, (rm, pointName) => {
        const label = pointName === 'press' ? 'Use steam press' : 'Talk to ' + keeper;
        const point = rm.uses.find(u => u.label === label);
        const available = () => !!point && serviceInteriorView() === rm && nearServicePoint(point.pos, point.r) && !G.crossing && !G.prologueActive && !(G.heat >= 1);
        openSteamWashService(keeper, name, available, choose, pointName);
      });
    },
    remove() {},
  };
}

// Public food dispensers are stocked by the existing Pim's Noodles counter.
// They use its actual shared stock, faction access, prices and item capacity,
// not a second merchant registry or an unlimited parallel vending stock.
const VENDING_SUPPLIER='pim', VENDING_FOOD=Object.freeze(['noodle_bowl','black_fizz']);
export function offerVendingFood(available,choose){
  if(!available())return false;
  const session=G.flags,state=G.rpg,quotes=listing(VENDING_SUPPLIER).filter(q=>VENDING_FOOD.includes(q.id)&&q.key===q.id);
  let used=false;
  const opts=VENDING_FOOD.map(id=>{
    const q=quotes.find(row=>row.id===id);
    if(!q)return {t:R.def(id)?.name||'Unavailable',note:'Not stocked here',off:true};
    return {t:`Buy ${q.name} (${q.price} cr)`,note:q.ok?`${q.left} available · Shared stock with Pim’s Noodles`:q.why,off:!q.ok,
      f(){
        if(used||G.flags!==session||G.rpg!==state||!available())return false;
        const now=listing(VENDING_SUPPLIER).find(row=>row.key===q.key);
        if(!now?.ok||now.price!==q.price||now.left!==q.left)return false;
        const result=buy(VENDING_SUPPLIER,q.key,1);
        if(!result.ok)return false;
        used=true;audio.sfx('buy');G.api?.save?.();ui.toast(`${q.name} dispensed. −${result.total} cr`,'good');return true;
      }};
  });
  choose({name:'Food dispenser',sub:'Supplied by Pim’s Noodles',text:'Fresh noodle bowls and sealed Black Fizz. The dispenser shares stock and pricing with the original counter.',opts:[...opts,{t:'Not now',f:()=>{used=true;}}]});
  return true;
}
// Read-only route information: the actual fare authority remains the
// physical Halden Transit stop's existing travelTransit transaction.
export function offerTransitInformation(origin,available,choose){
  if(!available())return false;
  const session=G.flags,dist=s=>Math.hypot(s.at[0]-origin.x,s.at[2]-origin.z);
  const stops=[...HALDEN_TRANSIT_STOPS].sort((a,b)=>dist(a)-dist(b));
  const nearest=stops[0],free=isFree('halden'),routes=transitDestinations(nearest.id,free).filter(d=>d.local||G.places?.some(p=>p.id===d.id&&p.zone==='city'&&p.spots?.spawn));
  const fare=d=>d.cost===0?'Free':`${d.cost} cr`;
  let used=false;
  choose({name:'Transit information',sub:'Terrace Loop & Concord Shuttle',
    text:`Nearest boarding stop: ${nearest.name} (${Math.round(dist(nearest))} m). From there: ${routes.map(d=>`${d.name} — ${fare(d)}`).join('; ')}. Pay at a physical boarding stop, not at this information cabinet.${G.api?.busy?.()?' Finish the active job before using fast transit.':''}`,
    opts:[...stops.map(stop=>({t:`Track ${stop.name}`,note:`${Math.round(dist(stop))} m · ${stop.blurb}`,f(){
      if(used||G.flags!==session||!available())return false;
      used=true;const label='Halden Transit: '+stop.name;
      G.waypoint={zone:'city',pos:V3(...stop.at),label,precision:3};ui.toast('Waypoint: '+label,'info');return true;
    }})),{t:'Leave',f:()=>{used=true;}}]});
  return true;
}
Object.assign(haldenServiceApi, { offerApparelAlteration, offerCellCharge, offerCabinetCellCharge:available=>offerCellCharge('Cell charger','Halden public charging cabinet',available,o=>ui.choose(o),1,true), offerVendingFood:available=>offerVendingFood(available,o=>ui.choose(o)), offerTransitInformation:(origin,available)=>offerTransitInformation(origin,available,o=>ui.choose(o)), offerNightBunkRest, openKeysCutService, openSteamWashService, offerCourier: (...args) => missions.offerCourier(...args) });
