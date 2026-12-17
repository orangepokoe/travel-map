#!/bin/sh
# 公開前に実行：index.html が読み込むファイルに内容のハッシュを付けて、古いキャッシュを使わせない
cd "$(dirname "$0")"
for f in style.css routes.js trip.js charts.js chartview.js app.js; do
  h=$(shasum "$f" | cut -c1-8)
  sed -i '' -E "s#(href|src)=\"$f(\?v=[0-9a-f]+)?\"#\1=\"$f?v=$h\"#" index.html
done
grep -oE '(style.css|[a-z]+\.js)\?v=[0-9a-f]+' index.html
