#!/usr/bin/env python3
"""Build GitHub Pages output with the shared, crawlable TemplateWing footer."""
from pathlib import Path
import re
import shutil
import sys

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / ".site"
PARTIAL = ROOT / "shared" / "site-footer.html"
CSS = ROOT / "assets" / "site-footer.css"
FOOTER = PARTIAL.read_text(encoding="utf-8").strip()
STYLE_LINK = '<link rel="stylesheet" href="/assets/site-footer.css">'
FOOTER_RE = re.compile(r"<footer\\b[^>]*>.*?</footer\\s*>", re.I | re.S)

if not PARTIAL.is_file() or not CSS.is_file():
    raise SystemExit("Shared footer partial or stylesheet is missing.")

if OUT.exists():
    shutil.rmtree(OUT)
shutil.copytree(ROOT, OUT, ignore=shutil.ignore_patterns(".git", ".github", ".site", "__pycache__", ".DS_Store"))

updated = []
for page in sorted(OUT.rglob("*.html")):
    relative = page.relative_to(OUT)
    source = page.read_text(encoding="utf-8")
    replaced, count = FOOTER_RE.subn(FOOTER, source)
    if count == 0:
        if re.search(r"</body\\s*>", replaced, re.I):
            replaced = re.sub(r"</body\\s*>", FOOTER + "\\n</body>", replaced, count=1, flags=re.I)
        else:
            print(f"SKIP (no body close): {relative}", file=sys.stderr)
            continue
    # Remove the previous homepage-only footer stylesheet so it cannot conflict.
    replaced = re.sub(r'<style\\b[^>]*id=["\\']footer-clear["\\'][^>]*>.*?</style\\s*>', "", replaced, flags=re.I | re.S)
    if "site-footer.css" not in replaced:
        if re.search(r"</head\\s*>", replaced, re.I):
            replaced = re.sub(r"</head\\s*>", STYLE_LINK + "\\n</head>", replaced, count=1, flags=re.I)
        else:
            print(f"SKIP (no head close): {relative}", file=sys.stderr)
            continue
    page.write_text(replaced, encoding="utf-8")
    updated.append(str(relative))

print(f"Injected shared footer into {len(updated)} HTML pages:")
for name in updated:
    print(f" - {name}")
