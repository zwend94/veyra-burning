// Authored original Act I practitioners. The Vow's public denial of the Hush
// is not evidence about the Silencers, its origin, or the Drowning.
export const MALEK_LOOK = Object.freeze({
  species:'human', skin:0xc9a18b, hair:0xc7c4c6, hairStyle:2, beard:1,
  stern:true, officer:true, coat:0x282c44, coat2:0x9c8c72, trousers:0x272837,
  tails:true, sash:0xa95640, armor:1, pad:0xd7c8a6, height:2.04, build:1.04,
  gun:false, blade:0xff2020, model:'lord-malek',
});
export const ACT1_DUELISTS = Object.freeze({
  // Historical memory only. He is a formidable teacher, never a kill or reward.
  memoryMalek:Object.freeze({name:'Lord Malek',hp:160,dmg:.72,guard:.42,slow:1.3,col:0xff2020,look:MALEK_LOOK,second:{}}),
  examiner: Object.freeze({ name:'Examiner Sera Renn', hp:116, dmg:.42, guard:.34, slow:1.8, col:0xe09a59,
    look:{species:'human',skin:0x926c57,hair:0x322a34,officer:true,coat:0x505773,coat2:0x92643d,trousers:0x232d3e,armor:1,height:1.79,build:.93,gun:false,blade:0xe09a59} }),
  apprentice: Object.freeze({ name:'Ordan Fen', hp:182, dmg:.55, guard:.46, slow:1.55, col:0xf2d288,
    look:{species:'human',skin:0xbc937d,hair:0x352e2a,coat:0xc2b8a0,coat2:0x353b4c,trousers:0x343744,armor:1,robe:true,sash:0xb4674b,height:1.91,build:1.12,gun:false,blade:0xf2d288},
    second:{dmg:.7,guard:.26,slow:1.12} }),
});
