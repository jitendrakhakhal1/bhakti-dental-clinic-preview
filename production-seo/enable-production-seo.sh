#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -lt 1 ]; then
  echo "Usage: bash production-seo/enable-production-seo.sh https://your-domain.com [GSC_TOKEN]"
  exit 1
fi

DOMAIN="${1%/}"
GSC_TOKEN="${2:-}"
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

python3 - "$ROOT_DIR" "$DOMAIN" "$GSC_TOKEN" <<'PYEOF'
import pathlib, sys

root = pathlib.Path(sys.argv[1])
domain = sys.argv[2]
gsc = sys.argv[3]

index_path = root / "index.html"
html = index_path.read_text(encoding="utf-8")
html = html.replace('<meta name="robots" content="noindex, nofollow">', '<meta name="robots" content="index, follow">')
html = html.replace("https://bhaktidentalclinic.example", domain)
html = html.replace('"image": "assets/images/', f'"image": "{domain}/assets/images/')
html = html.replace('"logo": "assets/images/', f'"logo": "{domain}/assets/images/')
html = html.replace('content="assets/images/bhakti-dental-treatment-room-chandkheda.jpg"', f'content="{domain}/assets/images/bhakti-dental-treatment-room-chandkheda.jpg"')

if gsc:
    html = html.replace(
        '<!-- <meta name="google-site-verification" content="REPLACE_WITH_GOOGLE_SEARCH_CONSOLE_TOKEN"> -->',
        f'<meta name="google-site-verification" content="{gsc}">'
    )

index_path.write_text(html, encoding="utf-8")

for name in ("robots.txt", "sitemap.xml"):
    src = (root / "production-seo" / name).read_text(encoding="utf-8")
    (root / name).write_text(src.replace("https://bhaktidentalclinic.example", domain), encoding="utf-8")

print(f"Production SEO enabled for {domain}")
PYEOF
