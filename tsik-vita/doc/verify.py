from html.parser import HTMLParser
from pathlib import Path
import sys, json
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
s = Site(); s.feed((root/'index.html').read_text(encoding='utf-8'))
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
