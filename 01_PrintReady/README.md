# PrintReady

面向英文用户的图片打印前检查工具站。当前已搭好 **Astro 静态站点 + TypeScript 计算模块 + 浏览器本地文件处理**，并实现第一个打印尺寸检查器。PrintReady 是工作名称，尚未核实域名及商标。

## 本地运行

使用 Node.js 24 LTS（最低 22.18；原生 TypeScript 测试依赖该版本）。以下命令均在仓库的 `01_PrintReady/` 目录中执行。

```powershell
npm ci
npm run dev
```

打开终端显示的本地地址。首页 `/`；首个工具 `/tools/print-size/`。

```powershell
npm run verify
npm run preview
```

`verify` 依次执行类型检查、计算与文件边界测试、静态构建、产物链接与体积检查。发布产物在 `dist/`。

## 当前能力与边界

| 模块 | 已实现 |
| --- | --- |
| 图片读取 | 单张 PNG / JPEG；签名与尺寸预检；解码失败提示；本地缩略预览；原生 JPEG 方向处理 |
| 计算 | 有效 PPI；英寸 / 厘米切换；保留长宽比；300 / 240 / 150 PPI 参考尺寸 |
| 文件限制 | 最大 20 MiB、4000 万像素、单边 16000 px；UI 的 20 MB 指此限制 |
| 内容 | 首页、工具页、一篇可复现教程、关于、隐私与联盟披露、404 |
| SEO | 标题、描述、canonical、Open Graph、robots、sitemap；未配置域名时禁止索引 |
| 商业模块 | 联盟列表默认空；教程末尾预留广告组件，未填入内容时不占位 |

裁切预览、透明边距检测、批处理、报告下载尚未实现。当前不含账户、支付、数据库、后台服务、AI API、真实广告或第三方统计。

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

当前已完成架构和本地原型，未购买域名、申请联盟、配置托管或上线。托管服务的构建根目录应设为 `01_PrintReady`。

1. 复制 `.env.example` 为 `.env`。
2. 把 `SITE_URL` 设为真实 HTTPS 根域名，例如 `https://你的域名`，不要带路径。
3. 执行 `npm ci` 与 `npm run verify`。
4. 发布整个 `dist/` 到支持静态文件的托管服务。
5. 检查线上 canonical、sitemap、404 和响应头。Cloudflare 的 `_headers` 是平台配置文件；其他平台需配置等价响应头。

`astro preview` 用于检查构建内容，不应用 Cloudflare `_headers`。本项目另提供 `node scripts/serve-built.mjs`，在本机以生产响应头检查产物。该脚本仅用于本地 QA，不是生产服务。

Cloudflare Pages 可以承载这类纯静态产物；其官方目前建议新项目优先考虑 Workers。当前不绑定运行时，后续也可部署为 Workers Static Assets，无需增加业务服务器。最终托管选择留到正式上线时决定。

## 下一步

先让 5 位目标用户完成“选图 → 输入尺寸 → 看懂结果”，记录理解障碍。同时核实真实联盟资格和收款能力。获得证据后，再决定是否做第二个工具或扩展内容。

详见 [架构与决策](docs/architecture.md)、[界面约定](docs/UI_SPEC.md) 和 [交接记录](HANDOFF.md)。
