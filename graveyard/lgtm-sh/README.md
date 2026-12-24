# LGTM.SH

Daily CLI approval game for developers who want to stop blindly smashing **ENTER** on AI coding agent tool calls.

Autonomous coding agents (`yolo-cli`, `vibe-cli`, `shipit-sh`) stream terminal output and pause before executing shell commands, diffs, manifest changes, or network calls. Inspect the payload before the **12.0s** timer runs out—every approval or rejection branches the follow-up execution step and finishes with a clear educational debrief and a Wordle-style shareable result grid.

## Features

- **Daily Challenge (`dd-MMM-yyyy`)**: Five daily modes — **Mobile**, **Web**, **Backend**, **DevOps**, and **Brave** (mixed). Each mode serves its own hand-curated daily set from `src/data/daily.json`; Brave draws from every stack but never repeats a scenario another mode already served that day. Shows subtle non-spoiler topic hints and launches straight into the run. If a mode has no set for today, the most recent past set carries forward; if there is nothing at all, the briefing shows a "no questions scheduled" state.
- **Feature-Flagged Freeplay**: Filter and mix scenarios across 12 engineering categories (**Android**, **iOS**, **TypeScript**, **React**, **Rust**, **Web Dev**, **Security**, **Linux**, **DB & DevOps**, **Java**, **Spring Boot**, and **CI/CD**). Hidden by default in production builds.
- **31 Handcrafted 2-Gate Scenarios**: All scenarios live in bundled JSON files validated at startup.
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

- **Daily modes**: `src/data/modes.json`
  - Each mode maps a set of scenario `categories` (e.g. Mobile → `android`, `ios`).
  - A mode with `"mixed": true` (Brave) draws from every scenario *not* served to the other modes that day — so it can contain Mobile questions, but never the same ones Mobile got.
  - Add a mode by appending an entry (`id`, `label`, `description`, `categories`, optional `mixed`). No code changes needed.
- **Daily question sets**: `src/data/daily.json`
  - `schedules` is keyed by mode id, then by date `dd-MMM-yyyy` (e.g. `"24-Dec-2026"`), mapped to the array of scenario IDs for that day. Add one entry per day per mode with the questions you want served.
  - Resolution order for any day: 1) exact date entry → 2) the most recent **past** entry for that mode (carry-forward: an old set keeps showing until you add a newer dated one).
  - There is **no auto-pick**: a mode with no entry for today and no past entry to carry forward resolves to an empty queue, and the briefing shows a "no questions scheduled" panel instead of a runnable set.
  - Future-dated entries are ignored until their date arrives.
  - Brave (mixed) always excludes scenarios already served to the other modes that day, even when curated; if that exclusion empties its set, Brave shows the same empty state.
- **Categories**: `src/data/categories.json`
- **Category scenario packs**: `src/data/scenarios/*.json` (see `src/data/scenarios/README.md` for the full schema)

Invalid JSON entries or broken branch links are caught by `src/data/registry.ts` and surfaced clearly on the briefing screen instead of crashing the app.

## Local Development & Builds

Integrated as a Multi-Page Application (MPA) within the portfolio site at `/graveyard/lgtm-sh/`. Run commands from the repository root:

```bash
# Start local development server (open http://localhost:3000/graveyard/lgtm-sh/)
npm run dev

# Build production bundle (Debug Menu & Freeplay disabled by default) and preview on port 3000
npm run prod

# Type-check entire workspace (main site + graveyard apps)
npm run lint
```

## Configuration & Feature Flags

Central defaults and author info live in `src/config/appConfig.ts`. Build-time flags can be overridden via root environment variables:

| Variable | Dev Default | Prod Default | Purpose |
| --- | --- | --- | --- |
| `VITE_APP_ENV` | `development` | `production` | Sets active app environment label |
| `VITE_ENABLE_FREEPLAY` | `false` | `false` | Shows Freeplay mode and mode nav tabs when `true` |
| `VITE_ENABLE_DEBUG_MENU` | `true` | `false` | Exposes the theme/font/feature-flag Debug Menu |

## Author

Built by **Cagdas Caglak** — [cagdas.caglak.cc](https://cagdas.caglak.cc)
