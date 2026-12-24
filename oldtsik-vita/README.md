# 月姬 Classic · 作品展 03

独立地址 /myvita.github.io/oldtsik-vita/。站点根目录启动本地 HTTP 服务即可预览。使用公共 language.js，操作语言为中文和英文。首屏可切换三幅场景，经典翻新章节的掌机下方可切换画面，画廊可放大，支持方向键和 Esc。

原图来源为 ATSPwang618/oldtsik-vita 的 docs/images。两张硬件图由维护者提供，手持图为合成示意。SHA-256 见 assets/provenance.json。截图为此前版本实机记录，原生版大部分场景约 60 FPS 来自维护者反馈。检查：python oldtsik-vita/doc/verify.py。

本页使用维护者指定的 game/audio/08.wav 全长转码版 assets/08.mp3，复用 ../tsik-vita/bgm.js 的有声循环逻辑。每次进入页面均尝试播放，浏览器拦截时第一次点击、轻触或按 Enter / 空格重试；手动暂停后不会被普通点击重新唤起。保留原始 WAV，不将游戏目录打包进站点。


## 展览结构与来源

页面直接引用 ../mofa-vita/styles.css 的导航、全幅首屏、标题菜单、章节排版、音乐与动效控制，Classic 细节单独维护。motion.js 基于同站魔夜版扩展：分层月尘、星芒、流星和原作云层。动效遵循系统减少动态偏好，离屏和后台暂停画布。背景原画与来源哈希见 assets/provenance.json。

七组图文介绍区分上游内容与移植实现。以项目资料为准，实机帧率是维护者反馈，不是全流程性能保证。

- [动态标题与月蚀](https://github.com/ATSPwang618/oldtsik-vita/blob/main/docs/vita-title-video.md)
- [中文基准、488 个正文标签和 144 组选项](https://github.com/ATSPwang618/oldtsik-vita/blob/main/docs/story-localization.md)
- [分页、物语图谱、触屏回退、画廊分组和音频存档](https://github.com/ATSPwang618/oldtsik-vita/blob/main/docs/compatibility.md)
