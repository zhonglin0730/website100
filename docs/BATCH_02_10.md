# 第 02–10 站：选题与交付范围

本轮直接完成 9 个可独立运行的网站。名称是项目工作名，域名暂缓。网站面向英文访问者，免费提供内容、资源或互动功能；收入方向沿用联盟推荐与广告，不增加会员收费、人工服务或付费 AI 调用。

这批产品用于验证不同用户需求；网站完成不等于流量、联盟审批或收入已经验证。首站保持原有实现。

| 目录 | 类型与目标用户 | 本轮核心功能 | 变现衔接 |
| --- | --- | --- | --- |
| `02_DeskNest` | 小空间书桌选购与布置指南 | 3 种桌面方案、空间筛选、配置清单、原创选购说明 | 用户明确配置需求后购买桌面配件；候选为 Amazon Associates，内容页预留广告 |
| `03_CarryLight` | 轻装旅行内容站 | 按天数、气候和洗衣计划生成清单，勾选保存、文本下载 | 行李与收纳用品推荐；原创打包指南广告 |
| `04_TypeShelf` | 排版资源目录 | 6 组系统字体搭配、实时文案预览、分类筛选、复制 CSS | 字体与设计素材联盟，如 Creative Market；资源说明页广告 |
| `05_PaperDay` | 免费打印模板库 | 6 种原创模板、填写标题、A4/Letter 预览、SVG 下载与打印 | 文具与打印耗材推荐；模板说明页广告 |
| `06_FrameSchool` | 摄影入门学习站 | 原创构图示意、曝光档位实验、两篇练习教程 | 相机配件联盟，候选 Amazon Associates；B&H 条款待核验；教程广告 |
| `07_StitchShelf` | 手工刺绣图案库 | 原创小幅图案、配色切换、符号图与图例下载、尺寸换算 | 刺绣材料推荐，候选 LoveCrafts；图案说明页广告 |
| `08_PuzzleCove` | 休闲逻辑游戏站 | 每日与练习数织、填格/叉格、撤销、提示、完成校验、本地进度 | 游戏说明与完成区域的克制广告，益智书籍推荐 |
| `09_TableTonight` | 桌游选购目录 | 按人数、时间及玩法筛选，收藏短名单，发行商来源链接 | 桌游购买联盟；选购指南广告 |
| `10_WindowHerbs` | 窗台香草种植指南 | 6 种常见香草档案、光照条件筛选、养护观察清单 | 花盆、种子、补光用品联盟；原创教程广告 |

## 实现与设计

每站各自包含源码、无第三方依赖的静态构建、检查脚本、Dockerfile、Compose、README 和 `docs/UI_SPEC.md`。独立发布时不依赖其他站点。根目录只增加批量检查和本地预览入口，不建立账号系统或多站业务中台。

| 网站 | 视觉方向 | 识别元素 |
| --- | --- | --- |
| DeskNest | 蓝灰、木色、深海军蓝；杂志式版面 | 可切换的俯视桌面图 |
| CarryLight | 浅蓝、靛蓝、行李橙；紧凑清单 | 打包清单与行李图 |
| TypeShelf | 浅紫、深梅色；字体本身承担视觉 | 可编辑大字样张 |
| PaperDay | 白纸、蓝墨水、淡粉；留白与纸张比例 | 真实模板预览 |
| FrameSchool | 深蓝、琥珀、青色；摄影取景器布局 | 可切换构图线与曝光实验 |
| StitchShelf | 浅玫瑰、酒红、草绿；手工图册 | 原创像素刺绣图 |
| PuzzleCove | 浅水绿、深青、珊瑚色；安静游戏桌 | 首屏直接可玩的数织 |
| TableTonight | 奶油、茄紫、橙色；桌游规则卡 | 筛选条件与收藏短名单 |
| WindowHerbs | 淡绿、墨绿、土陶；植物观察笔记 | 原创植物图与光照筛选 |

## 内容和商业边界

- 每站提供实质内容与可完成的主要操作，不使用虚构评价、用户数量、折扣或收益承诺。
- 发行商、联盟及专业资料保留官方来源。本站自行提出的布置方案、练习和清单标明为编辑建议；不冒称实物测评。
- 尚无真实联盟账号和推广标识，先使用普通官方参考链接。商业资格、地区限制、归因和到账仍需申请后核实。
- 广告只预留合适的内容位置；未配置时不显示空白，不加载第三方广告或统计脚本。文件下载、游戏操作和个人清单不被广告阻挡。
- 未配置正式域名时输出 `noindex`，不伪造 canonical。域名、Git 提交、推送和正式上线待对应授权与实际配置。

## 验收

完成各站的构建、站内链接和资源检查；对计算、筛选、导出及数织解法执行针对性测试。使用真实浏览器检查 1440×900、375×812 和 768×1024；逐站操作主功能，查看最终截图及运行错误。

静态文件不依赖数据库与付费接口；记录实际 JS/CSS 大小。Docker 使用非 root 静态服务和只读文件系统。构建通过不替代视觉与功能验收。

