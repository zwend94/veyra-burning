// One row per model added in asset fidelity phase 2. The manifest is generated
// from this (tools/update-asset-manifest.mjs), so ids, paths and intended use
// are written once.
const cad=name=>'tools/cad/designs/'+name+'/project/main.asm.txt';
const row=(path,family,title,source,use,extra={})=>({path,family,title,facing:'+Z',source,use,...extra});

export const collection={
  overrides:{},
  added:{
    'horizon-bridge':row('interiors/horizon-bridge','spacecraft-interiors','Relay command bridge shell','tools/build-bridge-assets.mjs',
      'Walkable Measured Horizon bridge shell: 20 x 16 m, floor at y=0, open viewport toward -Z, doorway at +Z. Consumer owns collision.',{facing:'-Z viewport',collision:false}),
    'bridge-dressing':row('interiors/bridge-dressing','spacecraft-interiors','Relay bridge furnishings','tools/build-bridge-assets.mjs',
      'Stations, chairs and command table placed for the bridge shell; same origin. Built from the console and chair designs so it costs three draws.',{collision:false}),
    'command-console':row('props/command-console','consoles','Command console',cad('command-console'),
      'Close-up bridge console with three displays; command rooms and control centres.',{lod:'LOD0; station-helm, station-twin and station-compact serve distant rows'}),
    'station-helm':row('props/station-helm','consoles','Helm station',cad('station-helm'),'Wide single-display station for helm, traffic or dispatch desks.',{lod:'LOD1 of the console family'}),
    'station-twin':row('props/station-twin','consoles','Twin-screen station',cad('station-twin'),'Two-display station for sensor or records desks.',{lod:'LOD1 of the console family'}),
    'station-compact':row('props/station-compact','consoles','Compact station',cad('station-compact'),'Narrow station for corridors, lift lobbies and shop counters.',{lod:'LOD1 of the console family'}),
    'holo-table':row('props/holo-table','consoles','Holographic command table',cad('holo-table'),'Chart table with a wire globe; briefing rooms and relay halls.'),
    'command-chair':row('props/command-chair','furniture','Command chair',cad('command-chair'),'Bridge, office and cockpit-adjacent seating.'),
    'cargo-crate':row('props/cargo-crate','furniture','Cargo crate',cad('cargo-crate'),'Hangars, pads, markets and holds.'),
    'pump-skid':row('props/pump-skid','industrial','Pump skid',cad('pump-skid'),'Foundry, pump rooms, water works and hangar plant.')
  }
};
