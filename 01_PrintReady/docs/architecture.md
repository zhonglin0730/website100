# 首站架构与判断

当前适合投入一个小原型，尚不适合按已验证的收入模型扩站。技术链路清楚，需求、获客和佣金到账仍待验证。

## 依据与取舍

本项目依据对话《网站赚钱可行性分析》最后一轮的路线 A：英文图片打印前检查工具，免费使用，未来通过按需印刷联盟佣金和补充广告变现。此前的 CSV 会员、支付和网站群底座已被后续方向取代。已读取对话正文；其中 sandbox 下载链接指向的执行包未取得，不声称已核对附件。

2026-11-06 复核结果：

- [Printify 官方说明](https://help.printify.com/hc/en-us/articles/4483629612817-How-does-the-Printify-Affiliate-Program-work)：公开计划存在，申请需审核。这只能支持“存在潜在变现通道”，不证明本人资格、地区可用性、转化率或可到账。
- [Peliex 产品页](https://peliex.com/)：已有免费、浏览器本地的单图检查。免费与本地处理不是独占优势。尚未完成关键词量、竞价或真实用户访谈验证。
- [Cloudflare 静态请求说明](https://developers.cloudflare.com/pages/functions/pricing/)：纯静态请求不计 Functions 费用；构建与其他服务另有约束。没有测得本站真实运营成本。
- [Cloudflare Pages 概览](https://developers.cloudflare.com/pages/)：官方建议新项目优先考虑 Workers。因此保持 `dist/` 可移植，不引入 Pages Functions 或专用后端。
- [Google 商业链接说明](https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links)：商业链接需正确标记。现有商业组件包含 `rel="sponsored noopener noreferrer"` 与就地披露，默认不输出链接。

据此作出的产品判断：用清楚的尺寸解释和可复现算例验证便利性。不能因为代码完成就把原对话中的收入情景当作预测。联盟资格与到账验证不阻塞低成本本地原型，但应阻塞扩大投入。

## 请求和数据流

```text
静态托管 → HTML / CSS / 工具页 JavaScript
                         ↓
用户选取 PNG / JPEG → 文件大小 / 二进制签名 / 尺寸预检
                         ↓
                  浏览器原生解码（含方向）
                         ↓
              缩略预览 + 已验证像素尺寸
                         ↓
                 纯 TypeScript 计算
                         ↓
              PPI / 裁切位置 / 白边 / 相框建议
                         ↓
              可选 JPEG 副本或打印摘要
                         ↓
       可选商家入口（空配置时完全不输出）
```

没有图片上传 API、数据库、文件缓存、日志上报或用户账户。文件名只用 `textContent` 写入界面。更换图片、删除图片和离开页面都会释放 Object URL；完成缩略预览后关闭 ImageBitmap。请求序号避免异步选图互相覆盖。

## 文件职责

| 位置 | 职责 |
| --- | --- |
| `src/pages` | 可索引静态路由；robots 与 sitemap 为构建期生成 |
| `src/layouts` | 全站壳、SEO 元信息与文章排版 |
| `src/components` | 图片检查器结构、图标与商业模块 |
| `src/scripts/print-checker.ts` | UI 事件、状态和资源生命周期 |
| `src/lib/print.ts` | 无 DOM 的单位换算、参考尺寸与 PPI 计算 |
| `src/lib/image-header.ts` | 文件边界验证；解码前拒绝超限图片 |
| `src/lib/browser-image.ts` | 原生解码、受限预览、示例生成和从原文件导出 JPEG |
| `src/lib/frame.ts` | 将尺寸、方向、裁切位置转换为预览和导出共用的像素坐标，比较候选相框 |
| `src/lib/kdp.ts`、`src/lib/cover-layer.ts` | 书脊、全封面规格、边界提示和平装 SVG 参考线 |
| `src/config` | 站点内容、公开路由与已批准的推荐链接 |
| `public/_headers` | 静态托管响应头和哈希资源缓存 |
| `tests` | 公式、格式、损坏文件和尺寸边界回归测试 |
| `scripts/check-build.mjs` | 站内链接、外部脚本、CSP 兼容性与体积检查 |

不为未来网站群创建 monorepo、抽象工具引擎、统一登录或多租户平台。裁切和白边共用已校验的原文件，只有导出时才重新解码，避免拿缩略图生成印刷文件。尚未可用的工具不生成页面、不进入 sitemap。

## 性能与隐私约束

- 静态页面不加载 React / Vue 运行时；只有检查器页面加载业务脚本。
- 不请求外部字体、广告、统计、会话回放、AI 或商家 API。
- 产物检查上限：全部 JS 原始体积 40 KiB，全部 CSS 原始体积 35 KiB。这是项目预算，不是实测加载时间。
- 预览最长边 900 px。先检查 20 MiB / 40 MP / 单边 16000 px，再解码；最大解码位图约 160 MB，浏览器可能有额外内存复制。此上限不等于低端手机内存保证。
- `_headers` 使用 `connect-src 'none'`；仅允许本域脚本与样式。第三方统计或广告需要后续单独评估，不能直接加到文件处理页。
- 默认没有 `SITE_URL` 时输出 `noindex`、robots 禁爬、空 sitemap，避免把示例域名发布到搜索引擎。正式域名配置后才生成 canonical 与站点地图。

## 商业闭环的未完成项

未验证：真实用户需求与留存、关键词流量、商家点击、本人联盟申请、结算费用与资格、佣金确认和实际到账。暂无收入、流量或印刷质量实测。

域名与品牌核验、托管帐号、Search Console、运营主体与联系信息应在公开上线前补齐。当前的静态隐私说明只描述已实现的数据行为，不代表完整法律审查。

## 验证与回滚

`npm run verify` 检查核心逻辑及静态产物。实际浏览器检查覆盖上传/示例、输入、单位切换、空状态、错误、移动端和键盘。最终验证结果见交付说明，不把构建成功等同于视觉或真实设备验收。

本项目位于集合仓库的 `01_PrintReady/` 子目录，Git 仓库位于上一级 `website100/`。源码子目录不改变网站路由。正式发布后可保留每次 `dist/` 产物并回退到上一静态版本；无需数据迁移。
