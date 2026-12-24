from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import sys
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[2]
class Check(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=[]; self.refs=[]; self.cards=[]; self.images=[]
    def handle_starttag(self,tag,attrs):
        d=dict(attrs)
        if 'id' in d:self.ids.append(d['id'])
        if 'data-photo' in d:self.images.append(d['href'])
        if 'featured' in d.get('class','').split():self.cards.append(d['href'])
        if tag=='img':assert 'alt' in d
        for k in ('src','href'):
            if k in d and not urlsplit(d[k]).scheme:self.refs.append(d[k])
for base in [root,root/'oldtsik-vita']:
    c=Check();s=(base/'index.html').read_text(encoding='utf-8');c.feed(s)
    assert len(set(c.ids))==len(c.ids)
    for ref in c.refs:
        if ref.startswith('#'):assert ref[1:] in c.ids,ref
        else:assert (base/urlsplit(ref).path).exists(),ref
    if base==root:assert c.cards==['mofa-vita/','tsik-vita/','oldtsik-vita/'],c.cards
    else:
        assert {'about','gallery','install'}<=set(c.ids)
        assert len(c.images)==len(set(c.images))==10
        assert '大部分场景约 60 FPS' in s and 'Tsukihime-classic.pak' in s
        assert {'../language.js','i18n.js','site.js'} <= {urlsplit(ref).path for ref in c.refs}
print('PASS: 3 shelf entries, Classic sections, 10 captures, relative links, installation and performance wording')

# The Classic page has one player, isolated from the Remake and homepage tracks.
class Music(HTMLParser):
    def __init__(self):
        super().__init__(); self.tracks=[]; self.controls=[]; self.controllers=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='audio':self.tracks.append(a)
        if tag=='button' and 'music-toggle' in a.get('class','').split():self.controls.append(a)
        if tag=='script' and urlsplit(a.get('src','')).path.endswith('/bgm.js'):self.controllers.append(a)
m=Music();m.feed((root/'oldtsik-vita/index.html').read_text(encoding='utf-8'))
assert len(m.tracks)==len(m.controls)==len(m.controllers)==1, 'Missing Classic music player or controller'
track=m.tracks[0]
assert track.get('id')=='bgm' and track.get('src')=='assets/08.mp3'
assert 'loop' in track and 'muted' not in track
assert (root/'oldtsik-vita'/track['src']).stat().st_size>10000
print('PASS: Classic uses only looping audio/08, with its own control')
