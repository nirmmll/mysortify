#!/usr/bin/env python3
"""Add a content hash to shared CSS/JS links so browsers never mix a new page with an old cached file.
Run from the repo root before every publish:  python3 tools/stamp-assets.py"""
import hashlib, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
assets = ['cinema.css', 'cinema.js', 'site-nav.js']
ver = {a: hashlib.md5((root / a).read_bytes()).hexdigest()[:8] for a in assets}
for page in root.rglob('*.html'):
    if '.git' in page.parts:
        continue
    s = page.read_text()
    t = s
    for a, v in ver.items():
        t = re.sub(r'(["\'])/' + re.escape(a) + r'(\?v=[0-9a-f]+)?\1', r'\1/' + a + '?v=' + v + r'\1', t)
    if t != s:
        page.write_text(t)
        print('stamped', page.relative_to(root))
