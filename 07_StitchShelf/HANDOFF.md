# StitchShelf 交接约束

- 修改范围为本站。不要为同步站点索引而改根脚本或其他站；其他站可能存在用户未提交的工作。
- `tests/patterns.test.mjs` 固定检查 6 幅 16×16、索引 0–3 的十字绣图案。保留 `patterns.mjs` 原数组；针绣放在 `needlepoint-patterns.mjs`，每幅独立宽高与配色。0 表示不绣，不能当作背景线色。
- 针绣正面是 tent stitch 单斜线，不是十字绣的 X。Continental、basketweave、half cross 正面一致，区别在行进方向和背面；图解须标明顺序与针向，不能用三张相同斜线图代替。
- `fabricSize` 的 count/mesh 都是每英寸针数。厘米 = 针数 ÷ count × 2.54；切布/切画布尺寸须每边都加留边，即每个方向加两倍 allowance。尺寸用图表边界计算，含空白间距；展示四舍五入，内部不提前舍入。
- 不编造 DMC、Anchor、Appletons 等厂商线号。hex 和通用颜色名只是目测配色建议；试针决定线粗与覆盖率。用途是装裱建议，尚未经实际刺绣和成品验证，不应声称已试用。
- 针绣 SVG 与尺寸由 `scripts/needlepoint-pages.mjs` 在构建时注入，源码路由仍是实际 `index.html`。新增设计需同时加路由文件；`build.mjs` 会额外生成 `/assets/charts/<id>.svg`，下载无需 JS。`needlepoint-app.mjs` 仅增强尺寸计算。
- 旧 `check.mjs` 拒绝所有无 src 的 script，误伤 JSON-LD。现在通过 `page-checks.mjs` 仅放行可解析的 `application/ld+json` 数据，继续禁止内联执行代码和事件处理器，不放宽 CSP。
- 默认未设 `SITE_URL` 时必须 noindex/nofollow、robots Disallow、空 sitemap，不产生虚构 origin 的 canonical/JSON-LD。正式域名须是无路径 HTTPS origin，改域名后重新构建。SEO 生产测试后务必恢复默认构建，不能留下 example.com。
- `npm run verify` 为本站定向验收入口；`npm test` 的静态产物测试需已有最新 dist。JS < 60 KiB、CSS < 32 KiB，零 npm 依赖。预算是静态体积约束，不代表设备性能实测。
- 针绣符号图打印不要用全局 visibility 隐藏页面；对图案页定向移除非打印布局，图例随 SVG 保留，尺寸另起一页。原生打印分页仍需浏览器验收。
- 当前会话浏览器访问服务不可用，未取得针绣新版桌面/平板/移动真实渲染截图，也未验证键盘、下载落盘和原生打印。图案网格可用本地栅格化检查构图，但不能把它当作网页或成品试绣验收。
- Windows PowerShell 的默认管道编码可能把传给 Node/Python 的 `×`、箭头、长横线变成 `?`，甚至使文本替换静默不匹配。优先用补丁写 UTF-8 文件；管道中的 JS 使用 Unicode 转义或明确设置 UTF-8 输出编码，并核对写入后的文本。
- 预览布局取非零格子的 bbox。十字绣按半对角线缩放到绷圈内半径的 90%，绷圈不再叠加 CSS 内边距；针绣按可见描边 bbox 留出至少两格或画布长边 8% 的边距，网格延伸到边距区。chart 保留原始格位；几何回归测试解析真实 SVG 路径及变换。
- 屏幕上的符号图和针法图解用 `width:100%;height:auto`，避免移动端 `min-width` 裁切。针法图解拆成 Front / Reverse 两个 SVG，桌面按 260:300 还原原始坐标布局，≤600px 屏幕单列；保留组合与各面板的 aria 语义。图解标题须计入 viewBox 的右侧留白；打印保留双列。
- 符号图的缩放/下载提示只在 ≤600px 屏幕显示，默认隐藏以排除桌面和打印。本轮浏览器连接服务仍不可用；移动标签字号仅按输出 SVG 和布局尺寸核算，尚未取得真实页面截图。
- 移动符号图查看器沿用 ≤600px 断点；按钮仅在原生 dialog 可用且 JS 初始化后显示。打开时克隆现有 SVG，查看区必须覆盖全局 SVG 的 max-width 限制以保留 22px 格子；不要改 SVG 生成器或重复内联大图，下载文件应保持字节一致。所有关闭路径通过 close 事件统一恢复滚动和焦点，打印隐藏 dialog、保留原图。
- 广告文案区分“目前未展示”和未来第三方广告；隐私页说明 Google cookies、退出链接及必要同意，不把无商业链接等同于永远无广告。修改 disclosure 时也检查 build.mjs 的 __DISCLOSURE__ 注入文案。
