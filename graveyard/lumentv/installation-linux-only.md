# LumenTV - Linux Only Installation Guide

## 🚀 Quick Install (Linux x64)

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-x64.tar.gz | \
  tar xzf - && ./lumen-tv
```

---

## 📦 For Linux ARM64 (Raspberry Pi, Mac Mini ARM)

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-arm64.tar.gz | \
  tar xzf - && ./lumen-tv
```

---

## 🔄 Auto-Detect Linux Architecture

```bash
curl -fsSL https://install.lumentv.app | bash
```

This auto-detects between `linux-x64` and `linux-arm64`.

---

## CLI Options

```bash
./lumen-tv --no-open    # Don't auto-open browser
./lumen-tv --port 8080  # Custom port
./lumen-tv --lan        # LAN mode
./lumen-tv --help       # Usage help
```

---

## Download URLs

| Platform | URL | Size |
|----------|-----|------|
| Linux x64 | `https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-x64.tar.gz` | ~25 MB |
| Linux ARM64 | `https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-arm64.tar.gz` | ~25 MB |

---

## Build for Release (Developer)

```bash
node scripts/package-lumentv.mjs --target linux-x64
node scripts/package-lumentv.mjs --target linux-arm64
```

Or build all Linux targets:
```bash
node scripts/package-lumentv.mjs
```

---

## GitHub Release Tagging

Push a tag matching `lumentv-v*` to auto-publish releases:

```bash
git tag lumentv-v1.0.0
git push origin main --tags
```

---

**Summary:** Linux-only distribution ready for deployment! 🐧
