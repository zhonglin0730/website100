# 可复用交接记录

- 当前方向以《网站赚钱可行性分析》最后一轮路线 A 为准：英文免费打印检查工具。旧的 CSV 收费方案已被取代；不要重新引入账号、订阅、支付或多站中台。
- 图像 DPI 元数据不等于有效 PPI。以像素除以物理英寸计算，单位切换需保留物理尺寸，打印尺寸保留原长宽比。
- PNG/JPEG 解码前检查签名、大小和像素尺寸，避免大图先占满内存。JPEG 的原生方向处理可能交换宽高，结果使用解码后的方向。
- 图片路径必须留在浏览器。不要给文件操作页加入上传、分析、回放或广告脚本。推荐入口在真实申请及收款验证后填入，当前空列表。
- 本机沙箱访问 npm 出现过 DNS `ENOTFOUND`；经批准的网络权限安装成功。不要因此换不明镜像或关闭证书校验。
- 本机浏览器不能访问沙箱内监听端口；需经批准在宿主机仅绑定 `127.0.0.1` 启动 QA 服务。此次内置浏览器通过 `http://localhost:4321/` 正常访问，检查结束后停止临时服务。
- Astro 7 / TypeScript 6 的 Node 测试需显式 `@types/node` 和 `types: ["node"]`。Node 原生 TypeScript 测试最低 22.18，建议 24 LTS。
- Astro 静态输出不需服务器适配器。技能数据库中的 `output: 'hybrid'` 建议已过时，不应照搬。
- `_headers` 只在支持它的托管服务生效；Astro preview 不应用该文件。生产头验证使用项目本地 QA 服务，正式上线仍需复核实际响应头。
- 未设置真实 `SITE_URL` 的构建会禁止索引；公开发布前必须设置并重新构建。不要用假域名填 canonical。
- JSON-LD 仅在配置 `Astro.site` 且页面可索引时输出；序列化时转义 `<`。构建检查只豁免精确的 `application/ld+json` 数据块，继续禁止内联可执行脚本，不放宽占位域名检查。
- 分享图默认使用 `public/social/printready.png`（1200×630）；页面 props 或指南 frontmatter 可用 `shareImage`（站内根路径）及 `shareImageAlt` 覆盖。未配置域名时保留相对图片路径。
- 检查配置域名的产物时，构建与 `node scripts/check-build.mjs` 必须使用同一个显式导出的 `SITE_URL`；检查后清除该变量并重新构建，避免遗留测试地址。新增指南须同时进入 `publishedRoutes`，目录自动读取指南 Markdown。
- 浏览器连接主机不可用时，原生 Chrome 也可能因无法确认当前 URL 被 Computer Use 策略停止；此时结束 UI 操作并明确记录桌面、手机和平板的渲染验收缺口。
- Windows PowerShell 的 `node -e` 可能吞掉 JavaScript 字符串引号；多行临时检查可用单引号 here-string 管道传给 `node --input-type=module`。
- 站点位于 `website100/01_PrintReady/`，Git 仓库位于上一级 `website100/`。运行 npm 命令时进入站点目录；新增站点与本项目平级，不放入本项目源码。
