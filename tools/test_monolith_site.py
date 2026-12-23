"""Smoke check for the independent, deliberately marketing-only Monolith site."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import re

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / 'monolith'
PUBLIC = {'index.html', 'product.html', 'download.html'}
assert {p.name for p in BASE.glob('*.html')} == PUBLIC
assert not (BASE / 'seller.json').exists()
class Links(HTMLParser):
    def __init__(self): super().__init__(); self.links=[]
    def handle_starttag(self,tag,attrs):
        self.links += [(k,v) for k,v in attrs if k in ('href','src','poster') and v]

for path in sorted(BASE.glob('*.html')):
    text=path.read_text(encoding='utf-8')
    assert not re.search(r'\{\{(?:SELLER|VAT|RECEIPT)',text), path
    assert 'SUPA_ANON' not in text and 'STATS_SAMPLE' not in text, path
    assert 'https://monolithapp.github.io/' not in text, path
    assert 'https://pobubnim.ru/monolith/' in text, path
    parser=Links(); parser.feed(text)
    for key,value in parser.links:
        url=urlsplit(value)
        if url.scheme or url.netloc or not url.path: continue
        target=(ROOT / url.path.lstrip('/')) if url.path.startswith('/') else (path.parent/url.path)
        if target.is_dir():target=target/'index.html'
        assert target.exists(), (path, key, value)
    for ref in re.findall(r"url\(['\"]?(assets/[^)'\"\s]+)",text):
        assert (BASE/ref).is_file(), (path,ref)
landing=(ROOT/'instrumenty/monolit-crm-dlya-videoprodakshena.html').read_text(encoding='utf-8')
assert 'href="/monolith/"' in landing and '#download' in landing
assert 'Не входит в установщик 1.4.36' in landing
page=(BASE/'download.html').read_text(encoding='utf-8')
for artifact in ['windows/MONOLITH_Setup_1.4.36.exe','android/MONOLITH_1.4.36_arm64.apk']:
    assert 'https://jkdrnaagjplpyhlsmxii.supabase.co/storage/v1/object/public/releases/'+artifact in page
assert "var METRIKA_ID = '';" in (BASE/'metrika.js').read_text(encoding='utf-8')
print('Monolith marketing-only smoke passed: 3 pages, no private/legal placeholders, local links and release URLs')
