from html.parser import HTMLParser
from pathlib import Path
import sys, json, re
from urllib.parse import urlsplit
root = Path(sys.argv[1] if len(sys.argv)>1 else Path(__file__).resolve().parents[1])
class Site(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs, self.ids, self.anchors, self.audio, self.images = [], [], [], [], []
    def handle_starttag(self, name, attrs):
        attrs = dict(attrs)
        if 'id' in attrs: self.ids.append(attrs['id'])
        if name == 'audio': self.audio.append(attrs)
        if name == 'img': self.images.append(attrs)
        for k in ('src', 'href'):
            ref = attrs.get(k, '')
            if not ref or urlsplit(ref).scheme: continue
            if ref.startswith('#'): self.anchors.append(ref[1:])
            else: self.refs.append(urlsplit(ref).path)
markup = (root/'index.html').read_text(encoding='utf-8')
s = Site(); s.feed(markup)
header = re.search(r'<header class="site-header".*?</header>', markup, re.S)[0]
assert re.search(r'class="brand" href="#top".*?<span>月姬 重制版</span>', header, re.S)
assert re.findall(r'<a href="(#[^"]+)">([^<]+)</a>', header) == [
    ('#about', 'Vita 实机'), ('#gallery', '画廊'), ('#install', '如何安装')
]
style = (root/'styles.css').read_text(encoding='utf-8')
assert 'class="hero-sweep"' in markup and '@keyframes hero-glass-sweep' in style
assert 'data-reel-paused' in style and 'prefers-reduced-motion:reduce' in style

hero = re.search(r'<section class="hero".*?</section>', markup, re.S)[0]
reel = re.findall(r'<img class="hero-shot[^"]*" src="(assets/hero-battle-[^"]+\.webp)"', hero)
assert len(reel) == len(set(reel)) == 3, 'Hero must have three distinct battle CGs'
assert 'hero-character' not in hero and 'arcu.webp' not in hero
assert re.findall(r'<a[^>]*href="([^"]+)"', hero) == ['#about'], 'Hero must have only one project CTA'
assert '浏览项目' in hero and '获取 VPK' not in hero and '浏览画廊' not in hero
assert 'https://github.com/ATSPwang618/tsik-vita/releases/latest' in markup[markup.index('id="install"'):]

gallery = re.search(r'<section[^>]*id="gallery".*?</section>', markup, re.S)[0]
about = re.search(r'<section[^>]*id="about".*?</section>', markup, re.S)[0]
scene_count = gallery.count('data-lightbox="scenes"')
assert scene_count == 6, 'Expected six curated scenery images'
assert all(item == 'scenes' for item in re.findall(r'data-lightbox="([^"]+)"', gallery))
assert 'data-filter' not in gallery and 'assets/vita-' not in gallery
assert about.count('data-lightbox="vita"') == 6, 'Keep all six Vita captures in the port section'
for label in ('Vita 标题画面', '游戏内 CG 画廊', '简体中文旁白', '简体中文对白', 'LiveArea 启动页', '主界面气泡'):
    assert label in about, label
assert markup.count('class="chapter-art"') == 3, 'Each chapter gets its own original art'
assert 'id="moon-dust"' in markup and 'atmosphere.js' in s.refs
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

# Both routes must use the same shipped audio file and playback controller.
hub = Site()
if (root.parent/'index.html').is_file():
    hub.feed((root.parent/'index.html').read_text(encoding='utf-8'))
    assert len(hub.audio) == 1, 'Expected one homepage audio player'
    player = hub.audio[0]
    assert player['src'] == 'tsik-vita/assets/title-tsk.mp3'
    assert 'loop' in player and 'muted' not in player
    assert 'tsik-vita/bgm.js' in hub.refs and 'bgm.js' in s.refs
    assert (root.parent/player['src']).samefile(root/s.audio[0]['src'])
    print('OK: homepage and project share one looping MP3 and playback script')
