#!/usr/bin/env bash
# Submit every URL in sitemap.xml to IndexNow (Bing, Yandex, Seznam, Naver).
#
# IndexNow needs no account: the service fetches the key file below and checks that
# it contains the key. Google does not take part — Search Console is the only route there.
#
#   ./scripts/indexnow-submit.sh            # submit
#   ./scripts/indexnow-submit.sh --dry-run  # print the payload and the key-file URL only
#
set -euo pipefail

KEY="rcidx2026k7f3a9d2b5e1c4"
HOST="tnfhzl93-boop.github.io"
KEY_LOCATION="https://${HOST}/freelance-rate-calculator/${KEY}.txt"
SITE_ROOT="https://${HOST}/freelance-rate-calculator/"
SITEMAP="$(cd "$(dirname "$0")/.." && pwd)/sitemap.xml"

python3 - "$SITEMAP" "$HOST" "$KEY" "$KEY_LOCATION" "$SITE_ROOT" "${1:-}" <<'PY'
import json, sys, urllib.request

sitemap, host, key, key_location, site_root, mode = sys.argv[1:7]
urls = []
with open(sitemap, encoding="utf-8") as fh:
    for line in fh:
        line = line.strip()
        if line.startswith("<loc>") and line.endswith("</loc>"):
            urls.append(line[5:-6])

payload = {
    "host": host,
    "key": key,
    "keyLocation": key_location,
    "urlList": urls,
}

print(f"{len(urls)} URLs, key file {key_location}")

if mode == "--dry-run":
    print(json.dumps(payload, indent=2))
    sys.exit(0)

# The key file has to be live before the first submission, so check it.
try:
    with urllib.request.urlopen(key_location, timeout=30) as r:
        body = r.read().decode().strip()
except Exception as exc:  # noqa: BLE001
    sys.exit(f"key file not reachable ({exc}) — deploy it first")

if body != key:
    sys.exit(f"key file does not contain the key (got {body!r})")

req = urllib.request.Request(
    "https://api.indexnow.org/indexnow",
    data=json.dumps(payload).encode(),
    headers={"Content-Type": "application/json; charset=utf-8"},
    method="POST",
)
try:
    with urllib.request.urlopen(req, timeout=60) as r:
        print("submitted:", r.status, r.reason)
except urllib.error.HTTPError as exc:
    # 200/202 = accepted. 403 = key not valid yet. 422 = URL/host mismatch. 429 = too many.
    print("submission returned", exc.code, exc.reason, exc.read().decode()[:300])
    raise SystemExit(1)
PY
