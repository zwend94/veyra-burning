// Optional error-only monitor. Never block the game boot on config, SDK or network.
(function (root) {
  'use strict';
  const channels = new Set(['uncaught','rejection','webgl-init','asset-load','development-test']);
  const zones = new Set(['city','space','footings','deeps','silt','kharuun','kharuun-orbit','elyndra','elyndra-orbit','chandra','chandra-orbit','habes','habes-orbit']);
  const named = c => zones.has(c.zone) || (c.registered === true && /^[a-z][a-z0-9-]{0,39}$/.test(c.zone)); // a shipped world's own zone
  const modes = new Set(['title','foot','fly','drive','flight','ground','ship','car','orbit']);
  const maxEvents = 8, pending = [], sent = new Set(), handled = new WeakSet();
  let sdk, config, context = () => ({}), disabled = false, attempts = 0;
  const location = root.location;
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  function contextTags() {
    try {
      const c = context() || {};
      return {zone: named(c) ? c.zone : 'other', quality: [0,1,2].includes(c.quality) ? String(c.quality) : 'unknown',
        mode: modes.has(c.mode) ? c.mode : 'other'};
    } catch { return {zone:'other',quality:'unknown',mode:'other'}; }
  }
  // Only retain stack locations belonging to this game, never raw error strings or URL params.
  function cleanFrame(f) {
    try {
      const u = new URL(f.filename, location.href);
      const path = u.pathname.match(/(?:^|\/)(js\/[a-zA-Z0-9_./-]+\.js)$/)?.[1];
      if (u.origin !== location.origin || !path || path.includes('..') || path.includes('/vendor/')) return null;
      return {filename: 'app:///' + path, lineno: Number.isSafeInteger(f.lineno) ? f.lineno : undefined,
        colno: Number.isSafeInteger(f.colno) ? f.colno : undefined, in_app: true};
    } catch { return null; }
  }
  function beforeSend(event) {
    const channel = event.tags?.channel;
    if (!channels.has(channel) || (channel === 'development-test' && config.environment !== 'development')) return null;
    const frames = (event.exception?.values?.[0]?.stacktrace?.frames || []).slice(-24).map(cleanFrame).filter(Boolean);
    if (['uncaught','rejection'].includes(channel) && !frames.length) return null;
    const value = 'Veyra runtime: ' + channel;
    const key = channel + ':' + frames.map(f => f.filename + ':' + f.lineno).join(',');
    if (sent.size >= maxEvents || sent.has(key)) return null;
    sent.add(key);
    return {event_id:event.event_id, timestamp:event.timestamp, platform:'javascript', level:'error',
      release:config.release, environment:config.environment, tags:{channel, ...contextTags()},
      exception:{values:[{type:'Error',value,stacktrace:{frames},mechanism:{type:'generic',handled:!['uncaught','rejection'].includes(channel)}}]}};
  }
  function capture(channel, error) {
    if (!channels.has(channel) || disabled || channel === 'development-test' || attempts >= 16) return;
    if (error && typeof error === 'object') {
      if (['uncaught','rejection'].includes(channel) && handled.has(error)) return;
      if (channel === 'webgl-init' || channel === 'asset-load') handled.add(error);
    }
    // Keep only a bounded pre-init queue. No user data is accepted by context setter.
    if (!sdk) { if (pending.length < maxEvents) pending.push([channel,error]); return; }
    attempts++;
    try { sdk.captureException(error instanceof Error ? error : new Error('Runtime failure'), {tags:{channel}}); } catch {}
  }
  root.VBTelemetry = Object.freeze({capture, setContext(getter){if(typeof getter === 'function') context=getter;}});
  root.addEventListener('error', e => {
    if(e.error) capture('uncaught', e.error);
    else if(e.target?.tagName === 'SCRIPT' && e.target.src?.includes('/js/')) capture('asset-load',new Error('Script load failure'));
  }, true);
  root.addEventListener('unhandledrejection', e => capture('rejection', e.reason));
  const base = new URL('../', document.currentScript.src);
  async function start() {
    try {
      const r = await fetch(new URL('telemetry-config.json',base), {cache:'no-store',credentials:'same-origin'});
      config = await r.json();
      if (!r.ok || !config.enabled || !/^[a-f0-9]{40}$/.test(config.release) ||
          !['development','production'].includes(config.environment) || (local && config.environment !== 'development') ||
          (config.environment === 'production' && location.hostname !== 'veyra-burning.vercel.app') ||
          !/^https:\/\/[a-f0-9]+@o[0-9]+\.ingest(?:\.[a-z]+)?\.sentry\.io\/[0-9]+$/.test(config.dsn)) throw new Error('disabled');
      const script = document.createElement('script');
      script.src = 'https://browser.sentry-cdn.com/10.32.1/bundle.min.js';
      script.integrity = 'sha384-uWoF/hYVryMBkWvvVOPoylSTjA1A0y90kuaLiCn+4dPhNmmeDY65fmniJBUSQke0';
      script.crossOrigin = 'anonymous'; script.referrerPolicy = 'no-referrer';
      await new Promise((resolve,reject) => {script.onload=resolve;script.onerror=reject;document.head.appendChild(script);});
      const S = root.Sentry;
      // We own the pre-SDK global listeners. Disable automatic global handlers and all
      // context, breadcrumbs, tracing/replay integrations to prevent duplicate/private data.
      S.init({dsn:config.dsn,release:config.release,environment:config.environment,
        defaultIntegrations:false,sendDefaultPii:false,sendClientReports:false,autoSessionTracking:false,
        sampleRate:1,tracesSampleRate:0,beforeSend});
      sdk = S;
      for (const [c,e] of pending.splice(0)) capture(c,e);
      if(local && config.environment === 'development' && config.test === true) {
        // One intentionally controlled local-only event, with ID accessible in the debugger.
        const eventId = sdk.captureException(new Error('Veyra controlled development test'),{tags:{channel:'development-test'}});
        root.VBTelemetryTest = {eventId, flushed: await sdk.flush(5000)};
      }
    } catch { disabled = true; pending.length = 0; }
  }
  void start();
})(window);
