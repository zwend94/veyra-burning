# Optional aggregate gameplay metrics (v1)

**Source status:** default-disabled, no production collection or private report delivery claimed. Reuses existing campaign callbacks, scene mounting and rendered foreground frame loop; no new gameplay mechanic, save field, renderer, paid service, tracking ID or asset. Zenith shares the same normal scene/mission/foreground hooks (an isolated Zenith exhibit does not need to generate telemetry).

## Consent and boundaries

- Only the exact HTTPS production origin `https://veyra-burning.vercel.app` may activate this collector. Source constant `GAMEPLAY_METRICS_ENABLED` is **false** until the owner/release coordinator approves independently verified ingress and cost/privacy safeguards. Settings shows the optional control only when available. It defaults off; the only persisted field is the local settings consent boolean (not a gameplay/save property).
- Upon Begin/Continue, a consenting document is sampled exactly once at 10%. No repeat random draw, account/device identifier, cookie, tracking code, beacon, unload/background send, retry queue, or local stored metric history. Turning consent off clears unsent counters and aborts in-flight work; enabling applies to the next Begin/Continue with a fresh document.
- Small aggregates (maximum 4 KiB, no more than one attempt per 60 seconds per sampled document) are sent same-origin with credentials omitted, no referrer, no retry and a 5-second timeout. Unavailable or rejected telemetry never gates normal play. Very short sessions may have no sent sample; long idle windows are deliberately discarded. Counters are not unique-user counts or individual funnels.
- Counts come from accepted main chapter transitions and real completions: prologue (skipping from the menu is **not** a completion); Veyra all fifteen chapters, Kharuun acts I–V, Elyndra local charter, Chandra and Habes local acts I–III. Optional central jobs/Hush calling share `side`; not every independent world activity has an instrumentation point yet. Continue, checkpoint restart, and reading old save state never invent starts/completions.
- Scene changes report only the ten registered planetary/orbital zones on committed zone changes (not failed transition requests). Load measurements are bounded elapsed initial boot and synchronous zone mounting, not all async GLB or network durations. Frame samples are foreground visible gameplay intervals, one at most per second, excluding title, death, pause/menu, cinematic, skip/crossing, and first resumed frame. Rounded milliseconds are clipped at 2,500ms; load at 120,000ms. These are observed elapsed frame intervals, not a hardware benchmark, GPU timing or measured physical-device FPS gate. Device class is only desktop/touch.
- No save contents, personal data, dialogue, inventory, choices, actor names, precise position, raw error or URL/query, timestamps, fingerprint, session ID or client IP in payload. The game relay never forwards inbound headers/IP/cookies/UA; HTTP providers inherently see transport-level request metadata. Before activation, confirm provider log configuration, retention, costs and that no IP/headers/payload are persisted as analytics. Existing error-only Sentry, Speed Insights and diagnostics remain separate.

## Closed v1 contract

One same-origin POST to `/api/gameplay-metrics`:

```json
{"v":1,"windowSeconds":60,"sessions":1,"device":"touch","events":{"missionStarted":{"kharuun-main-1":1},"missionCompleted":{},"sceneTransitions":{"kharuun":1},"load":{"count":1,"sumMs":300,"maxMs":300},"frame":{"count":20,"sumMs":440,"maxMs":40}}}
```

The exact allowed keys and values are in `js/gameplay-metrics-schema.js`. Any extra fields are rejected. Mission IDs are `prologue`, `veyra-main-1..15`, `kharuun-main-1..5`, `elyndra-main`, `chandra-main-1..3`, `habes-main-1..3`, and `side`. Scene codes are `city`, `space`, `kharuun`, `kharuun-orbit`, `elyndra`, `elyndra-orbit`, `chandra`, `chandra-orbit`, `habes`, and `habes-orbit`. Mission/scene counters cap at 120 per key and 240 combined; load count 20, sum 2,400,000ms; frame count 10,000, sum 120,000ms. All nonzero timing records have consistent integer count/sum/max. Devices `touch` or `desktop`. No other labels.

## Private Command Center handoff and activation

The companion private repository's Railway service owns an authenticated **machine-only** `/internal/gameplay-metrics` ingress, persistent anonymous daily aggregate and authoritative global/day rate limits; private reporting/read access is separate. Browser JavaScript must never know its address, machine key or private report credential. The game Vercel function validates host, production environment, POST, same-origin browser request, size/exact schema and per-instance minute/hour caps. It forwards only the validated payload and three server-owned headers to the exact configured, source-pinned HTTPS Railway service with a four-second timeout/no redirect. Disabled/malformed/limited/unavailable requests return generic status and no body. Per-instance Vercel caps are not a substitute for Railway's verified global cap; the public endpoint is not proof of genuine player traffic.

Only the release coordinator may authorize activation. Confirm existing hosting entitlements and provider cost limits first; no paid external services. Set Vercel **Production only**, using secret UI, never source/chat:
- `GAMEPLAY_METRICS_FORWARD_URL`: the actual verified existing Railway service's HTTPS URL matching the source-pinned existing Command Center service and exact `/internal/gameplay-metrics` path (no credentials, port, query or fragment).
- `GAMEPLAY_METRICS_INGEST_TOKEN`: dedicated strong random machine bearer (32–256 URL-safe chars), identical on Railway, distinct from private report/dashboard credentials.
- `GAMEPLAY_METRICS_FORWARD=1`: only after exact server ingress tests and private aggregate receipt. Private service also requires its own explicit enabled setting.

Then enable the game source constant through a separately verified activation commit and normal main deployment. Verify a disposable consenting sample in the actual production browser, compare only aggregate counters privately, and confirm normal play/disabled consent no network. Never generate fake live gameplay data, expose a private report endpoint, log request bodies, or claim unique visitors/individual completion percentages. Rollback: disable server forwarding and private ingestion immediately, return source constant false in next verified main commit. Existing game data unaffected.

## Tests

`node tests/gameplay-metrics.cjs` exercises closed-schema/host/privacy/sampling, cadence/caps, opt-out, nonforwarding disabled state, relay rejection and failure isolation through a fake in-process transport. No real network or backend costs. Actual integrated browser coverage and exact candidate acceptance recorded in QA; production activation/receipt/retention/cost verification remain outstanding.

`node tests/gameplay-metrics-browser.cjs desktop` and `phone` verify normal input begins the opening and actual live frame/mission/scene hooks under a separately labeled, intercepted activation fixture. Collector activation/sample/clock are altered only in that fixture, and POSTs are intercepted locally. Exact default-disabled source emits no metrics. The local Chromium launcher has no installed executable payload; isolated hosted browser validation is required, rather than claiming local rendering passed.
