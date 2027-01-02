// The people of the two towers, by their clothes. Shared by the floor builders and the jobs that staff them.
import { LOOKS } from './people.js';

const civ = (coat, coat2, more = {}) => ({ ...LOOKS.ngozi, coat, coat2, ...more });
Object.assign(LOOKS, {
  spire_clerk: { ...LOOKS.ngozi, coat: 0x3a3d52, coat2: 0xb0924a, hat: 'band', hatColor: 0x3a3d52, robe: false },
  spire_civ_a: civ(0x6a4a3c, 0xd9a441), spire_civ_b: { ...LOOKS.tobin, pack: false, coat: 0x376d92, coat2: 0xe8dcc0 }, spire_civ_c: { ...LOOKS.mirel, coat: 0x55636f, hatColor: 0x6a3a48 },
  spire_civ_d: { ...LOOKS.hob, coat: 0x4a4a3a, apron: 0x4a4a3a }, spire_civ_e: civ(0x7a3a6a, 0x58d8d0, { skin: 0x5f8fa0 }), spire_host: { ...LOOKS.wenna, coat: 0x2b6e73, coat2: 0xe8dcc0 },
  spire_guard: { ...LOOKS.trooper, gun: false },
  airside_clerk: { ...LOOKS.ngozi, coat: 0x3a4a50, coat2: 0xffa53d, hat: 'band', hatColor: 0x3a4a50, robe: false },
  airside_crew: { ...LOOKS.hob, coat: 0x2f6a70, coat2: 0xe8dcc0, hatColor: 0x2f6a70, pack: false },
  airside_controller: { ...LOOKS.mirel, coat: 0x5a646c, coat2: 0x6ff0e0, hat: false },
  airside_host: { ...LOOKS.tobin, coat: 0x6a4a3c, coat2: 0xffc070, pack: false },
});
