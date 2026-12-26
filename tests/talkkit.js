// In-page helpers for tests that play through conversations (window.H), on top of bot.js and pilot.js:
// walk to someone and talk, page a dialogue, press a choice by its words.
(async () => {
  const { G, P } = VB; const W = await import('/js/world.js'); const pilot = await PILOT; pilot.T.careful = true;
  const wait = ms => new Promise(r => setTimeout(r, ms)), prompt = () => document.querySelector('.prompt')?.innerText.replace(/\s+/g, ' ') || '';
  const run = s => { for (let i = 0; i < s * 30; i++) if (!G.frozen) VB.step(1 / 30); };
  window.H = {
    run, wait,
    async use(to, re, max = 120) {
      const near = () => re.test(prompt()) && Math.hypot(P.pos.x - to.x, P.pos.z - to.z) < 4;
      await pilot.walk(() => to, () => near() || (Math.hypot(P.pos.x - to.x, P.pos.z - to.z) < 8 && W.lineClear(P.pos, { x: to.x, y: to.y + 1.5, z: to.z })), max);
      // the walk graph routes round a counter; a player walks straight up to it
      for (let i = 0; i < 30 && !near(); i++) { B.face(to.x, to.y + 1.4, to.z, .5); B.key('KeyW', true); run(.1); } B.key('KeyW', false);
      if (!re.test(prompt())) return false;
      B.key('KeyW', false); B.key('ShiftLeft', false); B.tap('KeyE'); run(.1); await wait(700); run(.3); return true;
    },
    // walks at the marker and lets the pilot fight what it meets, until done()
    async fight(mark, done) { await pilot.walk(() => mark() || P.pos, done, 90); B.key('KeyW', false); B.key('ShiftLeft', false); H.run(.5); },
    npc: id => { const n = G.npcs[id]; return { x: n.pos.x, y: n.pos.y, z: n.pos.z }; },
    talk: id => H.use(H.npc(id), new RegExp('Talk to ' + G.npcs[id].name, 'i')),
    buttons: () => [...document.querySelectorAll('.talk button.opt, button')].filter(x => x.offsetParent).map(x => (x.disabled ? '(off) ' : '') + x.innerText.replace(/\s+/g, ' ')),
    // pages the text through until the choices show
    async page() { for (let i = 0; i < 8; i++) { await wait(250); const n = document.querySelector('.talk button.next'); if (!n?.offsetParent) return; n.click(); } },
    // clicks through a conversation's pages until a button matching re can be pressed
    async click(re) {
      for (let i = 0; i < 24; i++) {
        await wait(250);
        const hit = [...document.querySelectorAll('button')].find(x => x.offsetParent && !x.disabled && re.test(x.innerText));
        if (hit) { hit.click(); await wait(250); run(.2); return true; }
        const next = document.querySelector('.talk button.next'), only = [...document.querySelectorAll('.talk button.opt')];
        if (next?.offsetParent) next.click(); else if (only.length === 1 && only[0].offsetParent) only[0].click(); else return false;
      }
      return false;
    },
    async close() { for (let i = 0; i < 12 && document.querySelector('.talk'); i++) if (!(await H.click(/^(\d+ )?(Leave|Not today|No)$/))) break; return !document.querySelector('.talk'); },
  };
})();
