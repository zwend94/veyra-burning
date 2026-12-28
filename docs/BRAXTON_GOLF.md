# Braxton's Mini Golf — Footings leisure activity

Braxton's booth stands at the south edge of the central square, with a map destination and a named NPC. The registered original `holo-table` is reused as the course preview kiosk with a procedural plinth and stable collision; only one lease is acquired within bounded range, released on distant movement or leaving the city. No new models or licenses.

Choose Play nine holes, Rules, Personal best or Leave. The existing full-screen sheet and fade isolate the nine-hole salvaged course from the world; no world teleport/save checkpoint change occurs. Touch or click the course to aim, use the Aim buttons/keyboard focus to adjust, then hold and release Putt (keyboard Space focused on the course or Putt). The first hole teaches aiming and power. Rails bounce, rough slows the ball, drains or recovery add one stroke and ten strokes cap a hole. Nine authored layouts are independently solvable at or below par. A round can be abandoned safely with no charge or reward. Complete once for 120 fictional credits; subsequent rounds can improve the per-slot personal best without another payout. Old Format-2 saves need no migration: only a completed round creates the optional, validated `flags.braxtonGolf` record. Existing save/concurrency protections apply.

Zenith assessment: the activity and proprietor remain canon-native to the Footings, not a duplicated Zenith economy or sandbox system. Its pure course rules are reusable for a future explicitly approved Zenith activity. The existing holo-table also already has Zenith consumers.

Verification at source checkpoints:
- `node tests/mini-golf.mjs`: all nine layouts reached the cup via legitimate shots, invalid inputs refused, safe recovery, complete scoring, duplicate reward prevention and malformed score cleanup.
- `node tests/saves.mjs`: passed existing format-2 migration and backup regressions.
- Focused desktop/phone browser tests are registered; local Chromium wrapper could not launch because its actual browser binary is missing. Hosted CI evidence pending; rendered/physical acceptance not claimed.
