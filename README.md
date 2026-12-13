# 2026 F1 赛季纪念册 · The Season I Won’t Forget

[![License GPL v3](https://img.shields.io/badge/License-GPLv3-b83b3c.svg)](LICENSE)
[![GitHub Pages](https://img.shields.io/badge/在线体验-GitHub_Pages-456181.svg)](https://joydivisor.github.io/f1-2026/)
[![Pages deployment](https://github.com/Joydivisor/f1-2026/actions/workflows/pages/pages-build-deployment/badge.svg)](https://github.com/Joydivisor/f1-2026/actions/workflows/pages/pages-build-deployment)

从巴塞罗那的季前试车读到阿布扎比的最后一圈。这本 Formula 1 赛季纪念册按章回顾 **23 站正赛**，收录 **26 组活动相册与 151 张照片**，并附有赛车拆解、积分走势和车队无线电。

**[打开纪念册](https://joydivisor.github.io/f1-2026/)** · **[Joydivisor 个人主页](https://joydivisor.github.io/)** · **[English introduction](#english)** · **[反馈问题](https://github.com/Joydivisor/f1-2026/issues)**

> 纪念册依据 Roger Gong 整理的《2026 F1 Season Memory Book》Sequence Edition 制作。网页版本与原册署名见 [Contributor](index.html#collection/contributor)。

![初版 2026 F1 赛季纪念册首页，背景为夜间驶过亚斯码头赛道的 Red Bull 赛车](docs/season-preview.webp)

## 沿赛车线阅读

[打开目录](index.html#collection)可直达 23 站赛记、赛季故事、相册、工程、赛果和无线电。栏目在同一目录内切换，原册和逐页索引位于 **Story**。[从五盏红灯开始](index.html#start)可以重播开场，选定赛车后用滚轮、轻扫或方向键沿赛车线阅读。用 **Read this stop** 打开赛记，点图片则直接放大。阅读中随时点 **Exit to Collection**，之后从目录的 **Continue Reading** 回到浏览器中保存的位置。开场可跳过，系统开启减少动态效果时直接显示封面。

[原册 58 页](spreads.html#p1) · [赛车模型、作者与许可](assets/cars/CREDITS.md) · [阅读字体与许可](assets/fonts/sequence/)

## 可以怎样探索

- **按章回读赛季**。从三次季前测试开始，沿时间顺序浏览 23 个比赛周末的赛记、领奖台结果和照片。
- **动手看赛车**。Anatomy 有五项交互图解。可以拆开混合动力系统，也可以在全车模型上操作前后翼，看它们从 Corner Mode 切换到 Straight Mode。
- **慢放后翼翻转**。用滑杆逐段观察 Ferrari、Red Bull 和 McLaren 的 Macarena 翻翼示意，并翻阅原册的 14 张技术图版。
- **按比赛周末翻相册**。搜索分站或季前测试，打开大图后可用左右边缘的箭头或键盘方向键翻页。
- **查赛果与积分**。移动积分图的滑杆可以回看争冠走势，也可展开分站赛果和最终排名。
- **重听赛季里的声音**。Radio 为 23 站比赛各选了一段车队通话，配有现场原话和背景短评。前四站附官方 Radio Rewind 回顾，从加拿大站起可直接播放 19 段录音。
- **在原处查阅来源**。点击 Source，在站内查看相关照片、录音、赛报摘录或资料说明。关闭来源窗就能继续阅读，也可以在新窗口打开原文。

## 从这些时刻开始

| 入口 | 地址 |
| --- | --- |
| 巴塞罗那季前试车 | [赛季开篇](https://joydivisor.github.io/f1-2026/season.html#winter) · [冬测相册](https://joydivisor.github.io/f1-2026/#collection/album/album-t01) |
| 前后翼联动与翻转 | [全车 Straight Mode](https://joydivisor.github.io/f1-2026/#collection/engineering) · [Macarena Effect](https://joydivisor.github.io/f1-2026/#collection/engineering/macarena) |
| 墨西哥城大奖赛 | [分站赛记](https://joydivisor.github.io/f1-2026/season.html#round-19) · [分站相册](https://joydivisor.github.io/f1-2026/#collection/album/album-r19) |
| 阿布扎比收官战 | [收官赛记](https://joydivisor.github.io/f1-2026/season.html#round-23) · [收官相册](https://joydivisor.github.io/f1-2026/#collection/album/album-r23) |
| 赛季档案 | [积分与赛果](https://joydivisor.github.io/f1-2026/#collection/results) · [车队无线电](https://joydivisor.github.io/f1-2026/#collection/radio) |

## 本地运行

纯静态网页，使用 HTML、CSS 和 JavaScript。下载后可以直接打开 [index.html](index.html)，也可以在仓库根目录启动本地预览。

```sh
git clone https://github.com/Joydivisor/f1-2026.git
cd f1-2026
python -m http.server 8000
```

启动后打开 [http://localhost:8000](http://localhost:8000)。

## 项目结构

```text
index.html                       纪念册封面、目录及栏目内容
line.js, line-score.js           赛车线、阅读位置与公共目录
season.html, legacy-section.js   旧版入口与分站链接
spreads.html, sequence.js        58 页原册
engineering.js                  工程图解与活动部件
collection.js, collection.css    栏目样式、相册和积分图交互
radio.js                         分站无线电选段、解读与播放器
source.js, source.css            站内来源预览和返回位置
brand.css                       全站 Season Memory 标识
icons.css, photo-viewer.js        共用图标与照片预览
assets/                          照片、技术图版、字体与标识
docs/season-preview.webp          README 封面预览
```

## 素材与资料来源

- **赛事和技术**资料来自 Formula 1 官方赛果、赛事报道和视频，以及 FIA、车队和厂商的技术说明。[站内资料来源](https://joydivisor.github.io/f1-2026/#collection/results/credits)
- **车队无线电**前四站的原话取自 Formula 1 官方赛报。其余 19 站按 [OpenF1](https://openf1.org/docs/#team-radio) 记录的 F1 Live Timing 文件名核对，播放器从 [F1Archive](https://f1archive.org/) 和 [TracingInsights](https://github.com/TracingInsights/2026) 读取录音。[分站通话](https://joydivisor.github.io/f1-2026/#collection/radio)
- **摄影**来源包括 Formula 1 和 Audi Revolut F1 Team 的媒体资料库。Radio 的比利时站照片来自 [XPB / The Race](https://www.the-race.com/formula-1/why-ferrari-escaped-with-fine-for-hamilton-pitstop-error/)，拉斯维加斯站照片来自 [PlanetF1](https://www.planetf1.com/news/red-bull-las-vegas-isack-hadjar-failure-admission)。相册和 Radio 的大图预览均可在 Source 查看对应出处。[相册](https://joydivisor.github.io/f1-2026/#collection/album)
- **字体**为 Tomorrow、Space Grotesk 与 IBM Plex Mono，许可文件随字体一同附上。[字体与许可](assets/fonts/)

## 部署

GitHub Pages 从 `main` 分支的仓库根目录发布。推送到 `main` 后，GitHub 的 Pages 工作流会更新网站。[部署记录](https://github.com/Joydivisor/f1-2026/actions/workflows/pages/pages-build-deployment)

## 开源与参与

本项目原创程序、界面与项目文档采用 **GNU General Public License v3.0 only（GPL-3.0-only）**。[完整许可证](LICENSE)

赛事照片、原始技术图版、品牌标识与字体的权利和使用条件以各自来源及许可为准。欢迎通过 GitHub 提交页面问题、赛事资料更正或素材署名补充。[反馈问题](https://github.com/Joydivisor/f1-2026/issues)

## English

**The Season I Won’t Forget** is a 2026 Formula 1 yearbook adapted from the Sequence Edition. It follows **23 Grands Prix** in six chapters, with **151 photos across 26 event albums**, a results archive and one team radio call from each race.

[Radio](index.html#collection/radio) pairs each call with a short account of the moment. The first four quotes come from Formula 1 race reports and include links to Radio Rewind. From Montréal onwards, 19 recordings play in the reader via [F1Archive](https://f1archive.org/) and [TracingInsights](https://github.com/TracingInsights/2026). The Source window brings up the related media, extracts and credits without losing your place.

In Anatomy, switch a full car between Corner Mode and Straight Mode, scrub the Macarena rear-wing flip, or explore the hybrid power unit and wing assemblies. The site runs as static HTML, CSS and JavaScript. For local preview, open `index.html` or run `python -m http.server 8000` from the repository root.

Original software, interface and project documentation are licensed under **GPL-3.0-only**. Third-party materials retain their respective rights and terms. [Read the yearbook](https://joydivisor.github.io/f1-2026/) · [Source notes](https://joydivisor.github.io/f1-2026/#collection/results/credits) · [License](LICENSE)

Copyright © 2026 Joydivisor.

## Racing line edition credits

The small photographic impressions on the racing line use the credited photographs already in the [season album](index.html#collection/album). The Melbourne visor comes from Roger’s page 10. The Monaco balconies and street use Audi frames 10248 and 9187. The Silverstone portrait and Ferrari service detail use pages 20 and 21. The Zandvoort wheel and Monza braking board use Audi frames 15838 and 16909. The closing trophy comes from page 47. Each detail uses a cropped, single-colour treatment with a feathered edge.

Roger Gong created the original English *2026 F1 Season Memory Book — Sequence Edition*. Joydivisor adapted the book for the web. This reading edition builds on the six original commits through `73dc4e1388258a5b4501f6ab852ef3554a0d4188`. [Original web edition](https://joydivisor.github.io/f1-2026/) · [Upstream repository](https://github.com/Joydivisor/f1-2026)

- Race classifications, photographs and radio references are credited in the [archive](index.html#collection/results/credits), [photo album](index.html#collection/album) and [broadcast index](index.html#collection/radio). Photography includes material from Formula 1, Audi Revolut F1 Team, [XPB / The Race](https://www.the-race.com/formula-1/why-ferrari-escaped-with-fine-for-hamilton-pitstop-error/) and [PlanetF1](https://www.planetf1.com/news/red-bull-las-vegas-isack-hadjar-failure-admission). Each enlarged photograph retains its source link.
- The [engineering notebook](index.html#collection/engineering) pairs observational drawings and schematics with their reference images and sources. The interactive models are interpretive illustrations.
- Tomorrow, Space Grotesk and IBM Plex Mono are bundled with their [font licenses](assets/fonts/). The responsive edition also bundles OFL-licensed subsets of Orbitron, Titillium Web, Noto Serif Display and Caveat. The racing-line edition uses the book’s original static Orbitron (800) and Caveat (500) outlines. These Latin web subsets are named Memory Book Display and Memory Book Hand, respectively. Cover lettering comes directly from the first print plate. Their licenses are in [the sequence font directory](assets/fonts/sequence/).
- Original software, interface and documentation are licensed under [GPL-3.0-only](LICENSE). Photographs, original notebook plates, brand marks and fonts retain their respective rights and terms.

Original website copyright © 2026 Joydivisor.

[Route car designs and licences](assets/cars/CREDITS.md)

### The closing lap

The continuous reading line follows the clockwise Silverstone GP layout. Its schematic timing gate lies on Hamilton Straight between Club and Abbey. The final pullback uses the same projected centreline and car as the close-up reading view. The sequence preserves the illustrated book's chronology.

Geometry adapted from [Tomislav Bacinger’s Silverstone GeoJSON](https://github.com/bacinger/f1-circuits/blob/fda4a2f74728fa033c81ba8d3b628966a4a095d2/circuits/gb-1948.geojson), under the [MIT licence](assets/circuit/LICENSE.txt). Coordinates are projected onto a local east/north plane, reordered at the modern pit straight, and rounded slightly at survey vertices for the camera. This is a circuit diagram, not recorded racing telemetry. [Circuit statistics](https://www.formula1.com/en/latest/article/circuit-guide-everything-you-need-to-know-about-silverstone-2026.5Sl0O8g393enBWVIkjRzOr) · [British GP classification](https://www.formula1.com/en/results/2026/races/1289/united-kingdom/race-result).
