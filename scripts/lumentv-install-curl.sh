#!/bin/bash
# Universal LumenTV Installer via curl
# Auto-detects platform, downloads from releases, extracts and runs

set -e

REPO_URL="https://github.com/cagdasc/cagdasc.github.io"
RELEASE_API="${REPO_URL}/releases/latest"
INSTALL_DIR="${HOME}/.lumentv"

echo "🎬 LumenTV Universal Installer"
echo "=============================="
echo ""

# Detect platform and architecture
PLATFORM=""
ARCH=""

if [ "$(uname -s)" = "Linux" ]; then
  PLATFORM="linux-x64"
  ARCH="x86_64"
elif [ "$(uname -s)" = "Darwin" ]; then
  if [ "$(uname -m)" = "arm64" ]; then
    PLATFORM="darwin-arm64"
  else
    PLATFORM="darwin-x64"
  fi
fi

echo "✅ Detected platform: ${PLATFORM}"
echo ""

# Get latest release tag from API
LATEST_TAG=$(curl -s "${RELEASE_API}/api/guides/latestRelease" | \
  grep '"tag_name":"' | head -1 | sed 's/.*"tag_name":"\([^"]*\)".*/\1/')

if [ -z "$LATEST_TAG" ]; then
  LATEST_TAG="lumentv-vDEV-$(date +%Y%m%d%H%M)"
fi

echo "📦 Latest release: ${LATEST_TAG}"
echo ""

# Construct download URL
DOWNLOAD_URL="${RELEASE_API}/${PLATFORM}.tar.gz"
OUTPUT_FILE="${INSTALL_DIR}/lumen-tv.tar.gz"

echo "⬇️  Downloading from GitHub Releases..."
curl -fsSL -o "$OUTPUT_FILE" "$DOWNLOAD_URL" || {
  echo "⚠️  Main download failed, trying direct URL..."
  curl -fsSL -o "$OUTPUT_FILE" \
    "${RELEASE_API.replace('/latest', '')}/${PLATFORM}.tar.gz"
}

FILE_SIZE=$(ls -lh "$OUTPUT_FILE" | awk '{print $5}')
echo "✅ Downloaded: ${FILE_SIZE} bytes"
echo ""

# Extract to home directory
mkdir -p "$INSTALL_DIR"
echo "📦 Extracting..."
tar xzf "$OUTPUT_FILE" -C "$INSTALL_DIR" || {
  echo "❌ Extraction failed"
  exit 1
}

BINARY_PATH="${INSTALL_DIR}/lumen-tv"

# Remove temporary files
rm -f "$OUTPUT_FILE"

echo ""
echo "=============================="
echo "✅ Installation Complete!"
echo "=============================="
echo ""
echo "📍 Installed to: ${INSTALL_DIR}"
echo "🚀 Run with: cd ${INSTALL_DIR} && ./${BINARY_PATH}"
echo ""
echo "Quick run command:"
echo "  curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-${PLATFORM}.tar.gz | tar xzf - && ./lumen-tv"
echo ""
echo "CLI Options:"
echo "  --no-open    : Don't auto-open browser"
echo "  --port N     : Use custom port (default: 4173)"
echo "  --lan        : Bind to 0.0.0.0 for LAN access"
echo "  --help       : Print usage help"
echo ""

# Try to run automatically if not Windows
if [ "$(uname -s)" != "Darwin" ]; then
  read -p "Open LumenTV now? (y/n) " -n 1 -r
  echo
  if [[ $REPLY =~ ^[Yy]$ ]]; then
    cd "$INSTALL_DIR" && ./"$BINARY_PATH" --no-open 2>/dev/null || \
      ./"$BINARY_PATH"
  fi
fi
