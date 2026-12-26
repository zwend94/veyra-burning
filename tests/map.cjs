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

// --- where you are, levels, pan and zoom, picking a destination (js/mapui.js)
const look = () => p.go(() => { const cv = document.querySelector('.map .chart'), r = cv.getBoundingClientRect(), pr = document.querySelector('.map .panel-list').getBoundingClientRect(), [x, y] = (cv.dataset.you || 'off').split(',').map(Number);
  const px = cv.dataset.you === 'off' ? null : cv.getContext('2d').getImageData(Math.round(x * devicePixelRatio), Math.round(y * devicePixelRatio), 1, 1).data;
  return { here: document.querySelector('.map .here').textContent, layer: cv.dataset.layer, zoom: +cv.dataset.zoom, you: cv.dataset.you, youPx: px && [...px], chart: [r.width, r.height], panel: [pr.left - r.left, pr.top - r.top, pr.width, pr.height], me: document.querySelector('.map .layers .me')?.textContent, pressed: document.querySelector('.map .layers [aria-pressed="true"]')?.textContent }; });
await p.keyboard.press('KeyM'); await p.waitForTimeout(150); await p.sim(.1); await p.waitForTimeout(250);
const g = await look();
p.ok(/You are here/.test(g.here) && /Halden Terrace/.test(g.here) && /Street level/.test(g.here) && /On foot/.test(g.here), `the strip says where you are ("${g.here}")`);
p.ok(g.layer === 'street' && g.me === 'Street level' && g.pressed === 'Street level', 'the map opens on your own level');
const [yx, yy] = (g.you || 'off').split(',').map(Number);
p.ok(g.you !== 'off' && yx < g.panel[0] - 10 && yy > 0 && yy < g.chart[1], `you are drawn on the open part of the map, clear of the list (${g.you}, list from x ${Math.round(g.panel[0])})`);
p.ok(g.youPx && g.youPx[0] > 200 && g.youPx[1] > 150, `the marker is bright where you stand (${g.youPx})`);
const chart = await p.locator('.map .chart').boundingBox();
await p.mouse.move(chart.x + yx, chart.y + yy);
await p.mouse.wheel(0, -120);
await p.waitForTimeout(150);
const z1 = await look(), [zx, zy] = (z1.you || 'off').split(',').map(Number);
p.ok(z1.zoom > g.zoom, `the wheel zooms in (${g.zoom} to ${z1.zoom})`);
p.ok(Math.abs(zx - yx) < 3 && Math.abs(zy - yy) < 3, `zoom keeps the point under the mouse in place (${g.you} to ${z1.you})`);
await p.mouse.move(chart.x + zx, chart.y + zy);
await p.mouse.down();
await p.mouse.move(chart.x + zx - 68, chart.y + zy - 40, { steps: 6 });
await p.mouse.up();
await p.waitForTimeout(100);
const d1 = await look(), [dx, dy] = (d1.you || 'off').split(',').map(Number);
p.ok(Math.abs(dx - zx + 68) < 4 && Math.abs(dy - zy + 40) < 4, `dragging moves the chart with the pointer (${z1.you} to ${d1.you})`);
await p.click('.map .zoom button:text-is("Center on me")'); await p.waitForTimeout(100); const c1 = await look(), [cx, cy] = (c1.you || 'off').split(',').map(Number);
p.ok(c1.you !== 'off' && cx > c1.panel[0] * .2 && cx < c1.panel[0] * .9 && cy > c1.chart[1] * .25 && cy < c1.chart[1] * .75, `Center on me brings you back to the middle of the open part (${c1.you})`);
await p.click('.map .layers button:text-is("Underground")'); await p.waitForTimeout(100); p.ok((await look()).layer === 'under', 'a level button shows that level');
await p.click('.map .places li:has(b:text-is("Glass Market")) .lvl'); await p.waitForTimeout(150);
const pick = await p.go(() => { const c = document.querySelector('.map .pick'); return { shown: !c.hidden, text: c.textContent, steps: c.querySelectorAll('.route li').length }; });
p.ok(pick.shown && /Above you/.test(pick.text) && pick.steps > 0, `picking a row shows its level and how to get there ("${pick.text.slice(0, 90)}")`);
await p.shot('map-picked');
await p.keyboard.press('Escape'); await p.waitForTimeout(150); p.ok(await p.go(() => document.querySelector('.map .pick').hidden && !!document.querySelector('.map')), 'Escape puts the details away first');
await p.keyboard.press('KeyM'); await p.waitForTimeout(300);

// --- a phone: the map stays the main thing, the list is a bottom sheet, and the marker is not under it
await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(200);
await p.keyboard.press('KeyM'); await p.waitForTimeout(150); await p.sim(.1); await p.waitForTimeout(300);
const ph = await look(), fh = await p.go(() => Math.max(...[...document.querySelectorAll('.map .filters button')].map(b => b.getBoundingClientRect().height)));
const [px2, py2] = (ph.you || 'off').split(',').map(Number);
p.ok(ph.chart[1] > 844 * .6, `the map takes most of the screen (${Math.round(ph.chart[1])} px of 844)`);
p.ok(ph.panel[2] > 370 && Math.abs(ph.panel[1] + ph.panel[3] - ph.chart[1]) < 3, `the list is a sheet along the bottom (${ph.panel.map(Math.round)})`);
p.ok(ph.you !== 'off' && py2 < ph.panel[1] - 10, `you are drawn above the sheet (${ph.you}, sheet from y ${Math.round(ph.panel[1])})`);
p.ok(fh <= 44, `filter buttons are compact (${fh} px)`);
await p.shot('map-phone');
await p.keyboard.press('KeyM'); await p.waitForTimeout(300);
}).catch(e => { console.log(e); process.exit(1); });
