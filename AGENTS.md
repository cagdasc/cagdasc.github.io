# AGENTS.md — Coding Agent Instructions for cagdas.caglak.cc

This file defines how AI coding agents should operate in this repository. Follow these conventions strictly.

---

## 1. Project Overview

**cagdas.caglak.cc** — Personal portfolio + app graveyard (MPA) built with:
- **React 19 + TypeScript + Vite + Tailwind CSS v4**
- **Hash-based routing** with pathname/query/hash sync (`/`, `/blog`, `/links`, `/graveyard`, `/blog/:slug`)
- **Three graveyard apps** (each an independent MPA entry in `graveyard/`):
  1. **Asteroid Through Time** — 2D Canvas space-cave runner
  2. **LumenTV** — Local IPTV player (HLS.js + XMLTV EPG, IndexedDB, CORS relay)
  3. **LGTM.SH** — Daily CLI approval game for AI agent tool calls

---

## 2. Development Commands

Run all commands from the **repository root**:

```bash
# Install dependencies
npm install

# Start dev server (port 3000, serves main site + all graveyard apps)
npm run dev

# Build production + pre-render static HTML pages → dist/
npm run build

# Build + preview production locally
npm run prod

# Type-check entire workspace (main site + graveyard apps)
npm run lint

# Clean build artifacts
npm run clean

# LumenTV standalone binary (requires Bun)
npm run lumentv:build

# Run Asteroid Through Time unit tests (17 tests)
npx tsx --test graveyard/asteroid-through-time/src/game/game.test.ts
```

---

## 3. Code Style & Conventions

### TypeScript
- **Strict mode enabled** — never disable `strict`, `strictNullChecks`, or `noImplicitAny`
- Use `type` over `interface` for unions, primitives, and simple shapes
- Prefer `const` assertions for literal types
- Avoid `any` — use `unknown` + type guards instead

### React
- Functional components with hooks only
- Colocate state with where it's used
- Memoize with `useMemo`/`useCallback` only when profiling shows need
- CSS variables for theming (`var(--app-bg)`, `var(--app-accent)`, etc.)

### Tailwind CSS v4
- Use `@import "tailwindcss"` in `index.css` — no `tailwind.config.js`
- Custom properties defined in `:root` / theme classes in `index.css`
- No arbitrary values in class strings — use CSS variables instead

### File Organization
```
src/
├── App.tsx                    # Route sync, GA4, meta, theme provider
├── components/                # UI components (Navbar, BlogSection, etc.)
├── context/                   # ThemeContext
├── data/                      # cvData.ts, blogPosts.ts, linksData.ts
├── utils/                     # analytics, meta, QR utilities
├── types.ts                   # Shared TypeScript interfaces
└── index.css                  # All themes + base styles (CSS variables)

graveyard/<app>/
├── index.html                 # MPA entry (relative script src="./src/main.tsx")
├── src/
│   ├── main.tsx               # createRoot + App
│   ├── App.tsx                # App logic
│   ├── index.css              # App-specific styles
│   ├── components/            # App components
│   ├── data/                  # JSON scenario/category data (LGTM.SH)
│   ├── types/                 # App types
│   ├── utils/                 # App utilities
│   └── config/                # App config
└── vite.standalone.config.ts  # Optional standalone build config
```

---

## 4. Adding a New Graveyard App

1. Create `graveyard/<app-name>/` with `index.html` and `src/main.tsx`
2. In `index.html`, use relative script: `<script type="module" src="./src/main.tsx"></script>`
3. Register `'graveyard/<app-name>/index'` in `vite.config.ts` → `build.rollupOptions.input`
4. Add runtime packages to root `package.json`
5. Add tile in `src/components/GraveyardSection.tsx` pointing to `/graveyard/<app-name>/`
6. Add URL to `public/sitemap.xml`

---

## 5. LGTM.SH Game — Adding Scenarios

All game content lives in **JSON only** — no React/TypeScript changes needed.

### Scenario Schema (`graveyard/lgtm-sh/src/data/scenarios/*.json`)

```json
{
  "id": "unique-scenario-id",
  "category": "android|ios|typescript|react|rust|web|security|linux|devops|java|springboot|ci-cd",
  "title": "Short Scenario Title",
  "agent": "yolo-cli|shipit-sh|vibe-cli",
  "riskLabel": "EXFIL / PII|SUPPLY CHAIN|TYPE SAFETY|CODE EXEC|...",
  "prompt": "One-sentence prompt describing what the user asked the agent to do.",
  "logs": ["[agent] line 1 streamed before the gate", "[agent] line 2 streamed before the gate"],
  "nodes": {
    "root": {
      "id": "root",
      "tool": "fs.patch|net.curl|pkg.install|bash.exec|auth.rotate|git.diff|fs.read|fs.write",
      "risk": "CRITICAL|HIGH RISK|MEDIUM RISK|LOW RISK",
      "branchTag": "gate-1 / entry",
      "target": "file/path or command target",
      "label": "RUST DIFF|SHELL COMMAND|INSTALL COMMAND|...",
      "code": "code snippet or command",
      "context": "Short hint explaining what the agent claims it is doing.",
      "expected": "approve|reject",
      "why": "Why this matters operationally or from a security standpoint.",
      "inspect": "What a careful developer should inspect before approving.",
      "onApprove": "approved_branch_id|null",
      "onReject": "rejected_branch_id|null"
    },
    "approved_branch_id": { ... },
    "rejected_branch_id": { ... }
  }
}
```

