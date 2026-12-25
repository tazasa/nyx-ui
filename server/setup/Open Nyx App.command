#!/bin/sh
cd "$(dirname "$0")" || exit 1
if [ ! -f index.js ] || [ ! -f setup/setup.js ]; then
  echo "Unpack the zip first, then open this in the new folder."
  exit 1
fi
if ! node -e "const [a, b] = process.versions.node.split('.').map(Number); process.exit(a > 22 || (a === 22 && b >= 13) ? 0 : 1)" >/dev/null 2>&1; then
  echo "The Nyx app needs Node 22.13 or newer. Get it from https://nodejs.org and open this again."
  exit 1
fi
exec node --no-warnings index.js setup
