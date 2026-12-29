// One refill shared by the established residence bed and owned-corvette rest.
// Location, timing, cost, availability and save ownership belong to callers.
export function restorePersonalVitals(player){
  player.hp=player.maxHp;
  player.focus=player.focusMax;
  player.charges=player.chargeMax??3;
}
export function needsPersonalRest(player){
  return !!player&&[player.hp,player.maxHp,player.focus,player.focusMax,player.charges,player.chargeMax??3].every(Number.isFinite)&&
    (player.hp<player.maxHp||player.focus<player.focusMax||player.charges<(player.chargeMax??3));
}
