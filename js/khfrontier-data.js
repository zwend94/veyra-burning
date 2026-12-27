// Surveyed local destinations within the existing basin; no additional zone.
const region = (id,name,x,z,blurb,color) => ({
 id,name,x,z,blurb,color,pad:{x:x-34,z:z+13},spawn:{x:x-22,z:z+13},
 square:{x,z:z+10},contact:{x:x+12,z:z+11},receipt:{x:x-10,z:z-9},market:{x:x+25,z:z+11}
});
export const FRONTIER = [
 region('glass','Glass Expanse',445,-410,'Salvage shelters and grounded freight remains.',0xa98970),
 region('redscar','Redscar Canyon',1120,-175,'Wind-cut trails, wash gauges and independent drivers.',0x9c513c),
 region('irongrave','Irongrave',540,375,'A scrapyard town and the public delivery ledger.',0x60696b)
];
export const FRONTIER_FLATS = FRONTIER.map(({x,z})=>({x,z,r:64,fade:32,y:0}));
export const FRONTIER_ROADS = [
 [[404,-236],[407,-300],[445,-346],[445,-372],[445,-382]],
 [[950,185],[950,130],[925,18],[985,-80],[1040,-135],[1120,-135]],
 [[450,70],[430,135],[440,215],[495,295],[540,337]]
];
