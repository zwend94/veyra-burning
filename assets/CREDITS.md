# Asset credits and rules

Every file under `assets/` has a row below. A file without one is not used or released.

## What may be added

- **Licences:** CC0 or public domain preferred. CC BY (3.0 or 4.0), MIT, Apache 2.0 and OFL are allowed. Nothing marked NC, ND or SA, nothing GPL, nothing "free for personal use", and nothing whose licence is not stated on the source page. The game has a commercial plan.
- **Source:** a public page that states the author and the licence, downloadable without an account, payment or accepting terms on the user's behalf. A site that refuses automated requests is left alone.
- **Originality:** the rules in `CONTRACT.md` apply to assets too. Nothing from or imitating a franchise, however it is licensed.
- **Formats:** glTF binary (`.glb`), PNG, JPEG, WebP, OGG, MP3. No scripts, executables or SVG.
- **Size:** as small as the use needs. It must stay inside the budgets in `tests/budget.cjs`.

## Before release

- CC BY, MIT, Apache and OFL require credit or the licence text where players get it: put it on an in-game screen. This file is not deployed.
- The first asset in the game also makes the line "All models, sound and music are generated in code" in `js/ui.js` untrue: change it then.
- A model needs a loader vendored into `js/vendor/`, which only the lead does.

## Assets

| File | Title | Author | Licence | Source page | Added |
|---|---|---|---|---|---|
