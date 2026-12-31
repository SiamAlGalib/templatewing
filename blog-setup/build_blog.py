"""Run:  py blog-setup/build_blog.py   (builds /blog from the files in blog-setup/posts/)"""
import re, glob, os, html, datetime, json
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SITE = 'https://www.templatewing.com'
src = open('instagram-story-templates.html', encoding='utf-8').read()

styles = ''.join(re.findall(r'<style.*?</style>', src, re.S))
extra = '<style>.tw-news{margin:auto}.tw-post li{margin-bottom:8px}.tw-related-posts{margin-top:56px;border-top:1px solid #e5e7eb;padding-top:24px}.tw-news header{text-align:center;margin:24px 0 48px}.tw-meta{font-size:14px;color:#64748b}.tw-news .tw-h1{margin:16px auto}.tw-post{line-height:1.8;font-size:18px;color:#1f2937}.tw-post h2{margin-top:44px;letter-spacing:-.02em}.tw-post a{color:inherit;text-decoration:underline}.tw-post a.tw-cta{color:#fff;text-decoration:none}.tw-list{grid-template-columns:repeat(4,minmax(0,1fr));gap:44px 24px}.tw-list a{text-decoration:none}.tw-list strong{display:block;font-size:17px;line-height:1.45;margin:10px 0}.tw-cover{display:flex;gap:8px;justify-content:center;align-items:center;aspect-ratio:16/9;border-radius:8px;border:1px solid #e5e7eb;background:#f8fafc;overflow:hidden;margin-bottom:16px}.tw-cover.full{background:linear-gradient(135deg,#ede9fe,#fce7f3)}.tw-cover img{height:86%;width:auto;border-radius:6px}.tw-cover img:only-child{width:100%;height:100%;object-fit:cover;border-radius:0}.tw-cat{font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#64748b}@media(max-width:900px){.tw-list{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:560px){.tw-list{grid-template-columns:1fr}}.tw-post .tw-picks{grid-template-columns:repeat(3,minmax(0,1fr));margin:32px 0 8px;line-height:1.4}.tw-post a.tw-card{text-decoration:none}.tw-picks .tw-card img{height:auto;aspect-ratio:9/16}@media(max-width:1023px){html body .tw-post .tw-picks{grid-template-columns:repeat(2,minmax(0,1fr))!important}}@media(max-width:560px){.tw-post .tw-picks{gap:8px}.tw-picks .tw-card img{aspect-ratio:9/16}.tw-picks .tw-card{border-radius:10px}.tw-picks .tw-card span{padding:8px;font-size:12px}}</style>'

def nice(d):
    d = datetime.date.fromisoformat(d)
    return f'{d:%B} {d.day}, {d.year}'

def cover(p):
    pics = [x.strip() for x in p.get('image', '').split(',') if x.strip()]
    tags = ''.join(f'<img src="{html.escape(x)}" alt="" loading="lazy">' for x in pics)
    return f'<div class="tw-cover{" full" if pics else ""}">{tags}</div>'

