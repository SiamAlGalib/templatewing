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
COLLECTION_CSS = ROOT / "assets" / "collection-cards.css"
COLLECTION_JS = ROOT / "assets" / "collection-cards.js"

if not PARTIAL.is_file() or not CSS.is_file() or not JS.is_file() or not COLLECTION_CSS.is_file() or not COLLECTION_JS.is_file():
    raise SystemExit("A shared footer or collection-card asset is missing.")
FOOTER = PARTIAL.read_text(encoding="utf-8").strip()
HEADER = (ROOT / "shared" / "site-header.html").read_text(encoding="utf-8").strip()
HEADER_STYLE = '<link rel="stylesheet" href="/assets/site-header.css">'
HEADER_SCRIPT = '<script src="/assets/site-header.js"></script>'
STYLE_LINK = '<link rel="stylesheet" href="/assets/site-footer.css?v=3">'
SCRIPT_TAG = '<script src="/assets/site-footer.js"></script>'
COLLECTION_STYLE_TAG = '<link rel="stylesheet" href="/assets/collection-cards.css?v=4">'
COLLECTION_SCRIPT_TAG = '<script src="/assets/collection-cards.js?v=4" defer></script>'
VIEW_STYLE_TAG = '<link rel="stylesheet" href="/assets/template-view.css?v=6">'
VIEW_SCRIPT_TAG = '<script src="/assets/template-view.js?v=2" defer></script>'
# Desktop: let galleries, header and footer use almost the full screen width.
WIDE_STYLE = """<style id="tw-wide">@media(min-width:1101px){
html body main#top,html body .tw-wrap,html body header > div,html body .site-header .site-header-in,
html body footer > div,html body footer#about > div,html body .site-footer .site-footer-inner,
html body #favView{max-width:none!important;padding-left:32px!important;padding-right:32px!important}
}</style>"""
FOOTER_RE = re.compile(r"<footer\b[^>]*>.*?</footer\s*>", re.I | re.S)

import subprocess
subprocess.run([sys.executable, "blog-setup/build_blog.py"], cwd=ROOT, check=True)

if OUT.exists():
    shutil.rmtree(OUT)
shutil.copytree(ROOT, OUT, ignore=shutil.ignore_patterns(".git", ".github", ".site", "__pycache__", ".DS_Store", "blog-setup"))

sys.path.insert(0, str(ROOT / "scripts"))
import template_pages
template_pages.build(ROOT, OUT)

updated = []
skipped = []
for page in sorted(OUT.rglob("*.html")):
    relative = page.relative_to(OUT)
    if relative.parts[0] == "shared" or relative.name == "editor.html":
        continue
    source = page.read_text(encoding="utf-8")
    if "<!-- site-header -->" in source:
        source = source.replace("<!-- site-header -->", HEADER, 1)
        source = source.replace("</head>", HEADER_STYLE + "\n</head>", 1)
        head, body_end, tail = source.rpartition("</body>")
        source = head + HEADER_SCRIPT + "\n" + body_end + tail
    source = source.replace("<!-- site-footer -->", FOOTER, 1)
    replaced, count = FOOTER_RE.subn(FOOTER, source)
    if count == 0:
        if re.search(r"</body\s*>", replaced, re.I):
            replaced = re.sub(r"</body\s*>", FOOTER + "\n</body>", replaced, count=1, flags=re.I)
        else:
            skipped.append(str(relative))
            print(f"SKIP (no body close): {relative}", file=sys.stderr)
            continue
    # Collection pages reuse the homepage card sizing and hover motion.
    if ".tw-grid" in replaced:
        if "assets/collection-cards.css" not in replaced:
            replaced = re.sub(r"</head\s*>", COLLECTION_STYLE_TAG + "\n</head>", replaced, count=1, flags=re.I)
        if "assets/collection-cards.js" not in replaced:
            replaced = re.sub(r"</body\s*>", COLLECTION_SCRIPT_TAG + "\n</body>", replaced, count=1, flags=re.I)
    # Template preview popup (large preview, "Try it", related templates).
    if ".tw-grid" in replaced and "assets/template-view.js" not in replaced:
        replaced = re.sub(r"</head\s*>", VIEW_STYLE_TAG + "\n</head>", replaced, count=1, flags=re.I)
        replaced = re.sub(r"</body\s*>", VIEW_SCRIPT_TAG + "\n</body>", replaced, count=1, flags=re.I)
    replaced = replaced.replace("</head>", WIDE_STYLE + "\n</head>", 1)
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
