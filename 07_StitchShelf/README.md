# StitchShelf

原创十字绣图案库。

## 当前功能

提供 6 幅原创图案与 3 组配色；可下载带图例的符号图，并计算不同 Aida 布料下的成品与留边尺寸。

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

## 变现

刺绣材料联盟候选 LoveCrafts；图案说明文章广告。官方计划页面存在不同口径，佣金和收款需实际申请确认。

当前没有已配置的联盟链接或广告。获批后在 commercial-links.json 填入真实 title、description、url，构建会在指定推荐位置显示披露，并添加 sponsored 标记。不要把普通参考链接说成已产生佣金。广告仅有不占空间的 template 标记；实际广告脚本、CSP 和同意管理需接入时处理。

## 验证范围

npm run verify 执行构建、核心逻辑测试与站内链接/预算检查。浏览器截图和交互记录在仓库 artifacts/batch-02-10/，不提交构建产物和截图。真实联盟申请、收款、广告审核、搜索流量尚未验证。
