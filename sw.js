// Network first for same-origin GET requests: online players get the newest deploy, offline players get the last good copy.
// js/vendor/ and css/fonts/ never change for a given version, so they are served cache first.
const VERSION = 'v1';
const CACHE = 'veyra-' + VERSION;
const GLB_CACHE = 'veyra-glb-sha256-v1';
const GLB_MAX = 256, GLB_BYTES = 256 * 1024, GLB_RESPONSE_BYTES = 1024 * 1024;
const GLB_PATH = /^\/assets\/[a-z-]+\/[a-z0-9-]+\.glb$/;
const GLB_QUERY = /^\?sha256=([a-f0-9]{64})$/;
let glbWrites = Promise.resolve();
const IMMUTABLE = /\/(js\/vendor\/|css\/fonts\/)/;
const NO_HTTP_CACHE = /\.(js|css|html)$/;
const MONITOR_CONFIG = /\/(?:telemetry|speed-insights)-config\.json$/;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((names) => Promise.all(names.filter((n) => n !== CACHE && n !== GLB_CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || MONITOR_CONFIG.test(url.pathname)) return;
  const version=GLB_PATH.test(url.pathname)&&url.search.match(GLB_QUERY);
  if(version){e.respondWith(versionedGLB(e.request,url,version[1]));return;}
  e.respondWith(IMMUTABLE.test(url.pathname) ? cacheFirst(e.request) : networkFirst(e.request, url));
});

// The page sends the files it loaded before this worker took control, so offline play works after a single visit
self.addEventListener('message', (e) => {
  if (!Array.isArray(e.data?.keep)) return;
  let warm=Promise.resolve(),warmCount=0;
  e.waitUntil(caches.open(CACHE).then((cache) => Promise.all(e.data.keep.map(async (u) => {
    const url = new URL(u, self.location.href);
    if(url.origin!==self.location.origin||MONITOR_CONFIG.test(url.pathname))return;
    if(GLB_PATH.test(url.pathname)){
      // Pre-control resource entries are warmed through the same exact digest
      // gate; the ordinary legacy cache never receives unchecked new GLBs.
      const version=url.search.match(GLB_QUERY);
      if(version&&warmCount++<GLB_MAX){
        warm=warm.then(()=>versionedGLB(new Request(url.href),url,version[1])).catch(()=>{});
        await warm;
      }
      return;
    }
    if(!(await cache.match(url.href)))await cache.add(url.href).catch(()=>{});
  }))));
});

async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.status === 200 && res.type === 'basic') cache.put(req, res.clone());
  return res;
}

async function networkFirst(req, url) {
  const cache = await caches.open(CACHE);
  const nav = req.mode === 'navigate';
  const noCache = nav || NO_HTTP_CACHE.test(url.pathname);
  try {
    const res = await fetch(nav ? url.href : req, noCache ? { cache: 'no-cache' } : undefined);
    if (res.status === 200 && res.type === 'basic') cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req) || (nav && (await cache.match('./') || await cache.match('index.html')));
    if (hit) return hit;
    throw err;
  }
}

// Cached content is rehashed at acquisition, never per frame. A failed cache
// write or quota error does not prevent a verified network response.
async function verifiedGLB(res,hash){
  if(!res||res.status!==200||res.type!=='basic'||!self.crypto?.subtle)return false;
  const advertised=Number(res.headers.get('content-length')||0);
  if(advertised>GLB_RESPONSE_BYTES)return false;
  const reader=res.clone().body?.getReader();
  if(!reader)return false;
  let bytes=0;const chunks=[];
  try {
    for(;;){
      const {value,done}=await reader.read();if(done)break;
      bytes+=value.byteLength;
      if(bytes>GLB_RESPONSE_BYTES){void reader.cancel();return false;}
      chunks.push(value);
    }
    if(bytes<32)return false;
    const data=new Uint8Array(bytes);let offset=0;
    for(const chunk of chunks){data.set(chunk,offset);offset+=chunk.length;}
    const digest=new Uint8Array(await self.crypto.subtle.digest('SHA-256',data));
    return Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('')===hash ? bytes : 0;
  }catch{return false;}finally{reader.releaseLock();}
}
async function versionedGLB(req,url,hash){
  let cache;try{cache=await caches.open(GLB_CACHE);}catch{}
  const refresh=['reload','no-cache','no-store'].includes(req.cache);
  if(cache&&!refresh){
    const hit=await cache.match(req).catch(()=>null);
    if(await verifiedGLB(hit,hash))return hit;
    if(hit)await cache.delete(req).catch(()=>{});
  }
  let res;
  try{res=await fetch(req,{cache:refresh?req.cache:'no-cache'});}catch(error){
    // Preserve older offline installations: promote an exact legacy byte copy
    // only, never a stale different release. Reload is intentionally network-only.
    if(refresh)throw error;
    const old=await caches.open(CACHE).catch(()=>null);
    res=await old?.match(url.origin+url.pathname).catch(()=>null);
    if(!await verifiedGLB(res,hash))throw error;
  }
  const verifiedBytes=await verifiedGLB(res,hash);
  if(!verifiedBytes)return new Response('Asset content mismatch',{status:502});
  if(cache&&verifiedBytes<=GLB_BYTES&&req.cache!=='no-store'){
    const copy=res.clone();
    const write=glbWrites.then(async()=>{
      // Keep the current and one prior verified version per pathname, bounded
      // FIFO overall (at most 64 MiB of model bytes), for open older tabs.
      // Remove obsolete versions only after a new version is verified.
      const keys=await cache.keys();
      const same=keys.filter(k=>new URL(k.url).pathname===url.pathname&&k.url!==url.href);
      for(const key of same.slice(0,Math.max(0,same.length-1)))await cache.delete(key);
      const remaining=await cache.keys();
      const others=remaining.filter(k=>k.url!==url.href);
      for(const key of others.slice(0,Math.max(0,others.length-GLB_MAX+1)))await cache.delete(key);
      await cache.put(req,copy);
    }).catch(()=>{});
    glbWrites=write;await write;
  }
  return res;
}
