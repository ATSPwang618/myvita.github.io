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
        assert {'../language.js','i18n.js','site.js'}<=set(c.refs)
print('PASS: 3 shelf entries, Classic sections, 10 captures, relative links, installation and performance wording')
