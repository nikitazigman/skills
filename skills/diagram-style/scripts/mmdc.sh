#!/bin/bash
# Runs the pinned Mermaid CLI (Mermaid 11, same major version as the VS Code extension).
# Installs it once into ~/.cache/mermaid-cli-11 and uses the installed Google Chrome.
here="$(cd "$(dirname "$0")" && pwd)"
tools="$HOME/.cache/mermaid-cli-11"
if [ ! -x "$tools/node_modules/.bin/mmdc" ]; then
  echo "installing Mermaid CLI into $tools (one time)..." >&2
  mkdir -p "$tools" && PUPPETEER_SKIP_DOWNLOAD=1 npm install --prefix "$tools" --no-audit --no-fund @mermaid-js/mermaid-cli@11.12.0 >&2 || exit 1
fi
exec "$tools/node_modules/.bin/mmdc" -p "$here/puppeteer.json" "$@"
