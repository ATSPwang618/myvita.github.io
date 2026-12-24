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

# Classic shares MOFA's page structure while keeping its own artwork and audio.
assert '2000 年经典版的现代化翻新' in s
assert s.count('data-scene=') == 3 and 'class="atmosphere"' in s
assert s.count('data-topic=') >= 7 and 'id="features"' in s
assert all(x in s for x in ['54 个节点','144 组','186 幅','月蚀','AvPlayer','GXM','Hawkwin'])
assert 'class="motion-toggle"' in s and 'class="mobile-nav"' in s
assert 'mofa-vita/assets/' not in s
print('PASS: Classic scenes, particles, motion control and detailed feature chapters')

assert s.count('<main ') == s.count('</main>') == 1
assert s.count('<body') == s.count('</body>') == 1
assert s.count('class="feature-card"') == s.count('aria-controls="feature-') == 7
assert '../mofa-vita/styles.css' in c.refs
assert 'class="classic-box"' in s and 'class="device-scene device"' in s
assert 'class="prev"' in s and 'class="next"' in s
assert 'A piece of blue glass moon' not in s
for image in ('mist','manor','school','rail','estate','lunar-sky','eclipse'):
    assert (root/'oldtsik-vita/assets'/(image+'.webp')).is_file(),image
print('PASS: MOFA theme, unique document wrapper, all seven selectors, viewer and key art')

# Keep the single effects layer outside the hero's clipped stacking context.
assert s.count('<canvas class="atmosphere"') == 1
assert s.index('<body>') < s.index('<canvas class="atmosphere"') < s.index('<main '), 'Particle layer must cover every chapter'
assert 'aria-hidden="true"' in s.split('<canvas ',1)[1].split('>',1)[0]
assert 'motion.js' in {urlsplit(ref).path for ref in c.refs}
print('PASS: site-wide decorative canvas, one controller and no duplicate layer')

# Test the released catalogs rather than a particular JS implementation.
import json
catalogs=(root/'oldtsik-vita/i18n.js').read_text(encoding='utf-8')
en,ja=[json.loads(part.split('=',1)[1].strip().rstrip(';')) for part in catalogs.strip().split('window.') if part.strip()]
assert en.keys()==ja.keys() and all(ja[k] and ja[k]!=en[k] for k in en), 'Incomplete Japanese catalog'
assert ja['月姬']=='月姫' and 'VPK' in ja['前往 Releases 下载 VPK ↗']
assert all(ja[key] for key in ['开启页面动效','暂停页面动效','关闭导航','单曲循环','上一张','下一张'])
assert 'ja_JP' in (root/'language.js').read_text(encoding='utf-8')
print('PASS: matching English/Japanese catalogs with translated controls')
