# TableTonight

桌游选购资料目录。

## 当前功能

根据人数、时长、类型和名称筛选 8 款桌游；可保存及导出短名单，每款保留发行商资料链接。

## 本地运行

需要 Node.js 22.18+，建议 24 LTS；没有第三方 npm 依赖，无需安装。

    npm run dev
    npm run verify

默认单站端口 4322，环境变量 PORT 可更改。整个批次可在仓库根执行 node scripts/preview-sites.mjs，本站地址为 http://localhost:5409/。

源码在 src/，构建产物在 dist/；每站可独立复制和运行。

## Docker

    docker compose up --build -d

默认只监听 127.0.0.1:18089，需反向代理或隧道才能公开访问。镜像内为非 root Nginx，根文件系统只读，无数据库或 Node.js 常驻进程。

正式发布前把 SITE_URL 设置为实际 HTTPS 域名并重新构建。未设置时禁止搜索索引，sitemap 不列虚构域名。

## 变现

桌游购买联盟，候选 Amazon Associates；选购指南广告。当前发行商链接是资料来源，不含佣金标识。

当前没有已配置的联盟链接或广告。获批后在 commercial-links.json 填入真实 title、description、url，构建会在指定推荐位置显示披露，并添加 sponsored 标记。不要把普通参考链接说成已产生佣金。广告仅有不占空间的 template 标记；实际广告脚本、CSP 和同意管理需接入时处理。

## 验证范围

npm run verify 执行构建、核心逻辑测试与站内链接/预算检查。浏览器截图和交互记录在仓库 artifacts/batch-02-10/，不提交构建产物和截图。真实联盟申请、收款、广告审核、搜索流量尚未验证。
