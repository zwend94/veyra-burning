const MAX_ENCODED_BYTES = 2 * 1024 * 1024;
const MAX_CACHE_BYTES = 8 * 1024 * 1024;
const MAX_CACHE_ENTRIES = 8;
const MAX_PLAYBACKS = 2;
const LOAD_TIMEOUT_MS = 8000;

function localAudioUrl(path) {
  try {
    const url = new URL(path, globalThis.location?.href);
    if (url.origin === globalThis.location.origin && url.pathname.startsWith('/assets/') &&
      /\.(?:ogg|opus|wav|mp3|m4a|webm)$/i.test(url.pathname) && !url.search && !url.hash) return url.href;
  } catch {}
  return null;
}

async function readClip(response) {
  if (!response.ok || Number(response.headers.get('content-length')) > MAX_ENCODED_BYTES || !response.body) return null;
  const reader = response.body.getReader();
  const chunks = [];
  let bytes = 0;
  while (true) {
    const {value,done} = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > MAX_ENCODED_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const raw = new Uint8Array(bytes);
  let offset = 0;
  for (const chunk of chunks) {
    raw.set(chunk,offset);
    offset += chunk.byteLength;
  }
  return raw.buffer;
}

// One context owns its clips and active voices. Missing clips leave the text/caption path intact.
export function createDialogueAudio(context, destination) {
  const cache = new Map(), loading = new Map(), voices = new Set();
  let bytes = 0;

  async function loadClip(url, {signal}) {
    try {
      const response = await fetch(url,{signal,redirect:'error'});
      const raw = await readClip(response);
      const clip = raw?.byteLength && await context.decodeAudioData(raw);
      if (clip && clip.duration <= 20 && clip.numberOfChannels <= 2) return clip;
    } catch {}
    return null;
  }

  function remember(url, clip) {
    const size = clip ? clip.length * clip.numberOfChannels * 4 : 0;
    if (size > MAX_CACHE_BYTES) return;
    while (cache.size >= MAX_CACHE_ENTRIES || bytes + size > MAX_CACHE_BYTES) {
      const oldest = cache.keys().next().value;
      bytes -= cache.get(oldest).size;
      cache.delete(oldest);
    }
    cache.set(url,{clip,size,retry:Date.now() + 60000});
    bytes += size;
  }

  function acquire(url) {
    const cached = cache.get(url);
    if (cached) {
      cache.delete(url);
      if (cached.clip || Date.now() < cached.retry) {
        cache.set(url,cached);
        return Promise.resolve(cached.clip);
      }
    }
    const existing = loading.get(url);
    if (existing) return existing.pending;
    if (loading.size >= MAX_PLAYBACKS) return Promise.resolve(null);
    const controller = new AbortController();
    let timer;
    const timeout = new Promise(resolve => {
      timer = setTimeout(() => {
        controller.abort();
        resolve(null);
      },LOAD_TIMEOUT_MS);
    });
    const pending = Promise.race([loadClip(url,controller),timeout]).then(clip => {
      clearTimeout(timer);
      if (loading.get(url)?.controller === controller) {
        loading.delete(url);
        remember(url,clip);
      }
      return clip;
    });
    loading.set(url,{controller,pending,timer});
    return pending;
  }

  function play(path,{gain,pan}) {
    const url = localAudioUrl(path);
    if (!url || !gain || context.state !== 'running' || voices.size >= MAX_PLAYBACKS) return null;
    let source, level, stereo;
    const stop = () => {
      if (!voices.delete(stop) || !source) return;
      source.onended = null;
      try { source.stop(); } catch {}
      source.disconnect();
      level?.disconnect();
      stereo?.disconnect();
    };
    voices.add(stop);
    acquire(url).then(clip => {
      if (!clip || !voices.has(stop) || context.state !== 'running') return stop();
      try {
        source = context.createBufferSource();
        source.buffer = clip;
        level = context.createGain();
        level.gain.value = gain;
        source.connect(level);
        if (context.createStereoPanner) {
          stereo = context.createStereoPanner();
          stereo.pan.value = pan;
          level.connect(stereo);
          stereo.connect(destination);
        } else level.connect(destination);
        source.onended = stop;
        source.start();
      } catch { stop(); }
    });
    return stop;
  }

  return {
    play,
    clear() {
      for (const stop of voices) stop();
      for (const {controller,timer} of loading.values()) {
        clearTimeout(timer);
        controller.abort();
      }
      loading.clear();
      cache.clear();
      bytes = 0;
    },
  };
}
