# Downloads the two OFL fonts as small woff2 files with exactly the characters the site writes.
# Run it after adding a language:  python3 site/tools/fonts.py
import re, urllib.parse, urllib.request, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
out = root / 'site/public/fonts'
texts = [f for folder in ('locales', 'guides') for f in (root / folder).rglob('*') if f.suffix in ('.json', '.md')]
written = {c for f in texts for c in f.read_text() if c.isprintable() and ord(c) < 0x10000}
chars = ''.join(sorted(written | {chr(c) for c in [*range(32, 127), *range(160, 256)]} | set('ĞğİıŞşŒœ–—‘’‚“”„•…‹›€₺←↑→↓↗−×≈≤≥✓✕★●')))
UA = 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36'
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': UA})).read()
for name, family in [('display', 'Bricolage+Grotesque:opsz,wght@96,800'), ('sans', 'Inter:wght@400..600')]:
    css = get(f'https://fonts.googleapis.com/css2?family={family}&display=swap&text={urllib.parse.quote(chars)}').decode()
    url = re.findall(r'url\((https:[^)]+)\)', css)[0]
    (out / f'{name}.woff2').write_bytes(get(url))
for name, repo in [('display', 'bricolagegrotesque'), ('sans', 'inter')]:
    (out / f'OFL-{name}.txt').write_bytes(get(f'https://raw.githubusercontent.com/google/fonts/main/ofl/{repo}/OFL.txt'))
