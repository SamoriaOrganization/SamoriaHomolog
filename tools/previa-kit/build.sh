#!/bin/sh
# uso: tools/previa-kit/build.sh demo-pasta
# gera styles.css = base.css + fonte/site.css, site.js a partir de fonte/site.src.js
# e, se existir fonte/cena3d.src.js, a cena 3D em cena3d.js (Three.js, carregada sob demanda)
set -e
D="$1"; K="$(dirname "$0")"
cat "$K/base.css" "$D/fonte/site.css" > "$D/styles.css"
NODE_PATH=/tmp/t3/node_modules /tmp/t3/node_modules/.bin/esbuild "$D/fonte/site.src.js" --bundle --minify --format=iife --outfile="$D/site.js" --log-level=warning
if [ -f "$D/fonte/cena3d.src.js" ]; then
  NODE_PATH=/tmp/t3/node_modules /tmp/t3/node_modules/.bin/esbuild "$D/fonte/cena3d.src.js" --bundle --minify --format=esm --outfile="$D/cena3d.js" --log-level=warning
fi
echo "ok $D"
