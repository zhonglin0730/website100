# website100

网站项目集合。每个网站放在独立的编号目录中，各自维护源码、依赖、文档和构建配置。

| 编号 | 项目 | 当前状态 |
| --- | --- | --- |
| 01 | [PrintReady](01_PrintReady/README.md) | 相框裁切与白边、JPEG 导出、打印摘要、KDP 平装封面参考线 |
| 02 | [DeskNest](02_DeskNest/README.md) | 小空间书桌方案、宽度筛选与清单下载 |
| 03 | [CarryLight](03_CarryLight/README.md) | 旅行打包清单、洗衣周期计算与本地保存 |
| 04 | [TypeShelf](04_TypeShelf/README.md) | 6 组字体搭配、实时样张与 CSS 复制 |
| 05 | [PaperDay](05_PaperDay/README.md) | 6 种免费打印模板、A4 / Letter、SVG 导出 |
| 06 | [FrameSchool](06_FrameSchool/README.md) | 摄影构图示意、曝光档位实验与入门教程 |
| 07 | [StitchShelf](07_StitchShelf/README.md) | 照片转十字绣、自有色卡、备料与分页图纸，另有 6 幅十字绣和 7 幅针绣图案 |
| 08 | [PuzzleCove](08_PuzzleCove/README.md) | 8 个唯一解数织、每日轮换、撤销、提示与进度保存 |
| 09 | [TableTonight](09_TableTonight/README.md) | 32 款桌游筛选、6 个聚会场景、比较与链接分享 |
| 10 | [WindowHerbs](10_WindowHerbs/README.md) | 6 种香草、光照筛选、养护观察清单 |

第 02–10 站已实现可运行初版，尚未部署到 VPS。全部免费使用；联盟佣金与内容广告是收入方向，真实联盟账号和广告平台尚未接入。选题、商业边界与验收结果见 [第二批交付说明](docs/BATCH_02_10.md)。

## 预览第 02–10 站

需要 Node.js 22.18+，建议 24 LTS。这批站点没有第三方 npm 依赖，无需安装。

```powershell
node scripts/sites.mjs verify
node scripts/preview-sites.mjs
```

打开 [九站预览入口](http://localhost:5400/)，单站端口为 5402–5410。预览入口仅监听本机；终端停止后页面停止服务，重新运行第二条命令即可恢复。

每站都是独立目录，可以单独运行 `npm run dev` 或 `npm run verify`。Docker 方式是在目标站点目录运行 `docker compose up --build -d`，默认回环端口为 18082–18090。容器使用非 root Nginx、只读根文件系统，无数据库和常驻 Node.js。全部容器启动后，可在仓库根运行 `node scripts/check-docker-sites.mjs` 检查实际 HTTP 响应。

没有正式域名时，构建保持 `noindex`、禁止爬取且 sitemap 不列 URL。正式发布需为对应站点设置真实 HTTPS `SITE_URL` 并重建；源码编号目录不作为部署 URL 前缀。

## 启动 PrintReady

使用 Node.js 24 LTS，在仓库根目录执行：

```powershell
cd 01_PrintReady
npm ci
npm run dev
```

完整检查：在 `01_PrintReady/` 中运行 `npm run verify`。

部署时将项目根目录设为 `01_PrintReady`，构建命令为 `npm run build`，产物目录为 `dist`。源码位于子目录不表示网站 URL 必须带 `/01_PrintReady/` 前缀。

各站点的 `node_modules`、缓存、构建产物、本地截图和 `.env` 均由根目录 `.gitignore` 排除。
