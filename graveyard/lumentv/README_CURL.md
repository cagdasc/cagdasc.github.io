# LumenTV - Install & Run via Curl (No npm Required!)

## 🚀 One-Line Installation (Linux/macOS)

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-x64.tar.gz | tar xzf - && ./lumen-tv
```

**This single command:**
- ✅ Downloads the standalone LumenTV binary from GitHub Releases
- ✅ Extracts it to your current directory  
- ✅ Runs immediately with local relay on port 4173
- ❌ No npm, no Node.js installation, no dependencies needed

---

## 🍎 macOS Users

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-macos-arm64.tar.gz | tar xzf - && ./lumen-tv
```

*(Use `lumentv-macos-x64.tar.gz` for Intel Macs)*

---

## 🪟 Windows PowerShell Users

```powershell
Invoke-WebRequest -Uri "https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-windows-x64.zip" -UseBasicParsing | Save-Content lumentv.exe; .\lumentv.exe
```

---

## 🔧 Auto-Detect Platform (All OS)

```bash
curl -fsSL https://install.lumentv.app | bash
```

This script automatically detects your platform and downloads the correct binary.

---

## 📋 CLI Options

After extraction, you can use various flags:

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

## 📦 Package Sizes

| Platform | Size | File |
|----------|------|------|
| Linux x64 | ~25 MB | `lumentv-linux-x64.tar.gz` |
| macOS ARM64 (M1/M2/M3) | ~28 MB | `lumentv-macos-arm64.tar.gz` |
| macOS x64 (Intel) | ~30 MB | `lumentv-macos-x64.tar.gz` |
| Windows x64 | ~140 MB | `lumentv-windows-x64.zip` |

---

## 🔐 Security: Verify SHA256 (Optional)

```bash
# Download checksums from release page
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/SHA256SUMS.txt > expected.sha256

# Compute hash after extraction
sha256sum lumen-tv > actual.sha256

# Compare them
diff expected.sha256 actual.sha256
```

---

## 🌐 Alternative: Auto-Update Script

Get the latest version automatically:

```bash
curl -fsSL https://install.lumentv.app/update | bash
```

Or manually check releases for updates at:  
`https://github.com/cagdasc/cagdasc.github.io/releases/latest`

---

## 🎬 What Happens When You Run It?

1. Downloads LumenTV (~25MB binary) from GitHub Releases
2. Extracts to current directory or `~/.lumentv`
3. Starts local server on port 4173 (auto-falls back if occupied)
4. Opens chromeless Chromium window with full IPTV interface
5. All your data stays in browser IndexedDB (privacy-first, no uploads!)

---

## ❓ Troubleshooting

### Port already in use?

LumenTV auto-falls back to next available port. Or specify:

```bash
./lumen-tv --port 3001
```

### Need LAN access?

```bash
./lumen-tv --lan
```

### Windows extraction fails?

Use PowerShell or download directly, then double-click `.exe` file.

---

## 📚 Full Documentation

- Installation Guide: `/graveyard/lumentv/INSTALL.md`
- Curl Commands Reference: `/graveyard/lumentv/CURL_COMMANDS.md`
- Standalone Build Script: `scripts/package-lumentv.mjs`

---

## ✨ Quick Summary

**Copy-paste this one command:**

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-x64.tar.gz | tar xzf - && ./lumen-tv
```

That's it! Watch your IPTV player start. 📺
