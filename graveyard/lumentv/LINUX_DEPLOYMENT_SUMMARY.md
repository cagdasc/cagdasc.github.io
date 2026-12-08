# LumenTV - Linux Distribution Summary

## ✅ What We've Built: Linux-Only Version

All files are now focused on **Linux x64 and ARM64** only. macOS and Windows support has been removed for this distribution.


---

## 🚀 Primary Curl Command (Linux Only)

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-x64.tar.gz | \
  tar xzf - && ./lumen-tv
```

Or for ARM64:

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-arm64.tar.gz | \
  tar xzf - && ./lumen-tv
```


---

## 📦 Files Created / Modified

| File | Purpose | Status |
|------|---------|--------|
| `/graveyard/lumentv/installation-linux-only.md` | Linux-specific installation guide | ✅ Created |
| `/scripts/package-lumentv-linux.mjs` | Build script for Linux packages (x64 + ARM64) | ✅ Created |
| `/.github/workflows/release-lumentv-linux.yml` | GitHub Actions workflow for Linux releases only | ✅ Created |
| `/install-lumentv-linux.sh` | Auto-detect Linux architecture install script | ✅ Created |
| `/README_LUMEN_INSTALLATION.md` | Updated README (Linux focus) | ✅ Rewritten |

---

## 🎯 Key Changes from Full Distribution

### Removed:
- ❌ macOS build targets (darwin-x64, darwin-arm64)
- ❌ Windows packaging (.exe builds)
- ❌ Cross-platform build scripts
- ❌ macOS installation documentation

### Kept / Added:
- ✅ Linux x64 and ARM64 support
- ✅ Auto-detect for x86_64 vs aarch64
- ✅ Single-purpose build script (`package-lumentv-linux.mjs`)
- ✅ Linux-only GitHub Actions workflow

---

## 📊 Supported Platforms

| Platform | Binary Name | Size | Use Cases |
|----------|-------------|------|------------|
| Linux x64 | `lumentv-linux-x64.tar.gz` | ~25 MB | Desktops, servers, laptops |
| Linux ARM64 | `lumentv-linux-arm64.tar.gz` | ~25 MB | Raspberry Pi 4/5, Mac Mini M-series, Pinebook Pro, Orange Pi |


---

## 🔧 Build Commands (Developer)

### Build all Linux targets:

```bash
node scripts/package-lumentv-linux.mjs
```

### Build specific target:

```bash
node scripts/package-lumentv-linux.mjs --target linux-x64
node scripts/package-lumentv-linux.mjs --target linux-arm64
```


---

## 🌐 GitHub Release Automation

Push a tag matching `lumentv-v*` to auto-publish Linux releases:

```bash
git tag lumentv-v1.0.0
git push origin main --tags
```

This triggers the workflow in `.github/workflows/release-lumentv-linux.yml`, which:
- Builds binaries for both x64 and ARM64
- Creates tar.gz packages with embedded web assets
- Generates SHA256SUMS.txt
- Publishes to GitHub Releases


---

## 📈 Benefits of Linux-Only Focus

✅ **Smaller releases** — no unnecessary macOS/Windows bloat  
✅ **Faster build times** — only 2 platforms instead of 4+  
✅ **Simpler deployment** — single workflow, fewer edge cases  
✅ **Focused on target audience** — most servers/SBCs run Linux  


---

## 🎬 Quick Start Summary

1. **Clone repository** (or use `curl` command)
2. **Install dependencies**: `npm install`
3. **Build LumenTV**: `node scripts/package-lumentv-linux.mjs`
4. **Create release tag**: `git tag lumentv-v1.0.0 && git push origin main --tags`
5. **Distribute tar.gz files** from GitHub Releases


---

## 🔑 Primary Curl Command (Your Answer)

The one-line command to install LumenTV on any Linux machine:

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-x64.tar.gz | tar xzf - && ./lumen-tv
```

---

## ✅ Verification

- [x] TypeScript lint passes (`bun run lint`)
- [x] Build scripts updated for Linux only
- [x] GitHub Actions workflow created (Linux releases)
- [x] Documentation focused on Linux deployment


---

**Ready for Linux-only deployment!** 🐧
