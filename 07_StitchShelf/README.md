# StitchShelf

原创十字绣与针绣（needlepoint）小图案库。

## 当前功能

十字绣区提供 6 幅 16×16 原创图案与 3 组配色，保留原有符号图下载和 Aida 尺寸计算。

`/needlepoint/` 提供英文入门说明与 7 幅独立配色的小图案；`/guides/needlepoint-stitches/` 用原创 SVG 图解 tent、continental、basketweave 和 half cross。针绣图案页在构建时写入预览、符号图、图例及 10 / 13 / 18 mesh 尺寸表，无 JavaScript 也能阅读、打印及下载 SVG。留边计算器由 JavaScript 增强，单位为厘米，每边分别加留边。

图案用途是装裱建议，尚未经实际刺绣或成品制作验证；空白网格不含背景针数。颜色仅提供通用名称和 hex 建议，不代表厂商线号，需目测匹配并试针。所有图案仅供个人刺绣，不得冒名转售或分发。

## 本地运行

需要 Node.js 22.18+，建议 24 LTS；没有第三方 npm 依赖，无需安装。

    npm run dev
    npm run verify

默认单站端口 4322，环境变量 PORT 可更改。整个批次可在仓库根执行 node scripts/preview-sites.mjs，本站地址为 http://localhost:5407/。

源码在 src/，构建产物在 dist/；每站可独立复制和运行。

## Docker

    docker compose up --build -d

默认只监听 127.0.0.1:18087，需反向代理或隧道才能公开访问。镜像内为非 root Nginx，根文件系统只读，无数据库或 Node.js 常驻进程。

正式发布前把 SITE_URL 设置为实际 HTTPS 域名并重新构建。未设置时禁止搜索索引，sitemap 不列虚构域名。

配置正式域名后，构建会添加 canonical、Open Graph URL、首页 WebSite 及指南/图案页的 Article 或 CreativeWork 和 BreadcrumbList JSON-LD。未设置时不生成带虚构域名的结构化数据。JSON-LD 是静态数据，CSP 仍保持 `script-src 'self'`，不允许内联可执行脚本。

## 变现

刺绣材料联盟候选 LoveCrafts；图案说明文章广告。官方计划页面存在不同口径，佣金和收款需实际申请确认。

当前没有已配置的联盟链接或广告。获批后在 commercial-links.json 填入真实 title、description、url，构建会在指定推荐位置显示披露，并添加 sponsored 标记。不要把普通参考链接说成已产生佣金。广告仅有不占空间的 template 标记；实际广告脚本、CSP 和同意管理需接入时处理。

## 验证范围

npm run verify 执行构建、图案有效性/针数与尺寸/图解路径/静态内容/脚本策略测试及站内链接、体积检查。单独运行 npm test 前需先构建 dist。运行时预算为 JS < 60 KiB、CSS < 32 KiB，未引入第三方依赖。

早期版本浏览器记录在仓库 artifacts/batch-02-10/，不代表针绣新版验收。本次会话浏览器访问服务不可用，针绣页在 1440×900、768×1024、375×812 的布局、真实下载、键盘操作和原生打印预览均未验证；需要在可用浏览器中补验。真实联盟申请、收款、广告审核、搜索流量尚未验证。不提交构建产物和截图。
