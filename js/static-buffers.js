// Exact indexing for large immutable triangle batches. Only identical complete
// vertex attributes share an index; flat normals, tint and surface tags stay
// byte-for-byte unchanged, and the index preserves original triangle order.
import * as THREE from 'three';

// Building geometry throws away several times what it keeps. Left to the
// collector, that sits in memory for minutes: hand it back at once instead.
// Only for a buffer nothing will read again. Older browsers simply collect it.
export const freeBuffer = buffer => { if (buffer.byteLength > 4096) buffer.transfer?.(0); };
// change() compacts a geometry only the caller holds; the arrays it replaced are freed.
export function freeReplaced(geometry, change) {
  const before = Object.values(geometry.attributes).map(a => a.array.buffer);
  change(geometry);
  const kept = new Set([...Object.values(geometry.attributes), geometry.index].map(a => a?.array.buffer));
  for (const b of before) if (!kept.has(b)) freeBuffer(b);
  return geometry;
}

// Hulls of one type share arrays. Each geometry that holds them is counted, and
// the last to be dropped frees them; a geometry never held is left alone.
const users = new WeakMap(), held = new WeakMap();
export function holdArrays(geometry) {
  if (held.has(geometry)) return;
  const list = [...new Set([...Object.values(geometry.attributes), geometry.index].filter(Boolean).map(a => a.array.buffer))];
  held.set(geometry, list); for (const b of list) users.set(b, (users.get(b) || 0) + 1);
}
export function dropArrays(geometry) {
  for (const b of held.get(geometry) ?? []) { const n = users.get(b) - 1; users.set(b, n); if (!n) freeBuffer(b); }
  held.delete(geometry);
}
// A held geometry's float normals become 8-bit ones, enough for lighting. Copies under one key share a single array.
const packed = new Map();
export function packHeldNormals(geometry, key) {
  const from = geometry.attributes.normal?.array, list = held.get(geometry); if (!list || !(from instanceof Float32Array)) return;
  let a = new Int8Array(from.length); for (let i = 0; i < a.length; i++) a[i] = Math.round(from[i] * 127);
  const prior = packed.get(key)?.deref();
  if (prior?.length === a.length && a.every((v, i) => v === prior[i])) { freeBuffer(a.buffer); a = prior; } else if (typeof WeakRef === 'function') packed.set(key, new WeakRef(a));
  geometry.setAttribute('normal', new THREE.BufferAttribute(a, 3, true));
  const old = from.buffer, n = users.get(old) - 1; users.set(old, n); if (!n) freeBuffer(old);
  list[list.indexOf(old)] = a.buffer; users.set(a.buffer, (users.get(a.buffer) || 0) + 1);
}

export function indexStaticBatch(geometry) {
  const n = geometry.attributes.position?.count || 0;
  if (geometry.index || n < 1000 || n % 3 !== 0 || geometry.groups.length) return geometry;
  const attrs = Object.entries(geometry.attributes).map(([name, a]) => {
    const array = a.array;
    if (!array || a.isInterleavedBufferAttribute || a.count !== n ||
        ![1, 2, 4].includes(array.BYTES_PER_ELEMENT)) return null;
    const words = array.BYTES_PER_ELEMENT === 4
      ? new Uint32Array(array.buffer, array.byteOffset, array.length) : array;
    return { name, a, array, words, size: a.itemSize };
  });
  if (attrs.some(a => !a)) return geometry;
  let cap = 1;
  while (cap < n * 1.5) cap *= 2;
  const slots = new Uint32Array(cap), rows = new Uint32Array(n), index = new Uint32Array(n);
  let count = 0;
  function hash(i) {
    let h = 2166136261;
    for (let q = 0; q < attrs.length; q++) {
      const words = attrs[q].words, size = attrs[q].size;
      for (let j = 0; j < size; j++) h = Math.imul(h ^ words[i * size + j], 16777619);
    }
    return h & (cap - 1); // the slot, a small integer: the whole hash would be boxed per vertex
  }
  function equal(i, k) {
    for (let q = 0; q < attrs.length; q++) {
      const words = attrs[q].words, size = attrs[q].size;
      for (let j = 0; j < size; j++)
        if (words[i * size + j] !== words[k * size + j]) return false;
    }
    return true;
  }
  for (let i = 0; i < n; i++) {
    let s = hash(i);
    while (slots[s] && !equal(i, rows[slots[s] - 1])) s = (s + 1) & (cap - 1);
    if (!slots[s]) { rows[count] = i; slots[s] = ++count; }
    index[i] = slots[s] - 1;
  }
  freeBuffer(slots.buffer);
  const stride = attrs.reduce((sum, { array, size }) => sum + array.BYTES_PER_ELEMENT * size, 0);
  const short = count <= 65536;
  // Avoid a larger buffer or a negligible saving. Scratch arrays are temporary.
  if (stride * count + n * (short ? 2 : 4) >= stride * n * .98) { freeBuffer(rows.buffer); freeBuffer(index.buffer); return geometry; }
  for (const { name, a, array, words, size } of attrs) {
    const compact = new array.constructor(count * size);
    const out = array.BYTES_PER_ELEMENT === 4 ? new Uint32Array(compact.buffer) : compact;
    for (let i = 0; i < count; i++)
      for (let j = 0; j < size; j++) out[i * size + j] = words[rows[i] * size + j];
    const replacement = new a.constructor(compact, size, a.normalized); // keeps half floats half floats
    replacement.name = a.name; replacement.setUsage(a.usage);
    geometry.setAttribute(name, replacement);
  }
  geometry.setIndex(new THREE.BufferAttribute(short ? new Uint16Array(index) : index, 1));
  freeBuffer(rows.buffer); if (short) freeBuffer(index.buffer);
  return geometry;
}


