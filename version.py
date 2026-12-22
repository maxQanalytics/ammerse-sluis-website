"""Run before each commit. Builds the lending items, news and photos from data/*.json, puts the three
newest news items on the homepage and stamps css/js links with a content hash, so browsers
never mix old and new files."""
import glob, hashlib, html, json, re

MONTHS = 'januari februari maart april mei juni juli augustus september oktober november december'.split()

def text(value):
    return html.escape(value, quote=False)

def attr(value):
    return html.escape(value).replace('&#x27;', "'")

def load(name):
    return json.load(open(f'data/{name}.json', encoding='utf-8'))

def fill(page, items):
    """Replace everything between the 'filled by version.py' comment and '<!-- einde -->'."""
    path = f'docs/{page}.html'
    old = open(path, encoding='utf-8').read()
    new, n = re.subn(r'(<!-- [^>]*filled by version\.py.*?-->\n).*?(<!-- einde)', lambda m: m[1] + ''.join(items) + m[2], old, flags=re.S)
    assert n == 1, f'{path}: markers not found'
    if new != old:
        open(path, 'w', encoding='utf-8').write(new)
        print('updated', path)

def jpeg_size(path):
    data = open(path, 'rb').read()
    assert data[:2] == b'\xff\xd8', f'{path} is not a jpg'
    i = 2
    while True:
        marker, length = data[i + 1], int.from_bytes(data[i + 2:i + 4], 'big')
        if 0xC0 <= marker <= 0xCF and marker not in (0xC4, 0xC8, 0xCC):
            return int.from_bytes(data[i + 7:i + 9], 'big'), int.from_bytes(data[i + 5:i + 7], 'big')
        i += 2 + length

def tags(names):
    return ' '.join(f'<span>{text(n)}</span>' for n in names)

def lending(item):
    photo = item['foto']
    width, height = jpeg_size('docs/img/' + photo['bestand'])
    crop = f' style="object-position:{attr(photo["uitsnede"])}"' if 'uitsnede' in photo else ''
    place = ' ' + text(item['adres']) if item.get('adres') else ''
    return f'''<article data-tags="{attr(', '.join(item['soorten']))}">
<img src="img/{attr(photo['bestand'])}" width="{width}" height="{height}"{crop} alt="{attr(photo['beschrijving'])}">
<div>
<h3>{text(item['naam'])}</h3>
<p>{text(item['omschrijving'])}</p>
<p class="tags">{tags(item['soorten'])}{place}</p>
</div>
</article>
'''

def day(date):
    year, month, number = date.split('-')
    return f'<time datetime="{date}">{int(number)} {MONTHS[int(month) - 1]} {year}</time>'

def photo(item):
    small = item['bestand'].replace('.jpg', '-klein.jpg')
    width, height = jpeg_size('docs/img/sfeer/' + small)
    assert jpeg_size('docs/img/sfeer/' + item['bestand'])
    lat, lon = item['plek']
    return f'''<figure data-lat="{lat}" data-lon="{lon}">
<img src="img/sfeer/{attr(small)}" data-large="img/sfeer/{attr(item['bestand'])}" width="{width}" height="{height}" alt="{attr(item['beschrijving'])}">
<figcaption><b>{text(item['titel'])}</b> {day(item['datum'])}</figcaption>
</figure>
'''

def news_core(item):
    return f'''{day(item['datum'])}
<h3>{text(item['titel'])}</h3>
<p>{text(item['tekst'])}</p>
'''

def news(item):
    # "voorbeeld": false = no hover window, for sites that cannot be shown inside another page
    links = ', '.join('<a {}href="{}">{}</a>'.format(
        'class="preview" ' if s.get('voorbeeld', True) else '', attr(s['link']), text(s['naam'])) for s in item['bronnen'])
    return f'''<article data-tags="{attr(', '.join(item['onderwerpen']))}">
{news_core(item)}<p class="tags">{tags(item['onderwerpen'])}</p>
<p class="src">Bron: {links}</p>
</article>
'''

def stamp(m):
    digest = hashlib.sha256(open('docs/' + m[2], 'rb').read()).hexdigest()[:8]
    return f'{m[1]}"{m[2]}?v={digest}"'

fill('uitlenen', map(lending, load('uitlenen')))
fill('beeld', map(photo, load('beeld')))
items = sorted(load('nieuws'), key=lambda item: item['datum'], reverse=True)
fill('nieuws', map(news, items))
fill('index', [f'<article>\n{news_core(item)}</article>\n' for item in items[:3]])

for f in glob.glob('docs/*.html'):
    old = open(f).read()
    new = re.sub(r'((?:href|src)=)"([\w-]+\.(?:css|js))(?:\?v=\w+)?"', stamp, old)
    if new != old:
        open(f, 'w').write(new)
        print('updated', f)