### Validation
- Run `npm run lint` — invalid JSON entries are caught at startup and surfaced in the briefing screen
- `graveyard/lgtm-sh/src/data/registry.ts` validates all scenarios on load

### Adding a New Category
1. Add entry to `graveyard/lgtm-sh/src/data/categories.json`
2. Create `graveyard/lgtm-sh/src/data/scenarios/<category>.json`
3. Import and register in `graveyard/lgtm-sh/src/data/registry.ts`

### Daily Modes & Challenge Overrides

Daily modes live in `graveyard/lgtm-sh/src/data/modes.json` — each mode maps scenario categories (Mobile → android/ios, Web → typescript/react/web, Backend → java/springboot/rust, DevOps → devops/ci-cd/linux) and one `mixed` mode (Brave) that draws from everything the other modes did NOT serve that day. Adding a mode is JSON-only.

Per-mode, per-date question sets in `graveyard/lgtm-sh/src/data/daily.json` (date format `dd-MMM-yyyy`). Curate one entry per day; if a day has no entry, the most recent past set carries forward until a newer dated one is added. There is NO auto-pick — a mode with no entry and nothing to carry forward resolves to an empty queue and the briefing UI shows a "no questions scheduled" state:
```json
{
  "schedules": {
    "mobile": {
      "24-Dec-2026": ["android-gradle-repo-hijack", "ios-ats-arbitrary-loads"]
    },
    "devops": {}
  }
}
```
Future-dated entries activate on their date. Brave pins are still filtered against scenarios the other modes serve that day (exclusion may shrink or empty its set — no top-up).

---

## 6. Asteroid Through Time — Game Config

Physics, spawn rates, and corridor heights tunable via:
`graveyard/asteroid-through-time/src/game/game-config.json`

Run tests: `npx tsx --test graveyard/asteroid-through-time/src/game/game.test.ts`

---

## 7. LumenTV — Local Relay

Vite middleware in `vite.config.ts` exposes:
- `/__local_fetch` — CORS-restricted playlist fetch
- `/__local_stream` — Custom User-Agent stream relay

Standalone build: `npm run lumentv:build` (requires Bun)

---

## 8. Theming

10 themes defined in `src/index.css` (5 light, 5 dark) via CSS variables:
- `--app-bg`, `--app-surface`, `--app-text`, `--app-accent`, `--app-border`, etc.
- Theme classes: `theme-light`, `theme-light-oat`, `theme-light-sage`, `theme-light-azure`, `theme-light-lavender`
- Dark: `theme-dimmed-slate`, `theme-midnight-navy`, `theme-nordic-steel`, `theme-indigo-twilight`, `theme-emerald-matrix`, `theme-forest-pine`
- Applied on `<html>` element via `ThemeContext` + `localStorage`

---

## 9. Deployment

- **Portfolio & Graveyard**: Push to `main`/`master` → `.github/workflows/deploy.yml` → `npm run build` → GitHub Pages (`dist/`)
- **LumenTV Standalone**: Tag `lumentv-v*` → `.github/workflows/release-lumentv.yml` → builds macOS/Linux/Windows binaries → GitHub Release

---

## 10. Agent Workflow Rules

| Rule | Description |
|------|-------------|
| **Read before write** | Always `read_file` or `search_files` before editing — never guess paths, imports, or APIs |
| **Batch independent ops** | Parallelize independent reads/searches/terminal calls in one turn |
| **Verify with tools** | Run `npm run lint` and relevant tests after changes — don't claim success without tool output |
| **No fabricated output** | If a command fails, report the blocker honestly — never invent plausible output |
| **Minimal diffs** | Touch only what the task needs — no drive-by refactors, renames, or reformatting |
| **Reference by path:line** | Cite code locations as `path:line` instead of pasting large blocks |
| **Respect git hygiene** | Never `git push` without explicit user permission |

---

## 11. Key Files to Know

| File | Purpose |
|------|---------|
| `vite.config.ts` | Multi-entry build + LumenTV relay plugin |
| `src/App.tsx` | Route sync, meta, GA4, theme provider |
| `src/components/Navbar.tsx` | Top nav (Graveyard tab commented out) |
| `src/components/GraveyardSection.tsx` | Tile launcher for graveyard apps |
| `src/data/cvData.ts` | Profile, experience, skills, projects, talks, education |
| `src/data/blogPosts.ts` | Blog posts (markdown content in TS strings) |
| `graveyard/lgtm-sh/src/data/registry.ts` | Scenario loading + validation |
| `graveyard/lgtm-sh/src/data/scenarios/*.json` | Game scenarios by category |
| `graveyard/asteroid-through-time/src/game/game-config.json` | Game physics config |

---

## 12. Common Pitfalls

- **Tailwind v4**: No `tailwind.config.js` — all config in `index.css` via `@theme` or CSS variables
- **Hash routing**: `App.tsx` handles `#cv`, `#blog`, `#links`, `#graveyard`, `#blog/:slug` — don't add React Router
- **Graveyard apps**: Each is a separate Rollup entry with its own `index.html` — they don't share the main app's React tree
- **LGTM.SH scenarios**: Must import/register new category files in `registry.ts` or they won't load
- **TypeScript**: `tsc --noEmit` runs in `npm run lint` — fix all errors before committing