// Provenance is local to the live geometry, never serialized. A Kit's
// finished static/packed scenery is the only source eligible for dormancy;
// ordinary mutable figures, leased models and externally supplied meshes
// cannot be admitted merely because they have BufferAttributes.
const staticGeometry = new WeakSet();
export function markStaticGeometry(geometry) { staticGeometry.add(geometry); return geometry; }

// Lossless byte-plane PackBits. A plane groups the corresponding bytes of a
// typed vertex component so repeated colors, normals, positions and indices
// compress without quantization. No external dependency, randomization,
// float conversion or altered triangle order. Every block is independent.
const ARCHIVE_BLOCK = 64 * 1024;
function packPlane(bytes, stride, out = null) {
  let n = 0;
  const put = v => { if (out) out[n] = v; n++; };
  for (let plane = 0; plane < stride; plane++) {
    let i = plane;
    while (i < bytes.length) {
      let run = 1;
      while (run < 130 && i + run * stride < bytes.length && bytes[i] === bytes[i + run * stride]) run++;
      if (run >= 3) { put(128 | (run - 3)); put(bytes[i]); i += run * stride; continue; }
      const start = i; i += stride;
      while (i < bytes.length && (i - start) / stride < 128) {
        if (i + 2 * stride < bytes.length && bytes[i] === bytes[i + stride] && bytes[i] === bytes[i + 2 * stride]) break;
        i += stride;
      }
      put((i - start) / stride - 1);
      for (let j = start; j < i; j += stride) put(bytes[j]);
    }
  }
  return n;
}
function packBlock(bytes, stride) {
  const size = packPlane(bytes, stride);
  if (size >= bytes.length) return { raw: true, data: bytes.slice(), length: bytes.length };
  const data = new Uint8Array(size);
  packPlane(bytes, stride, data);
  return { raw: false, data, length: bytes.length };
}
function unpackBlock(block, out, stride) {
  if (block.raw) { out.set(block.data); return; }
  const src = block.data;
  let at = 0;
  if (stride === 1) {
    let i = 0;
    while (i < out.length) {
      const code = src[at++];
      if (code === undefined) throw new Error('Truncated static archive');
      const run = code & 128, count = run ? (code & 127) + 3 : code + 1;
      if (i + count > out.length || at + (run ? 1 : count) > src.length) throw new Error('Invalid static archive row');
      if (run) out.fill(src[at++], i, i+count);
      else { out.set(src.subarray(at, at+count), i); at += count; }
      i += count;
    }
  } else for (let plane = 0; plane < stride; plane++) {
    let i = plane;
    while (i < out.length) {
      const code = src[at++];
      if (code === undefined) throw new Error('Truncated static archive');
      const run = code & 128, count = run ? (code & 127) + 3 : code + 1;
      if (i + (count - 1) * stride >= out.length || at + (run ? 1 : count) > src.length) throw new Error('Invalid static archive block');
      if (run) { const value = src[at++]; for (let j = 0; j < count; j++, i += stride) out[i] = value; }
      else for (let j = 0; j < count; j++, i += stride) out[i] = src[at++];
    }
  }
  if (at !== src.length) throw new Error('Unused static archive bytes');
}
const normalAttrs = g => [...Object.values(g.attributes), g.index].filter(Boolean);
const allAttrs = g => [...normalAttrs(g), ...Object.values(g.morphAttributes).flat()];
const backing = a => (a.isInterleavedBufferAttribute ? a.data : a).array?.buffer;
function eligibleAttribute(a) {
  const arr = a.array, bytes = arr?.byteLength, stride = a.itemSize * arr?.BYTES_PER_ELEMENT;
  return !a.isInterleavedBufferAttribute && !a.isInstancedBufferAttribute &&
    a.usage === THREE.StaticDrawUsage && arr?.buffer instanceof ArrayBuffer &&
    arr.byteOffset === 0 && bytes === arr.buffer.byteLength && bytes >= 4096 &&
    Number.isSafeInteger(stride) && stride > 0 && stride <= 32 && bytes % stride === 0;
}

