const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');

const root = process.argv[2];
const name = process.argv[3] || 'baseline';
const preset = +process.argv[4] || 0;
const tests = path.join(root, 'tests');
const budget = path.join(tests, 'budget.cjs');
const source = fs.readFileSync(budget, 'utf8');
const begin = source.indexOf('const view = (p,');
const end = source.indexOf('const zenithView', begin);
if (begin < 0 || end < 0) throw new Error('Cannot find exact budget view helper');
const viewModule = new Module(budget, module);
viewModule.filename = budget;
viewModule.paths = Module._nodeModulePaths(tests);
viewModule._compile(source.slice(begin, end) + '\nmodule.exports = view;', budget);
const view = viewModule.exports;
const pw = require(path.join(root, 'node_modules/playwright'));
const launch = pw.chromium.launch.bind(pw.chromium);
pw.chromium.launch = options => launch({ ...options, channel: undefined, executablePath: '/usr/bin/chromium', args: [...options.args, '--enable-precise-memory-info'] });
const { open } = require(path.join(tests, 'lib.cjs'));

const defaults = [
  ['halden', .04, [40,5,45], [-20,6,-20], false],
  ['marrowlight-exchange', .36, [0,5,17], [0,2,-10], false],
  ['glassmere', .05, [0,6,22], [0,2,-40], false],
  ['chandra-votive', .06, [210,130,175], [0,2,-35], true],
  ['marrowlight-exchange', .36, [0,5,17], [0,2,-10], false],
  ['halden', .04, [40,5,45], [-20,6,-20], false],
];
const scenes = process.env.P0QA_FOCUS === 'high' ? [
  ['halden', .04, [40,5,45], [-20,6,-20], false],
  ['halden', .04, [40,5,45], [-20,6,-20], false, [820,460]],
  ['chandra-votive', .06, [210,130,175], [0,2,-35], true],
] : process.env.P0QA_FOCUS === 'low' ? [
  ['marrowlight-exchange', .36, [0,5,17], [0,2,-10], false],
  ['glass', .04, [40,5,45], [-20,6,-20], false],
  ['marrowlight-exchange', .36, [0,5,17], [0,2,-10], false],
 ] : process.env.P0QA_FOCUS === 'interior' ? [
  ['hawser', .04, [0,1,0], [0,1,-10], false],
  ['kettles', .04, [0,1,0], [0,1,-10], false],
  ['halden', .04, [40,5,45], [-20,6,-20], false],
] : defaults;
const frames = Number(process.env.P0QA_FRAMES || 21);
const quick = process.env.P0QA_QUICK === '1';
const fast = process.env.P0QA_FAST === '1';
const MiB = 1048576;
(async () => {
  const [b, p] = await open(preset ? {w:960,h:540,init:quick ? [() => localStorage.setItem('veyra-burning-set', JSON.stringify({quality:0}))] : []} : {w:844,h:390,touch:true});
  const cdp = await p.context().newCDPSession(p);
  const renderer = await p.evaluate(q => {
    VB.ui.close();
    VB.G.quality = q;
    VB.remake();
    VB.begin(true, 1, false);
    const gl = VB.renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
    return { zone: VB.G.zone, mode: VB.G.mode, quality: VB.G.quality, renderer: gl.getParameter(info.UNMASKED_RENDERER_WEBGL), timerQuery: !!gl.getExtension('EXT_disjoint_timer_query_webgl2'), dpr: devicePixelRatio };
  }, preset);
  console.log(JSON.stringify({name, renderer, fixture:'exact budget camera; explicit recovery hooks; no forced GC'}));
  for (const [i, args] of scenes.entries()) {
    if (args[5]) await p.setViewportSize({width:args[5][0],height:args[5][1]});
    else if (preset && i > 0) await p.setViewportSize({width:960,height:540});
    const initAt = Date.now();
    const counts = await view(p, ...args.slice(0,5));
    const setupMs = Date.now() - initAt;
    console.log(JSON.stringify({stage:'setup',scene:args[0],setupMs,counts}));
    const firstHeap = await cdp.send('Runtime.getHeapUsage');
    const sample = await p.evaluate(async ({frames,quick,fast,place}) => {
      const { renderer, scene, cam, G } = VB, gl = renderer.getContext();
      const timer = quick ? null : gl.getExtension('EXT_disjoint_timer_query_webgl2');
      const targets = new Map();
      const originalSetTarget = renderer.setRenderTarget;
      renderer.setRenderTarget = function (target, ...rest) {
        if (target) targets.set(target, {
          name:target.texture.name, width:target.width, height:target.height, samples:target.samples,
          depth:target.depthBuffer, sampleableDepth:!!target.depthTexture,
          colorType: target.texture.type, colorFormat:target.texture.format, stencil:target.stencilBuffer,
        });
        return originalSetTarget.call(this, target, ...rest);
      };
      const source = renderer.shadowMap.render;
      let shadowCpu = 0, shadowCalls = 0, shadowTriangles = 0;
      renderer.shadowMap.render = function (...args) {
        const was = renderer.info.render.calls, tris = renderer.info.render.triangles, start = performance.now();
        try { return source.apply(this, args); }
        finally { shadowCpu += performance.now() - start; shadowCalls += renderer.info.render.calls - was; shadowTriangles += renderer.info.render.triangles - tris; }
      };
      const rows = [], queries = [];
      try {
        VB.draw(); if (!quick) gl.finish();
        for (let frame = 0; frame < frames; frame++) {
          shadowCpu = shadowCalls = shadowTriangles = 0;
          const query = timer ? gl.createQuery() : null;
          if (query) gl.beginQuery(timer.TIME_ELAPSED_EXT, query);
          const at = performance.now();
          try { VB.draw(); } finally { if (query) gl.endQuery(timer.TIME_ELAPSED_EXT); }
          const submitMs = performance.now() - at;
          if (!quick) gl.finish();
          const frameMs = quick ? null : performance.now() - at;
          queries.push(query);
          rows.push({submitMs,frameMs,gpuMs:null,shadowCpu,shadowCalls,shadowTriangles,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,heapMiB:performance.memory.usedJSHeapSize / 1048576});
        }
      } finally { renderer.shadowMap.render = source; renderer.setRenderTarget = originalSetTarget; }
      const disjoint = !!timer && gl.getParameter(timer.GPU_DISJOINT_EXT);
      if (timer) {
        await new Promise(r => setTimeout(r, 30));
        if (!disjoint && !gl.getParameter(timer.GPU_DISJOINT_EXT)) for (let i = 0; i < queries.length; i++) {
          const query = queries[i];
          if (query && gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) rows[i].gpuMs = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6;
        }
        for (const query of queries) if (query) gl.deleteQuery(query);
      }
      const sun = scene.children.find(o => o.isDirectionalLight && o.castShadow);
      let sealedControl = null;
      if (sun && ['hawser','kettles'].includes(place)) {
        const settings = [sun.shadow.autoUpdate, sun.shadow.needsUpdate], stamps = [];
        try {
          for (const enabled of [true,false,true]) {
            sun.shadow.autoUpdate = enabled;
            sun.shadow.needsUpdate = false;
            shadowCalls = 0;
            renderer.shadowMap.render = function (...args) {
              const was = renderer.info.render.calls, ret = source.apply(this, args);
              shadowCalls += renderer.info.render.calls - was;
              return ret;
            };
            VB.draw();
            stamps.push({enabled, shadowCalls, draws:renderer.info.render.calls, triangles:renderer.info.render.triangles});
          }
        } finally {
          renderer.shadowMap.render = source;
          [sun.shadow.autoUpdate,sun.shadow.needsUpdate] = settings;
        }
        sealedControl = { intensity: sun.intensity, stamps };
      }
      const shadow = [];
      scene.traverse(o => {if(o.shadow?.map) shadow.push([o.name || o.type, o.shadow.map.width, o.shadow.map.height]);});
      if (!fast) VB.draw();
      const png = quick ? null : renderer.domElement.toDataURL("image/png");
      return {zone:G.zone,mode:G.mode,near:cam.near,far:cam.far,shadow,sunIntensity:sun?.intensity,sealedControl,disjoint,targets:[...targets.values()],rows,png,glError:fast ? null : gl.getError(),resources:VB.graphicsResources?.()};
    },{frames,quick,fast,place:args[0]});
    const endHeap = await cdp.send('Runtime.getHeapUsage');
    const percentile = key => {
      const a = sample.rows.map(r=> r[key]).filter(Number.isFinite).sort((a,b)=>a-b);
      if (!a.length) return null;
      return [.5,.95,.99].map(p=>+a[Math.ceil(p*a.length)-1].toFixed(2));
    };
    const result = {scene:args[0], setupMs, counts, zone:sample.zone, mode:sample.mode, clip:[sample.near,sample.far], shadow:sample.shadow, sunIntensity:sample.sunIntensity, sealedControl:sample.sealedControl, disjoint:sample.disjoint, targets:sample.targets, resourceAccounting:sample.resources, glError:sample.glError, frames:sample.rows.length, frameMs:percentile('frameMs'), submitMs:percentile('submitMs'), gpuMs:percentile('gpuMs'), shadowCpuMs:percentile('shadowCpu'), shadowDraws:percentile('shadowCalls'), shadowTriangles:percentile('shadowTriangles'), frameDraws:percentile('draws'), frameTriangles:percentile('triangles'), peakHeapMiB:Math.max(...sample.rows.map(r=>r.heapMiB)), cdpStart:[firstHeap.usedSize/MiB,firstHeap.backingStorageSize/MiB], cdpEnd:[endHeap.usedSize/MiB,endHeap.backingStorageSize/MiB]};
    console.log(JSON.stringify(result));
    if (i <= 3 && sample.png) fs.writeFileSync(`/workspace/scratch/p0-qa/${name}-${i}-${args[0]}.png`, Buffer.from(sample.png.split(',')[1], 'base64'));
    fs.writeFileSync(`/workspace/scratch/p0-qa/${name}-${i}-${args[0]}.json`, JSON.stringify({...result, rows:sample.rows}, null, 2));
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
