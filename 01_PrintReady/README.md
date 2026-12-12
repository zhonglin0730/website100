# PrintReady

面向英文用户的图片打印前检查工具站。支持照片选框、裁切与白边导出，以及 KDP 平装封面尺寸计算和 SVG 参考线下载。使用 Astro、TypeScript 和浏览器本地处理。PrintReady 是工作名称，尚未核实域名及商标。

## 本地运行

使用 Node.js 24 LTS（最低 22.18；原生 TypeScript 测试依赖该版本）。以下命令均在仓库的 `01_PrintReady/` 目录中执行。

```powershell
npm ci
npm run dev
```

打开终端显示的本地地址。可从首页打开 `/tools/print-size/#example` 体验示例，也可直接访问 `/tools/kdp-spine-calculator/`。

```powershell
npm run verify
npm run preview
```

`verify` 依次执行类型检查、计算与文件边界测试、静态构建、产物链接与体积检查。发布产物在 `dist/`。

## 当前能力与边界

| 模块 | 已实现 |
| --- | --- |
| 图片读取 | 单张 PNG / JPEG；签名与尺寸预检；解码失败提示；本地缩略预览；原生 JPEG 方向处理 |
| 打印尺寸 | 按宽度或相框计算有效 PPI，支持英寸与厘米、横竖互换、自定义尺寸和常用相框比较 |
| 排版与导出 | 满版裁切可移动位置，显示各边损失。保留全图时给出白边。可导出 JPEG 副本并打印摘要 |
| KDP | 平装书脊与含出血封面尺寸、300 DPI 像素和 SVG 参考线。精装仅检查规格并链接官方工具 |
| 文件限制 | 最大 20 MiB、4000 万像素、单边 16000 px；UI 的 20 MB 指此限制 |
| 内容 | 首页、两个工具、九篇教程及目录、关于、隐私与联盟披露、404 |
| SEO | 标题、描述、canonical、Open Graph、robots、sitemap；未配置域名时禁止索引 |
| 商业模块 | 联盟列表默认空；教程末尾预留广告组件，未填入内容时不占位 |

JPEG 副本从原图按像素裁切或加白边，透明部分转白。重新编码会改变压缩内容，不能保证保留元数据或色彩配置。纸张尺寸须在下单时指定，PPI 只作参考。平装 SVG 仅供设计定位，上传前应使用 KDP 官方模板核对。没有透明边距自动检测和批处理。当前不含账户、支付、数据库、后台服务、AI API、真实广告或第三方统计。

## 广告位预览

原创教程通过 frontmatter 的 `adPlacement: article-end` 选择正文末尾广告位。`src/components/AdSlot.astro` 使用默认插槽承载未来广告内容；插槽为空时不生成容器，也不留下空白。

本地查看预留版式（PowerShell）：

```powershell
$env:PRINTREADY_AD_PREVIEW = 'true'
npm run dev
```

打开 `/guides/pixels-and-print-size/` 并滚动到文末。示意内容明确标注为预览，没有广告请求或可点击的虚构广告。结束后用 `Remove-Item Env:PRINTREADY_AD_PREVIEW` 关闭预览。

该预览只在开发环境显示，即使带着此变量执行生产构建也不会发布示意广告。首页、工具、目录及法律说明页均没有预留位。现有 CSP 和禁止第三方脚本的构建检查保持有效；真正接入广告供应商时，仍需按内容页调整策略、隐私说明及验证范围。

## 发布配置

### Docker / 云服务器

已提供多阶段 `Dockerfile`、`compose.yaml` 和 `docker/nginx.conf`。Node 只在构建阶段安装依赖并运行验证；运行镜像使用非 root Nginx 单 worker 提供静态文件。

在 `01_PrintReady/` 中执行：

```powershell
docker compose up -d --build --wait
npm run docker:check
```

默认访问 `http://127.0.0.1:8080/`。通过 `.env` 中的 `PRINTREADY_PORT` 可调整宿主端口，`SITE_URL` 填正式 HTTPS 地址。`SITE_URL` 是构建参数，变更后须使用 `--build` 重新构建；仅重启容器不会更新 canonical、robots 与 sitemap。

端口仅绑定宿主机回环地址，正式公网访问由服务器的 HTTPS 反向代理或 Tunnel 转发。部署前须确认服务器用户名、架构、Docker 和已有端口占用，再选择公网入口。Docker 镜像构建与本地运行不需要 Cloudflare 账号；使用其 DNS 或 Tunnel 时才需要该账号的相应权限。

Nginx 不识别 Cloudflare 的 `_headers` 文件，因此已在 `docker/nginx.conf` 实现对应安全头、哈希资源缓存和自定义 404。`npm run docker:check -- http://127.0.0.1:其他端口` 检查容器实际响应、安全头一致性、gzip、缓存与 404；页面和错误响应采用 `no-cache`，成功的哈希资源采用长期缓存。

查看状态用 `docker compose ps`，查看日志用 `docker compose logs --tail 50 web`，停止本项目用 `docker compose down`。发布前保留上一镜像标签；需要回退时，让 Compose 使用旧镜像后执行 `docker compose up -d --no-build --wait`。

尚无域名时，可启用可选的临时 HTTPS 预览：

```sh
docker compose -f compose.yaml -f compose.preview.yaml up -d --wait
docker compose -f compose.yaml -f compose.preview.yaml logs --tail 50 preview
```

日志中的 `https://…trycloudflare.com` 为公开预览地址。[Quick Tunnel](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/) 不需要 Cloudflare 账号或域名，重启可能更换地址，仅用于测试。无正式 `SITE_URL` 的构建继续禁止索引。停止预览用 `docker compose -f compose.yaml -f compose.preview.yaml stop preview`；管理含预览的完整项目时均使用两个 `-f` 参数。

### 其他静态托管

当前已完成架构、本地原型及 Docker 配置，公网部署状态以实际交付结果为准。托管服务的构建根目录应设为 `01_PrintReady`。

1. 复制 `.env.example` 为 `.env`。
2. 把 `SITE_URL` 设为真实 HTTPS 根域名，例如 `https://你的域名`，不要带路径。
3. 执行 `npm ci` 与 `npm run verify`。
4. 发布整个 `dist/` 到支持静态文件的托管服务。
5. 检查线上 canonical、sitemap、404 和响应头。Cloudflare 的 `_headers` 是平台配置文件；其他平台需配置等价响应头。

`astro preview` 用于检查构建内容，不应用 Cloudflare `_headers`。本项目另提供 `node scripts/serve-built.mjs`，在本机以生产响应头检查产物。该脚本仅用于本地 QA，不是生产服务。

Cloudflare Pages 可以承载这类纯静态产物；其官方目前建议新项目优先考虑 Workers。当前不绑定运行时，后续也可部署为 Workers Static Assets，无需增加业务服务器。最终托管选择留到正式上线时决定。

## 下一步

请目标用户各带一张真实照片，完成选框、选择裁切或白边并导出。核对冲印店预览是否符合预期，再验证联盟审核和收款。

详见 [架构与决策](docs/architecture.md)、[界面约定](docs/UI_SPEC.md) 和 [交接记录](HANDOFF.md)。
