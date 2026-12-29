# Backyard Bottle Shooter

Single-page 3D third-person bottle shooter built with Three.js. One self-contained
`index.html` — no local asset files, everything else generated procedurally. Lives in
this repo as a Vite multi-page entry alongside the other graveyard apps, and also runs
standalone from any static file server.

## Run

### In this repo (canonical)

```bash
npm install   # first time only — root package.json carries the `three` dependency
npm run dev
# open http://localhost:3000/graveyard/backyard-shooter/
```

Vite ignores the HTML import map and resolves the bare `three` imports from the root
`node_modules`, bundling them into `dist/graveyard/backyard-shooter/` on
`npm run build` (deployed to GitHub Pages with the rest of `dist/`).

### Standalone

`index.html` stays self-contained: copy it anywhere and serve the folder with a plain
static file server — the import map then pulls three.js from the jsDelivr CDN.

```bash
cd graveyard/backyard-shooter
python3 -m http.server 8123
# open http://localhost:8123
```

A plain static file server is required in both modes (ES module import maps + CORS
fetches for the GLB models do not work from `file://`).

## Controls

| Input        | Action                                  |
|--------------|-----------------------------------------|
| Click canvas | Lock pointer, start                     |
| Mouse        | Look                                    |
| LMB          | Fire (hold = auto for LMG)              |
| RMB (hold)   | Aim down sights (camera zooms to crosshair) |
| SPACE        | Jump                                    |
| WASD         | Move (clamped to patio box)             |
| 1 / 2        | LMG / Deagle                            |
| R            | Reset round                             |
| ESC          | Pause / unlock                          |

Game loop: timer starts on the first shot, stops when all 3 bottles shatter,
final time shown, `R` restarts instantly. No persistence, no leaderboard.

## Assets & References

All runtime assets are fetched from CDNs at load time. Everything else
(terrain, fence, props, bottle geometry, textures, all sound) is generated
procedurally in code — canvas noise textures, LatheGeometry glass, Web Audio
synthesis. No local asset files.

| Asset | Source | License | URL |
|-------|--------|---------|-----|
| three.js (core + GLTFLoader addon) | jsDelivr npm CDN (standalone import map) / npm (repo build) | MIT | `https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js` (import map pin) |
| Soldier.glb (player character, Mixamo "Vanguard" sci-fi soldier, 50 mixamorig bones, clips Idle/Walk/Run/TPose) | three.js official examples | MIT (three.js project) | `https://threejs.org/examples/models/gltf/Soldier.glb` |
| Light Machine Gun GLB (Arctic Station FPS Kit) | 3dassets.dev CDN | CC0 (public domain) | `https://cdn.3dassets.dev/assets/28507/v1/model.glb` |
| Heavy Pistol GLB (Arctic Station FPS Kit) | 3dassets.dev CDN | CC0 (public domain) | `https://cdn.3dassets.dev/assets/28498/v1/model.glb` |

Three.js version note: the import map in `index.html` pins **0.160.0** from jsDelivr
and only takes effect in standalone mode. In this repo, Vite resolves `three` from
the root `package.json` dependency — currently **0.188.0**, bundled into the build —
and leaves the import map as dead markup in the output HTML. Both versions are
verified working; pin the npm dependency to `0.160.0` if exact parity between modes
is wanted.

Gun model notes: both GLBs are real-world metre scale, +Y up, muzzle toward **+Z**,
origin at footprint centre on the ground. The game flips them with `rotation.y = Math.PI`
(see `GUN_MODELS` in `index.html`). CC0 = no attribution required; the Arctic Station
FPS Kit is by 3dassets.dev. Soldier.glb ships with the three.js example assets.

Both character and gun models load **asynchronously with procedural fallbacks**:
if a fetch fails, the primitive-built mannequin / box-gun fallbacks stay in place
and the game remains fully playable offline.

## Notes for AI Agents

Architecture map of `index.html` (~1470 lines, single file, module script):

- **Boot**: `window.__errors` array captures all load/runtime errors — check it
  first when debugging. `window.__game` exposes the live `Game` instance for
  headless testing. `window.__soldierLoaded` / `window.__gunsLoaded` flag async
  model loads.
