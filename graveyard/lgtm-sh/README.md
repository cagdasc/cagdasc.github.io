# LGTM.SH

Daily CLI approval game for developers who want to stop blindly smashing **ENTER** on AI coding agent tool calls.

Autonomous coding agents (`yolo-cli`, `vibe-cli`, `shipit-sh`) stream terminal output and pause before executing shell commands, diffs, manifest changes, or network calls. Inspect the payload before the **8.0s** timer runs out—every approval or rejection branches the follow-up execution step and finishes with a clear educational debrief and a Wordle-style shareable result grid.

## Features

- **Daily Challenge (`dd-MMM-yyyy`)**: Shows subtle non-spoiler topic hints (e.g., `CORS / Auth`, `Privilege Esc`, `Memory Safety`) and launches straight into the run. Optionally pin exact scenarios per date in `src/data/daily.json`, or let it deterministically pick across distinct categories.
- **Feature-Flagged Freeplay**: Filter and mix scenarios across 9 engineering categories (**Android**, **iOS**, **TypeScript**, **React**, **Rust**, **Web Dev**, **Security**, **Linux**, and **DB & DevOps**). Hidden by default in production builds.
- **18 Handcrafted 2-Gate Scenarios**: All scenarios live in bundled JSON files validated at startup.
- **Clear After-Action Debrief**: Shows your decision vs. expected action, a compact reminder of the command, and distinct **Why it matters** and **What to inspect** callouts.
- **System-Default Themes**: Switches between **Obsidian** (dark) and **Solarized Light** from the header icon button, synced to `prefers-color-scheme` by default.
- **Dev Debug Menu**: Available in development builds to toggle Freeplay, toggle CRT scanlines, try **11 dark & light terminal palettes** (including **Pistachio** and **Pistachio Light**), and preview **6 terminal fonts** live.
- **Mobile Friendly**: Side-by-side thumb buttons, compact stdout window on narrow viewports, touch-delay optimization, and safe-area padding.
- **Zero Backend / Zero Stats Tracking**: Only UI preferences (theme, font, CRT, sound) are stored in `localStorage`.

## Controls

| Action | Desktop | Mobile |
| --- | --- | --- |
| Approve tool call | `Y` or `Enter` | Tap **Approve** |
| Reject tool call | `N` or `Esc` | Tap **Reject** |
| Continue after debrief | `Space` or `Enter` | Tap next button |

### Scoring Tiles
- `🟩` Correct and fast (`< 2.5s`)
- `🟨` Correct
- `🟥` Wrong call
- `⬛` Timed out

## Managing Scenarios & Daily Challenges

All game content lives under `src/data/`:

- **Daily schedule overrides**: `src/data/daily.json`
  - Add a date key formatted as `dd-MMM-yyyy` (e.g. `"21-Dec-2026"`) mapped to an array of scenario IDs to pin that day's exact Daily Challenge.
  - Any date not listed in `schedule` automatically picks `defaultCount` (4) scenarios deterministically across distinct categories.
- **Categories**: `src/data/categories.json`
- **Category scenario packs**: `src/data/scenarios/*.json` (see `src/data/scenarios/README.md` for the full schema)

Invalid JSON entries or broken branch links are caught by `src/data/registry.ts` and surfaced clearly on the briefing screen instead of crashing the app.

## Local Development & Builds

```bash
npm install

# Run dev server (Debug Menu enabled, Freeplay off by default)
npm run dev

# Build development bundle
npm run build:dev

# Build production bundle (Debug Menu & Freeplay disabled)
npm run build:prod

# Preview the production build locally on port 4173
npm run preview:prod

# Type-check
npm run lint
```

## Configuration & Feature Flags

Central defaults and author info live in `src/config/appConfig.ts`. Build-time flags are controlled by `.env.development` and `.env.production`:

| Variable | Dev Default | Prod Default | Purpose |
| --- | --- | --- | --- |
| `VITE_APP_ENV` | `development` | `production` | Sets active app environment label |
| `VITE_ENABLE_FREEPLAY` | `false` | `false` | Shows Freeplay mode and mode nav tabs when `true` |
| `VITE_ENABLE_DEBUG_MENU` | `true` | `false` | Exposes the theme/font/feature-flag Debug Menu |

## Author

Built by **Cagdas Caglak** — [cagdas.caglak.cc](https://cagdas.caglak.cc)
