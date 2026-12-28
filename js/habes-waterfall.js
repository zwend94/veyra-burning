// Original low-cost Silverfall water dressing. All pieces sit within the
// existing waterfall/pool envelope, are part of the same batched Kit, and
// never contribute collision. Neither animation nor a new shader is needed.
export function dressSilverfallWater(k,x,z,o){
 const flow=[
  [-6.65,.48,11.75,0x78bdaf],[-5.45,.70,11.45,0xa8d7cc],
  [-3.65,1.05,11.90,0x69b8af],[-2.1,.37,11.72,0xc0e6dc],
  [-.7,.82,11.55,0x8bccc0],[.72,.45,11.82,0xb8e2d8],
  [2.5,.95,11.48,0x71bcb1],[4.15,.55,11.85,0xa4d4ca],
  [5.72,.76,11.65,0x92cdbf],[6.94,.31,11.52,0xd0eee3]
 ];
 // Staggered aerated strands in front of the old teal water sheet.
 for(const [dx,w,h,c] of flow)k.box(x+dx,13-h/2,z-31.84,w,h,.045,c,o);
 // Broken low foam and small ripples stay above the existing pool surface.
 for(const [dx,w,dz,c] of [[-5.8,2.1,-30.9,0xd0e9dd],[-2.9,3.2,-30.6,0xa6d7cd],[.9,3.8,-30.8,0xc5e6db],[5.3,2.4,-30.5,0xabdace],[-3.3,4.5,-28.8,0x81c4bc],[3.1,4.3,-28.1,0x7ebbb1],[.2,7.0,-26.1,0x8cc8bd]]){
   k.box(x+dx,.278,z+dz,w,.025,.14,c,o);
 }
 // Actual brass reserve graduations on the original ivory spillway face.
 // The lowest mark is intentionally longer, as described by the heritage text.
 for(const [h,w] of [[1.20,1.25],[2.25,.86],[3.30,.86],[4.35,.86]])k.box(x+8.5,h,z-33.955,w,.085,.11,0xb19a61,o);
}
