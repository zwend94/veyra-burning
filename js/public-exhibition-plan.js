export const EXHIBITS=[
 ['Spacecraft','relay-courier',100,110],['Vehicles','terrace-runabout',100,114],
 ['Characters','dockhand',110,100],['Architecture','chandra-garden-arcade',114,100],
 ['Equipment','external-kaykit-solarpanel',124,110],['Furniture','table-set',124,114],
 ['Environment','kharuun-wind-ledge',110,124],['Hush artifacts','listener-chime',114,124],
 ['Architecture','metro-civic-colonnade',96,48],['Equipment','external-kaykit-cargo-a',96,64]
].map(([category,id,x,z],i)=>({category,id,x,z,trail:i>=8}));
