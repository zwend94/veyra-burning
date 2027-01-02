# Veyra Burning

Veyra Burning is an original browser-based 3D sci-fi RPG. Fly, walk, drive, trade and explore Veyra, Kharuun, Elyndra, Chandra and Habes. Each registered world has its own local campaign slice, government and orbital destinations; full campaign breadth and device acceptance remain in progress.

## How to play in your browser

### Online

Play at **https://veyra-burning.vercel.app**. There is nothing to install.

### From this repository

You need a current browser with WebGL 2, and Python 3 to serve the files. There is nothing to install or build.

```bash
git clone https://github.com/zwend94/veyra-burning.git
cd veyra-burning
python3 -m http.server 8000
```

Then open http://localhost:8000. On Windows, use `py -m http.server 8000`. Opening `index.html` directly from disk will not work.

Choose **Begin story** to play The Uncounted Run. After the prologue, talk to Odessa in the garage near your ship.

### Explore the five worlds

After the introductory story, board your ship, ascend to orbit and open the chart (M) to select a registered world by skip drive. Land on Kharuun at Ashwater to meet Warden Hadda Roun; Elyndra's Crownwater, Chandra's Votive Capital and Habes's Glassmere likewise have public surface and orbital access. Veyra includes the Dominion Quarter, its ground/transit links and the orbital Zenith Exchange. Travel, local campaign choices, shops and ownership use shared systems. Kharuun has six registered regions and Acts I–V on main; full natural gameplay and device acceptance remain open. The public production deployment may lag main; see [current handoff](HANDOFF.md).

Progress is saved in browser-local Format-2 slots. The live, private development and local origins keep separate saves. Preserve exports before testing recovery or rollback.

## Controls

| On foot | |
|---|---|
| W A S D | Move |
| Mouse | Look |
| Shift | Sprint |
| Space | Jump; hold in the air for the boost pack |
| Left mouse or Left Ctrl | Fire |
| Right mouse / U (remappable in Settings) | Aim |
| C | Dash; shots miss you while it lasts |
| 1 / 2 / 3, or Q | Sidearm, scattergun (close range), longbolt (slow, heavy, breaks shields) |
| G (More → Pulse on touch) | Pulse charge; the touch button shows remaining charges |
| E | Interact; browse a stall |
| B, 5, 6 (gamepad D-pad left for the first; numbered buttons on touch) | Use what is on quick slots 1 to 3 (first holds medkits unless you change it) |
| H | Call your ship |
| M | Map (Missions tab: mission-givers, objectives, turn-ins) |
| 0 (Deck button on touch) | Aboard your capital ship: deck plan and destination markers |
| ; | Show or hide mission tracking (HUD panels and objective diamonds). On touch, use the Missions button left of More |
| I | Character screen and pack (gamepad: Guide or touchpad button; touch: Hero, or Character and pack in the pause menu) |
| Esc or P | Pause |

**Your capital ship.** Use the helm station to take the conn: W/S or the stick sets the throttle, A/D turns, M plots a course or a jump, Space stops, V changes the view and E leaves the wheel while she keeps going ([capital ships](docs/CAPITAL_SHIPS.md#helm-and-navigation)).

**Your fleet.** 9 (Fleet on touch) opens orders, formations and battles aboard your ship, at the helm or in a fighter; at the helm it holds the battle still. In a fight, click for a broadside, R for the next target, Q for the system to aim at, G to launch or recall fighters and B to board. Buy escorts, modules and fighters on the hangar's Squadron page at a capital yard ([fleet command](docs/CAPITAL_SHIPS.md#fleet-command)).

Later in the story you get the Stillblade and learn the Hush.

| Stillblade and the Hush | |
|---|---|
| 4, or Q | Draw the Stillblade |
| Left mouse or Left Ctrl | Strike; hold for a heavy cut |
| Right mouse / U (Block on touch) | Block; block just before a shot lands to deflect it |
| F (gamepad Y, or Push on touch) | Push |
| R (gamepad right stick click, or Pull on touch) | Pull |
| Space twice | Leap |
| T (gamepad RB, or the Cast button on touch) | Cast the chosen power |
| Z (gamepad D-pad right, or the Next button on touch) | Choose the next learned power |

Sense, Long Second, Mind Sway, Quiet Shell, Mend, Pacify, Crush and Chain Arc are learned on the character screen, cost focus and work on foot. Calm and Fury powers go dormant when your alignment moves away from them.

| Driving (Kharuun's Dustrunner or Anchorage runabout) | |
|---|---|
| W / S | Drive / reverse |
| A / D | Steer |
| Shift | Boost |
| E | Board, get out |

| Flying | |
|---|---|
| Mouse | Steer |
| W / S | Throttle |
| A / D | Roll (turn, in city vehicles) |
| Double tap A or D | Barrel roll; shots miss you while it lasts |
| Gamepad D-pad down, or the Roll button on touch | Barrel roll toward the stick or A / D, same cooldown |
| Shift | Boost |
| Space / C | Rise / sink |
| Left mouse or Left Ctrl | Guns |
| Q or right mouse | Missile |
| R or Tab | Target |
| V | Cockpit view |
| X | Flip |
| 1, 2, 3 | Move a power pip to engines, weapons or shields (spacecraft) |
| 4 | Even power |
| T | Turn the shield screen forward, aft or even |
| G | Flares, to break a missile lock |
| Power strip (touch) | Tap ENG, WPN, SHD, the screen facing or Flares |
| E | Land, dock or exit |
| J | Skip drive (in orbit) |

Gamepads and touch screens are also supported.

## For developers

Three.js r170 as plain ES modules, no build step and no package. Models, textures and sound are generated in code; licensed asset files may be added under `assets/` (`assets/CREDITS.md`). Gameplay tests drive the real game in Chromium with Playwright. See [AGENT_WORKFLOW.md](AGENT_WORKFLOW.md#testing-tiers) for the testing tiers and [CLAUDE.md](CLAUDE.md#commands) for commands.

| Read | For |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Concise working rules; [engine guide](docs/ENGINE_GUIDE.md) for commands and architecture |
| `HANDOFF.md` | Current state, known failures and what to do next |
| `ROADMAP.md` | The plan |
| `CONTRACT.md` | Data shapes, axes and the originality rules |
| `QA_REPORT.md` | Verified test results |
| `AGENT_WORKFLOW.md` | Ownership, testing, development efficiency and session continuity |
| `CHANGELOG.md` | Releases |
| `docs/COMMERCIAL_STRATEGY.md`, `docs/VISUAL_STANDARDS.md` | Business model (proposed) and the look |
| `docs/archive/` | Superseded plans, kept for reference |

Pushing to `main` updates the public site, so work happens on a development branch. For ongoing work, use the branch and PR named in [HANDOFF.md](HANDOFF.md). The code is licensed under Apache 2.0 (`LICENSE`).

Surface districts are connected by the six-link road network (five driveable through routes, Lantern Pier pedestrian spur). Claim/recall the ground-only runabout at the Anchorage service apron; use map routes. Browser/hardware release acceptance remains outstanding (QA_REPORT.md). The Exchange, Glassway Terrace and Dominion Quarter are integrated; actual deployment and rendered acceptance are tracked separately in [HANDOFF.md](HANDOFF.md).

## Development status and verification

[Documentation index](docs/DOCUMENTATION_INDEX.md) · [Current status](HANDOFF.md) · [Quality evidence](QA_REPORT.md) · [Independent audit findings](docs/INDEPENDENT_AUDIT_FINDINGS.md)
