# 只給預覽用：把建好的網站裡的 /jl-research-hub/ 絕對連結改成相對連結。用法：python3 scripts/relativize-preview.py dist
# Rewrite absolute /jl-research-hub/ links in a built site to relative ones with explicit index.html
import os, re, sys
root = sys.argv[1]
BASE = '/jl-research-hub/'
for d, _, files in os.walk(root):
    for f in files:
        if not f.endswith('.html'): continue
        p = os.path.join(d, f)
        rel = os.path.relpath(root, d)
        prefix = '' if rel == '.' else rel + '/'
        s = open(p, encoding='utf-8').read()
        if BASE not in s: continue
        def fix(m):
            q, path, frag = m.group(1), m.group(2), m.group(3) or ''
            if path == '' or path.endswith('/'): path += 'index.html'
            return f'{q}{prefix}{path}{frag}{q}'
        s = re.sub(r'(["\'])' + re.escape(BASE) + r'([^"\'#\s<>]*)(#[^"\']*)?\1', fix, s)
        s = s.replace('tags/AXIS/VALUE/index.html', 'tags/AXIS/VALUE/index.html')
        open(p, 'w', encoding='utf-8').write(s)
