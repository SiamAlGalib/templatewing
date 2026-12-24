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
JS = ROOT / "assets" / "site-footer.js"

if not PARTIAL.is_file() or not CSS.is_file() or not JS.is_file():
    raise SystemExit("Shared footer partial, stylesheet, or script is missing.")
FOOTER = PARTIAL.read_text(encoding="utf-8").strip()
STYLE_LINK = '<link rel="stylesheet" href="/assets/site-footer.css">'
SCRIPT_TAG = '<script src="/assets/site-footer.js"></script>'
FOOTER_RE = re.compile(r"<footer\b[^>]*>.*?</footer\s*>", re.I | re.S)

if OUT.exists():
    shutil.rmtree(OUT)
shutil.copytree(ROOT, OUT, ignore=shutil.ignore_patterns(".git", ".github", ".site", "__pycache__", ".DS_Store"))

updated = []
skipped = []
for page in sorted(OUT.rglob("*.html")):
    relative = page.relative_to(OUT)
    if relative.as_posix() == "shared/site-footer.html":
        continue
    replaced, count = FOOTER_RE.subn(FOOTER, page.read_text(encoding="utf-8"))
    if count == 0:
        if re.search(r"</body\s*>", replaced, re.I):
            replaced = re.sub(r"</body\s*>", FOOTER + "\n</body>", replaced, count=1, flags=re.I)
        else:
            skipped.append(str(relative))
            print(f"SKIP (no body close): {relative}", file=sys.stderr)
            continue
    # Remove the old page-specific homepage footer stylesheet, if present.
    replaced = re.sub(r'<style\b[^>]*id=["\']footer-clear["\'][^>]*>.*?</style\s*>', "", replaced, flags=re.I | re.S)
    if "site-footer.css" not in replaced:
        if re.search(r"</head\s*>", replaced, re.I):
            replaced = re.sub(r"</head\s*>", STYLE_LINK + "\n</head>", replaced, count=1, flags=re.I)
        else:
            skipped.append(str(relative))
            print(f"SKIP (no head close): {relative}", file=sys.stderr)
            continue
    if "assets/site-footer.js" not in replaced:
        if re.search(r"</body\s*>", replaced, re.I):
            replaced = re.sub(r"</body\s*>", SCRIPT_TAG + "\n</body>", replaced, count=1, flags=re.I)
        else:
            skipped.append(str(relative))
            print(f"SKIP (no body close for footer script): {relative}", file=sys.stderr)
            continue
    page.write_text(replaced, encoding="utf-8")
    updated.append(str(relative))

print(f"Injected shared footer into {len(updated)} HTML pages:")
for name in updated:
    print(f" - {name}")
if skipped:
    print(f"Skipped {len(skipped)} pages: {', '.join(skipped)}", file=sys.stderr)
