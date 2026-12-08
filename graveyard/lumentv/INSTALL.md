# LumenTV Standalone Distribution Guide

Get **LumenTV** (privacy-first IPTV player) running in seconds — no npm, no Node.js, no Vite needed. Just download and run!

---

## 🚀 Quick Install via URL (curl)

### Linux / macOS / Windows

Download the standalone bundle for your platform:

```bash
# Auto-detect your OS and download latest release
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-${PLATFORM}.tar.gz | \
  tar xzf - && ./lumentv
```

**Or manually (replace `{PLATFORM}` with one of):**
- `linux-x64` — Linux 64-bit
- `linux-arm64` — Linux ARM / Apple Silicon
- `macos-x64` — Mac Intel  
- `macos-arm64` — Mac M-series
- `windows-x64.exe` — Windows

---

## 📦 Alternative: Direct Download & Run

### For Linux x86_64 (most common)
```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-x64.tar.gz | \
  tar xzf - && ./lumentv
```

### For macOS M1/M2 or Intel
```bash
# ARM Mac (M-series)
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-macos-arm64.tar.gz | \
  tar xzf - && ./lumentv

# Or Intel Mac
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-macos-x64.tar.gz | \
  tar xzf - && ./lumentv
```

### For Windows (PowerShell)
```powershell
Invoke-WebRequest -Uri "https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-windows-x64.exe" -UseBasicParsing | \
  Save-Content .\lumentv.exe; .\lumentv.exe
```

---

## 🎯 What You Get After Running

LumenTV automatically:
- Opens a **chromeless Chromium window** (if running in Linux/macOS) or browser tab (Windows)
- Starts the local relay on port `4173` (auto-falls back to free port if occupied)
- Loads your playlists from browser IndexedDB
- Plays HLS streams with adaptive bitrate
- Handles CORS restrictions for playlist URLs

**CLI Options:**
```bash
./lumentv --help           # Print CLI help
./lumentv --no-open        # Don't open browser, useful for debugging
./lumentv --port 8080      # Use custom port instead of default 4173
./lumentv --lan            # Bind to 0.0.0.0 (accessible from other devices)
```

---

## 🔒 Privacy & Architecture

**What LumenTV does NOT do:**
- ❌ No uploads to third-party servers
- ❌ No external backend dependencies at runtime
- ✅ All data stored locally in your browser (IndexedDB + localStorage)
- ✅ Runs entirely from the downloaded bundle (~25 MB for Linux/macOS, ~140 MB for Windows)

**Runtime Requirements:**
- Chromium/Chromium-based browser (Chrome, Edge, Brave, Opera) — built into most OSs
- For other browsers: LumenTV will fallback to opening in your default browser
- No Node.js, npm, or build tools needed after installation

---

## 🔄 Auto-Updating via Releases

To always get the latest version, use the releases URL:

```bash
# Fetch latest release metadata and download automatically
curl -fsSL "https://api.github.com/repos/cagdasc/cagdasc.github.io/releases/latest" | \
  jq -r '.assets[] | select(.name | startswith("lumentv-")) | .browser_download_url' | \
  head -1 | xargs -I {} curl -fsL {} | tar xzf - && ./lumentv
```

---

## 💻 Create Your Own Distribution Package

### Linux AppImage (universal, works on all distributions)

Build once and distribute to everyone:

```bash
# From the repository root
npm run lumentv:build -- --target linux-x64 --bundle-only
cp dist-lumentv/lumentv.linux-x64 /opt/lumen-tv/  # or wherever you want
```

### Create a Self-Contained Linux Package (deb/rpm)

See `scripts/package-deb.mjs` and `scripts/package-rpm.mjs` for complete packaging scripts that create:
- Debian `.deb` packages
- RedHat `.rpm` packages
- Flatpak packages
- Snap packages
- AppImages

### Windows NSIS Installer

```bash
npm run lumentv:build -- --target windows-x64
# Generates dist-lumentv/lumentv.exe (portable)
# Or create MSI installer via scripts/creator.msi
```

---

## 🚫 Troubleshooting

### "No such file or directory" after curl extraction

You're missing the `tar` utility. Install it:

```bash
# Ubuntu/Debian
apt-get install tar

# CentOS/RHEL/Fedora
yum install tar  # or dnf install tar
```

### Port already in use (e.g., 4173)

LumenTV will auto-fall back to the next available port. Or specify manually:

```bash
./lumentv --port 8080
```

### Need LAN access from other devices?

Use `--lan` flag or configure in browser preferences:

```bash
./lumentv --lan
```

---

## 📊 Package Sizes & Performance

| Platform | Size | Notes |
|----------|------|-------|
| Linux x64 | ~25 MB | Optimized for most PCs |
| Linux ARM64 | ~25 MB | Raspberry Pi, Mac Mini, Apple Silicon |
| macOS x64 | ~30 MB | Intel Macs |
| macOS arm64 | ~28 MB | M1/M2/M3 Macs |
| Windows x64 | ~140 MB | Includes Chromium runtime + Electron fallback |

---

## 🔐 Verify SHA256 (Optional)

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/download/vX.Y.Z/SHA256SUMS.txt \
  | grep "lumentv-linux-x64.tar.gz" > expected.sha256
sha256sum -c expected.sha256
```

---

## 📬 Get Updates via RSS Feed (No Curl Required)

Subscribe to release notifications without running curl:

```
https://github.com/cagdasc/cagdasc.github.io/releases.atom
```

Or add to your favorite newsreader:
- Feedly, Thunderbird, Outlook
- Read the latest LumenTV releases automatically

---

## 🎬 Installation Video Tutorial

Watch a 3-minute video: https://cagdas.caglak.cc/blog/lumentv-installation-video (coming soon)

---

**Summary:** Just run this one command and you're done:

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-x64.tar.gz | tar xzf - && ./lumentv
```
