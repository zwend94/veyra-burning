// Deterministic theme invariants: authoritative colours, Canvas/DOM parity,
// app metadata and WCAG contrast on authored surfaces. This does not certify
// live browser rendering, controls, all composited scenes, or hardware.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { UI_THEME as T, BLIP_COLORS as B, uiAlpha } from '../js/ui-theme.js';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const theme = read('css/theme.css'), css = read('css/style.css');
const exact = {
  background: '#080810', surface: '#151222', accent: '#792CE8', highlight: '#B66CFF',
  hostile: '#D92345', navigation: '#35D9EF', text: '#EDEAF7', muted: '#A5A1B8',
};
for (const [key, value] of Object.entries(exact)) assert.equal(T[key], value, 'approved palette ' + key);
for (const [key, value] of Object.entries(T)) {
  const name = key.replace(/[A-Z]/g, x => '-' + x.toLowerCase());
  assert.equal(theme.match(new RegExp('--noir-' + name + ':\\s*(#[a-fA-F0-9]{6})\\s*;'))?.[1], value, 'DOM/radar/map token ' + name);
}
assert.deepEqual([B.story, B.job, B.enemy, B.hostile, B.ally, B.place, B.way],
  [T.highlight, T.job, T.hostile, T.hostile, T.navigation, T.navigation, T.text]);
assert.notEqual(B.enemy, B.ally);
assert.equal(uiAlpha(T.navigation, .5), 'rgba(53,217,239,0.5)');
assert.equal(uiAlpha(T.hostile, 1), 'rgba(217,35,69,1)');
assert.equal(uiAlpha(T.navigation, .5), uiAlpha(T.navigation, .5));
assert.match(read('js/ui.js'), /BLIP_COLORS as BLIP/);
assert.match(read('js/mapui.js'), /route: T.navigation, hostile: T.hostile/);
assert.match(css, /\.tgt.friend\s*\{ --c: var\(--noir-navigation\)/);
assert.match(css, /\.mk.k-enemy\s*\{ --c: var\(--noir-hostile\)/);
assert.match(css, /\.btn.primary\s*\{ background: var\(--noir-accent\); color: var\(--noir-text\)/);
assert.match(css, /\.bar.low .val\s*\{ color: var\(--noir-danger-text\)/);
assert.match(css, /\.toast.bad\s*\{ border-color: var\(--noir-hostile\); color: var\(--noir-danger-text\)/);

const index = read('index.html'), manifest = JSON.parse(read('manifest.webmanifest')), icon = read('icon.svg');
assert.match(index, /name="theme-color" content="#080810"/);
assert.ok(index.indexOf('href="css/theme.css"') >= 0 && index.indexOf('href="css/theme.css"') < index.indexOf('href="css/style.css"'));
assert.equal(manifest.theme_color, T.background);
assert.equal(manifest.background_color, T.background);
for (const color of [T.background, T.surface, T.accent, T.highlight, T.navigation]) assert.ok(icon.includes(color));
assert.match(theme, /--noir-plate: color-mix\(in srgb, var\(--noir-surface\) 92%, transparent\)/);
assert.match(css, /body\.touch \.tb \{[^}]*var\(--noir-surface\) 84%, transparent\)/);

const rgb = hex => hex.slice(1).match(/.{2}/g).map(x => parseInt(x, 16));
const linear = x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
const luminance = c => [ .2126, .7152, .0722 ].reduce((n, w, i) => n + w * linear(c[i]), 0);
const contrast = (a,b) => { const l = [luminance(a), luminance(b)].sort((x,y)=>y-x); return (l[0]+.05)/(l[1]+.05); };
const overWhite = (hex, opacity) => rgb(hex).map(x=>x*opacity + 255*(1-opacity));
const checks = [];
function verify(name, a,b,min=4.5) {
  const value=contrast(rgb(a), typeof b==='string'?rgb(b):b);
  assert.ok(value>=min, name+': '+value.toFixed(2)+' < '+min);
  checks.push([name, +value.toFixed(2)]);
}
const plateWorst = overWhite(T.surface, .92);
verify('primary action text', T.text, T.accent);
verify('focused/hovered action', T.background, T.highlight);
verify('navigation chip text', T.background, T.navigation);
verify('small secondary text / plate over white', T.muted, plateWorst);
verify('small primary text / plate over white', T.text, plateWorst);
verify('mission label / plate over white', T.highlight, plateWorst);
verify('friendly label / plate over white', T.navigation, plateWorst);
verify('danger label / plate over white', T.dangerText, plateWorst);
// Compact HUD labels use a slightly lighter backing, still readable over
// the brightest conceivable terrain. Guard the actual shared opacity rule.
assert.match(css,/\.tinfo, \.mk span, \.locktxt \{ background: color-mix\(in srgb, var\(--noir-background\) 88%, transparent\)/);
const markerWorst=overWhite(T.background,.88);
verify('compact mission label / marker over white',T.highlight,markerWorst);
verify('compact friendly label / marker over white',T.navigation,markerWorst);
verify('compact danger label / marker over white',T.dangerText,markerWorst);
verify('compact distance label / marker over white',T.text,markerWorst);
verify('mobile control over white', T.text, overWhite(T.surface,.84));
verify('warning / surface', T.warning, T.surface);
verify('hostile glyph / map surface', T.hostile, T.surface, 3);
verify('focus ring / raised surface', T.focus, T.raised, 3);
console.log(JSON.stringify({palette:'Galactic Noir', contrast:checks}));
