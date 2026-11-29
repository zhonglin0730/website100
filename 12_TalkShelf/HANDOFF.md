# TalkShelf 交接

独立新站，目录 `12_TalkShelf`，命名对齐 TypeShelf / StitchShelf。不要占用第 11 站或改 `docs/site-11-photokeep/`。

## 这一阶段做了什么

- 从 Echo 会话（agent id `261e1002-c8a2-4101-99e6-7a2b16590140`）导出 5 批口语资产稿，共英语 50 + 日语 50。第五批日语 6–10 已包含。工作日例程短示范没有计入。
- 原文带个人信息的导出在 `data/raw/echo-export.json`，已被本站 `.gitignore` 忽略，不要提交或部署。
- 按可发布 schema 全部改写成中性稿，写入 `data/episodes.json`。去标识包括：真名 Lin / リン、杭州、具体履历年份、技术总监职称与 ToB/ToG / 互联网金融等可对上履历的细节、payment API / 计费模块 / payment retry、家人、马拉松、房间号 1216 与 502。
- 只为 2 个样例生成了页面和音频：
  - `/listen/en-travel-ask-lunch-recommendation/`
  - `/listen/ja-travel-charge-transit-ic-card/`
- 其余 98 段已入库，不生成没有音频的跟读页。分类和语言索引已架好。
- 沿用 02–10 的零依赖静态站模式：`npm run verify` / `dev`，未设 `SITE_URL` 时 noindex，带 canonical / robots / sitemap / JSON-LD 预留。本地预览默认端口 4312，Docker 映射默认 18092。

## TTS 选型与许可证

计划挂 AdSense，因此只选用明确可商用的方案。没有使用 Edge TTS，也没有把聊天语音备忘当作上线音频。本站没有付费购买声音。

### 英语：Piper `en_US-ljspeech-medium`

- 声音名称：`en_US-ljspeech-medium`
- 数据集：LJ Speech，https://keithito.com/LJ-Speech-Dataset/
- 许可证：public domain（以模型卡原文为准）
- 训练说明：模型卡写明 “Trained from scratch … using the LJ Speech dataset.”
- 来源：https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD
- 本地副本：`docs/licenses/piper-en_US-ljspeech-medium-MODEL_CARD.md`
- 引擎 Piper 是 GPL-3.0-or-later。本站分发的是生成的 MP3，不是 Piper 二进制。工具和模型放在已忽略的 `tools/` 下。

OHF-Voice/piper1-gpl 的 `docs/COMMERCIAL_USE.md` 把从零训练、数据为公共域的声音列为可商用。没有选用 lessac、ryan 或由其微调且未重训验证的声音。

### 日语：Kokoro-82M `jf_alpha`

官方 Piper 日语 `ja_JP-hi_fi_captain-medium` 为 CC BY-NC-SA 4.0，且存在由 LibriTTS-R 微调的说明，不能用于本站。JSUT 音频默认仅研究 / 非商用 / 个人，商用需另行许可，也不能用。

选用：

- 模型：Kokoro-82M，https://huggingface.co/hexgrad/Kokoro-82M
- 声音名称：`jf_alpha`
- 模型许可证：Apache License 2.0。官方 README 写明 “With Apache-licensed weights… We welcome the deployment of the model in real use cases.” 仓库没有单独的 LICENSE 文件，许可证以模型卡 front matter `license: apache-2.0` 和 README 为准。Apache 2.0 文本副本：`docs/licenses/Apache-2.0.txt`，README 与 VOICES 副本：`docs/licenses/Kokoro-82M-README.md`、`docs/licenses/Kokoro-82M-VOICES.md`。
- `VOICES.md` 里 `jf_alpha` 的 CC BY 栏为空白，没有额外的指定语料署名。本站不使用必须归功 Koniwa 篇目的 `jf_gongitsune`、`jf_nezumi`、`jf_tebukuro`、`jm_kumo`。
- 同一份 README 也写明，Kokoro v1.0 训练数据包含少量 CC BY 材料：Koniwa tnc（CC BY 3.0，少于 1 小时）和 SIWIS（CC BY 4.0，少于 11 小时）。站点「声音来源」页保留这些出处作为训练数据致谢。
- 日语音素用 misaki 的 `JAG2P`，不用 espeak 日语。

