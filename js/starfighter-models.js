// Original fighter shells built with the native alloy, canopy and nozzle
// pipeline. Low retains each airframe and its visible flight hardware.
import { STARFIGHTERS } from './starfighter-catalog.js';

const SIDES = [-1, 1], HARD = { flat: true };
const GLASS = 0x234855, PANEL = 0x394550, METAL = 0x8799a1, SEAL = 0x252c31;
const LIGHT = [0xe96864, 0x78efc7];

export function mountStarfighters(build, { hull, nozzle, skid, gun, C }) {
  for (const [id, { frame, engines, guns, rest, tier, seatY }] of Object.entries(STARFIGHTERS)) {
    build[id] = (k, [alloy, coat, stripe, dark], _paint, quality = 0) => {
      const { nose, tail, body, wing, tailplane, scanner, pylons } = frame;
      const noseWidth = scanner ? .4 : .2;
      const shoulder = pylons ? 1.13 : .97;
      hull(k, 0, [[-nose,noseWidth,.08,-.21],[-nose*.82,body*.58,.48,-.44],[-nose*.52,body*.89,.72,-.61],
        [-nose*.18,body,.85,-.9],[tail*.22,body*shoulder,.82,-1.02],[tail*.65,body*.85,.74,-.76],[tail,body*.49,.4,-.47]], alloy);
      hull(k, 0, [[-nose*.68,body*.31,.7,.41],[-nose*.4,body*.49,seatY+.56,.5],
        [-nose*.19,body*.5,seatY+.71,.55],[tail*.11,body*.38,seatY+.43,.57],[tail*.2,body*.29,.85,.6]], GLASS);
      k.taper(0, .82, tail*.35, body*.88, .31, tail*.65, .76, .91, dark, HARD);
      k.box(0, seatY+.68, -nose*.19, body*.7, .075, .13, METAL, HARD);
      k.box(0, .86, tail*.39, body*.51, .045, tail*.32, PANEL, HARD);
      for (const s of SIDES) {
        const reflect = (pts, scale = 1, z = 0) => pts.map(([x, distance]) => [s * x * scale, distance * scale + z]);
        k.plate(reflect(wing), -.16, .37, coat);
        k.plate(reflect(wing, .92, .036), .04, .18, alloy);
        k.plate(reflect(wing.slice(1, 4).concat([wing[0]]), .79, .12), .2, .09, stripe);
        k.plate(reflect(tailplane), .16, .22, coat);
        const [tipX, tipZ] = wing.reduce((a, b) => b[0] > a[0] ? b : a);
        k.taper(s*tipX*.86, .32, tipZ, .31, .3, tier*.14+.82, .54, .86, dark, HARD);
        k.box(s*tipX*.94,.29,tipZ,.15,.1,.22,LIGHT[s === -1 ? 0 : 1],{glow:1.15});
        skid(k, s*(1.25 + body*.47), -.57, tail*.31, -rest, .93 + body*.41);
        k.taper(s*body*.81, -.57, -nose*.24, body*.32,.24,nose*.35,.78,.8,PANEL,HARD);
        k.box(s*body*.43, .81, tail*.221, .085, .031, tail*.43, METAL, HARD);
        if (pylons) {
          k.taper(s*body*1.45, -.55, -.54, body*.39,.6,nose*.62,.77,.86,dark,HARD);
          k.box(s*body*1.45,-.78,-.79,body*.26,.12,nose*.44,coat,HARD);
          k.box(s*body*1.45,-.91,-.75,body*.16,.055,nose*.39,METAL,HARD);
        }
        if (quality >= 1) {
          k.box(s*body*.58,.92,tail*.42,.19,.045,.79,stripe,HARD);
          k.taper(s*body*.48,.94,tail*.58,.44,.09,.53,.8,.78,coat,HARD);
        }
        if (quality >= 2) {
          for (let i=0;i<4;i++) k.box(s*body*.43,.874,tail*.32+i*.18,.2,.045,.064,SEAL,HARD);
          k.box(s*body*.42,.95,tail*.62,.16,.047,.25,METAL,HARD);
        }
      }
      const panels = (x, z, width, length) => {
        k.taper(x, .18, z, width, .68, length, .78, .91, dark, HARD);
        k.taper(x, .56, z-.3, width*.94, .46, length*.87, .69, .84, coat, HARD);
        k.box(x, .8, z-.46, width*.48, .055, length*.52, stripe, HARD);
      };
      switch (frame.layout) {
        case 'runners':
          for (const s of SIDES) hull(k,s*2.8,[[-4.43,.13,.07,-.24],[-3.49,.39,.38,-.28],[-1.93,.5,.62,-.4],[.88,.41,.35,-.35]],coat);
          break;
        case 'keel':
          k.taper(0,1.28,tail*.63,.4,1.03,1.89,.45,.68,coat,HARD);
          k.box(0,1.71,tail*.6,.15,.13,.86,stripe,HARD);
          break;
        case 'sensor-pod':
          hull(k,3.1,[[-4.68,.38,.43,-.39],[-4.51,.66,.72,-.55],[-2.38,.82,.76,-.56],[.74,.59,.59,-.42]],coat);
          k.tor(3.1,.05,-4.65,.43,.098,METAL,{seg:14,rs:5});
          k.cyl(3.1,.05,-4.74,.3,.31,.09,0x7ee9db,{rx:Math.PI/2,seg:14,glow:1});
          break;
        case 'magazine':
          for (const s of SIDES) panels(s*3.22,-.75,1.28,4.32);
          break;
        case 'vanes':
          for (const s of SIDES) k.taper(s*2.19,1.28,tail*.47,.28,1.24,2.12,.49,.59,coat,HARD);
          break;
        case 'strike-rails':
          for (const s of SIDES) hull(k,s*2.42,[[-5.17,.32,.21,-.53],[-3.92,.53,.57,-.59],[-1.31,.6,.77,-.7],[1.66,.57,.55,-.61]],dark);
          break;
        case 'sensors':
          for (const s of SIDES) {
            hull(k,s*2.53,[[-5.67,.08,.28,-.02],[-4.72,.2,.49,-.19],[-3.53,.32,.56,-.31],[-1.23,.36,.46,-.22]],coat);
            k.box(s*2.53,.36,-5.5,.16,.17,.32,0x77e9db,{glow:1});
          }
          break;
        case 'armor':
          for (const s of SIDES) panels(s*3.94,-1,1.92,4.4);
          hull(k,0,[[-5.93,.72,.13,-.78],[-4.89,1.8,.38,-1.04],[-3.87,2.01,.4,-1.06],[-3.1,1.79,.42,-1]], coat);
          break;
      }
      for (const [x, y, z, r] of engines) {
        hull(k, x, [[z-3.6*r,r*.38,y+r*.46,y-r*.46],[z-2.9*r,r*1.02,y+r*1.13,y-r*.96],
          [z-1.3*r,r*1.12,y+r*1.25,y-r*1.17],[z-.48*r,r*1.03,y+r*1.04,y-r*.99]], dark);
        k.taper(x,y+r*.93,z-r*2.21,r*1.3,r*.36,r*1.8,.68,.79,coat,HARD);
        k.box(x,y+r*1.144,z-r*2.47,r*1.08,.052,r*.76,SEAL,HARD);
        for (let i=0;i<3;i++) k.box(x,y+r*1.18,z-r*(2.78-i*.24),r*.94,.05,.058,METAL,HARD);
        nozzle(k,x,y,z,r,C.engine,quality === 2 ? 14 : 10);
      }
      for (const [x,y,z] of guns) {
        const r = pylons ? .17 : .11;
        k.taper(x,y,z+.71,r*4,r*3.8,1.17,.65,.85,dark,HARD);
        gun(k,x,y,z,1.14,r,METAL);
      }
      skid(k,0,-.52,-nose*.54,-rest,1.14);
      k.taper(0,-.41,-nose*.65,body*.6,.30,nose*.17,.73,.84,coat,HARD);
      if (scanner) {
        const x = body*.89;
        k.taper(x,1.08,-nose*.38,.59,.53,1.22,.69,.78,dark,HARD);
        k.box(x,1.02,-nose*.38-.58,.42,.23,.045,0x6deaee,{glow:1.1});
        k.taper(x,1.42,-nose*.31,.26,.23,.59,.75,.88,coat,HARD);
      }
    };
  }
}
