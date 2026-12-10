#!/bin/sh
# uso: sh ferro-lento/fonte/build.sh  (precisa de: npm i three esbuild em /tmp/t3)
# gera styles.css e site.js (Three.js embutido) e versiona os arquivos no index.html
set -e
D="$(dirname "$0")/.."
cp "$D/fonte/site.css" "$D/styles.css"
NODE_PATH=/tmp/t3/node_modules /tmp/t3/node_modules/.bin/esbuild "$D/fonte/site.src.js" --bundle --minify --format=iife --target=es2020 --outfile="$D/site.js" --log-level=warning
V=$(cat "$D/styles.css" "$D/site.js" | sha1sum | cut -c1-8)
sed -i -E "s#href=\"styles\.css(\?v=[a-z0-9]+)?\"#href=\"styles.css?v=$V\"#; s#src=\"site\.js(\?v=[a-z0-9]+)?\"#src=\"site.js?v=$V\"#" "$D/index.html"
echo "ok ferro-lento v=$V"