def page(title, desc, path, body, top='', image='/apple-touch-icon.png', kind='website'):
    t, d = html.escape(title), html.escape(desc)
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t}{"" if "TemplateWing" in title else " | TemplateWing"}</title><meta name="description" content="{d}">
<link rel="canonical" href="{SITE}{path}"><meta property="og:title" content="{t}"><meta property="og:description" content="{d}"><meta property="og:url" content="{SITE}{path}">
<meta property="og:type" content="{kind}"><meta property="og:site_name" content="TemplateWing"><meta property="og:image" content="{SITE}{image}"><meta name="twitter:card" content="summary_large_image"><meta name="robots" content="index,follow,max-image-preview:large">
<link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap">
{styles}{extra}</head><body>
<!-- site-header -->
{top}<main class="tw-wrap">{body}</main>
<!-- site-footer -->
</body></html>'''

posts = []
for f in glob.glob('blog-setup/posts/*.html'):
    head, text = open(f, encoding='utf-8').read().split('\n---\n', 1)
    m = dict(line.split(': ', 1) for line in head.strip().splitlines())
    m['slug'] = os.path.basename(f)[:-5]
    m['body'] = text
    posts.append(m)
posts.sort(key=lambda p: p['date'], reverse=True)

def first_image(p):
    return p.get('image', '').split(',')[0].strip() or '/apple-touch-icon.png'

def related(p):
    i = posts.index(p)
    links = ''.join(f'<li><a href="/blog/{q["slug"]}">{html.escape(q["title"])}</a></li>'
        for q in (posts[(i + n) % len(posts)] for n in (1, 2, 3)) if q is not p)
    return f'<nav class="tw-related-posts"><h2>Read next</h2><ul>{links}</ul></nav>'

META = json.load(open('templates/meta.json', encoding='utf-8'))

def with_picks(p):
    """Adds the post's templates (from its image line, plus one more) as cards before the first heading."""
    cards = ''
    thumbs = [x.strip() for x in p.get('image', '').split(',') if x.strip()][:3]
    if thumbs:
        # a fourth card fills the row on wide screens, like the home page
        extras = [f'/templates/thumbs/{n}.webp' for n in ('good-memories', 'graduation', 'eid-mubarak', 'nature')]
        thumbs.append(p.get('fourth') or next(x for x in extras if x not in thumbs))
    for thumb in thumbs:
        slug = os.path.splitext(os.path.basename(thumb))[0]
        name = html.escape(META[slug + '.json']['name'])
        cards += (f'<a class="tw-card" href="/editor.html?t={slug}.json"><img src="{html.escape(thumb)}" '
                  f'alt="{name} story video template" loading="lazy" width="420" height="607"><span>{name}</span></a>')
    if not cards:
        return p['body']
    row = f'<div class="tw-grid tw-picks">{cards}</div>\n'
    i = p['body'].find('<h2')
    return p['body'] + row if i < 0 else p['body'][:i] + row + p['body'][i:]

TOC_CSS = '<style>.tw-layout{display:grid;grid-template-columns:260px minmax(0,1fr);gap:48px;align-items:start}.tw-toc{position:sticky;top:96px;max-height:calc(100vh - 120px);overflow:auto;border-right:1px solid #e5e7eb;padding-right:16px;font-size:15px;line-height:1.4}.tw-toc summary{font-weight:800;cursor:pointer;margin-bottom:8px}.tw-toc a{display:block;padding:8px 10px;border-radius:8px;color:#334155;text-decoration:none}.tw-toc a:hover{background:#f1f5f9}.tw-toc a[aria-current=true]{background:#ede9fe;color:#5b21b6;font-weight:700}.tw-post h2[id]{scroll-margin-top:96px}@media(max-width:900px){.tw-layout{grid-template-columns:minmax(0,1fr);gap:8px}.tw-toc{position:static;max-height:none;border:1px solid #e5e7eb;border-radius:12px;padding:14px;background:#fff}}</style>'

TOC_SCRIPT = """<script>
(function(){
  var box=document.querySelector('.tw-toc');if(!box)return;
  var links=[].slice.call(box.querySelectorAll('a')),heads=links.map(function(a){return document.getElementById(a.hash.slice(1))});
  var phone=matchMedia('(max-width:900px)');if(phone.matches)box.open=false;
  function mark(){var i=0;heads.forEach(function(h,n){if(h.getBoundingClientRect().top<140)i=n});links.forEach(function(a,n){a.setAttribute('aria-current',n===i)})}
  links.forEach(function(a){a.addEventListener('click',function(){if(phone.matches)box.open=false})});
  addEventListener('scroll',mark,{passive:true});mark();
})();
</script>"""

def with_toc(text):
    """Puts a clickable topic menu beside the article."""
    topics = []
    def add_id(m):
        name = re.sub(r'<[^>]+>', '', m.group(1))
        anchor = re.sub(r'[^a-z0-9]+', '-', html.unescape(name).lower()).strip('-') or 'topic'
        while anchor in [t[0] for t in topics]:
            anchor += '-2'
        topics.append((anchor, name))
        return f'<h2 id="{anchor}">{m.group(1)}</h2>'
    text = re.sub(r'<h2>(.*?)</h2>', add_id, text, flags=re.S)
    if len(topics) < 2:
        return f'<article class="tw-post">{text}'
    links = ''.join(f'<a href="#{a}">{n}</a>' for a, n in topics)
    return (f'{TOC_CSS}<div class="tw-layout"><details class="tw-toc" open><summary>In this article</summary>'
            f'<nav aria-label="Topics">{links}</nav></details><article class="tw-post">{text}')

def toc_end(text):
    return '</div>' + TOC_SCRIPT if len(re.findall(r'<h2>', text)) >= 2 else ''

os.makedirs('blog', exist_ok=True)
for p in posts:
    ld = json.dumps({"@context": "https://schema.org", "@type": "BlogPosting", "headline": p["title"],
        "datePublished": p["date"], "dateModified": p["date"], "description": p["description"],
        "image": SITE + first_image(p), "mainEntityOfPage": f'{SITE}/blog/{p["slug"]}',
        "publisher": {"@type": "Organization", "name": "TemplateWing", "url": SITE},
        "author": {"@type": "Organization", "name": "TemplateWing", "url": SITE}}).replace('<', '\\u003c')
    body = f'''<script type="application/ld+json">{ld}</script><div class="tw-news"><div style="text-align:center;margin:24px 0 48px">
