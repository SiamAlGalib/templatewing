import json, os, base64, subprocess
os.makedirs('templates/thumbs', exist_ok=True)
os.makedirs('templates/previews', exist_ok=True)
meta = {}
extra = json.load(open('templates/categories.json', encoding='utf-8'))['extra']
for f in json.load(open('templates/index.json', encoding='utf-8')):
    path = 'templates/' + f
    if not os.path.exists(path): continue
    t = json.load(open(path, encoding='utf-8'))
    n = f[:-5]
    thumb = f'templates/thumbs/{n}.webp'
    video = f'templates/{n}.mp4'
    preview = f'templates/previews/{n}.mp4'
    if os.path.exists(video):
        if not os.path.exists(thumb):
            subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-y','-ss','1','-i',video,'-frames:v','1','-vf','scale=720:-2:flags=lanczos','-quality','88',thumb])
        if not os.path.exists(preview):
            subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-y','-i',video,'-an','-vf','scale=720:-2:flags=lanczos,fps=30','-c:v','libx264','-preset','veryslow','-crf','23','-pix_fmt','yuv420p','-movflags','+faststart',preview])
    src = t.get('thumb','')
    if not os.path.exists(thumb) and src.startswith('data:image') and ';base64,' in src:
        open('/tmp/thumb','wb').write(base64.b64decode(src.split(',',1)[1]))
        subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-y','-i','/tmp/thumb','-vf','scale=540:-2',thumb])
    meta[f] = {'name': t.get('name', n), 'cat': t.get('cat', ''), 'thumb': thumb if os.path.exists(thumb) else src}
    meta[f]['cats'] = [meta[f]['cat']] + extra.get(f, [])
json.dump(meta, open('templates/meta.json','w',encoding='utf-8'))
print('templates listed:', len(meta))
