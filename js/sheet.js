// A full-screen sheet with tabs that stops the game while it is open: the hangar, safehouses and other management screens.
// Handles mouse, touch, keyboard (arrows, Tab, Enter, Q and E for tabs, Escape) and gamepad. The caller fills it.
//   const sh = openSheet({ title, tabs: { id: 'Label' }, tab, show(tab), onClose() }); if (!sh) return;
//   ...add elements to sh.box; build buttons with button(parent, text, cls, key, fn), key unique on the sheet; then sh.start().
//   sh.redraw(body, fill) empties body, runs fill, and keeps scroll and focus. sh.sub is the line beside the title.
import { G } from './core.js';
import { P } from './player.js';
import { lock, releaseAll, clearEdges } from './input.js';
import { audio } from './audio.js';
import { ui } from './ui.js';

export const $ = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
export const button = (parent, text, cls, key, fn) => { const b = $('button', cls, parent, text); b.type = 'button'; b.dataset.k = key; b.onclick = fn; return b; };
const CSS = `
.sheeted { display: flex; align-items: center; justify-content: center; padding: 10px; background: color-mix(in srgb, var(--noir-background) 78%, transparent); }
.sheeted .sheet { width: min(1100px, 100%); height: 100%; max-height: 760px; padding: 14px 18px; gap: 10px; }
.sheeted .head { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; flex: none; }
.sheeted .head h2 { font-size: 28px; color: var(--noir-job); }
.sheeted .head span { color: var(--noir-muted); font: 600 16px var(--cond); }
.sheeted .head .btn { margin-left: auto; }
.sheeted .tabs { display: flex; gap: 6px; flex-wrap: wrap; flex: none; }
.sheeted .main { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(260px, 2fr) 3fr; gap: 14px; }
.sheeted .side, .sheeted .body { min-height: 0; overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; gap: 8px; padding: 3px; }
.sheeted .view { width: 100%; aspect-ratio: 16 / 10; flex: none; background: radial-gradient(ellipse at 50% 70%, color-mix(in srgb, var(--noir-navigation) 16%, transparent), rgba(0, 0, 0, .25) 70%); display: block; }
.sheeted h3 { font: 700 21px var(--cond); color: var(--noir-highlight); border-bottom: 1px solid color-mix(in srgb, var(--noir-text) 25%, transparent); margin-bottom: 4px; }
.sheeted .bar { grid-template-columns: 92px 1fr 74px; }
.sheeted .bar .up { color: var(--noir-navigation); } .sheeted .bar .down { color: var(--noir-danger-text); }
.sheeted .card { padding: 9px 11px; background: color-mix(in srgb, var(--noir-raised) 45%, transparent); border-left: 3px solid color-mix(in srgb, var(--noir-text) 25%, transparent); display: flex; flex-direction: column; gap: 4px; }
.sheeted .card.on { border-left-color: var(--noir-job); }
.sheeted .card b { display: flex; justify-content: space-between; gap: 8px; font-size: 18px; }
.sheeted .card p, .sheeted .card small { font-size: 13px; } .sheeted .card small { color: var(--noir-muted); } .sheeted .card .delta { color: var(--noir-navigation); }
.sheeted .card .btn { align-self: flex-start; min-width: 96px; }
.sheeted .list { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px; }
.sheeted .sw { display: flex; flex-wrap: wrap; gap: 5px; }
.sheeted .chip { width: 40px; height: 40px; min-height: 40px; padding: 0; clip-path: none; box-shadow: inset 0 0 0 2px rgba(0, 0, 0, .35); }
.sheeted .chip[aria-pressed="true"] { box-shadow: inset 0 0 0 3px var(--noir-text), 0 0 0 2px var(--noir-highlight); }
.sheeted .scheme { display: flex; gap: 0; padding: 6px; min-height: 44px; } .sheeted .scheme i { width: 18px; height: 28px; display: block; }
.sheeted .scheme[aria-pressed="true"] { outline: 3px solid var(--noir-text); outline-offset: -3px; }
.sheeted .note { color: var(--noir-muted); font-size: 14px; }
@media (max-width: 760px) { .sheeted .main { grid-template-columns: 1fr; overflow-y: auto; } .sheeted .side, .sheeted .body { overflow: visible; } .sheeted .view { aspect-ratio: 16 / 8; } }
@media (max-height: 460px) { .sheeted { padding: 4px; } .sheeted .sheet { padding: 8px 12px; gap: 6px; } .sheeted .head h2 { font-size: 22px; } .sheeted .view { aspect-ratio: 16 / 7; } }
`;
let screen = null, styled = false;
export const sheetOpen = () => !!screen;

