#!/usr/bin/env bash
set -euo pipefail
rm -rf dist
mkdir -p dist/client dist/server
cp -a public/. dist/client/
cp worker/index.mjs dist/server/index.js
cat > dist/server/wrangler.json <<'JSON'
{"main":"index.js","compatibility_date":"2026-12-15","assets":{"directory":"../client","binding":"ASSETS","html_handling":"auto-trailing-slash","run_worker_first":true}}
JSON
