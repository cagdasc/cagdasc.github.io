# Quick Start Guide for https://cagdas.caglak.cc

Get up and running in 3 commands!

---

## Prerequisites

```bash
# Check you have Node.js 20+ and npm
node -v  # Should show v20.x.x or higher
npm -v   # Should show some version number
```

---

## One-Line Installation & Run

### Option A: Run Development Server (Recommended for first time)

Starts on `http://localhost:3000` with hot-reload and the LumenTV local relay middleware.

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/archive/refs/heads/main.tar.gz | \
  tar xzf - --strip-components=1 -C ~/ && cd ~/cagdasc.github.io && npm install && npm run dev
```

**What this does:**
- Clones the latest code from GitHub into your home directory
- Installs dependencies
- Starts Vite development server on port 3000

### Option B: Build for Local Preview

Builds static pages and serves from `dist/` folder (faster, no HMR):

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/archive/refs/heads/main.tar.gz | \
  tar xzf - --strip-components=1 -C ~/ && cd ~/cagdasc.github.io && npm install && npm run prod
```

### Option C: Use bun (faster than npm, if available)

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/archive/refs/heads/main.tar.gz | \
  tar xzf - --strip-components=1 -C ~/ && cd ~/cagdasc.github.io && bun install && bun run dev
```

---

## Alternative: Manual Step-by-Step

If `curl` fails, do it manually:

```bash
# 1. Clone
git clone https://github.com/cagdasc/cagdasc.github.io.git ~/cagdasc.github.io
cd ~/cagdasc.github.io

# 2. Install dependencies
npm install

# 3. Run dev server
npm run dev
```

Then open http://localhost:3000 in your browser.

---

## What You Get

After running, visit:

| URL | Description |
|-----|-------------|
| `http://localhost:3000/` | One-page CV / Resume |
| `http://localhost:3000/#blog` or `/blog` | Technical articles list |
| `http://localhost:3000/#links` or `/links` | Standalone bio links page |
| `http://localhost:3000/#graveyard` or `/graveyard` | Apps launcher tile screen |
| `http://localhost:3000/graveyard/lumentv/` | LumenTV IPTV player (full app) |

---

## Common Issues

### Port 3000 already in use?

Add a port argument to override:

```bash
npm run dev -- --port=3001
```

### npm install fails with "ERR_PKG_JSON_MISSING"?

You have a corrupted download. Try manual clone:

```bash
git clone https://github.com/cagdasc/cagdasc.github.io.git ~/cagdasc.github.io
cd ~/cagdasc.github.io && npm ci  # Use package-lock.json instead of install
```

### You want to run without opening terminal tabs?

Use `npm run prod` instead — it builds a static site and is more like deploying to GitHub Pages.

---

## Cleanup

To remove the project:

```bash
rm -rf ~/cagdasc.github.io
```
