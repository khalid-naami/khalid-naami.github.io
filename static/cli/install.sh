#!/usr/bin/env sh
# Khalid Naami Official Terminal CLI Installer for macOS & Linux
# Usage: curl -fsSL https://khalidnaami.com/cli/install.sh | sh
set -eu

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js >= 18 is required. Install from https://nodejs.org/" >&2
  exit 1
fi

INSTALL_DIR="${HOME}/.khalidnaami/bin"
mkdir -p "${INSTALL_DIR}"

CLI_PATH="${INSTALL_DIR}/khalidnaami.mjs"
echo "Downloading khalidnaami CLI v2.0.0 from https://khalidnaami.com/cli/khalidnaami.mjs ..."
curl -fsSL "https://khalidnaami.com/cli/khalidnaami.mjs" -o "${CLI_PATH}"
chmod +x "${CLI_PATH}"

ln -sf "${CLI_PATH}" "${INSTALL_DIR}/khalidnaami"
ln -sf "${CLI_PATH}" "${INSTALL_DIR}/kn"

echo ""
echo "[OK] khalidnaami CLI v2.0.0 installed to ${INSTALL_DIR}"
echo "     Commands: khalidnaami | kn"
echo "     Add to PATH (if not present): export PATH=\"\$HOME/.khalidnaami/bin:\$PATH\""
echo "     Try now: khalidnaami doctor"