<div class="tw-meta">{nice(p["date"])} · <a href="/blog/">{html.escape(p.get("category", "Guides"))}</a></div>
<h1 class="tw-h1">{html.escape(p["title"])}</h1><p class="tw-intro">{html.escape(p["description"])}</p></div>
{with_toc(with_picks(p))}<p><a class="tw-cta" href="/">Browse templates</a></p>{related(p)}</article>{toc_end(with_picks(p))}</div>'''
    open(f'blog/{p["slug"]}.html', 'w', encoding='utf-8').write(page(p['title'], p['description'], f'/blog/{p["slug"]}', body, image=first_image(p), kind='article'))

NEWS_CSS = '''<style>
.nr-hero{display:flex;justify-content:center;align-items:center;min-height:250px;padding:24px;background:linear-gradient(105deg,#ff8a3d,#ff2e88 45%,#7c3aed)}
.nr-hero h1{display:flex;align-items:center;gap:12px;margin:0;padding:16px 28px;border-radius:16px;background:#fff;color:#0f172a;font-size:clamp(24px,4vw,36px);letter-spacing:-.03em;box-shadow:0 16px 40px rgba(15,23,42,.22)}
.nr-hero img{width:44px;height:44px}
.nr h2{font-size:24px;letter-spacing:-.02em;margin:0 0 20px}
.nr a.nr-card,.nr a.nr-big,.nr a.nr-side{color:#0f172a;text-decoration:none}
.nr a:hover strong{color:#7c3aed}
.nr strong{display:block;margin:8px 0;font-size:17px;line-height:1.45}
.nr p{margin:0 0 8px;color:#64748b;font-size:15px;line-height:1.6}
.nr .tw-cover{margin:0 0 14px;position:relative;transition:transform .25s,box-shadow .25s}
.nr a:hover .tw-cover{transform:translateY(-4px);box-shadow:0 14px 28px rgba(15,23,42,.14)}
.nr-feature{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:28px;align-items:start}
.nr-big strong{font-size:28px;letter-spacing:-.02em}
.nr-list{display:grid;grid-template-columns:minmax(0,1fr);gap:24px}
.nr .tw-cover img{min-width:0;object-fit:cover}
.nr-side{display:grid;grid-template-columns:minmax(0,1fr) 150px;gap:16px;align-items:center}
.nr-side .tw-cover{order:2;margin:0}
.nr-tabs{display:flex;gap:8px;overflow-x:auto;justify-content:safe center;margin:56px 0 40px;padding:16px 0 0;border-top:1px solid #e5e7eb}
.nr-tabs button{flex:none;border:0;border-bottom:2px solid transparent;background:none;padding:10px 14px;font:600 14px Inter,system-ui,sans-serif;color:#475569;cursor:pointer}
.nr-tabs button[aria-pressed=true]{color:#0f172a;border-bottom-color:#7c3aed}
.nr-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:40px 24px}
.nr [hidden]{display:none!important}
.nr-more{display:block;margin:36px auto 0;padding:11px 22px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}
.nr-follow{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:20px;margin-top:64px;padding:32px;border-radius:12px;background:#f4f4f6}
.nr-follow h2,.nr-follow p{margin:0 0 4px}
.nr-btns{display:flex;flex-wrap:wrap;gap:10px}
.nr a.nr-btn{display:inline-block;padding:11px 20px;border-radius:10px;background:#7c3aed;color:#fff;font-weight:700;font-size:14px;text-decoration:none}
.nr-promos{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:24px}
.nr-promo{display:flex;flex-direction:column;align-items:flex-start;gap:12px;padding:28px;border-radius:12px;background:#3b0f8c}
.nr .nr-promo h2,.nr .nr-promo p{margin:0;color:#fff}
.nr-promo a.nr-btn{margin-top:auto}
@media(max-width:900px){.nr-feature,.nr-promos{grid-template-columns:minmax(0,1fr)}.nr-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){.nr-grid{grid-template-columns:minmax(0,1fr)}.nr-side{grid-template-columns:minmax(0,1fr) 110px}}
</style>'''

def category(p):
    return html.escape(p.get('category', 'Guides'))

def card(p, cls, summary=False):
    text = f'<p>{html.escape(p["description"])}</p>' if summary else ''
    return (f'<a class="{cls}" href="/blog/{p["slug"]}" data-cat="{category(p)}">{cover(p)}<div>'
            f'<span class="tw-cat">{category(p)}</span><strong>{html.escape(p["title"])}</strong>{text}'
            f'<span class="tw-meta">{nice(p["date"])}</span></div></a>')

featured = ''
if posts:
    side = ''.join(card(p, 'nr-side') for p in posts[1:4])
    featured = f'<h2>Featured</h2><div class="nr-feature">{card(posts[0], "nr-big", True)}<div class="nr-list">{side}</div></div>'

tabs = '<button type="button" data-tab="" aria-pressed="true">All stories</button>' + ''.join(
    f'<button type="button" data-tab="{c}" aria-pressed="false">{c}</button>' for c in sorted({category(p) for p in posts}))

follow = ''.join(f'<a class="nr-btn" href="{u}" target="_blank" rel="noopener">{n}</a>' for n, u in (
    ('Facebook', 'https://www.facebook.com/profile.php?id=61598249033400'),
    ('Instagram', 'https://www.instagram.com/template.wing/'),
    ('YouTube', 'https://www.youtube.com/@TemplateWing')))

SCRIPT = '''<script>
(function(){
  var tabs=document.querySelectorAll('[data-tab]'),cards=document.querySelectorAll('.nr-grid a'),more=document.querySelector('.nr-more'),cat='',limit=12;
  function show(){
    var n=0;
    cards.forEach(function(c){var ok=!cat||c.dataset.cat===cat;if(ok)n++;c.hidden=!ok||n>limit});
    more.hidden=n<=limit;
  }
  tabs.forEach(function(t){t.onclick=function(){
    cat=t.dataset.tab;limit=12;
    tabs.forEach(function(x){x.setAttribute('aria-pressed',x===t)});
    show();
  }});
  more.onclick=function(){limit+=12;show()};
  show();
})();
</script>'''

body = (f'{NEWS_CSS}<div class="nr">{featured}<nav class="nr-tabs" aria-label="Categories">{tabs}</nav>'
    f'<h2>All stories</h2><div class="nr-grid">{"".join(card(p, "nr-card", True) for p in posts)}</div>'
    '<button type="button" class="nr-more" hidden>See more</button>'
    f'<div class="nr-follow"><div><h2>Stay updated</h2><p>Follow TemplateWing for new templates and stories.</p></div><div class="nr-btns">{follow}</div></div>'
    '<div class="nr-promos">'
    '<div class="nr-promo"><h2>Have a template idea?</h2><p>Tell us what you would like to make next.</p><a class="nr-btn" href="/?footerAction=suggest">Suggest an idea</a></div>'
    '<div class="nr-promo"><h2>Made a template?</h2><p>Send us your design.</p><a class="nr-btn" href="/?footerAction=submit">Submit your template</a></div>'
    f'</div></div>{SCRIPT}')
hero = '<div class="nr-hero"><h1><img src="/wing.svg" alt="">TemplateWing Blog</h1></div>'
open('blog/index.html', 'w', encoding='utf-8').write(page('Blog', 'Story video guides, birthday, wedding, business and travel story ideas from TemplateWing.', '/blog/', body, hero))

sm = open('sitemap.xml', encoding='utf-8').read()
sm = re.sub(r'[ \t]*<url><loc>[^<]*/blog/.*?</url>\n', '', sm)
urls = ['/blog/'] + [f'/blog/{p["slug"]}' for p in posts]
dates = {f'/blog/{p["slug"]}': p['date'] for p in posts}
dates['/blog/'] = max(dates.values())
new = ''.join(f'  <url><loc>{SITE}{u}</loc><lastmod>{dates[u]}</lastmod></url>\n' for u in urls)
open('sitemap.xml', 'w', encoding='utf-8').write(sm.replace('</urlset>', new + '</urlset>'))
print('built', len(posts), 'posts')
