#!/usr/bin/env bash
# Simple LumenTV Installer - No npm required!
# Save as install-lumentv.sh and run directly, or pipe via curl

set -e

echo "=================================================="
echo "       LumenTV Standalone Installer"
echo "=================================================="
echo ""

# Auto-detect platform
PLATFORM=""
ARCHITECTURE=""

if [ "$(uname -s)" = "Linux" ]; then
  PLATFORM="linux-x64"
  ARCHITECTURE=x86_64
elif [ "$(uname -s)" = "Darwin" ]; then
  if [ "$(uname -m)" = "arm64" ]; then
    PLATFORM="macos-arm64"
  else
    PLATFORM="macos-x64"
  fi
fi

echo "Detected platform: ${PLATFORM} (${ARCHITECTURE})"
echo ""

# Get latest release URL from GitHub API
RELEASE_URL="https://api.github.com/repos/cagdasc/cagdasc.github.io/releases/latest"
DOWNLOAD_URL=$(curl -s "$RELEASE_URL" | \
  grep "\"browser_download_url\"" | \
  grep "${PLATFORM}" | head -1 | \
  sed 's/.*"browser_download_url": "\([^"]*\)".*/\1/') || {
  # Fallback: construct URL directly from latest releases page
  DOWNLOAD_URL="https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-${PLATFORM}.tar.gz"
}

echo "Downloading from: ${DOWNLOAD_URL}"
echo ""

# Download and extract in one step (or to home directory)
INSTALL_DIR="${HOME}/.lumen-tv"
mkdir -p "$INSTALL_DIR"

curl -fsSL "$DOWNLOAD_URL" -o "${INSTALL_DIR}/${PLATFORM%.tar.gz}.tar.gz" || {
  echo "⚠️  Download from main URL failed, trying direct GitHub Releases..."
  curl -fsSL "https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-${PLATFORM}.tar.gz" -o "${INSTALL_DIR}/${PLATFORM%.tar.gz}.tar.gz"
}

echo "✅ Downloaded to: ${INSTALL_DIR}"
echo ""

# Extract
echo "Extracting..."
tar xzf "${INSTALL_DIR}/lumentv*.tar.gz" -C "$INSTALL_DIR" || {
  echo "❌ Extraction failed. Check the downloaded file."
  exit 1
}

BINARY_PATH="${INSTALL_DIR}/lumen-tv"

# Remove temporary files
rm -f "${INSTALL_DIR}/${PLATFORM%.tar.gz}.tar.gz"

echo ""
echo "=================================================="
echo "✅ Installation Complete!"
echo "=================================================="
echo ""
echo "📍 LumenTV is installed at: ${BINARY_PATH}"
echo ""
echo "🚀 Run with:"
echo "   cd ${INSTALL_DIR}"
echo "   ./${BINARY_PATH}"
echo ""
echo "Quick one-liner for next time:"
echo "   curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-${PLATFORM}.tar.gz | tar xzf - && ./lumen-tv"
echo ""
echo "CLI Options:"
echo "   --no-open    : Don't auto-open browser"
echo "   --port N     : Use custom port (default: 4173)"  
echo "   --lan        : Bind to 0.0.0.0 for LAN access"
echo "   --help       : Print usage help"
echo ""
echo "LumenTV is now ready! Run it and enjoy your IPTV player!"
echo ""
