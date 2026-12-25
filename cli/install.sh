#!/usr/bin/env sh
# Khalid Naami Official Rust CLI Installer for macOS & Linux
# Usage: curl -fsSL https://khalidnaami.com/cli/install.sh | sh
set -eu

REPO="khalid-naami/khalid-naami.github.io"
OS="$(uname -s)"
ARCH="$(uname -m)"

case "${OS}:${ARCH}" in
  Linux:x86_64)  ASSET="khalidnaami-linux-x64" ;;
  Darwin:arm64)  ASSET="khalidnaami-macos-arm64" ;;
  Darwin:x86_64) ASSET="khalidnaami-macos-x64" ;;
  *)
    echo "[ERROR] Unsupported platform: ${OS} ${ARCH}. Build from source via: cargo install --git https://github.com/${REPO} khalidnaami" >&2
    exit 1
    ;;
esac

INSTALL_DIR="${HOME}/.khalidnaami/bin"
mkdir -p "${INSTALL_DIR}"

BIN_PATH="${INSTALL_DIR}/khalidnaami"
URL="https://github.com/${REPO}/releases/latest/download/${ASSET}"
echo "Downloading khalidnaami Rust CLI (${ASSET})..."
curl -fsSL "${URL}" -o "${BIN_PATH}"
chmod +x "${BIN_PATH}"

echo ""
echo "[OK] khalidnaami Rust CLI installed to ${BIN_PATH}"
echo "     Add to PATH (if not present): export PATH=\"\$HOME/.khalidnaami/bin:\$PATH\""
echo "     Try now: khalidnaami doctor"
