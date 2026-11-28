#!/bin/zsh
set -e
ROOT="${0:A:h}"
cd "$ROOT"
if [[ -x "$ROOT/.tools/node/bin/node" ]]; then
  export PATH="$ROOT/.tools/node/bin:$PATH"
fi
node tooling/stop-home.mjs
