#!/usr/bin/env bash
set -eu
# Run against an isolated build copy. Never open a developer browser profile.
tmp=$(mktemp -d)
trap 'if [ -n "${server:-}" ]; then kill "$server" 2>/dev/null || true; fi; rm -rf "$tmp"' EXIT
cp -R dist "$tmp/site"
cp tests/browser-smoke.html "$tmp/site/"
python3 -m http.server 48971 --bind 127.0.0.1 --directory "$tmp/site" >"$tmp/server.log" 2>&1 &
server=$!
for attempt in {1..40}; do
  if curl -fs http://127.0.0.1:48971/browser-smoke.html >/dev/null; then break; fi
  sleep .1
done
kill -0 "$server"
"${CHROME:-google-chrome}" --headless --user-data-dir="$tmp/profile" --disable-background-networking \
  --virtual-time-budget=9000 --dump-dom http://127.0.0.1:48971/browser-smoke.html >"$tmp/report"
grep 'id="result"' "$tmp/report"
grep -q '<pre id="result">PASS ' "$tmp/report"
