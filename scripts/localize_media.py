"""Copy every Framer-hosted image and video into assets/media/ and point the pages at the local copies,
so the site no longer depends on the old Framer site. Safe to run again: it only touches Framer links."""
import os, re, pathlib, urllib.request
ROOT = pathlib.Path(__file__).resolve().parent.parent
MEDIA = ROOT / 'assets' / 'media'
PAT = re.compile(r'https://framerusercontent\.com/(?:images|assets)/([A-Za-z0-9]+\.(?:png|jpe?g|webp|gif|mp4))(?:\?[^"\'\s)]*)?')
MEDIA.mkdir(parents=True, exist_ok=True)
# Hero assets exported from the Figma self-intro slide (links expire a week after Dec 8 2026; fetched once, then kept in the repo)
FIGMA = 'https://www.figma.com/api/mcp/asset/694e370b-c290-4cd5-98aa-e813b15e6d77/'
EXTRA = {'assets/hero/photo.png': FIGMA + '78e94.png', 'assets/hero/polygon3.svg': FIGMA + '7936b.svg',
         'assets/hero/vector1.svg': FIGMA + 'e1741.svg', 'assets/hero/vector2.svg': FIGMA + 'be05c.svg'}
for rel_path, url in EXTRA.items():
    dest = ROOT / rel_path
    if dest.exists() and dest.stat().st_size > 0: continue
    dest.parent.mkdir(parents=True, exist_ok=True)
    print('downloading', url)
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=60) as r: dest.write_bytes(r.read())
changed = 0
for page in ROOT.rglob('*.html'):
    if '.git' in page.parts: continue
    text = page.read_text(encoding='utf-8')
    names = set(PAT.findall(text))
    if not names: continue
    for name in names:
        dest = MEDIA / name
        if not dest.exists():
            kind = 'assets' if name.endswith('.mp4') else 'images'
            url = f'https://framerusercontent.com/{kind}/{name}'
            print('downloading', url)
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=60) as r: dest.write_bytes(r.read())
    rel = os.path.relpath(MEDIA, page.parent).replace(os.sep, '/')
    page.write_text(PAT.sub(lambda m: f'{rel}/{m.group(1)}', text), encoding='utf-8')
    changed += 1
print(f'updated {changed} page(s)')
