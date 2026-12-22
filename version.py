"""Stamp css/js links in docs/*.html with a content hash, so browsers never mix old and new files. Run before each commit."""
import glob, hashlib, re

def stamp(m):
    digest = hashlib.sha256(open('docs/' + m[2], 'rb').read()).hexdigest()[:8]
    return f'{m[1]}"{m[2]}?v={digest}"'

for f in glob.glob('docs/*.html'):
    old = open(f).read()
    new = re.sub(r'((?:href|src)=)"([\w-]+\.(?:css|js))(?:\?v=\w+)?"', stamp, old)
    if new != old:
        open(f, 'w').write(new)
        print('updated', f)
