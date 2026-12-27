"""Build one crawlable page per template (/template/<name>) and add them to the sitemap."""
import json, re
from html import escape

BASE = "https://www.templatewing.com"
CSS = """body{margin:0;font-family:Inter,Arial,sans-serif;color:#111827;background:#fff}main{max-width:1100px;margin:auto;padding:28px 18px 64px;text-align:center}
h1{font-size:clamp(26px,4vw,40px);margin:8px 0}p{color:#475569;line-height:1.6;max-width:640px;margin:8px auto}
.big{display:block;width:min(320px,85vw);height:auto;aspect-ratio:9/16;object-fit:cover;border-radius:16px;margin:20px auto}
.try{display:block;width:min(360px,85vw);margin:16px auto;padding:16px 0;border-radius:999px;background:#6d28d9;color:#fff;font-weight:700;text-decoration:none}
.more{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:16px}.more a{color:inherit;text-decoration:none;font-weight:600;font-size:14px}
.more img{width:100%;height:auto;aspect-ratio:9/16;object-fit:cover;border-radius:12px;display:block;margin-bottom:8px}"""

BLURBS = {
    "past-memories-2": "A photo collage of instant-style prints and hand-drawn gold doodles over a wedding car moment.",
    "wedding": "A wedding design with instant-style photo prints, a Happy Wedding title, the couple's names and the date.",
    "i-love-you": "A four-photo grid with a round centre picture, flower accents and a date line.",
    "good-vibes": "A soft pink, split-photo design with an instant-style print and a short quote.",
    "happy-new-year-2027": "A New Year 2027 design with gold lettering, a round portrait frame and two instant-style prints.",
    "happy-birthday": "A birthday design with pink hearts, a calendar to mark the date and several photo frames.",
    "hello-winter": "A cosy winter collage of four photos with snowflakes and a season greeting.",
    "little-angel": "A baby announcement style collage with a gold Little Angel title and sparkles.",
    "travel-more-2": "A travel collage with a bold Travel More title, ideal for showing many trip photos.",
    "best-friends-forever": "A friendship design with a round photo frame, three small pictures and butterfly accents.",
    "eid-mubarak": "An Eid greeting with lanterns, a crescent moon, fireworks and arched photo frames.",
    "fashion": "A magazine-style lookbook with a large Fashion headline and layered photos.",
    "good-memories": "An autumn scrapbook collage with a camera, heart and flower stickers for your favourite moments.",
    "graduation": "A graduation collage with a congratulations message, flowers and room for class photos.",
    "nature": "A scenic design with a large landscape photo and round frames for more outdoor shots."
}

def build(root, out):
    locked = dict(re.findall(r'"([\w-]+\.json)":\s*\{[^}]*tier:\s*"(\w+)"',
                             (root / "js/locked-templates.js").read_text(encoding="utf-8")))
    items = []
    for f in json.loads((root / "templates/index.json").read_text(encoding="utf-8")):
        t = json.loads((root / "templates" / f).read_text(encoding="utf-8"))
        s = f[:-5]
        if (root / f"templates/thumbs/{s}.webp").is_file():
            items.append((s, t.get("name", s), t.get("cat", "Story"), locked.get(f)))
    (out / "template").mkdir(exist_ok=True)
    for s, name, cat, tier in items:
        url, img = f"{BASE}/template/{s}", f"{BASE}/templates/thumbs/{s}.webp"
        title = escape(f"{name} Template for Facebook & Instagram Story | TemplateWing")
        blurb = BLURBS.get(s, f"{name} story video template.")
        desc = escape(f"{blurb} For Facebook, Instagram and WhatsApp stories. "
                      f"Add your own photos and text online" + (f" ({tier.title()} plan)." if tier else ", free."))
        alt = escape(f"{name} Facebook and Instagram story template")
        ld = json.dumps({"@context": "https://schema.org", "@type": "WebPage", "name": name, "url": url,
                         "primaryImageOfPage": {"@type": "ImageObject", "contentUrl": img}}).replace("<", "\\u003c")
        same = sorted((x for x in items if x[0] != s), key=lambda x: x[2] != cat)[:8]
        more = "".join(f'<a href="/template/{a}"><img src="/templates/thumbs/{a}.webp" alt="{escape(n)} story template" '
                       f'loading="lazy" width="540" height="960">{escape(n)}</a>' for a, n, _, _ in same)
        (out / "template" / f"{s}.html").write_text(f"""<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="{url}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{img}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico"><style>{CSS}</style>
<script type="application/ld+json">{ld}</script>
</head><body>
<!-- site-header -->
<main><h1>{escape(name)} Story Template</h1><p>{desc}</p>
<img class="big" src="/templates/thumbs/{s}.webp" alt="{alt}" width="540" height="960">
<a class="try" href="/editor.html?t={s}.json">Try it →</a>
<p><a href="https://www.pinterest.com/pin/create/button/?url={url}&amp;media={img}&amp;description={title}" target="_blank" rel="noopener">Save to Pinterest</a></p>
<video class="big" controls muted loop playsinline preload="none" poster="/templates/thumbs/{s}.webp" src="/templates/previews/{s}.mp4"></video>
<h2>More like this</h2><div class="more">{more}</div></main>
</body></html>""", encoding="utf-8")

    # Sitemap: add each template page with its image.
    path = out / "sitemap.xml"
    xml = path.read_text(encoding="utf-8").replace(
        "<urlset ", '<urlset xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" ', 1)
    urls = "".join(f"  <url><loc>{BASE}/template/{s}</loc><image:image><image:loc>{BASE}/templates/thumbs/{s}.webp"
                   "</image:loc></image:image></url>\n" for s, *_ in items)
    path.write_text(xml.replace("</urlset>", urls + "</urlset>"), encoding="utf-8")

    # Point collection-page cards at the new pages (the popup still works via data-tpl).
    for page in out.glob("*-templates.html"):
        html = page.read_text(encoding="utf-8")
        page.write_text(re.sub(r'class="tw-card" href="/editor\.html\?t=([\w-]+)\.json"',
                               r'class="tw-card" href="/template/\1" data-tpl="\1.json"', html), encoding="utf-8")
    print(f"Built {len(items)} template pages")
