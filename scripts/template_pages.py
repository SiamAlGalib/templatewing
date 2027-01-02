"""Build one crawlable page per template (/template/<name>) and add them to the sitemap."""
import json, re
from html import escape

BASE = "https://www.templatewing.com"
CSS = """body{margin:0;min-height:100vh;background:#424650;overflow:hidden}
footer{visibility:hidden}
dialog.tv{position:fixed;inset:0;z-index:100000}.tv .tv-x{text-align:center;text-decoration:none;line-height:40px}
.tv h1{margin:0;padding:0 44px;font-size:24px;font-weight:800;line-height:1.25}.tv .tv-stage{position:relative}
.tv .tv-stage img,.tv .tv-stage video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
"""

JS = """<script>
document.querySelectorAll('.tv-chips button').forEach(function(b){b.onclick=function(){
 document.querySelectorAll('.tv-chips button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});
 document.querySelectorAll('.tv-card').forEach(function(c){c.style.display=(b.textContent==='All'||c.dataset.cat===b.textContent)?'':'none'});};});
var watch=new IntersectionObserver(function(list){list.forEach(function(e){
 var c=e.target,v=c.querySelector('video');
 if(!e.isIntersecting){if(v)v.pause();return;}
 if(!v){v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.poster=c.querySelector('img').src;v.src=c.dataset.video;c.querySelector('img').after(v);}
 v.play().catch(function(){});});});
document.querySelectorAll('.tv-card').forEach(function(c){watch.observe(c);});
</script>"""

BLURBS = {
    "weekend-energy": "A four-photo weekend collage story for your friends.",
    "the-year-in-frames": "A year recap story with one photo frame for every month of 2026.",
    "summer-state-of-mind": "A summer holiday story with a full-screen photo and three snapshots.",
    "product-story": "A new product story with detail photos, price and a shop now button.",
    "now-playing": "A music player story with a cover photo, song title and artist name.",
    "made-with-heart": "A small business thank-you story with photo cards and floating hearts.",
    "forever-starts-here": "A wedding announcement story with a full-screen photo, both names and the date.",
    "chasing-the-light": "A golden hour photo story with a circle portrait and three scenic pictures.",
    "a-little-announcement": "A soft baby announcement story with a circle photo, butterflies and your arrival date.",
    "your-turn-to-choose": "A this-or-that story with two photos your friends can vote on.",
    "training-log": "A workout log story with your gym photo, day number, sets, reps and weight.",
    "top-3-winners-announcement": "A winners announcement with three photo frames, names and a crown.",
    "keep-going": "A motivational story with hand-written Keep Going lettering over your photo.",
    "birthday-editorial": "A magazine-cover birthday story with a full-screen photo and a name, age and date line.",
    "48-hour-flash": "A bold flash sale story with a product photo, a discount tag and an end date.",
    "fashion-lookbook": "A camera-style fashion lookbook with a full-screen photo, a small preview shot and Style Your Way lettering.",
    "meme-check-in": "A mood check-in story with a cool cat picture and six emoji moods your friends can pick from.",
    "time-to-travel": "A travel story with an airplane window photo, two place tags and a flight route.",
    "fresh-from-the-kitchen": "A chalkboard food story with three tilted photos, chef doodles and a Bon Appétit label.",
    "coffee-journal": "A coffee break story with one full-screen photo and hand-written Good Coffee lettering.",
    "behind-the-scenes": "A clean behind-the-scenes title over your own full-screen photo.",
    "leg-day": "A gym story with a bold Leg Day title and a flip-counter over your workout photo.",
    "countdown-2027": "A 3, 2, 1 countdown into fireworks, then your photo and a Hello 2027 message.",
    "merry-christmas": "A Merry Christmas greeting with a photo in a white frame, a tree, Santa, gifts, snowflakes and your name.",
    "new-year-2027-wish": "A New Year 2027 wish with a photo, gold lettering, fireworks and a name line.",
    "2026-recap": "A four-photo look back at your best moments of 2026.",
    "birthday-countdown": "A countdown to your birthday with a round photo, balloons and cake.",
    "wedding-invitation": "A wedding invitation with the couple's photo, names, date, venue and flowers.",
    "new-arrival": "A shop announcement with a product photo, price and an Order Now label.",
    "customer-review": "A customer review card with a photo, five stars, a quote and your shop name.",
    "before-and-after": "Two large photos to show a change from before to after.",
    "travel-diary": "A travel story with three photos and a place name.",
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
        others = sorted((x for x in items if x[0] != s), key=lambda x: x[2] != cat)
        chips = "".join(f'<button type="button" aria-pressed="{str(c == "All").lower()}">{escape(c)}</button>'
                        for c in ["All", *dict.fromkeys(x[2] for x in others)])
        more = "".join(f'<a class="tv-card" href="/template/{a}" data-cat="{escape(c)}" data-video="/templates/previews/{a}.mp4">'
                       f'<img src="/templates/thumbs/{a}.webp" alt="{escape(n)} story template" loading="lazy" width="540" height="960">'
                       f'<span>{escape(n)}</span></a>' for a, n, c, _ in others)
        plan = tier.title() if tier else "Free"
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
<link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/assets/template-view.css?v=6"><style>{CSS}</style>
<script type="application/ld+json">{ld}</script>
</head><body>
<dialog class="tv" open><a class="tv-x" href="/" aria-label="Close">×</a><div class="tv-body">
<div class="tv-top"><div><h1>{escape(name)}</h1><p class="tv-sub">{escape(cat)} · {plan}</p></div>
<div class="tv-stage"><img src="/templates/thumbs/{s}.webp" alt="{alt}" width="540" height="960">
<video autoplay muted loop playsinline poster="/templates/thumbs/{s}.webp" src="/templates/previews/{s}.mp4"></video></div>
<a class="tv-try" href="/editor.html?t={s}.json">Try it →</a></div>
<h3>More like this</h3><div class="tv-chips">{chips}</div><div class="tv-grid">{more}</div>
</div></dialog>
{JS}
</body></html>""", encoding="utf-8")

    # Sitemap: add each template page with its image and preview video.
    path = out / "sitemap.xml"
    xml = path.read_text(encoding="utf-8").replace(
        "<urlset ", '<urlset xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" '
        'xmlns:video="http://www.google.com/schemas/sitemap-video/1.1" ', 1)
    urls = ""
    for s, name, *_ in items:
        img = f"{BASE}/templates/thumbs/{s}.webp"
        urls += f"  <url><loc>{BASE}/template/{s}</loc><image:image><image:loc>{img}</image:loc></image:image>"
        if (root / f"templates/previews/{s}.mp4").is_file():
            urls += (f"<video:video><video:thumbnail_loc>{img}</video:thumbnail_loc>"
                     f"<video:title>{escape(name)} story template</video:title>"
                     f"<video:description>{escape(BLURBS.get(s, f'{name} story video template.'))}</video:description>"
                     f"<video:content_loc>{BASE}/templates/previews/{s}.mp4</video:content_loc></video:video>")
        urls += "</url>\n"
    path.write_text(xml.replace("</urlset>", urls + "</urlset>"), encoding="utf-8")

    # Point collection-page cards at the new pages (the popup still works via data-tpl).
    for page in out.glob("*-templates.html"):
        html = page.read_text(encoding="utf-8")
        page.write_text(re.sub(r'class="tw-card" href="/editor\.html\?t=([\w-]+)\.json"',
                               r'class="tw-card" href="/template/\1" data-tpl="\1.json"', html), encoding="utf-8")
    print(f"Built {len(items)} template pages")
