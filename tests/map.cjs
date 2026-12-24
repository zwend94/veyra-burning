require('./lib.cjs').run(async p => { // the map (M): filter buttons hide places, objectives and enemies, and the choice is kept
await p.go(() => VB.spawnAt('halden'));
await p.waitForTimeout(300);
const read = () => p.go(() => {
  const all = [...document.querySelectorAll('.map .places li')], lis = all.filter(l => l.dataset.kind !== 'shop'), cv = document.querySelector('.map .chart'); // shops have their own filter, off at first
  return { open: !!document.querySelector('.map') && VB.ui.isOpen(), rows: lis.filter(l => !l.hidden).length, rowsAll: lis.length, marks: cv?.dataset.marks, shops: all.length - lis.length, shopsShown: all.filter(l => l.dataset.kind === 'shop' && !l.hidden).length,
    pressed: Object.fromEntries([...document.querySelectorAll('.map .filters button')].map(b => [b.textContent, b.getAttribute('aria-pressed')])),
    active: VB.missions.markers().filter(m => m.zone === 'city' && m.kind === 'story').length, objs: VB.missions.markers().filter(m => m.zone === 'city').length };
});
const btn = name => p.click(`.map .filters button:text-is("${name}")`);

await p.keyboard.press('KeyM'); await p.waitForTimeout(150); await p.sim(.1); await p.waitForTimeout(250);
const a = await read();
p.ok(a.open && a.rowsAll > 0 && a.rows === a.rowsAll, `M opens the map with every row shown (${a.rows} of ${a.rowsAll})`);
p.ok(['Places', 'Objectives', 'Enemies'].every(k => a.pressed[k] === 'true'), 'all three filters start on');
p.ok(a.shops > 0 && !a.shopsShown && a.pressed.Shops === 'false', `the shops filter starts off (${a.shops} shops behind it)`);
await btn('Shops'); await p.waitForTimeout(150); const s1 = await read(); await btn('Shops'); await p.waitForTimeout(150); const s0 = await read();
p.ok(s1.shopsShown === s1.shops && s1.marks.endsWith(`${s1.shops} shops`) && !s0.shopsShown && s0.marks === a.marks, `Shops on lists and draws them, off puts them away ("${s1.marks}")`);
p.ok(a.marks && a.marks.startsWith(`${a.rowsAll} places`), `canvas draws every place: "${a.marks}"`);
const rows = await p.go(() => [...document.querySelectorAll('.map .places li')].map(l => ({ dist: l.querySelector('em').textContent, taxi: [...l.querySelectorAll('button')].some(b => /sky-taxi/.test(b.textContent)) })));
p.ok(rows.every(r => /\d/.test(r.dist) && !/NaN|undefined/.test(r.dist)), `every row says how far it is (${rows.slice(0, 3).map(r => r.dist).join(', ')})`);
p.ok(rows.some(r => r.taxi) && rows.some(r => !r.taxi), `no taxi to where you already stand (${rows.filter(r => r.taxi).length} of ${rows.length} rows offer one)`);

await btn('Places'); await p.waitForTimeout(150);
const b = await read();
p.ok(b.rows === 0 && b.pressed.Places === 'false' && b.marks.startsWith('0 places'), `Places off hides every place row and blip ("${b.marks}")`);

await btn('Places'); await p.waitForTimeout(150);
const c = await read();
p.ok(c.rows === a.rowsAll && c.marks === a.marks, 'Places on shows them again');

await btn('Objectives'); await p.waitForTimeout(150);
const d = await read();
const expect = a.active > 0 ? a.active : 0;
p.ok(d.pressed.Objectives === 'false' && d.marks.endsWith(`${expect} objectives`), `Objectives off keeps only the active objective ("${d.marks}", expected ${expect} of ${a.objs})`);

await btn('Enemies'); await p.waitForTimeout(150);
const e = await read();
p.ok(e.pressed.Enemies === 'false' && e.rows === d.rows && e.marks === d.marks, 'Enemies off leaves the city map alone (no hostile places in the city)');
await p.shot('map-filters');

await p.keyboard.press('KeyM'); await p.waitForTimeout(150); await p.sim(.1); await p.waitForTimeout(250);
p.ok(!(await p.go(() => VB.ui.isOpen())), 'M closes the map');
const saved = await p.go(() => Object.values(localStorage).some(v => v.includes('"mapFilter"') && v.includes('"places":true') && v.includes('"objectives":false') && v.includes('"enemies":false')));
p.ok(saved, 'the filter choice is saved with the other settings');

await p.keyboard.press('KeyM'); await p.waitForTimeout(150); await p.sim(.1); await p.waitForTimeout(250);
const f = await read();
p.ok(f.open && f.pressed.Places === 'true' && f.pressed.Objectives === 'false' && f.pressed.Enemies === 'false' && f.rows === a.rowsAll && f.marks === e.marks, 'reopening the map keeps the choice');
await p.keyboard.press('KeyM'); await p.waitForTimeout(300);
}).catch(e => { console.log(e); process.exit(1); });
