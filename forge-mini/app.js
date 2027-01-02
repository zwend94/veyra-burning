// Forge Mini browser page. Everything runs on this computer: the game's own
// modules build the people, and the model is whatever local server is set above.
import * as THREE from 'three';
import { animatePerson } from '../js/people.js';
import { createCatalog } from './js/catalog.js';
import { createForge } from './js/forge.js';
import { createModelAdapter, isLocalPage } from './js/adapter.js';
import { assemble, disposeForgeRig } from './js/assemble.js';

const $ = id => document.getElementById(id), log = $('log');
if(!isLocalPage(location)){log.textContent='Forge Mini is only available on a loopback HTTP(S) server.';throw new Error('Forge Mini is local-only');}
const say = (text, cls = '') => { const d = document.createElement('div'); d.className = cls; d.textContent = text; log.append(d);while(log.children.length>200)log.firstElementChild.remove();log.scrollTop = log.scrollHeight; };
let settings={};try{settings=JSON.parse(localStorage.getItem('forge-mini')||'{}')||{};}catch{}
for (const k of ['base', 'api', 'model']) if (settings[k]) $(k).value = settings[k];
const model = () => { const s = { base: $('base').value.trim(), api: $('api').value, model: $('model').value.trim() }; const adapter=createModelAdapter(s);localStorage.setItem('forge-mini', JSON.stringify(s)); return adapter; };

// ---------------------------------------------------------------- preview
const canvas = $('view');
let renderer = null;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.13; }
catch { say('3D preview is unavailable on this device. Commands still work.', 'note'); }
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
scene.background = new THREE.Color(0x191920);
camera.position.set(0, 1.05, 4.7); camera.lookAt(0, 0.92, 0);
scene.add(new THREE.HemisphereLight(0xdbeeff, 0x393040, 2));
for (const [x, y, z, c, i] of [[2, 3, 2, 0xefd0af, 2], [-2, 2, -1, 0x80c8dc, 1.1]]) { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); scene.add(l); }
const floor = new THREE.Mesh(new THREE.CircleGeometry(0.9, 32), new THREE.MeshStandardMaterial({ color: 0x2a2a33, roughness: 0.9 })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
let rig = null, yaw = 0.35, drag = null, last = performance.now(),raf=0,closed=false;
function show(def) {
  if(closed)return;
  disposeForgeRig(rig);rig=null;
  rig = assemble(def, forge.catalog.itemMap); rig.rotation.y = yaw; scene.add(rig);
  for (const li of $('people').children) li.classList.toggle('on', li.dataset.id === def.id);
}
export const previewMetrics=()=>({geometries:renderer?.info.memory.geometries??null,textures:renderer?.info.memory.textures??null,rig:!!rig});
function frame(now) {
  if(closed)return;
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (renderer) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.floor(w * renderer.getPixelRatio())) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    if (rig) { rig.rotation.y = yaw; animatePerson(rig, { speed: 0 }, dt); }
    renderer.render(scene, camera);
  }
  raf=requestAnimationFrame(frame);
}
canvas.addEventListener('pointerdown', e => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (drag !== null) { yaw += (e.clientX - drag) * 0.012; drag = e.clientX; } });
canvas.addEventListener('pointerup', () => drag = null);

// ---------------------------------------------------------------- session
say('Loading the game\'s characters and wardrobe…', 'note');
const catalog = await createCatalog(p => fetch('../' + p).then(r => { if (!r.ok) throw new Error(p); return r.json(); }));
const forge = createForge({ catalog, readText: p => fetch(p).then(r => r.text()) });
await forge.loadSkill('./skills/character-designer', p => import(p));
say(`Ready: ${catalog.looks.length} cast looks, ${catalog.items.length} wearable items, ${catalog.models.length} registered models. Type /help.`, 'note');
raf=requestAnimationFrame(frame);

function people() {
  const ul = $('people'); ul.replaceChildren();
  for (const [id, c] of forge.characters) {
    const li = document.createElement('li'); li.dataset.id = id; li.tabIndex = 0;
    li.innerHTML = '<span></span><small></small>'; li.firstChild.textContent = c.def.name; li.lastChild.textContent = `${c.def.role} · ${c.def.look.species}`;
    li.onclick = li.onkeydown = e => { if (e.type === 'click' || e.key === 'Enter') show(c.def); };
    ul.append(li);
  }
}
function save(pkg) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(pkg, null, 1)], { type: 'application/json' }));
  a.download = 'forge-mini-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ---------------------------------------------------------------- command bar
const input = $('cmd'), list = $('suggest');
let pick = -1, busy = null, modelCheck=null;
window.addEventListener('pagehide',()=>{closed=true;busy?.abort();modelCheck?.abort();cancelAnimationFrame(raf);disposeForgeRig(rig);rig=null;floor.geometry.dispose();floor.material.dispose();renderer?.dispose();},{once:true});
function suggest() {
  const v = input.value; if (!v.startsWith('/')) { list.hidden = true; return; }
  const hits = forge.registry.complete(v); list.replaceChildren(...hits.map((h, i) => { const li = document.createElement('li'); li.role = 'option'; li.setAttribute('aria-selected', i === pick); li.textContent = h.usage; const s = document.createElement('small'); s.textContent = h.summary; li.append(s); li.onmousedown = e => { e.preventDefault(); input.value = '/' + h.name + ' '; suggest(); input.focus(); }; return li; }));
  list.hidden = !hits.length;
}
input.addEventListener('input', () => { pick = -1; suggest(); });
input.addEventListener('keydown', e => {
  const n = list.children.length; if (list.hidden || !n) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); pick = (pick + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; suggest(); }
  else if (e.key === 'Tab') { e.preventDefault(); const h = forge.registry.complete(input.value)[Math.max(0, pick)]; if (h) { input.value = '/' + h.name + ' '; pick = -1; suggest(); } }
  else if (e.key === 'Escape') { if (busy) busy.abort();modelCheck?.abort(); list.hidden = true; }
});
$('bar').addEventListener('submit', async e => {
  e.preventDefault(); const line = input.value.trim(); if (!line) return;
  if (busy||modelCheck) { say('Still working. Press Escape to stop it.', 'note'); return; }
  if(line.length>4096){say('Command exceeds text limit.','err');return;}
  say('> ' + line, 'in'); input.value = ''; list.hidden = true;
  busy = new AbortController();
  try {
    const r = await forge.run(line.startsWith('/') ? line : '/character create ' + line, { model: model(), signal: busy.signal, preview: show, save, progress: p => say(p.step === 'plan' ? 'Planning the people…' : `Writing person ${p.index} of ${p.of}${p.attempt ? ', fixing it' : ''}…`, 'note') });
    say(r.text);
  } catch (err) { say(err.name === 'AbortError' ? 'Stopped.' : err.message, 'err'); }
  busy = null; people();
});
$('check').onclick = async () => {
 if(busy||modelCheck)return;modelCheck=new AbortController();
 try{const names=await model().models({signal:modelCheck.signal});$('models').replaceChildren(...names.map(n=>Object.assign(document.createElement('option'),{value:n})));say(names.length?`Server has: ${names.join(', ')}`:'No local model server answered. Start your already-installed local model server.','note');}
 catch(e){say(e.name==='AbortError'?'Stopped.':e.message,'err');}
 finally{modelCheck=null;}
};
