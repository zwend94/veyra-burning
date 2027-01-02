// Original passenger-shuttle exterior details; all service fittings stay
// inside its existing flight/collision envelope. Native Kit batches remain
// two meshes, no added asset leases, textures, runtime lights or colliders.
export function mountPassengerFidelity(build,{C}) {
 const original=build.shuttle;
 build.shuttle=(k,cols,paint,q=1)=>{
  original(k,cols,paint,q);
  const ivory=0xd8d6cc,marine=0x3f6f9a,seal=0x293a43,brushed=0x89999e;
  for(const s of [-1,1]){
   // A continuous recessed cabin glazing surround and a sculpted wing-root
   // fairing give the civilian hull a recognisable purpose at every tier.
   k.box(s*2.49,.7,-.3,.10,.84,8.55,seal,{flat:true});
   k.taper(s*3.05,-.84,2.65,1.35,.52,3.35,.64,.78,marine,{flat:true});
   if(q>=1){
    for(let i=0;i<9;i++){
     // Raised beveled surround is shallower than the existing emissive window.
     k.taper(s*2.503,.7,-4.1+i*.95,.78,.12,.76,.83,.79,brushed,{rz:-s*Math.PI/2,flat:true});
    }
    // Boarding hatch service jamb and step: no change to actual access routes.
    k.box(s*2.57,-.55,-5.37,.07,1.95,.10,seal,{flat:true});
    k.box(s*2.57,-.55,-4.43,.07,1.95,.10,seal,{flat:true});
    k.box(s*2.57,-1.57,-4.9,.16,.09,.95,brushed,{flat:true});
    k.box(s*2.61,-1.46,-4.9,.07,.07,.7,C.ember,{flat:true});
   }
   if(q>=2){
    // Cabin safety strips, tiny service lights and bonded inspection covers.
    k.box(s*2.56,.19,-.3,.08,.065,8.1,ivory,{flat:true});
    k.box(s*2.56,1.15,-.3,.08,.065,8.1,ivory,{flat:true});
    k.box(s*2.61,-.42,-4.56,.06,.18,.11,C.window,{glow:1.12,flat:true});
    k.box(s*2.61,-.68,-4.56,.06,.10,.10,C.ember,{glow:1.12,flat:true});
    k.box(s*3.05,-.55,2.13,.66,.06,.77,seal,{flat:true});
    k.box(s*3.05,-.505,2.13,.52,.03,.59,brushed,{flat:true});
    for(let i=0;i<3;i++)k.box(s*3.05,-.477,1.94+i*.19,.39,.022,.07,marine,{flat:true});
   }
  }
 };
}
