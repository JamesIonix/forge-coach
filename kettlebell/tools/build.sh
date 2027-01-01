#!/bin/sh
# Bundles the viewer. NM=node_modules with three and esbuild.
cd "$(dirname "$0")"; NM=${NM:-/home/claude/npm/node_modules}
export NODE_PATH=$NM
[ -n "$DEV" ] && $NM/.bin/esbuild sheet.js --bundle --format=esm --outfile=/home/claude/work/sheet.bundle.js --log-level=warning
$NM/.bin/esbuild check.js --bundle --platform=node --format=esm --outfile=/tmp/kb-check.mjs --log-level=warning
$NM/.bin/esbuild angles.js --bundle --platform=node --format=esm --outfile=/tmp/kb-angles.mjs --log-level=warning
$NM/.bin/esbuild acts.js --bundle --platform=node --format=esm --outfile=/tmp/kb-acts.mjs --log-level=warning
[ -f src/viewer.js ] && $NM/.bin/esbuild src/viewer.js --bundle --minify --format=esm --target=es2021 --legal-comments=none --outfile=../figure3d.js --log-level=warning
exit 0
