// The flagship opening uses the normal fleet action and the existing Waterline
// operation. The unheld default lets earlier Format-2 sorties finish in place.
export const WATERLINE_OPERATION = 'kharuun:waterline';
export const WATERLINE_LINE = 'blockade-line';
export const WATERLINE_FLEET_ACTION = 'waterline-break-the-line';
export const waterlineFleetPending = battle => Boolean(battle && !battle.ended &&
  battle.objectives[WATERLINE_LINE] === 'dominion');

export const WATERLINE_FLEET = {
  id: WATERLINE_FLEET_ACTION, zone: 'kharuun-orbit', kind: 'combined', title: 'Waterline: Break the blockade',
  foe: 'dominion', at: [0, -1850], pay: 0,
  operation: { id: WATERLINE_OPERATION, objective: WATERLINE_LINE, ours: 'kindling' },
  brief: 'The Dominion has sent a heavy inspection line out to seize the water convoy. Break the line from the flagship. Their fighter picket will still hold the descent route, so leave room in the hangar for your own sortie.',
  foes: [
    [['sentinel', 'Impound Writ']],
    [['bastion', 'Impound Writ'], ['sentinel', 'Last Notice']],
    [['resolute', 'Impound Writ'], ['bastion', 'Last Notice']],
    [['horizon', 'Impound Writ'], ['resolute', 'Last Notice'], ['sentinel', 'Outer Seal']],
    [['imperium', 'Impound Writ'], ['horizon', 'Last Notice'], ['resolute', 'Outer Seal']],
  ],
  reserve: [[], [], [['sentinel', 'Second Seal']], [['bastion', 'Second Seal']], [['aegis', 'Second Seal']]],
  style: { caution: .35, guile: .3, reserve: .15 },
  won: 'The line has broken. Board your fighter and clear the picket on the descent route.',
  lost: 'The flagship is out of the fight. The convoy is turning back.',
};
