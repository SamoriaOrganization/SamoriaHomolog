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
# versão dos arquivos no HTML (evita o navegador misturar HTML novo com CSS/JS antigo do cache)
V=$(cat "$D/styles.css" "$D/site.js" $( [ -f "$D/cena3d.js" ] && echo "$D/cena3d.js" ) | sha1sum | cut -c1-8)
sed -i -E "s#href=\"styles\.css(\?v=[a-z0-9]+)?\"#href=\"styles.css?v=$V\"#; s#src=\"site\.js(\?v=[a-z0-9]+)?\"#src=\"site.js?v=$V\"#" "$D/index.html"
echo "ok $D v=$V"
