from html.parser import HTMLParser
from pathlib import Path
import sys, json, re
from urllib.parse import urlsplit
root = Path(sys.argv[1] if len(sys.argv)>1 else Path(__file__).resolve().parents[1])
class Site(HTMLParser):
    refs, ids, anchors, audio, images = [], [], [], [], []
    def handle_starttag(self, name, attrs):
        attrs = dict(attrs)
        if 'id' in attrs: self.ids.append(attrs['id'])
        if name == 'audio': self.audio.append(attrs)
        if name == 'img': self.images.append(attrs)
        for k in ('src', 'href'):
            ref = attrs.get(k, '')
            if not ref or urlsplit(ref).scheme: continue
            if ref.startswith('#'): self.anchors.append(ref[1:])
            else: self.refs.append(ref)
markup = (root/'index.html').read_text(encoding='utf-8')
s = Site(); s.feed(markup)
gallery = re.search(r'<section[^>]*id="gallery".*?</section>', markup, re.S)[0]
about = re.search(r'<section[^>]*id="about".*?</section>', markup, re.S)[0]
scene_count = gallery.count('data-lightbox="scenes"')
assert scene_count == 6, 'Expected six curated scenery images'
assert all(item == 'scenes' for item in re.findall(r'data-lightbox="([^"]+)"', gallery))
assert 'data-filter' not in gallery and 'assets/vita-' not in gallery
assert about.count('data-lightbox="vita"') == 4, 'Keep all Vita captures in the port section'
assert markup.count('class="chapter-art"') == 3, 'Each chapter gets its own original art'
assert 'id="moon-dust"' in markup and 'src="atmosphere.js"' in markup
assert len(s.ids) == len(set(s.ids)), 'Duplicate IDs'
assert set(s.anchors) <= set(s.ids), 'Unresolved anchors'
assert all((root/ref).exists() for ref in s.refs), [ref for ref in s.refs if not (root/ref).exists()]
assert len(s.audio) == 1 and 'loop' in s.audio[0] and 'muted' not in s.audio[0]
assert len(s.images) >= 14 and all(image.get('alt') is not None for image in s.images)
manifest = root/'assets/provenance.json'
if manifest.exists():
    data = json.loads(manifest.read_text(encoding='utf-8'))
    assert all((root/'assets'/item['file']).is_file() for item in data)
print(f'OK: {len(s.images)} images, {len(s.ids)} unique IDs, {len(s.refs)} local references, looping BGM')
