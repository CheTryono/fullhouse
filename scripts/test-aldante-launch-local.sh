#!/usr/bin/env bash
# Closed builds and synthetic tests only. No providers or operator credentials.
(
 set -euo pipefail
 cd "$(dirname "$0")/.."
 out=$(mktemp -d /tmp/aldante-launch.XXXXXX)
 trap 'rm -rf -- "$out"' EXIT
 npm run check:auth
 npm run check:remote-client
 npm run check:billing
 node --test tests/aldante-bootstrap-recovery.test.cjs tests/aldante-launch-inventory.test.cjs tests/aldante-storage.test.cjs \
  tests/aldante-individual-ops.test.cjs tests/aldante-entitlement.test.cjs \
  tests/aldante-live-candidate.test.cjs tests/commercial-auth-email.test.cjs tests/async-save.test.cjs
 node scripts/build-aldante-live.cjs --out "$out/functions"
 node scripts/build-aldante-live-planner.cjs --out "$out/web"
 node tests/browser/aldante-live-closed.cjs "$out/web"
)
