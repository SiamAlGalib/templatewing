"""Run:  py blog-setup/build_blog.py   (builds /blog from the files in blog-setup/posts/)"""
import re, glob, os, html, datetime, json
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SITE = 'https://www.templatewing.com'
src = open('instagram-story-templates.html', encoding='utf-8').read()

styles = ''.join(re.findall(r'<style.*?</style>', src, re.S))
extra = '<style>.tw-news{max-width:720px;margin:auto}.tw-news header{text-align:center;margin:24px 0 48px}.tw-meta{font-size:14px;color:#64748b}.tw-news .tw-h1{margin:16px auto}.tw-post{line-height:1.8;font-size:18px;color:#1f2937}.tw-post h2{margin-top:44px;letter-spacing:-.02em}.tw-post a{color:inherit;text-decoration:underline}.tw-post a.tw-cta{color:#fff;text-decoration:none}.tw-list a{display:block;border-top:1px solid #e5e7eb;padding:28px 0;text-decoration:none}.tw-list strong{font-size:24px;letter-spacing:-.02em}.tw-list p{color:#475569;margin:8px 0 0}</style>'

def nice(d):
    d = datetime.date.fromisoformat(d)
    return f'{d:%B} {d.day}, {d.year}'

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
    body = f'''<script type="application/ld+json">{ld}</script><div class="tw-news"><header>
<div class="tw-meta">{nice(p["date"])} · <a href="/blog/">{html.escape(p.get("category", "Guides"))}</a></div>
<h1 class="tw-h1">{html.escape(p["title"])}</h1><p class="tw-intro">{html.escape(p["description"])}</p></header>
<article class="tw-post">{p["body"]}<p><a class="tw-cta" href="/">Browse templates</a></p></article></div>'''
    open(f'blog/{p["slug"]}.html', 'w', encoding='utf-8').write(page(p['title'], p['description'], f'/blog/{p["slug"]}', body))

cards = ''.join(f'<a href="/blog/{p["slug"]}"><span class="tw-meta">{nice(p["date"])} · {html.escape(p.get("category", "Guides"))}</span><br><strong>{html.escape(p["title"])}</strong><p>{html.escape(p["description"])}</p></a>' for p in posts)
open('blog/index.html', 'w', encoding='utf-8').write(page('News', 'News and story video guides from TemplateWing.', '/blog/',
    f'<div class="tw-news"><header><h1 class="tw-h1">News</h1></header><div class="tw-list">{cards}</div></div>'))

sm = open('sitemap.xml', encoding='utf-8').read()
sm = re.sub(r'[ \t]*<url><loc>[^<]*/blog/.*?</url>\n', '', sm)
urls = ['/blog/'] + [f'/blog/{p["slug"]}' for p in posts]
new = ''.join(f'  <url><loc>{SITE}{u}</loc></url>\n' for u in urls)
open('sitemap.xml', 'w', encoding='utf-8').write(sm.replace('</urlset>', new + '</urlset>'))
print('built', len(posts), 'posts')
