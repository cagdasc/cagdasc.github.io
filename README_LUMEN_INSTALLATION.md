# cagdasc.github.io - Portfolio & LumenTV Installation Guide (Linux Only)

## Quick Access

- **Portfolio Website**: https://cagdas.caglak.cc  
- **LumenTV (Linux)**: Privacy-first IPTV player (Linux x64 + ARM64 only)
- **Latest Release**: https://github.com/cagdasc/cagdasc.github.io/releases/latest

---

## 🚀 Install LumenTV via Curl (Linux Only - No npm!)

Get LumenTV running instantly — no Node.js, npm, or build tools needed!

### Primary Installation Command (Linux x64)

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-x64.tar.gz | \
  tar xzf - && ./lumen-tv
```

This single command:
- ✅ Downloads LumenTV standalone binary from GitHub Releases (~25 MB)
- ✅ Extracts it to current directory or ~/.lumen-tv  
- ✅ Runs immediately with local relay on port 4173
- ❌ No npm install, no Node.js installation needed


>>> For Linux ARM64 (Raspberry Pi, etc.):

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-arm64.tar.gz | \
  tar xzf - && ./lumen-tv


>>> Auto-Detect Architecture:

```bash
curl -fsSL https://install.lumentv.app | bash
```

This script automatically detects whether you're on Linux x64 or ARM64.


---

## 🔧 For Developers: Building Releases (Linux Only)

To build standalone packages locally:

```bash
# Build all Linux targets
node scripts/package-lumentv-linux.mjs

# Or build specific target
node scripts/package-lumentv-linux.mjs --target linux-x64
node scripts/package-lumentv-linux.mjs --target linux-arm64
```


---

## 📊 Project Structure (Linux Focus)

```
.
├── index.html                          # Main portfolio SPA entry
├── vite.config.ts                      # Vite config with LumenTV relay
├── package.json                        # Dependencies & scripts
├── graveyard/
│   ├── asteroid-through-time/          # Arcade runner game
│   └── lumentv/                        # IPTV player (Linux x64 + ARM64)
│       ├── INSTALL.md                  # Installation guide
│       ├── CURL_COMMANDS.md            # Curl command reference
│       ├── installation-linux-only.md  # Linux-specific docs
├── scripts/
│   ├── build-lumentv.mjs               # Standalone binary builder
│   ├── package-lumentv-linux.mjs       # Linux package creator (x64 + ARM64)
│   └── install-lumentv-linux.sh        # Auto-detect Linux install script
└── .github/workflows/
    ├── deploy.yml                      # Main site deployment
    └── release-lumentv-linux.yml       # LumenTV Linux releases only
```


---

## 🎯 Key Features

**LumenTV:**
- Privacy-first IPTV player with local relay middleware
- M3U/M3U8 playlist import from URL, file, or text
- XMLTV EPG parsing (native decompression)
- Adaptive bitrate HLS playback via hls.js
- All data stored locally in browser IndexedDB
- No third-party servers or external backend uploads

**Installation:**
- Standalone executable (~25 MB for Linux x64/ARM64)
- Self-contained with embedded web assets
- No dependencies at runtime (just a Chromium browser)
- Runs directly from tar.gz extraction


---

## 🐧 Linux Platforms Supported

| Platform | Size | Use Case |
|----------|------|----------|
| Linux x64 | ~25 MB | Standard desktop, server |
| Linux ARM64 | ~25 MB | Raspberry Pi, Mac Mini ARM, newer SBCs |


---

## 🔐 Security

SHA256 checksums are provided with each release for verification:
- Download SHA256SUMS.txt from GitHub Releases page
- Compare against extracted package hash before running


---

## 🚀 Get Started in 3 Steps

1. **Download** latest release via curl
2. **Extract** the tar.gz bundle  
3. **Run** `./lumen-tv`

```bash
curl -fsSL URL.tar.gz | tar xzf - && ./lumen-tv
```


---

## 🌐 GitHub Releases

Get all Linux binaries and SHA256SUMS.txt:
- https://github.com/cagdasc/cagdasc.github.io/releases/latest


---

## ✨ Summary

**LumenTV Installation Command:**

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-x64.tar.gz | tar xzf - && ./lumen-tv
```

That's it! No npm, no installation — just download and enjoy your privacy-first IPTV player. 📺

---

## 📚 Additional Documentation

- **Installation Guide**: `/graveyard/lumentv/installation-linux-only.md`
- **Curl Commands**: `/graveyard/lumentv/CURL_COMMANDS.md`
- **Build Script**: `scripts/package-lumentv-linux.mjs`
- **Auto-install Script**: `install-lumentv-linux.sh`
