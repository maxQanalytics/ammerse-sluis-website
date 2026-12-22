"""Run before each commit. Puts the three newest news items on the homepage and stamps css/js links with a
content hash, so browsers never mix old and new files."""
import glob, hashlib, re

def stamp(m):
    digest = hashlib.sha256(open('docs/' + m[2], 'rb').read()).hexdigest()[:8]
    return f'{m[1]}"{m[2]}?v={digest}"'

def latest_news():
    news = open('docs/nieuws.html').read()
    out = ''
    for article in re.findall(r'<article.*?</article>', news, re.S)[:3]:
        time, title, text = (re.search(p, article, re.S)[0] for p in (r'<time.*?</time>', r'<h3>.*?</h3>', r'<p>.*?</p>'))
        out += f'<article>\n{time}\n{title}\n{text}\n</article>\n'
    home = open('docs/index.html').read()
    new = re.sub(r'(<!-- laatste nieuws.*?-->\n).*?(<!-- einde)', lambda m: m[1] + out + m[2], home, flags=re.S)
    open('docs/index.html', 'w').write(new)

latest_news()
for f in glob.glob('docs/*.html'):
    old = open(f).read()
    new = re.sub(r'((?:href|src)=)"([\w-]+\.(?:css|js))(?:\?v=\w+)?"', stamp, old)
    if new != old:
        open(f, 'w').write(new)
        print('updated', f)
