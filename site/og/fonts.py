# Downloads the two OFL fonts as small woff2 files with exactly the characters the site writes.
import re, urllib.parse, urllib.request, pathlib
out = pathlib.Path(__file__).resolve().parent.parent / 'fonts'
chars = ''.join(chr(c) for c in [*range(32, 127), *range(160, 256)]) + 'ĞğİıŞşŒœ–—‘’‚“”„•…‹›€₺←↑→↓↗−×≈≤≥✓✕★●'
UA = 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36'
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': UA})).read()
for name, family in [('display', 'Bricolage+Grotesque:opsz,wght@96,800'), ('sans', 'Inter:wght@400..600')]:
    css = get(f'https://fonts.googleapis.com/css2?family={family}&display=swap&text={urllib.parse.quote(chars)}').decode()
    url = re.findall(r'url\((https:[^)]+)\)', css)[0]
    (out / f'{name}.woff2').write_bytes(get(url))
for name, repo in [('display', 'bricolagegrotesque'), ('sans', 'inter')]:
    (out / f'OFL-{name}.txt').write_bytes(get(f'https://raw.githubusercontent.com/google/fonts/main/ofl/{repo}/OFL.txt'))
