# TalkShelf

给说中文的成年人用的英日情景口语跟读站。英语、日语各 250 段，全部配有可商用授权的跟读音频。文稿在 `data/episodes.json`。

## 本地命令

需要 Node 22.18 或更新版本，建议 24 LTS。没有第三方 npm 依赖。

```bash
npm run dev      # 构建并在 http://127.0.0.1:4312/ 预览
npm run verify   # 构建、测试与页面检查
```

未设置 `SITE_URL` 时，页面为 noindex，robots 禁止抓取，sitemap 不写入虚构域名。

## 音频

跟读音频由 `scripts/generate-audio.py` 生成，许可证依据见 `HANDOFF.md` 和站点「声音来源」页。英语使用 Piper `en_US-ljspeech-medium`（LJ Speech，public domain），日语使用 Kokoro-82M `jf_alpha`（Apache-2.0）。生成脚本依赖本目录 `tools/` 下的模型，这些工具和 `data/raw/` 里的原始导出稿都不应提交。已有的样例 MP3 不会被覆盖。