export function openSheet({ title, tabs = {}, tab = Object.keys(tabs)[0], show, onClose }) {
  if (screen || ui.isOpen() || !P.alive) return null;
  if (!styled) { styled = true; $('style', '', document.head, CSS); }
  G.frozen = true; audio.pause(true); releaseAll(); document.exitPointerLock?.();
  const t0 = performance.now(), names = Object.keys(tabs);
  const el = screen = $('div', 'screen sheeted', document.getElementById('ui'));
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', title);
  const box = $('div', 'plate sheet', el), head = $('div', 'head', box);
  $('h2', '', head, title); const sub = $('span', '', head);
  const close = () => {
    if (screen !== el) return; screen = null; removeEventListener('keydown', onKey, true); el.remove();
    if (!ui.isOpen()) document.body.classList.remove('modal');
    G.frozen = false; audio.pause(false); onClose?.(); lock(); clearEdges();
  };
  button(head, 'Close', 'btn small primary', 'close', close);
  const find = k => [...box.querySelectorAll('[data-k]')].find(e => e.dataset.k === k);
  const bar = names.length > 1 ? $('div', 'tabs', box) : null;
  const go = t => { sh.tab = t; mark(); show?.(t); };
  const mark = () => { if (bar) for (const b of bar.children) b.setAttribute('aria-pressed', b.dataset.k === 'tab-' + sh.tab); };
  const sh = {
    el, box, head, sub, tab, find, close, go,
    redraw(body, fill) {
      const key = document.activeElement?.dataset?.k, top = body.scrollTop;
      body.textContent = ''; fill(); body.scrollTop = top;
      if (key) (find(key) || find('tab-' + sh.tab) || find('close'))?.focus({ preventScroll: true });
    },
    start() { document.body.classList.add('modal'); go(sh.tab); (find('tab-' + sh.tab) || find('close')).focus({ preventScroll: true }); },
  };
  for (const k of bar ? names : []) button(bar, tabs[k], 'btn seg', 'tab-' + k, () => go(k));
  const turn = d => { if (!bar) return; const t = names[(names.indexOf(sh.tab) + d + names.length) % names.length]; go(t); find('tab-' + t).focus(); };

  const focusables = () => [...box.querySelectorAll('button:not([disabled]), input[data-sheet-search]:not([disabled])')].filter(e => e.offsetParent !== null);
  const move = d => { const l = focusables(), i = l.indexOf(document.activeElement); l[i < 0 ? 0 : (i + d + l.length) % l.length]?.focus(); };
  const press = () => { const a = document.activeElement; if (a && box.contains(a)) a.click(); else move(1); };
  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    e.stopPropagation();
    // An explicitly opted-in search retains native editing, IME and caret
    // behavior. Tab/Escape still use the sheet's focus cycle and close.
    if (document.activeElement?.matches?.('input[data-sheet-search]') && (e.isComposing || !['Tab','Escape'].includes(e.code))) return;
    if (!/^(Tab|Arrow|Space|Enter|NumpadEnter|Escape|KeyQ$|KeyE$)/.test(e.code)) return;
    e.preventDefault();
    if (e.repeat && !/^(Tab|Arrow)/.test(e.code)) return;
    if (e.code === 'Escape') close();
    else if (e.code === 'KeyQ') turn(-1); else if (e.code === 'KeyE') turn(1);
    else if (e.code === 'Tab') move(e.shiftKey ? -1 : 1);
    else if (e.code === 'ArrowDown' || e.code === 'ArrowRight') move(1);
    else if (e.code === 'ArrowUp' || e.code === 'ArrowLeft') move(-1);
    else press();
  }
  addEventListener('keydown', onKey, true);
  // a touch that opened the screen must not also press something on it
  el.addEventListener('click', e => { if (performance.now() - t0 < 180) { e.stopPropagation(); e.preventDefault(); } else if (e.target.closest('button')) audio.sfx('ui'); }, true);
  // gamepad: buttons act on release, so none is still held when play resumes
  let was = null; const held = new Set();
  const pad = () => {
    if (screen !== el) return; requestAnimationFrame(pad);
    const p = [...(navigator.getGamepads?.() || [])].find(g => g); if (!p) return;
    const b = i => !!p.buttons[i]?.pressed, ax = p.axes;
    const now = { prev: b(12) || b(14) || ax[1] < -.6 || ax[0] < -.6, next: b(13) || b(15) || ax[1] > .6 || ax[0] > .6, a: b(0), b: b(1), lb: b(4), rb: b(5) };
    const old = was || now; was = now;
    for (const k in now) {
      if (now[k] && !old[k]) { held.add(k); if (k === 'prev') move(-1); else if (k === 'next') move(1); }
      else if (!now[k] && held.delete(k)) { if (k === 'a') press(); else if (k === 'b') return close(); else if (k === 'lb') turn(-1); else if (k === 'rb') turn(1); }
    }
  };
  requestAnimationFrame(pad);
  return sh;
}