- **Sections in order**: error hooks → importmap → constants (`SOLDIER_URL`,
  `AIM_POSE`, `BOTTLE_SPOTS`, `WEAPON_DEFS`, `GUN_MODELS`) → `AudioEngine`
  (Web Audio synthesis) → `Backyard` (procedural env) → `Bottle`/`BottleField`
  (glass targets + shard pool) → `Effects` (tracers, muzzle flash, shells) →
  `PlayerDummy` (soldier rig + baked IK + weapon holder) → weapon builders
  (primitives = fallback) → `Game` (state, input, two-stage raycast fire,
  camera, main loop).
- **Baked IK pose**: `AIM_POSE` holds world-space bone quaternions for the
  soldier's arms, calibrated offline by 2-bone IK so hands land on the weapon
  grip at group-space (0.24, 1.25, -0.34). Re-asserted every frame *after* the
  animation mixer in `applyAimPose()`, composed with the group's yaw quaternion.
  Do not reorder mixer → pose; do not "fix" the arms by editing these quaternions
  without re-running IK calibration.
- **Two-stage raycast** (`tryFire`): stage 1 casts from the camera centre
  (NDC 0,0) to find the world aim point; stage 2 draws the tracer from the
  gun's actual muzzle (`userData.muzzle` world position) to that point. This
  hides third-person parallax. `scene.updateMatrixWorld()` is called before
  raycasting — removing it breaks all hit detection on fresh objects.
- **Gun mounting**: `GUN_MODELS` entries carry `offset` (placement after the
  Ry(PI) flip so the grip meets the baked IK hand) and `muzzle` (holder-local
  muzzle point for tracers/flash/shells). If you swap gun models, re-measure
  both from the GLB node bounding boxes.
- **Camera**: `updateCameraTransform()` lerps between a hip-fire
  over-the-shoulder position and an ADS position on the aim line just ahead of
  the head (t = `adsT`, smoothed in `frame()`). FOV lerps 65 → 42 with ADS.
  Mouse sensitivity is reduced while ADS.
- **Bottles**: `Bottle.group` origin is at the bottle **base** (LatheGeometry
  starts at y=0), so scaling the group keeps bottles seated on their stands.
  `BOTTLE_SPOTS` tint drives both the glass material and the shard colors.
- **Headless testing**: pointer lock cannot be granted in headless Chrome —
  drive gameplay through `window.__game` (set `yaw`/`pitch`, call
  `updateCameraTransform()`, `tryFire()`). Note the hip-fire camera looks
  ~1.2° left of the analytic `_forward()` (shoulder offset `right*0.55`);
  solve aim against the camera's actual world direction, not `_forward()`.
- **Repo integration**: registered as `'graveyard/backyard-shooter/index'` in
  `vite.config.ts` (`build.rollupOptions.input`); listed in `public/sitemap.xml`;
  deployed with the rest of `dist/` via the GitHub Pages workflow. The graveyard
  tile in `src/components/GraveyardSection.tsx` uses generated artwork
  (`src/assets/images/tile_backyard_shooter.jpg`, a procedural SVG scene
  rasterized via headless Chromium — the `.svg` source sits next to it).
- **Conventions**: git commits use inline identity
  (`git -c user.name=... -c user.email=... commit`). Every working state is
  committed — don't leave verified-good work uncommitted. Keep the file
  self-contained: single HTML file, no local asset files, no module splitting.
  The one repo-level dependency is `three` in the root `package.json` — Vite
  ignores HTML import maps, so bare imports must resolve from `node_modules`.

## Known constraints

- Requires network on first load for the CDN models (Soldier.glb + both gun GLBs;
  fallbacks cover offline play, but visuals degrade to primitives). In repo builds
  three.js itself is bundled, so only the models need the network.
- `MeshPhysicalMaterial` transmission on bottles adds an extra render pass;
  fine on desktop GPUs, the reason to keep bottle count at 3.
- Screen recording `Screen Recording 2026-12-29 15.37.mp4` in this folder is
  personal capture, untracked — do not commit it.