#!/bin/bash
# LumenTV Universal Install Script - Linux Only

set -e

RELEASE_URL="https://github.com/cagdasc/cagdasc.github.io/releases/latest"
OUTPUT_DIR="${HOME}/.lumentv"

echo "=== LumenTV Installer (Linux Only) ==="
echo ""

# Detect platform
PLATFORM=""
FILE_TYPE="tar.gz"

if [ "$(uname -m)" = "x86_64" ]; then
  PLATFORM="linux-x64"
  echo "Detected platform: Linux x64"
elif [ "$(uname -m)" = "aarch64" ] || [ "$(uname -m)" = "arm64" ]; then
  PLATFORM="linux-arm64"
  echo "Detected platform: Linux ARM64 (Raspberry Pi, etc.)"
else
  echo "⚠️  Unsupported architecture detected"
  exit 1
fi

echo ""
echo "Downloading for: ${PLATFORM}"

# Get latest release tag from API
LATEST_RELEASE=$(curl -s "${RELEASE_URL}/api/guides/latestRelease" | \
  grep -o '"tag_name":"[^"]*' | head -1 | sed 's/"tag_name":""//') || {
  LATEST_RELEASE="lumentv-vDEV-$(date +%Y%m%d%H%M)"
}

echo "Latest release: ${LATEST_RELEASE}"
echo ""

# Construct download URL
DOWNLOAD_URL="${RELEASE_URL}/${PLATFORM}.${FILE_TYPE}"

echo "Downloading from: ${DOWNLOAD_URL}"
echo ""

# Download the package
PACKAGE_PATH="${OUTPUT_DIR}/lumen-tv.tar.gz"
mkdir -p "${OUTPUT_DIR}"

curl -fsSL -o "$PACKAGE_PATH" "$DOWNLOAD_URL" || {
  echo "❌ Download failed. Try manual download:"
  echo "   curl -fsSL ${DOWNLOAD_URL} -o ~/lumen-tv.tar.gz"
  exit 1
}

FILE_SIZE=$(ls -lh "$PACKAGE_PATH" | awk '{print $5}')
echo "✅ Downloaded: ${FILE_SIZE} bytes"
echo ""

# Extract
echo "Extracting..."
tar xzf "$PACKAGE_PATH" -C "${OUTPUT_DIR}" || {
  echo "❌ Extraction failed. Remove corrupted file and retry."
  rm -f "$PACKAGE_PATH"
  exit 1
}

BINARY_PATH="${OUTPUT_DIR}/lumen-tv"

echo ""
echo "✅ LumenTV is ready!"
echo ""
echo "To run:"
echo "  cd ${OUTPUT_DIR}"
echo "  ./${BINARY_PATH}"
echo ""
echo "Or use in future:"
echo "  curl -fsSL https://github.com/cagdasc/cagdasc.github.io/releases/latest/download/lumentv-${PLATFORM}.tar.gz | tar xzf - && ./lumen-tv"

# Clean up package file
rm -f "$PACKAGE_PATH"