2026-11-06 最终执行 `node scripts/sites.mjs verify`：9 站构建、26 项核心测试、63 个 HTML 文件的链接与锚点检查通过。各站 JS 总大小为 2.3–8.5 KiB，CSS 为 8.0–11.2 KiB（未压缩）；不加载外部字体和第三方业务脚本。

9 站均完成本机 Docker 构建、健康检查和 `node scripts/check-docker-sites.mjs`。实际响应验证了 54 个正常页面、9 个自定义 404、资源 MIME、安全头、noindex 与拒绝 POST。所有容器为 nginx 用户、只读根文件系统。一次空闲采样显示每容器约 2.3–5.3 MiB，合计约 24.2 MiB；不包含 Docker 虚拟机开销，不代表负载容量。

本机验收容器已停止并保留镜像。九站预览由一个 Node.js 进程在本机 5400、5402–5410 端口提供；如进程结束，运行 `node scripts/preview-sites.mjs` 可恢复。Docker Hub 曾出现一次 TLS 握手超时，重试后构建完成。

## 状态与撤回

9 个新增目录已实现可运行初版，包含 63 个 HTML 页面（含 9 个 404 页面）、18 篇原创指南、功能测试和 Docker 配置。未部署到 VPS，未接入真实联盟账号、广告、收款或正式域名，搜索流量和收入没有验证。

9 个目录与首站独立，撤回可针对新目录和根索引完成，不改变 PrintReady 的线上容器。本批代码与文档按用户授权提交推送。commit 信息：`feat: add nine standalone content and interactive websites`。

## 浏览器验收记录

按 `frontend-quality-loop`，实际读取 `frontend-design` 和 `ui-ux-pro-max`；各站设计以自己的 `docs/UI_SPEC.md` 为准。

在内置浏览器逐站检查 1440×900、375×812、768×1024，27 个最终布局测量均无横向溢出。桌面与手机首屏、平板首屏及关键操作状态已截图并目视检查。截图和尺寸数据位于根目录 `artifacts/batch-02-10/`；这些本地产物被 Git 忽略。

| 网站 | 浏览器中已确认的主要行为 |
| --- | --- |
| DeskNest | 59 cm 显示错误并禁用下载；160 cm 可选创作方案；实际 TXT 文件内容正确 |
| CarryLight | 10 天、雨天、每 3 天洗衣生成 4 件内衣与雨衣建议；勾选在刷新后恢复；可清空 |
| TypeShelf | 无衬线筛选剩 3 组；切换技术搭配；自定义样张；剪贴板含正确 CSS |
| PaperDay | 切换餐食模板、自定义标题和 Letter；DOM 内 SVG 为 8.5 × 11 in；下载按钮有响应 |
| FrameSchool | 构图线切换；f/2 为 +2 档；快门减半配合 ISO 加倍回到 0 档；重置有效 |
| StitchShelf | 纸船与 Coast 配色切换；16 count、4 cm 留边结果为 2.5 cm / 10.5 cm；0 留边报错 |
| PuzzleCove | 错格提示、撤销、提示、方向键移动、Stripe 完整通关；刷新并重选后恢复完成状态 |
| TableTonight | 8 人匹配 2 款，再限 15 分钟剩 1 款；收藏刷新保留；无匹配提示与重置有效 |
| WindowHerbs | 半阴匹配 3 种；低光照显示无合适对象；观察清单刷新保留且可重置 |

已修正 CarryLight 桌面插图宽度、PuzzleCove 手机游戏区域位置，以及 Harbor 棋盘存在多解的问题。8 个棋盘都经过程序枚举确认唯一解。

验收边界：浏览器的下载事件等待超时；DeskNest 的实际 TXT 已在下载目录核对，其他导出只完成内容单元测试与按钮响应检查，未确认文件保存。原生打印面板检查因 Windows 浏览器 URL 识别限制停止；PaperDay 的打印 CSS 已移除会保留空白布局的全局 visibility 隐藏，并将长标题限制在三行，但这两个最终打印状态尚未完成渲染验收。没有实际打印机测试、全量可访问性认证或设备负载测试。

## 官方资料与商业接入

- [Amazon Associates 官方佣金说明](https://affiliate-program.amazon.com/help/node/topic/GWJ4AHCH7U5LCL86)：作为商品推荐候选，未承诺获批或佣金比例。
- [Creative Market 联盟计划](https://creativemarket.com/affiliates)：TypeShelf 的候选渠道。
- [LoveCrafts 联盟入口](https://affiliate.lovecrafts.com/affiliates/)：StitchShelf 的候选渠道；宣传页条款存在差异，以实际合同核验为准。
- [Nikon 摄影资料](https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/understanding-shutter-speed)、[DMC 布料与十字绣](https://www.dmc.com/US/en/technique-cross-stitch-what-fabric)、[明尼苏达大学香草资料](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-herbs)支持相关基础内容。
- TableTonight 每张游戏卡保留相应发行商原页；未提供虚构价格、优惠或实物测评分数。
