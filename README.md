# China Unfolds

一个 Vite 静态站点，所有语言共用页面组件、景点 ID、收藏和行程。语言切换保留当前路径、查询参数和锚点。

## 语言选择

只有访问根路径 `/` 时才自动选择语言。Vercel 的 `middleware.js` 优先读取用户手动切换时保存的 `unfolds-lang` Cookie（有效期一年），然后按 [Vercel 提供的地区代码](https://vercel.com/docs/headers/request-headers#x-vercel-ip-country) 匹配语言。加拿大、瑞士等多语言地区还会参考浏览器的 `Accept-Language`。没有地区信息或没有匹配时进入 `/en/`。不调用定位权限或第三方 IP 服务。

跳转使用不可缓存的 307。带语言的链接始终按原路径显示，不会覆盖已保存的偏好。Vite 的 dev 和 preview 使用相同逻辑，本地可用请求头 `x-vercel-ip-country: JP` 模拟日本访客。仅托管 `dist` 时根页面显示英语，若希望保留自动选择功能，需要在自有服务器上运行等效的根路径路由。

## 本地使用

使用 Node.js 22.12+ 和 npm。在本目录执行以下命令。

```sh
npm ci
npm run dev
npm run build
npm test
npm run preview
```

测试使用本机 Chrome。PowerShell 中设置 `$env:BROWSER_CHANNEL="msedge"` 可以切到 Edge。测试会检查 SEO 和首页语言选择，启动临时预览服务器，遍历静态页和站内链接，按语言检查全国地图、岛屿定位、3D 加载、跨语言切换、搜索、收藏、分享及路线排序。桌面和小屏测试使用浏览器模拟，不涵盖真实设备系统分享和语音库。

## Vercel 及自托管

将本目录作为单个项目根目录导入 Vercel。构建命令为 `npm run build`，输出目录为 `dist`。无需数据库或运行时密钥。默认规范域名为 https://china.freetools.best。更换域名时可设置 SITE_URL 为新的 HTTPS 根地址并重新构建。预览域名不会自动写入站点地图。

## 站点地图与搜索

有站点域名时，构建脚本生成 `/sitemap.xml`，并在 `/robots.txt` 中声明其绝对地址。各语言使用独立网址、自引用 canonical 和互相对应的 hreflang，x-default 指向相同内容的英文版。SEO 标题、摘要、分享图、网页和面包屑 JSON-LD 由 `seo.js` 在构建时生成。生产域名变更后应重新构建，确认站点地图指向正式域名。

使用 `npm run test:seo` 单独校验构建产物。带域名构建时会检查站点地图和各语言公开页面一一对应、分享图文件存在、结构化数据中的导航路径可访问。

收藏与共享行程采用 noindex，不进入站点地图。分享用 URL 中的 stops 参数存放目的地顺序，不上传个人资料。用户可在新设备导入。浏览器不支持系统分享时可复制链接。

## 维护

- data.js 是地区和景点数据，guides.js、locale.js、extra.js、more.js 包含翻译。翻译按景点次序关联，调整排序需同步所有语言。部分语言为精简导览，发布前宜由母语编辑复核。
- pages.js 和 build.mjs 负责页面与静态生成，main.js 负责交互，map.js 负责原图视窗。区域入口使用地图文字附近的触控点，并非精确的行政区边界查询。可用地区列表精确选择。全图的文字均保持原图中文。
- 中国地图来自[中国政府网](https://www.gov.cn/xhtml/2016gov/images/guoqing/bigmap.jpg)，自然资源部监制，GS(2019)1818号。public/china.jpg 保持原文件，构建端校验摘要。审图号属于原图。正式对外发布前请核实使用授权和交互展示的适用审核要求。原图比例尺限制了小岛标注，未逐岛复核。
- relief.js 使用 Three.js，public/terrain 为景点附近的高程数据，按需加载，垂直比例夸张，仅供观景。数据来自 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)，包括 NASA SRTM 和 USGS GMTED2010，详见[来源和署名](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。Windows 可通过 node terrain-data.mjs 补充缺少的数据。正常构建不需要联网取图。
- 四季视图为程序插画，非实景照片。推荐时长仅供参考。距离为直线距离，导航跳转至地图搜索。没有实时票务、交通时刻、用户账号、后台或 AI 规划服务。
## 界面与本地检查

- 设计基准在 style.css 的 :root 中。ui.js 提供共用的标题、操作、图标、插槽和图片，pages.js 组织页面。public/font.css 和 OFL.txt 随站点发布 Figtree。地图始终保持原图方向。
- 景点插画由 art.js、motifs.js 生成。修改后运行 node print.mjs 更新 public/prints。地形预览图来自本地 Three.js 渲染，实际 3D 仅在用户打开后加载。
- 摄影素材依据 [Unsplash License](https://unsplash.com/license) 本地化为 WebP。来源为[长城](https://images.unsplash.com/photo-1508804185872-d7badad00f7d)、[外滩视角](https://images.unsplash.com/photo-1538428494232-9c0d8a3ab403)、[北京](https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b)和[上海](https://images.unsplash.com/photo-1548919973-5cef591cdbc9)。仅作目的地示意，不能用来确认具体游览段。
- 首页地图后、景点和地区页有 .ad-slot，默认 hidden。仅在确定有广告时于首屏绘制前预留高度，桌面 728 × 90、手机 320 × 100，容器过窄时改用流式尺寸。接入广告后应按语言标注广告并复测布局偏移。当前没有第三方广告代码或追踪脚本。
- 在 npm run build 后执行 npm test。node audit/capture.mjs after 会重新采集当前版的桌面英语、手机中文和阿拉伯语页面。直接用浏览器打开 audit/index.html 对比。截图不随站点部署。
景点卡片和详情页主图取自 [Pexels](https://www.pexels.com/license/)，作者与来源链接见 photography.json。喀纳斯河、成都、内蒙古、三亚、中卫的照片标注来源能确认的地点。静态 WebP 已包含在 public/photos/places，无需在部署期间下载。
## 地图和收藏更新

首页长城和上海照片分别从 6000×4000、5215×3477 的原片生成响应式图片，最大宽度 3840。全国地图支持普通滚轮以指针为中心缩放，放大后可拖动。全屏优先使用浏览器 Fullscreen API，不支持时在页面内展开。收藏保存在同一浏览器同一网站的 localStorage，卡片和详情页均可操作。

当前地形使用 terrain-hd.mjs 生成的 public/relief/*.bin，基于 Mapzen Terrain Tiles 的第 12 级相邻瓦片，以景点参考坐标为中心截取 256×256 的高程网格。海拔为网格近似值，非测量数据。历史 public/terrain 仅留作旧版对照。测试新增交互时先启动本地 4173 预览，再运行 node audit/verify-updates.mjs。

## 景点 3D 视图

景点网址加上 #terrain 可直接打开交互视图。拖动旋转，滚轮或双指缩放，工具栏提供俯视、全屏与复位。张家界、慕田峪和上海外滩另有程序化地标示意模型，仅用于展示景观特征。地形存在垂直夸张。

36 个景点使用本地 public/satellite/ 下的卫星图和同名 JSON 来源记录。Contains modified Copernicus Sentinel data 2024–2026. [Sentinel-2 L2A](https://registry.opendata.aws/sentinel-2-l2a-cogs/)。仅更新素材时才需联网运行 node satellite.mjs。部署无需重新下载。启动本地 4173 端口预览后，运行 node audit/terrain.mjs 检查交互并保存截图。


实景查看器使用 public/views/ 内的高清 WebP，来源与 photography.json 对应。运行 node prepare-view.mjs 补齐缺失文件。实拍照片支持缩放和拖动，不是全景重建。俯视模式使用同一幅 896 × 896 的卫星图，支持拖动查看周边。可选的 Google Maps 外链由访问者主动打开。运行 node audit/detail.mjs 检查实景和卫星视图。

## 实景全景和航拍

慕田峪和外滩的景点路径后加 #tour 或 #aerial 可直接打开全景或航拍。其他普通页面仅加载预览图。播放器使用 Pannellum，许可保存在 public/immersive/pannellum-license.txt。素材由站点提供，未接入需要按次付费的服务，部署时需考虑视频流量。

- Greg Zaal 的 [Mutianyu](https://polyhaven.com/a/mutianyu) 和 [Shanghai Bund](https://polyhaven.com/a/shanghai_bund) 来自 Poly Haven，CC0。将 8192×4096 的 Tonemapped JPG 放在 sources/mutianyu.jpg 和 sources/shanghai_bund.jpg。
- [长城航拍](https://www.pexels.com/video/aerial-view-of-great-wall-of-china-at-sunrise-29540574/) 未确认具体关段。[上海航拍](https://www.pexels.com/video/drone-footage-of-modern-skyscrapers-in-shanghai-china-16032126/) 展示陆家嘴。适用 [Pexels 许可](https://www.pexels.com/license/)。原片为 sources/29540574.mp4 和 sources/16032126.mp4。
- 素材已生成。重制时运行 node prepare-immersive.mjs 和 node audit/tour-preview.mjs，视频已存在则跳过。启动 4173 端口的生产预览后运行 node audit/immersive.mjs 和 node audit/tour-links.mjs。

## 地图和旅行指南

- 首页 #atlas 支持 q、interests、collection 参数。地图上的标记由 atlas.js 投影到原图，供探索参考。收藏和加入行程共用原有的有序列表。
- /zh/essentials/ 和 /en/essentials/ 是旅行必备入口。guide-data.js 管理 12 个主题、清单和中文卡片，essentials.js 组织页面和官方链接，visits-guide.js 管理五处景点的详细资料。更新动态政策前需要逐项复核来源。签证页面只整理核对项，预算汇率由用户填写。
- 运行 npm run build 后可运行 npm run test:travel。该测试用 Chrome 直接读取 dist，在 audit/travel 下生成截图。浏览器无法访问本机预览端口时，在 PowerShell 中设置 $env:STATIC_TEST="1" 后运行 npm test 也会直接读取 dist。
- Vercel 通过 Git 导入时，根目录选择包含 package.json 和 vercel.json 的目录。保留 public、package-lock.json 以及源码。dist、node_modules、sources、审查截图与本地日志无需提交。请勿在 build 钩子中运行素材采集脚本。

## 首页轮播和分享

首页默认按慕田峪长城、上海外滩、秦始皇兵马俑、成都大熊猫繁育研究基地的顺序轮播，每张展示约 6 秒。首屏只请求第一张大图和小尺寸预览，下一张在需要时加载。离开首屏或打开对话框时暂停。系统开启减少动态效果或浏览器启用节省数据时默认手动切换。支持触摸滑动、键盘方向键、播放和暂停。各图的本地 WebP 最大宽度为 3840 像素。

- 兵马俑由 Jan Dvorak 拍摄。[Pexels 原图](https://www.pexels.com/photo/terracotta-army-in-xi-an-china-majestic-historical-marvel-34004795/) 使用 [Pexels 许可](https://www.pexels.com/license/)。
- 成都大熊猫繁育研究基地由 Yu Wang 拍摄。[Unsplash 原图](https://unsplash.com/photos/walking-panda-front-of-concrete-building-fFO5DsFV5gk) 使用 [Unsplash 许可](https://unsplash.com/license)。

分享面板支持复制、手动选择、系统分享。分享收藏时生成包含停靠顺序的行程链接。正式域名上线前，本机地址只在本机可用。

## Vercel Web Analytics

通过官方 @vercel/analytics 接入标准页面浏览统计。生产构建读取 Vercel 为 Vite 自动提供的 VITE_VERCEL_ENV，值为 production 时注入一次脚本。本地开发、普通本地构建和预览部署默认不采集。beforeSend 仅保留页面来源和路径，移除搜索、行程、片段等 URL 参数。已有路线选择与导出事件。其他行为事件默认关闭，权限、配额与字段详见 [增长指标](docs/GROWTH.md)。

在 Vercel 对应项目的 Analytics 中启用 Web Analytics，然后发布生产版本。保留框架系统环境变量自动暴露设置。上线后在浏览器网络面板验证 /_vercel/insights/script.js 加载和页面访问请求，再到项目 Analytics 确认数据。[官方启用说明](https://vercel.com/docs/analytics/quickstart) · [Vite 环境变量](https://vercel.com/docs/environment-variables/framework-environment-variables)

运行 node audit/analytics.mjs 可在本地模拟生产、预览和开发环境的脚本加载与 URL 过滤，测试不向外部发送数据。构建并在本地 4173 端口预览后，运行 node audit/home-features.mjs 与 node audit/autoplay.mjs 可检查轮播和分享。系统分享使用模拟接口验证。

## Google Search Console

1. 添加网址前缀 https://china.freetools.best/ 并选择 HTML 标记验证。
2. build.mjs 已包含本站的 HTML 验证值，无需另设环境变量。若设置了 GOOGLE_SITE_VERIFICATION，它会覆盖默认值。重新部署后，检查 /en/ 和 /zh/ 的网页源代码均含该标签。验证通过后保留该值。
3. 在 Search Console 点击验证并提交 https://china.freetools.best/sitemap.xml 。通过网址检查查看 /en/、/zh/、/en/panda/ 和 /en/essentials/ 的实时测试结果。提交站点地图不保证收录。
4. 执行 npm run build 和 npm run test:seo 检查本地输出。测试包括公开页链接可达性、图片路径、规范域名和语言互链。收藏和共享行程保持 noindex。

## 旅行攻略与 IndexNow

- /en/guides/ 与 /zh/guides/ 是攻略中心。journeys.js 维护 12 种语言的标题和每日景点顺序，journey-page.js 维护页面及中英文逐日建议。其他语言使用已有的本地化景点简介。打开行程后可保存沿途景点，收藏列表只保存顺序。
- 构建后执行 npm run test:guides 测试多语言攻略页、保存路线以及模拟的 IndexNow 请求。npm run indexnow 只预览变化，不向外部服务发送请求。
- 推送 main 后，GitHub Actions 的 Notify IndexNow 会等待 https://china.freetools.best/indexnow.json 中的版本与本次提交一致，再读取公开的密钥文件。要使用版本核对，请让 Vercel 暴露 VERCEL_GIT_COMMIT_SHA。等待约五分钟仍未上线时停止发送。每日 UTC 04:23 及手动触发会核对当前线上版本，不取预览部署。
- 初次运行或 Actions 缓存被清理后，会提交全部公开页面。此后按正文与元数据摘要对比，通知新增、修改和删除的网址。仅 HTTP 200 或 202 后更新状态。纯 CSS、脚本或同地址图片替换不会触发变更。密钥文件用于证明域名控制权，按协议公开。域名迁移时同时更新 build.mjs、indexnow.mjs 和 SEO 测试。
- 在 GitHub 的 Actions 查看运行日志。首次发布无需在 Vercel 手动填密钥。IndexNow 接受请求不保证收录，Google 仍通过站点地图和站内链接发现页面。


## 产品与验收

[产品](docs/PRODUCT.md) · [路线图](docs/ROADMAP.md) · [需求池](docs/BACKLOG.md) · [迭代](docs/ITERATIONS.md) · [增长](docs/GROWTH.md)

构建后另运行 npm run typecheck、npm run test:journey、node test-growth.mjs、npm run test:travel、npm run test:guides 与 node audit/analytics.mjs。

构建后运行 node test-stops.mjs 验证共享页、收藏与中文卡。PowerShell 设置 $env:ALL_LANGS="1" 后覆盖全部语言的桌面和手机视口。浏览器无法访问回环地址时，$env:STATIC_TEST="1" 可用于 npm test 的静态回归，该模式跳过实际 HTTP 根路径跳转。

## 搜索专项回归

构建后执行 npm run test:search。按语言检查公开页点击深度、正文来源和静态锚点，浏览器默认走查英文 360、1280 及高像素密度图片。设置 $env:ALL_LANGS="1" 后覆盖 12 种语言的桌面与手机。景点卡片小图由 build.mjs 使用 sharp 从本地 WebP 生成到 dist，不修改 public 源文件。
