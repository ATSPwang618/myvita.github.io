# 月姬 Classic · 作品展 03

独立地址 /myvita.github.io/oldtsik-vita/。站点根目录启动本地 HTTP 服务即可预览。使用公共 language.js，操作语言为中文和英文。首屏掌机下方可切换画面，画廊可放大，支持方向键和 Esc。

原图来源为 ATSPwang618/oldtsik-vita 的 docs/images。两张硬件图由维护者提供，手持图为合成示意。SHA-256 见 assets/provenance.json。截图为此前版本实机记录，原生版大部分场景约 60 FPS 来自维护者反馈。检查：python oldtsik-vita/doc/verify.py。

本页使用维护者指定的 game/audio/08.wav 全长转码版 assets/08.mp3，复用 ../tsik-vita/bgm.js 的有声循环逻辑。每次进入页面均尝试播放，浏览器拦截时第一次点击、轻触或按 Enter / 空格重试；手动暂停后不会被普通点击重新唤起。保留原始 WAV，不将游戏目录打包进站点。