// Work a hidden owning scene's explicitly authored static batches. Reference
// scans exclude all geometry shared with another mesh (even a hidden one),
// and backing arrays shared between geometries/attributes. Existing bounds,
// materials, mesh/attribute identities, count, normalization and ownership
// are retained; nothing from the logical collision world is archived.
// No-op on older hosts lacking immediate backing-store transfer.
const dormancyOwners = new WeakMap();
const deferStaticTask = fn => setTimeout(fn, 0);
export function createStaticDormancy({ canSuspend, releaseGpu, schedule = deferStaticTask,
  cancel = id => clearTimeout(id), now = () => performance.now(), onError = () => {} }) {
  let generation = 0, timer = null, queue = [], current = null, records = [], restoring = null;
  let peakTaskMs = 0, restoreMs = 0, restorePeakTaskMs = 0;
  const forget = blocks => { for (const b of blocks) freeBuffer(b.data.buffer); };
  function resetPending() {
    generation++; if (timer !== null) cancel(timer); timer = null; queue = [];
    if (current?.work) forget(current.work.blocks);
    if (current) for (const work of current.ready) forget(work.blocks);
    current = null;
  }
  function restoreWork(row) {
    if (row.a.array !== row.empty) { forget(row.blocks); return null; } // a newer owner changed it
    const out = new row.ctor(row.length);
    return {row,out,bytes:new Uint8Array(out.buffer),offset:0,block:0};
  }
  function restoreBlock(work) {
    const {row,bytes}=work;
    if(row.a.array!==row.empty){freeBuffer(work.out.buffer);forget(row.blocks);return true;}
    const block=row.blocks[work.block++];
    unpackBlock(block,bytes.subarray(work.offset,work.offset+block.length),row.stride);
    work.offset += block.length;
    if (work.block !== row.blocks.length) return false;
    if (work.offset !== bytes.length) throw new Error('Invalid static archive length');
    if(row.a.array===row.empty){row.a.array=work.out;row.a.needsUpdate=true;}
    else freeBuffer(work.out.buffer);
    forget(row.blocks);
    return true;
  }
  function stopRestoreTasks(job) {
    if (job.timer !== null) cancel(job.timer);
    job.timer = null;
    if (job.channel) { job.channel.port1.close(); job.channel.port2.close(); job.channel = null; }
  }
  function cancelRestore() {
    const job = restoring;
    if (!job) return;
    restoring = null;
    stopRestoreTasks(job);
    if (job.work) freeBuffer(job.work.out.buffer);
    job.resolve(false);
  }
  // A recovery/load path already entering the scene remains synchronous:
  // finish the archive before the first drawn frame, even if an async
  // flight transition was superseded. Exact metadata/attribute objects stay.
  function resume() {
    resetPending(); cancelRestore();
    if (!records.length) return;
    const started = now();
    while (records.length) {
      const work=restoreWork(records[0]);
      if (work) while (!restoreBlock(work)) {}
      records.shift();
    }
    restoreMs = now() - started; restorePeakTaskMs=restoreMs;
  }
  // Ordinary orbital descent already has an asynchronous fade boundary.
  // Decode in independently bounded blocks while the city is still hidden;
  // synchronous recovery can supersede this job without losing any record.
  function resumeAsync() {
    if (restoring) return restoring.promise;
    resetPending();
    if (!records.length) return true;
    const job={timer:null,channel:null,work:null,started:now(),resolve:null,promise:null};
    job.promise=new Promise(resolve=>{job.resolve=resolve;});
    restoring=job;restorePeakTaskMs=0;
    // A temporary message channel avoids nested timer clamping during the
    // opaque transition. Each task retains the existing work/time bounds;
    // other input, simulation and rendering tasks continue to run. The
    // packing scheduler stays untouched. Injected schedulers and older
    // hosts without a working channel use the ordinary cancellable timer.
    if (schedule === deferStaticTask && typeof MessageChannel === 'function') {
      try { job.channel = new MessageChannel(); job.channel.port1.onmessage = tick; }
      catch { stopRestoreTasks(job); }
    }
    function next() {
      if (job.channel) {
        try { job.channel.port2.postMessage(null); return; }
        catch { stopRestoreTasks(job); }
      }
      job.timer = schedule(tick);
    }
    function tick() {
      if (restoring!==job) return;
      job.timer=null;const started=now();
      try {
        for(let blocks=0;records.length&&blocks<16&&(blocks===0||now()-started<3);blocks++){
          if(!job.work){job.work=restoreWork(records[0]);if(!job.work){records.shift();continue;}}
          if(restoreBlock(job.work)){job.work=null;records.shift();}
        }
      }catch(error){cancelRestore();onError(error);return;}
      finally{restorePeakTaskMs=Math.max(restorePeakTaskMs,now()-started);}
      if(records.length){next();return;}
      stopRestoreTasks(job);restoreMs=now()-job.started;restoring=null;job.resolve(true);
    }
    next();
    return job.promise;
  }
  // Build a conservative queue only after the root really is hidden. The
  // scene scan refuses external users as well as multiple references to a
  // backing buffer. This catches clones without relying on mesh names.
  function plan(roots, scene) {
    const desired = new Map(), occurrences = new Map(), arrays = new Map();
    for (const root of roots) root?.traverse(o => {
      const g = o.geometry;
      if (g && staticGeometry.has(g) && o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh &&
          !Object.keys(g.morphAttributes).length) desired.set(g,o);
    });
    const countArray = a => { const b = backing(a); if (b) arrays.set(b, (arrays.get(b) || 0) + 1); };
    for (const root of scene ? [scene] : roots) root?.traverse(o => {
      if (o.instanceMatrix) countArray(o.instanceMatrix);
      if (o.instanceColor) countArray(o.instanceColor);
      const g = o.geometry;
      if (!g) return;
      const count = occurrences.get(g) || 0; occurrences.set(g, count + 1);
      if (!count) for (const a of allAttrs(g)) countArray(a);
    });
    for (const [g,owner] of desired) if (occurrences.get(g) === 1) {
      const attrs=normalAttrs(g).filter(a=>eligibleAttribute(a)&&arrays.get(a.array.buffer)===1);
      if(attrs.length)queue.push({g,owner,attrs});
    }
  }
  // Packing yields between blocks, but GPU retirement and detachment are
  // committed per complete geometry. Validate current ownership of every
  // candidate backing in one final scene scan. Late mesh clones, changed
  // attribute versions and external aliases refuse the whole batch.
  function exclusive(row, roots, scene) {
    if (!canSuspend() || row.owner.geometry !== row.g || !row.ready.length) return false;
    let inside = false;
    for (let p=row.owner;p;p=p.parent) if (roots.includes(p)) { inside = true; break; }
    if (!inside) return false;
    const targets=new Map();
    for(const work of row.ready){
      if(work.a.array!==work.array||work.a.version!==work.version)return false;
      if(targets.has(work.array.buffer))return false;
      targets.set(work.array.buffer,0);
    }
    let uses = 0, aliased=false;
    const count = a => {
      if(!a)return;const buffer=backing(a);
      if(targets.has(buffer)){const n=targets.get(buffer)+1;targets.set(buffer,n);if(n>1)aliased=true;}
    };
    function walk(o) {
      if (uses > 1 || aliased) return;
      count(o.instanceMatrix); count(o.instanceColor);
      const g = o.geometry;
      if (g) {
        if (g === row.g) uses++;
        for (const key in g.attributes) count(g.attributes[key]);
        count(g.index);
        for (const key in g.morphAttributes) for (const a of g.morphAttributes[key]) count(a);
      }
      if (uses > 1 || aliased) return;
      for (const child of o.children) walk(child);
    }
    for (const root of scene ? [scene] : roots) if (root) walk(root);
    return uses===1&&!aliased&&[...targets.values()].every(n=>n===1);
  }
  function commitGeometry(row,roots,scene) {
    if(!exclusive(row,roots,scene)){for(const work of row.ready)forget(work.blocks);row.ready=[];return;}
    releaseGpu(row.g);
    // Each backing has been fully encoded and independently validated. The
    // record is moved to the archive immediately after successful transfer.
    // If a rare transfer throws, all earlier records remain restorable.
    while(row.ready.length){
      const work=row.ready[0],empty=new work.array.constructor(0),length=work.array.length,bytes=work.array.byteLength;
      freeBuffer(work.array.buffer);
      work.a.array=empty;
      records.push({a:work.a,empty,ctor:work.array.constructor,length,bytes,stride:work.stride,size:work.size,blocks:work.blocks});
      row.ready.shift();
    }
  }
  function suspend(roots, scene, {extend=false}={}) {
    // An interrupted earlier pass has no authority after return. Duplicate
    // unload notifications do not restart an already archived generation.
    if (timer !== null || current || (!extend && records.length) || restoring || typeof ArrayBuffer.prototype.transfer !== 'function') return;
    const tag = ++generation;
    peakTaskMs = 0; restoreMs = restorePeakTaskMs = 0;
    let planned = false;
    function tick() {
      if (tag !== generation) return;
      timer = null;
      if (!canSuspend()) { resetPending(); return; }
      const started = now();
      try {
        if (!planned) { plan(roots, scene); planned = true; }
        // Work several small blocks at most, yielding before the next
        // attribute. This is not a frame-time budget or a device FPS claim.
        for (let blocks = 0; (current || queue.length) && blocks < 4 && (blocks === 0 || now() - started < 3); blocks++) {
          if(!current){const row=queue.shift();current={...row,next:0,work:null,ready:[]};}
          const row=current;
          if(!row.work){
            if(row.next===row.attrs.length){commitGeometry(row,roots,scene);current=null;continue;}
            const a=row.attrs[row.next++],array=a.array;
            if(!eligibleAttribute(a))continue;
            row.work={a,array,version:a.version,stride:a.itemSize*array.BYTES_PER_ELEMENT,offset:0,size:0,blocks:[]};
          }
          const work=row.work,remaining=work.array.byteLength-work.offset;
          if(work.a.array!==work.array||work.a.version!==work.version||!remaining){forget(work.blocks);row.work=null;continue;}
          const max=Math.floor(ARCHIVE_BLOCK/work.stride)*work.stride,length=Math.min(max,remaining);
          const block=packBlock(new Uint8Array(work.array.buffer,work.offset,length),work.stride);
          work.blocks.push(block);work.offset+=length;work.size+=block.data.byteLength;
          if(work.offset!==work.array.byteLength)continue;
          if(work.size<=work.array.byteLength*.9&&work.array.byteLength-work.size>=4096)row.ready.push(work);else forget(work.blocks);
          row.work=null;
        }
      } catch (error) {
        resetPending(); onError(error);
        // All previously archived records remain restorable; a failed optional
        // compression must not break gameplay or the ordinary return.
        return;
      } finally { peakTaskMs = Math.max(peakTaskMs, now() - started); }
      if (current || queue.length) timer = schedule(tick);
    }
    timer = schedule(tick);
  }
  // Move dormant records, never backing arrays, from local detail ownership
  // to the whole-city archive as it departs. Current encode/decode tasks
  // relinquish authority before either archive can touch the records again.
  const owner={ suspend, resume, resumeAsync, pause(){resetPending();cancelRestore();},
    transferInto(target){
      const take=dormancyOwners.get(target);
      if(!take||target===owner)throw new Error('Invalid static archive owner');
      resetPending();cancelRestore();
      if(records.length){take(records);records=[];}
    }, get active() { return timer !== null || current !== null || records.length > 0 || restoring !== null; }, stats: () => ({
    pending: timer !== null || current !== null || restoring !== null, attributes: records.length,
    originalBytes: records.reduce((n,row) => n+row.bytes,0),
    archiveBytes: records.reduce((n,row) => n+row.size,0),
    peakTaskMs, restoreMs, restorePeakTaskMs,
  }) };
  dormancyOwners.set(owner, rows=>{
    resetPending();cancelRestore();
    records.push(...rows);
  });
  return owner;
}
