#!/usr/bin/env python3
"""Writes assets/app-store-qr.svg, the QR code beside desktop sign-up.

    pip install segno
    python3 -I scripts/site/make-qr.py "$(node scripts/site/render.mjs --link site_qr)"

Run it once the app ID and provider token are in site.config.json, and
again if either changes. The SVG records the link it encodes (data-url), and
render.mjs refuses IOS_LIVE true unless that is today's site_qr link.
Static file, no script and no third-party host at runtime.
"""
import html
import io
import pathlib
import sys

import segno

url = sys.argv[1]
if not url.startswith("https://apps.apple.com/app/id") or "ct=site_qr" not in url:
    sys.exit("Pass the site_qr link from: node scripts/site/render.mjs --link site_qr")

buf = io.BytesIO()
segno.make(url, error="m").save(buf, kind="svg", scale=4, border=2, dark="#2f323b", light="#FAF8F5", xmldecl=False, svgclass=None, lineclass=None, omitsize=True)
svg = buf.getvalue().decode()
svg = svg.replace("<svg ", f'<svg data-url="{html.escape(url, quote=True)}" role="img" ', 1)
out = pathlib.Path(__file__).resolve().parents[2] / "assets" / "app-store-qr.svg"
out.write_text(svg + "\n")
print(f"Wrote {out}")
