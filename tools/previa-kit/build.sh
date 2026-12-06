#!/bin/sh
# uso: tools/previa-kit/build.sh demo-pasta   (gera styles.css = base.css + fonte/site.css e site.js a partir de fonte/site.src.js)
set -e
D="$1"; K="$(dirname "$0")"
cat "$K/base.css" "$D/fonte/site.css" > "$D/styles.css"
NODE_PATH=/tmp/t3/node_modules /tmp/t3/node_modules/.bin/esbuild "$D/fonte/site.src.js" --bundle --minify --format=iife --outfile="$D/site.js" --log-level=warning
echo "ok $D"
