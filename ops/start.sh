#!/bin/sh
# Builds every workspace, then serves them. A failed build is logged and the previous dist keeps serving.
cd "$(dirname "$0")/.."
for ws in */workspace.json; do
  dir=$(dirname "$ws")
  build=$(node -p "require('./$ws').build ?? ''")
  script=$(node -p "require('./$ws').script ?? 'build'")
  [ -n "$build" ] || continue
  echo "[$(date '+%F %T')] building $dir/$build"
  ( cd "$dir/$build" && { [ -d node_modules ] || npm ci; } && npm run "$script" ) || echo "[$(date '+%F %T')] BUILD FAILED: $dir"
done
( cd platform && { [ -d node_modules ] || npm ci; } ) && node platform/server.mjs &
exec node server.mjs
