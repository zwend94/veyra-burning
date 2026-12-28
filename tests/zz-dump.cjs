const { open } = require('./lib.cjs');
(async () => { const [b, p] = await open(); await p.startHalden();
 console.log(await p.evaluate(() => VB.G.places.filter(q => q.boxes).map(q => q.id + ' @' + [q.x,q.y,q.z] + ' ' + Object.entries(q.spots).map(([k, s]) => k + ':' + [s.x - q.x, s.y - q.y, s.z - q.z].map(Math.round)).join(' ')).join('\n')));
 await b.close(); })();
