// Elyndra's public landing support has one surveyed collision footprint. The
// visible decks use three construction patterns selected by settlement role.
// All detailing stays flush, inside that footprint and clear of parked craft.
const FAMILY = Object.freeze({academy:'civic', forest:'survey', salvage:'service', monastery:'survey', ruins:'survey', archive:'service'});
export function elyndraPadFamily(kind) { return FAMILY[kind] || 'civic'; }
export function buildElyndraPad(k, x, y, z, kind, {trim, stone, glow}) {
  const family = elyndraPadFamily(kind);
  const flat = {flat:true};
  if (family === 'civic') {
    k.cyl(x,y-.17,z,17,17,.36,trim,{...flat,seg:32});
    k.tor(x,y-.105,z,11.8,.18,glow,{rx:Math.PI/2,seg:32,rs:4});
    for (const side of [-1,1]) k.box(x+side*14,y+.06,z,1,.04,8,stone,flat);
  } else if (family === 'service') {
    // A working central lane and two detachable service aprons.
    k.box(x,y-.17,z,34,.36,24,trim,flat);
    for (const side of [-1,1]) {
      k.box(x,y-.17,z+side*15,26,.36,6,stone,flat);
      k.box(x,y+.06,z+side*10,25,.04,.45,glow,flat);
      for (const end of [-1,1]) k.box(x+end*10,y+.06,z+side*15,3,.04,.45,trim,flat);
    }
  } else {
    // Compact octagonal survey deck with paired instrument approaches.
    k.cyl(x,y-.17,z,17,17,.36,trim,{...flat,seg:8});
    for (const side of [-1,1]) {
      k.box(x+side*8,y+.06,z,1,.04,22,stone,flat);
      k.box(x+side*8,y+.09,z,0.24,.025,16,glow,flat);
    }
    k.box(x,y+.06,z,10,.04,1,stone,flat);
  }
  return family;
}
