#!/bin/zsh
set -e
ROOT="${0:A:h}"
cd "$ROOT"
if [[ -x "$ROOT/.tools/node/bin/node" ]]; then
  export PATH="$ROOT/.tools/node/bin:$ROOT/node_modules/.bin:$PATH"
elif ! command -v node >/dev/null 2>&1; then
  echo '找不到 Node.js 24。請使用官方 Node.js 24；不會自動安裝系統工具。'
  exit 1
fi
node tooling/launch-home.mjs "$@"
