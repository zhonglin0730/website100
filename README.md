# website100

网站项目集合。每个网站放在独立的编号目录中，各自维护源码、依赖、文档和构建配置。

| 编号 | 项目 | 当前状态 |
| --- | --- | --- |
| 01 | [PrintReady](01_PrintReady/README.md) | 英文图片打印前检查工具；首个尺寸检查器可用，尚未公开上线 |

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