英日使用两套都合格的引擎，而不是把不合格授权混进样例。

## 验证

在构建环境运行 `npm run verify`。未设 `SITE_URL` 时页面应为 noindex。

## 不要做的事

- 不要 git add / commit / push，除非钟麟明确确认。
- 不要 force push。
- 不要部署。
- 不要改第 11 站。
- 不要删除 `D:\workspace\website100` 以外的文件。
- 不要把 `data/raw/` 或 `tools/` 提交进仓库。


## 第二阶段（补齐到英日各 100，全量配音）

用户确认两条样例声音可用后，按同一可发布 schema 新写英语 50 + 日语 50（`source: talkshelf-original-batch-6`），不再从 Echo 私稿堆取稿，也不采集或洗稿。新稿从一开始就是中性可发布稿，补齐偏薄的类目，尤其是日语职场和赴日实用面试。

目标合计：英语 100、日语 100。没有音频的稿不生成页面，也不把 `published` 设为 true。已有两条样例页和样例 MP3 保留，生成脚本不会覆盖已有音频文件。

### TTS（与第一阶段相同，未改声音、未付费）

- 英语：Piper `en_US-ljspeech-medium`（LJ Speech，public domain）
- 日语：Kokoro-82M `jf_alpha`（Apache-2.0；日语音素用 misaki `JAG2P`，合成前去掉「汉字（假名）」括号）
- 禁止项仍然有效：Piper `ja_JP-hi_fi_captain`、JSUT、Edge TTS、任何 NC 协议或付费 API
- 入口脚本：`scripts/generate-audio.py`（`generate-sample-audio.py` 只做委托，避免误覆盖样例）

### 日语振假名

继续用正文「汉字（假名）」，不要再用 HTML ruby。第一阶段已验证 ruby 会挤叠、换行乱。

### 可复用的坑

- Windows 上 `12_TalkShelf/tools/` 默认不存在，本机也没有 ffmpeg。配音在已装好同一套工具的环境里生成后，再把 MP3 和 `data/episodes.json` 同步回 `D:\workspace\website100\12_TalkShelf`。不要覆盖两条样例 MP3。
- `CopyFromBox` 直接写到 `D:\workspace\website100` 会被 local-exec root 拒绝；省略目标路径会落到用户主目录。不要再往用户主目录丢压缩包，也不要动 `C:\Users\EDY\talkshelf-phase1.tar.gz` 或 `Downloads\talkshelf-qa`。验收截图必须先复制到 `C:\Users\EDY\Downloads\talkshelf-qa-phase2\`（只复制，不删旧目录），再 `CopyToBox` 到 `/workspace/qa/talkshelf-phase2/`。
- `check.mjs` 与测试不能再写死「只有两个 published 样例」。全量后应按「published 当且仅当有音频、未配音不生成页面」检查，并继续断言两条样例页仍在。
- 首页不要把全部跟读卡堆在一页。分类计数 + 分类/语言入口，保留两条原样例入口；目录页再列该组全部已配音卡片。
- PII 检测里的 `リン` 没有词边界，会误伤「リンク」。日语里需要「链接」时改用 URL 等说法。场景说明是公开页文案，不要写「不要出现某某」这种作者备忘，尤其不要写进「二十年」「N2」「家人」「计费」等禁用词。
- 查 Windows 端口占用时，避免容易挂起的 WMI 查询，改用 `netstat` / `Get-NetTCPConnection`，并给足超时。重启 4312 时只停该端口上的 TalkShelf 预览，不要杀其他进程。

### 验收

在 Windows 的 `12_TalkShelf` 运行 `npm run verify`。未设 `SITE_URL` 时页面保持 noindex。若 4312 上还在跑旧预览，重新构建并重启该端口上的服务。全量截图（每个对外页的桌面 1440×900 和手机 375×812，超高页面另存 `-full`）放在 `12_TalkShelf/artifacts/qa/`，清单见同目录 QA 文档。
