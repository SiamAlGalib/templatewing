"""Run:  py blog-setup/build_blog.py   (builds /blog from the files in blog-setup/posts/)"""
import re, glob, os, html, datetime, json
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SITE = 'https://www.templatewing.com'
src = open('instagram-story-templates.html', encoding='utf-8').read()

styles = ''.join(re.findall(r'<style.*?</style>', src, re.S))
extra = '<style>.tw-news{max-width:720px;margin:auto}.tw-news header{text-align:center;margin:24px 0 48px}.tw-meta{font-size:14px;color:#64748b}.tw-news .tw-h1{margin:16px auto}.tw-post{line-height:1.8;font-size:18px;color:#1f2937}.tw-post h2{margin-top:44px;letter-spacing:-.02em}.tw-post a{color:inherit;text-decoration:underline}.tw-post a.tw-cta{color:#fff;text-decoration:none}.tw-list{grid-template-columns:repeat(4,minmax(0,1fr));gap:44px 24px}.tw-list a{text-decoration:none}.tw-list strong{display:block;font-size:17px;line-height:1.45;margin:10px 0}.tw-cover{display:flex;gap:8px;justify-content:center;align-items:center;aspect-ratio:16/9;border-radius:8px;border:1px solid #e5e7eb;background:#f8fafc;overflow:hidden;margin-bottom:16px}.tw-cover.full{background:linear-gradient(135deg,#ede9fe,#fce7f3)}.tw-cover img{height:86%;width:auto;border-radius:6px}.tw-cover img:only-child{width:100%;height:100%;object-fit:cover;border-radius:0}.tw-cat{font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#64748b}@media(max-width:900px){.tw-list{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:560px){.tw-list{grid-template-columns:1fr}}</style>'

def nice(d):
    d = datetime.date.fromisoformat(d)
    return f'{d:%B} {d.day}, {d.year}'

def cover(p):
    pics = [x.strip() for x in p.get('image', '').split(',') if x.strip()]
    tags = ''.join(f'<img src="{html.escape(x)}" alt="" loading="lazy">' for x in pics)
    return f'<div class="tw-cover{" full" if pics else ""}">{tags}</div>'

def page(title, desc, path, body):
    t, d = html.escape(title), html.escape(desc)
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t} | TemplateWing</title><meta name="description" content="{d}">
<link rel="canonical" href="{SITE}{path}"><meta property="og:title" content="{t}"><meta property="og:description" content="{d}"><meta property="og:url" content="{SITE}{path}">
<link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap">
{styles}{extra}</head><body>
<!-- site-header -->
<main class="tw-wrap">{body}</main>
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

os.makedirs('blog', exist_ok=True)
for p in posts:
    ld = json.dumps({"@context": "https://schema.org", "@type": "BlogPosting", "headline": p["title"],
        "datePublished": p["date"], "description": p["description"],
        "author": {"@type": "Organization", "name": "TemplateWing", "url": SITE}}).replace('<', '\\u003c')
    body = f'''<script type="application/ld+json">{ld}</script><div class="tw-news"><div style="text-align:center;margin:24px 0 48px">
<div class="tw-meta">{nice(p["date"])} · <a href="/blog/">{html.escape(p.get("category", "Guides"))}</a></div>
<h1 class="tw-h1">{html.escape(p["title"])}</h1><p class="tw-intro">{html.escape(p["description"])}</p></div>
<article class="tw-post">{p["body"]}<p><a class="tw-cta" href="/">Browse templates</a></p></article></div>'''
    open(f'blog/{p["slug"]}.html', 'w', encoding='utf-8').write(page(p['title'], p['description'], f'/blog/{p["slug"]}', body))

cards = ''.join(f'<a href="/blog/{p["slug"]}">{cover(p)}<span class="tw-cat">{html.escape(p.get("category", "Guides"))}</span><strong>{html.escape(p["title"])}</strong><span class="tw-meta">{nice(p["date"])}</span></a>' for p in posts)
open('blog/index.html', 'w', encoding='utf-8').write(page('News', 'News and story video guides from TemplateWing.', '/blog/',
    f'<div><h1 class="tw-h1" style="text-align:center;margin:0 auto 48px">News</h1><div class="tw-list">{cards}</div></div>'))

sm = open('sitemap.xml', encoding='utf-8').read()
sm = re.sub(r'[ \t]*<url><loc>[^<]*/blog/.*?</url>\n', '', sm)
urls = ['/blog/'] + [f'/blog/{p["slug"]}' for p in posts]
new = ''.join(f'  <url><loc>{SITE}{u}</loc></url>\n' for u in urls)
open('sitemap.xml', 'w', encoding='utf-8').write(sm.replace('</urlset>', new + '</urlset>'))
print('built', len(posts), 'posts')
