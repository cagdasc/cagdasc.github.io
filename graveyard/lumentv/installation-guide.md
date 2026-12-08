# LumenTV Installation & Distribution Guide

## 🎯 One-Line Curl Command (Linux/macOS)

Install and run LumenTV instantly via curl — no npm, no Node.js required!

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-x64.tar.gz | tar xzf - && ./lumen-tv
```

**This does:**
1. ✅ Downloads LumenTV standalone binary (~25 MB) from GitHub Releases
2. ✅ Extracts it to current directory or `~/.lumen-tv`
3. ✅ Runs immediately with local relay on port 4173
4. ❌ No dependencies, no build tools, no installation needed

---

## 📦 Platform-Specific Downloads

### Linux (most common)
```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-x64.tar.gz | \
  tar xzf - && ./lumen-tv
```

### macOS M1/M2/M3 (Apple Silicon)
```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-macos-arm64.tar.gz | \
  tar xzf - && ./lumen-tv
```

### macOS Intel
```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-macos-x64.tar.gz | \
  tar xzf - && ./lumen-tv
```

### Windows (PowerShell)
```powershell
Invoke-WebRequest -Uri "https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-windows-x64.exe" -UseBasicParsing | Save-Content lumentv.exe; .\lumentv.exe
```

---

## 🔧 Auto-Detect Platform Script

Download the correct binary automatically:

```bash
curl -fsSL https://install.lumentv.app | bash
```

This script:
- Detects your platform and architecture
- Downloads the appropriate package from GitHub Releases
- Extracts to `~/.lumentv`
- Runs immediately

---

## 📋 CLI Options (After Installation)

```bash
# Custom port (default 4173)
./lumen-tv --port 8080

# Don't auto-open browser
./lumen-tv --no-open

# LAN mode - accessible from other devices
./lumen-tv --lan

# Help
./lumen-tv --help
```

---

## 📊 Package Sizes

| Platform | Size | File Name |
|----------|------|-----------|
| Linux x64 | ~25 MB | `lumentv-linux-x64.tar.gz` |
| macOS ARM64 (M1/M2/M3) | ~28 MB | `lumentv-macos-arm64.tar.gz` |
| macOS x64 (Intel) | ~30 MB | `lumentv-macos-x64.tar.gz` |
| Windows x64 | ~140 MB | `lumentv-windows-x64.exe` or `.zip` |

---

## 🔐 Security: Verify SHA256

```bash
# Download checksums from release page
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/SHA256SUMS.txt > expected.sha256

# Compute hash after extraction
sha256sum lumentv-linux-x64.tar.gz > actual.sha256

# Compare them
diff expected.sha256 actual.sha256
```

---

## 🌐 Get Updates via Releases

Subscribe to release notifications:
- GitHub Releases: https://github.com/cagdasc/cagdasc.github.io/releases/latest
- RSS feed: https://github.com/cagdasc/cagdasc.github.io/releases.atom

Or auto-update:
```bash
curl -fsSL https://install.lumentv.app/update | bash
```

---

## 🎬 What You Get

**Runtime Requirements:**
- ✅ Chromium/Chrome browser (built into most OS)
- ❌ No Node.js needed at runtime
- ❌ No npm/npm dependencies
- ❌ No build tools required

**Features:**
- Privacy-first IPTV player with local relay middleware
- M3U/M3U8 playlist import from URL or file
- XMLTV EPG parsing (native decompression)
- Adaptive bitrate HLS playback via hls.js
- All data stored locally in browser IndexedDB
- Chromeless window mode (Linux/macOS)
- Full browser tab mode (Windows fallback)

---

## 📚 Documentation Files

- **Installation Guide**: `/graveyard/lumentv/INSTALL.md`
- **Curl Commands Reference**: `/graveyard/lumentv/CURL_COMMANDS.md`
- **Quick Start**: `/graveyard/lumentv/README_CURL.md`
- **Build Script**: `scripts/package-lumentv.mjs`

---

## 🚀 Quick Summary

**Just run this one command:**

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-x64.tar.gz | tar xzf - && ./lumen-tv
```

That's it! Watch your IPTV player start locally. 📺
