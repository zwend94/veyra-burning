// Existing Votive civic campus, built by the same native Kit/Forge-style
// static batch as its walls. Six older public hall frontages formerly shared
// one continuous glass stripe and three identical slab windows per wing.
// The replacement shapes stay within the existing elevated façade envelope:
// no new floor, leased model, collider, interaction, material or texture.
const ceramic = 0xf0e3cb, stone = 0xc4b59b, bronze = 0x937950;
const deep = 0x527a80, teal = 0x547c79, jade = 0x6f9186;
const ink = 0x52677a, fired = 0xb07b58, plum = 0x746a82;
const flat = {flat:true};
export const VOTIVE_FACADE_KINDS = Object.freeze([
  'ministry','archive','university','embassy','garden','residence',
]);

// A triangle-neutral replacement for the former 2 glass ribbons and 18
// window/frame boxes (240 triangles total per hall). The original eight-metre
// entrance and existing pillars, signs, roof and collision remain untouched.
export function addVotiveFacade(K, venue) {
  const [,x,z,w,d,h,kind] = venue;
  if (!VOTIVE_FACADE_KINDS.includes(kind)) return false;
  const front = z+d/2, start = 4.6, span = w/2-start-.6;
  const middle = start+span/2, y = h*.57, height = h*.28;
  for (const s of [-1,1]) {
    const at = a => x+s*a;
    const box = (a,b,width,high,depth,colour,offset=.69) =>
      K.box(at(a),b,front+offset,width,high,depth,colour,flat);
    // Recessed ceramic/metal frame plus inset, slightly projecting glass.
    // Tapered upper apertures have an authored silhouette, not an image
    // painted over a generic rectangle. The pane sits into the frame.
    const window = (a,b,width,high,colour,head=1,frame=stone) => {
      if (head!==1) {
        K.taper(at(a),b,front+.69,width,high,.30,head,1,frame,flat);
        K.taper(at(a),b,front+.88,width-.37,high-.36,.10,head,1,colour,flat);
      } else {
        box(a,b,width,high,.30,frame);
        box(a,b,width-.37,high-.36,.10,colour,.88);
      }
    };
    const sill = (a,b,width,colour=bronze) =>
      box(a,b,width,.20,.44,colour,.77);
    const mullion = (a,b,high,colour=bronze) =>
      box(a,b,.14,high,.18,colour,1.00);
    if (kind==='ministry') {
      // Broad counting-house clerestory: five evenly divided glazed lights,
      // an emphatic mineral header and metal register-like ledge.
      window(middle,y,span-.35,height*.74,ink,1,ceramic);
      for (const u of [.2,.4,.6,.8]) mullion(start+span*u,y,height*.74-.44);
      sill(middle,y-height*.39,span-.2);
      box(middle,y+height*.50,span-.15,.24,.38,ceramic,.73);
    } else if (kind==='archive') {
      // Three narrow, tapered reading windows; deep violet ceramic frames
      // echo the protected records and the existing Hall of Records signage.
      for (const u of [1/6,.5,5/6])
        window(start+span*u,y,span*.26,height,plum,.70,stone);
      sill(middle,y-height*.53,span-.15);
      box(middle,y+height*.52,span*.80,.16,.34,ceramic,.71);
    } else if (kind==='university') {
      // Paired taller teaching-room windows and independently shaped aprons.
      // The shoulders taper upward; lower mouldings reverse the silhouette.
      for (const u of [.27,.73]) {
        const a=start+span*u, width=span*.41;
        window(a,y+height*.04,width,height*.90,jade,.63,ceramic);
        box(a,y,width*.72,.13,.16,bronze,.98);
        K.taper(at(a),y-height*.52,front+.72,width,.26,.36,.82,1,fired,flat);
      }
    } else if (kind==='embassy') {
      // Paired diplomatic rooms: restrained dark coloured glass and
      // tall bronze piers give the two wings a more formal rhythm.
      for (const u of [.28,.72]) window(start+span*u,y,span*.35,height*.87,deep,1,stone);
      for (const u of [.08,.5,.92])
        box(start+span*u,y,.28,height*.98,.42,bronze,.74);
      sill(middle,y-height*.51,span-.15,ceramic);
    } else if (kind==='garden') {
      // The museum's conservatory-like glazed wing behind its original
      // open entrance. Four vertical lights within a clipped ceramic head.
      window(middle,y,span-.25,height*.94,jade,.78,ceramic);
      for (const u of [.2,.4,.6,.8]) mullion(start+span*u,y,height*.84,teal);
      box(middle,y,span*.73,.16,.18,bronze,.98);
      sill(middle,y-height*.51,span-.15,stone);
    } else {
      // Residential rhythm: separate domestic-sized glazed bays with deep
      // fired ceramic sills instead of a single institutional glass slab.
      for (const u of [1/6,.5,5/6]) {
        const a=start+span*u;
        window(a,y,span*.26,height*.72,deep,1,teal);
        sill(a,y-height*.40,span*.29,fired);
      }
    }
    // The original side wall remains solid/collidable: this is shallow
    // glazed ceramic relief at window height, seated into that wall.
    K.box(x+s*(w/2+.61),y,z,.12,.52,d-4,kind==='archive'?plum:teal,flat);
  }
  return true;
}
