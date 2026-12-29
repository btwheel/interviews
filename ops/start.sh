#!/bin/sh
# Builds the courses, then starts the platform service and the site. A failed build does not stop them.
cd "$(dirname "$0")/.." || exit 1
echo "[$(date '+%F %T')] starting"
node ops/build.mjs
( cd platform && { [ -d node_modules ] || npm ci; } ) && node platform/server.mjs &
exec node site/server.mjs
