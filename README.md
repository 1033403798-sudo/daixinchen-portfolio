# 代欣辰 · 作品集

单页作品集网站：AI 音频质量检测系统、评测备注助手「听听」、三首 AI 音乐、两部 AI 短片。

- 纯静态网站，入口 `index.html`，无需构建。
- 首屏宇航员交互 → 滚动穿过头盔 → 四个作品章节。

## 部署到 Render

1. 在 Render 选择 **New → Static Site**，连接本仓库。
2. Build Command 留空或填 `echo ok`，Publish Directory 填 `.`。
3. 或者直接用仓库里的 `render.yaml`（New → Blueprint）。

## 修改内容

`one.src.html` 是源文件，修改后运行 `python3 build.py` 重新生成 `index.html`。

## 开源组件

- [Lenis](https://github.com/darkroomengineering/lenis)（MIT）平滑滚动
- [GSAP / ScrollTrigger](https://github.com/greensock/GSAP) 滚动动画
- [three.js](https://github.com/mrdoob/three.js)（MIT）3D 声场与分镜长廊
- [medium-zoom](https://github.com/francoischalifour/medium-zoom)（MIT）、[vanilla-tilt.js](https://github.com/micku7zu/vanilla-tilt.js)（MIT）
- 声场球改编自 andyanalog/3d-music-player（MIT），分镜长廊改编自 dgreenheck/threejs-image-gallery（MIT）
