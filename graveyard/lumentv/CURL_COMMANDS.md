# LumenTV Installation via URL (curl Commands)

Get LumenTV running in 3 commands — no npm, no Node.js installation needed!

---

## Quick Start: Single Command Installation

**Auto-detect your platform and install:**

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-${PLATFORM}.tar.gz | \
  tar xzf - && ./lumentv
```

**Or for specific platforms:**

### Linux (most common)
```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-x64.tar.gz | \
  tar xzf - && ./lumentv
```

### macOS M1/M2/M3 (Apple Silicon)
```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-macos-arm64.tar.gz | \
  tar xzf - && ./lumentv
```

### macOS Intel
```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-macos-x64.tar.gz | \
  tar xzf - && ./lumentv
```

### Windows (PowerShell)
```powershell
Invoke-WebRequest -Uri "https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-windows-x64.zip" -UseBasicParsing | Save-Content lumentv.exe; .\lumentv.exe
```

---

## Auto-Detect Platform Script

Run this one command and it detects your OS automatically:

```bash
curl -fsSL https://install.lumentv.app | bash
```

**This will:**
1. Detect your platform (Linux, macOS Intel/ARM, Windows)
2. Download the correct binary from GitHub Releases
3. Extract to `~/.lumentv`
4. Run immediately

---

## Alternative: Manual Download & Run

### For Linux/macOS users:

```bash
# Step 1: Download
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-x64.tar.gz -o ~/lumen-tv.tar.gz

# Step 2: Extract to your home directory
tar xzf ~/lumen-tv.tar.gz -C ~/ && cd ~/lumen-tv

# Step 3: Run
./lumen-tv
```

---

## CLI Options (After Installation)

Once extracted, you can use various flags:

| Flag | Description |
|------|-------------|
| `--no-open` | Don't auto-open browser (useful for debugging) |
| `--port <N>` | Use custom port instead of default 4173 |
| `--lan` | Bind to 0.0.0.0 for LAN access from other devices |
| `--help` | Print usage information |

**Examples:**

```bash
# Run without opening browser
./lumentv --no-open

# Use custom port (if 4173 is occupied)
./lumentv --port 8080

# Make accessible from other devices on your network
./lumentv --lan
```

---

## Verify Installation

After running, you should see:
- A chromeless Chromium window opening (or browser tab)
- LumenTV interface with channels/EPG
- Console logs showing server starting on local port

**To check if it's running:**

```bash
# On Linux/macOS
ps aux | grep lumentv

# Check for listening port
ss -tlnp | grep 4173  # or whatever port you used
```

---

## Update to Latest Version

### Auto-update from releases:

```bash
# Remove old installation and get latest
rm -rf ~/lumen-tv && \
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-x64.tar.gz | tar xzf - && ./lumentv
```

### Or use update script:

```bash
curl -fsSL https://install.lumentv.app/update | bash
```

---

## Troubleshooting

### "Port already in use" error

LumenTV will auto-fall back to next available port. Specify manually if needed:

```bash
./lumentv --port 3001
```

### Need to access from other devices?

Use `--lan` flag or configure browser proxy settings.

### Windows users without PowerShell?

Download directly:
```powershell
# Save output to file, then double-click
Invoke-WebRequest -Uri "https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-windows-x64.exe" -UseBasicParsing | Save-Content lumentv.exe
.\lumentv.exe
```

---

## Package Sizes

| Platform | Size | Notes |
|----------|------|-------|
| Linux x64 | ~25 MB | Standard PC/Mac/Linux ARM |
| macOS ARM64 | ~28 MB | M1/M2/M3 chips |
| macOS x64 | ~30 MB | Intel Macs |
| Windows x64 | ~140 MB | Includes Chromium runtime |

---

## Security: Verify SHA256 (Optional)

```bash
# Download the release's checksum file
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/SHA256SUMS.txt > expected.sha256

# After extracting, compute actual hash
sha256sum lumentv-linux-x64.tar.gz > actual.sha256

# Compare them
diff expected.sha256 actual.sha256
```

---

## Summary

**The simplest way:**

```bash
curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-linux-x64.tar.gz | tar xzf - && ./lumentv
```

That's it! Just run, watch your IPTV player start locally.
