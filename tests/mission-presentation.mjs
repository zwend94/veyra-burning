// Node check: shared mission classes, palette, filters and preferences (no browser). node tests/mission-presentation.mjs
import { MISSION_CLASSES, MISSION_ORDER, MISSION_FILTERS, filterAdmits, classifyJob, classifyStory, missionColor, missionColorInt, createMissionPrefs, PREFS_KEY, MISSION_PRECEDENCE, precedence, dedupeDestinations } from '../js/mission-presentation.js';
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
ok(missionColor('main') === '#B78AFF' && missionColor('act') === '#60A5FA' && missionColor('convergence') === '#F472B6' && missionColor('side') === '#E9C46A', 'the four class colours');
ok(missionColor('nonsense') === '#E9C46A' && missionColorInt('main') === 0xB78AFF, 'unknown classes fall back to side; integer colours for markers');
ok(classifyJob('cv_kharuun') === 'convergence' && classifyJob('quest_heist') === 'side' && classifyJob(undefined) === 'side', 'convergence jobs are cv_*; everything else is side');
ok(classifyStory({ convergenceWaiting: true }) === 'convergence' && classifyStory() === 'main', 'Convergence takes precedence over the generic campaign class');
ok(MISSION_ORDER.join() === 'main,act,convergence,side' && Object.isFrozen(MISSION_CLASSES), 'stable order, frozen table');
ok(MISSION_FILTERS.map(f => f.label).join('|') === 'All|Campaigns|Acts|Convergence|Side Missions', 'filters: All, Campaigns, Acts, Convergence, Side Missions');
ok(filterAdmits('all', 'act') && filterAdmits('acts', 'act') && !filterAdmits('acts', 'main') && filterAdmits('side', 'side') && !filterAdmits('campaigns', 'convergence'), 'filters admit their own class only');
const box = () => { const m = new Map(); return { m, getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
let st = box(), p = createMissionPrefs(st);
ok(p.visible() && p.collapsed('main') === null, 'defaults: visible, no collapse choice');
p.setCollapsed('side', true); p.setVisible(false); p.setVisible(true);
ok(p.collapsed('side') === true && p.visible(), 'hiding and restoring keeps individual collapse');
const q = createMissionPrefs(st); ok(q.collapsed('side') === true, 'preferences survive a reload');
ok(!createMissionPrefs({ getItem: () => 'junk', setItem() {} }).snapshot().hidden && createMissionPrefs({ getItem: () => JSON.stringify({ hidden: 1, collapsed: { x: true, main: 'y' } }), setItem() {} }).snapshot().hidden === false, 'damaged storage is ignored');
ok(createMissionPrefs({ getItem() { throw new Error('denied'); }, setItem() { throw new Error('full'); } }).toggleVisible() === false, 'unavailable storage still works for the page');
ok(!JSON.stringify([...st.m.values()]).includes('story') && PREFS_KEY.startsWith('vb.'), 'preferences hold presentation only, never mission progress');
// highest tier keeps a shared destination
const at = (cls, x = 0, zone = 'city') => ({ cls, zone, pos: { x, y: 0, z: 0 } });
ok(MISSION_PRECEDENCE.join() === 'convergence,main,act,side' && precedence('convergence') < precedence('main') && precedence('main') < precedence('act') && precedence('act') < precedence('side') && precedence('x') > precedence('side'), 'tier order: Convergence, main, act, side');
ok(dedupeDestinations([at('main'), at('convergence')]).map(m => m.cls).join() === 'convergence', 'Convergence keeps a spot it shares with the main campaign, whatever order they arrive in');
ok(dedupeDestinations([at('side'), at('act'), at('main')]).map(m => m.cls).join() === 'main' && dedupeDestinations([at('side', 0), at('main', 5)]).length === 2, 'the higher tier wins a shared spot; distinct spots both stay');
ok(dedupeDestinations([at('main', 0), at('main', 1)]).length === 1 && dedupeDestinations([at('main', 0), at('main', 1)])[0].pos.x === 0, 'equal tiers: the first drawn stays');
ok(dedupeDestinations([at('main', 0, 'city'), at('convergence', 0, 'kharuun')]).length === 2 && dedupeDestinations([{ pos: { x: 0, y: 0, z: 0 } }, at('side')]).length === 2, 'other zones and unclassed navigation markers are never merged away');
ok(Object.values(MISSION_CLASSES).every(c => c.compact && c.compact.length <= 5), 'every class has a compact heading of five characters or fewer for portrait phones');
process.exit(bad ? 1 : 0);
