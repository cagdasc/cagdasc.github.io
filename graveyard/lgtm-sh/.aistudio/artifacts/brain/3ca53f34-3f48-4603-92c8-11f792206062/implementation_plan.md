# LGTM.SH — React & TypeScript Terminal Game

LGTM.SH is a fast-paced, CLI-style daily approval game built with React, TypeScript, and Tailwind CSS, powered by validated bundled JSON scenario packs across 9 engineering categories and an optional `daily.json` override schedule.

## Current Scope & Implemented Decisions

> [!NOTE]
> Updated to reflect all post-launch refinements and finalized configuration.

- **No Database / No Stats Tracking**: Removed the Stats modal, streaks, best scores, and run history storage. The summary screen reports only per-run metrics (`Total Score`, `Accuracy`, `Avg Reaction`, `Fast Catches`). Only UI preferences (theme, font, CRT, sound) persist locally.
- **Feature-Flagged Freeplay**: Controlled via `.env.development`, `.env.production`, and `src/config/appConfig.ts`. Defaults to **off** in both dev and prod; the `Daily` / `Freeplay` header nav appears only when Freeplay is enabled (> 1 item).
- **Daily Challenge (`dd-MMM-yyyy`) + `daily.json`**: Uses `dd-MMM-yyyy` date formatting (e.g., `21-Dec-2026`). Supports explicit date-pinned overrides inside `src/data/daily.json`, falling back automatically to a deterministic date-seeded selection across distinct categories.
- **No Spoiler Queue + Subtle Topic Hints**: The Daily briefing omits the scenario preview grid and displays only non-spoiler topic hints (e.g., `Migration`, `CORS / Auth`, `Privilege Esc`, `Memory Safety`) alongside a clear **How to play** section.
- **Fictional CLI Agents**: Replaced real product names and "harness" terminology with playful agents (`yolo-cli`, `vibe-cli`, `shipit-sh`).
- **System-Default Dual Theme + Icon Toggle**: Public header toggle uses a compact icon-only Sun/Moon button switching between **Obsidian** (dark) and **Solarized Light** (light), following OS `prefers-color-scheme` by default until overridden.
- **Dev Debug Menu**: Enabled in development builds and hidden in production. Lets the creator toggle Freeplay, CRT scanlines, System theme sync, **11 terminal palettes** (7 dark including **Pistachio**, 4 light including **Pistachio Light**), and **6 terminal fonts**.
- **High-Clarity Debrief**: Shows your decision vs. expected call, a compact command reminder, and distinct **Why it matters** and **What to inspect** cards.
- **Mobile-First Compatibility**: Compact header with touch-sized controls, compact stdout height on phones, side-by-side thumb-friendly Approve/Reject buttons, safe-area padding, `touch-action: manipulation`, and stacked summary rows.
- **Build Modes**: Added `.env.development`, `.env.production`, and npm scripts (`build:dev`, `build:prod`, `preview:prod`) for local production verification before deployment.
- **About Footer**: Displays developer name (`Cagdas Caglak`) and website (`cagdas.caglak.cc`) with no email address.

---

## Architecture & Data Flow

```text
┌────────────────────────────────────────────────────────────────────┐
│                    Bundled JSON Data Layer                         │
│  categories.json (9 categories) · daily.json (optional overrides)  │
│  scenarios/*.json (18 validated 2-gate branching scenarios)        │
└───────────────────────────────┬────────────────────────────────────┘
                                │
                                ▼
┌────────────────────────────────────────────────────────────────────┐
│              Config, Theme Engine & Game Controller                │
│  • appConfig.ts + .env.development / .env.production feature flags │
│  • dd-MMM-yyyy daily seed (daily.json override → seeded fallback)  │
│  • Finite state machine: briefing → streaming → approval →         │
│    debrief → summary                                               │
│  • 11 Dark/Light CSS themes (Obsidian & Solarized Light default)   │
│  • 6 live terminal fonts · Web Audio API FX · rAF 8.0s timer       │
└───────────────────────────────┬────────────────────────────────────┘
                                │
        ┌───────────────────────┼────────────────────────┐
        ▼                       ▼                        ▼
┌───────────────┐     ┌───────────────────┐     ┌──────────────────┐
│  Briefing &   │     │   Live Terminal   │     │ Summary Report & │
│  How to Play  │     │  & Approval Gate  │     │   Share Preview  │
│  • Topic hints│     │  • Stdout stream  │     │  • Run KPIs      │
│  • Freeplay   │     │  • Side-by-side   │     │  • Emoji grid    │
│    mixer/deck │     │    Y / N buttons  │     │  • Node history  │
│    (flagged)  │     │  • Clear debrief  │     │  • Copy result   │
└───────────────┘     └───────────────────┘     └──────────────────┘
        ▲                       ▲                        ▲
        └───────────────────────┴────────────────────────┘
      Header (icon theme toggle + Debug in dev) · About Footer
```

## Theme & Font Library

- **Dark Palettes (7)**: Obsidian *(default dark)*, Pistachio, Gruvbox Dark, Tokyo Night, Dracula, Solarized Dark, Catppuccin Mocha.
- **Light Palettes (4)**: Solarized Light *(default light)*, Pistachio Light, Gruvbox Light, Catppuccin Latte.
- **Fonts (6)**: JetBrains Mono *(default)*, Fira Code, IBM Plex Mono, Source Code Pro, Space Mono, Ubuntu Mono.
