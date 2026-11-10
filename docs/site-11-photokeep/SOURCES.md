# 第 11 站研究来源

核对日期：2026-11-06。共 38 项，按页面去重；同一家机构的不同页面不代表独立证据。下表记录实际阅读的公开正文或检索摘录。未取得付费关键词数据库、竞品后台、联盟合同或用户访谈，因此不提供搜索量、竞品收入和成功概率。

“官方”只能证明发布者公开写了什么；产品页的功能宣称不等于本次已经实测。调查也不能直接换算成网站访客或买家。以下内容均为简要转述。

| 编号 | 来源与阅读范围 | 对本次设计的作用及限制 |
| --- | --- | --- |
| S01 | [Western Digital：2025 World Backup Day 调查](https://www.westerndigital.com/company/newsroom/press-releases/2025/2025-03-25-western-digital-world-backup-day)，正文 | Researchscape 于 2025-02-07 至 02-25 在线调查 10 国 6,118 人。63% 报告经历过数据丢失，60% 在过去半年遇到存储空间不足；支持研究备份与容量问题。厂商委托、自报样本，不是照片站搜索需求或全球发生率。 |
| S02 | [Google：下载自己的数据](https://support.google.com/photos/answer/3024190?hl=en)，正文及元数据段落 | 导出不删除服务器数据；文件系统时间与嵌入元数据、额外 JSON 信息应区分。用于教程事实核对，不能据此声称所有导出照片的 EXIF 都丢了。 |
| S03 | [Apple：设置和使用 iCloud Photos](https://support.apple.com/en-us/108782)，正文 | 删除会同步；iCloud Photos 内容不再重复包含在 iCloud 设备备份中。支撑“同步与额外备份”的场景教育。 |
| S04 | [Apple：从 Google Photos 传送到 iCloud Photos](https://support.apple.com/en-us/120924)，正文 | 已有官方直传，存在账号与格式限制；部分文件进入 iCloud Drive。排除“自建通用云到云迁移器”作为首版卖点。 |
| S05 | [Apple：归档或复制 iCloud 内容](https://support.apple.com/en-us/108306)，正文/公开摘录 | 官方提供照片原件导出与外置存储路径。实际设备步骤需另做复现，本文未操作用户账号。 |
| S06 | [Google：Photos API 更新](https://developers.google.com/photos/support/updates)，正文 | Library API 的整库读取能力收缩；不能沿用旧教程承诺普通授权后完整读取相册。并不表示 Google 所有数据导出途径都关闭了。 |
| S07 | [Google：Photos API 发布记录](https://developers.google.com/photos/support/release-notes)，正文及公开摘录 | 2025-04-01 记录上述变更落地。首版走官方导出说明与本地流程，不依赖旧 scopes。 |
| S08 | [ViewTakeout：Google Photos Viewer](https://viewtakeout.com/google-photos/)，正文 | 宣称免费、本地、无需账号，支持时间线及 JSON 关联。证明“免费＋本地”已有竞品；未审计其网络行为。 |
| S09 | [Metadata Fixer](https://metadatafixer.com/)，正文 | 产品同时覆盖日期修复、迁移与多篇指南。反证“有内容库就能形成差异”；其效果与评价未独立验证。 |
| S10 | [GooglePhotosTakeoutHelper 官方仓库](https://github.com/TheLastGimbus/GooglePhotosTakeoutHelper)，README | 已有开源整理工具；README 还说明默认移动文件的行为。未来教程只能在副本上复现，不照抄危险命令。 |
| S11 | [Immich 功能页](https://immich.app/features)，正文 | 提供备份、时间线、搜索、去重等功能。PhotoKeep 不重建云相册，也不把自托管说成无需维护。 |
| S12 | [Immich：备份与恢复](https://docs.immich.app/administration/backup-and-restore/)，正文 | 数据库备份不含照片视频，完整恢复还要媒体文件。用来设计恢复检查表；未执行真实恢复实验。 |
| S13 | [Ente：Metadata and Editing FAQ](https://ente.com/help/photos/faq/metadata-and-editing)，正文相关段落 | 官方承认 sidecar 匹配与版本差异会影响日期；建议保留原始导出并抽样检查。证明问题具体存在，不证明问题规模。 |
| S14 | [LibrePhotos：Google Takeout 导入](https://docs.librephotos.com/docs/user-guide/google-takeout/)，正文 | 现有软件可读取 sidecar，存在字段优先级和歧义处理。不能一律推荐先写回 EXIF；不同目标软件应分支指导。 |
| S15 | [pCloud 联盟招募](https://www.pcloud.com/affiliate)，正文 | 公开列 20% 一次性或订阅佣金、全球参与、PayPal 付款；同页同时出现 90 天与 45 天归因。仅列为待核实渠道。 |
| S16 | [pCloud 联盟帮助](https://help.pcloud.com/article/affiliate-program)，正文 | 写明 45 天 cookie、成功推荐后至少 45 天、PayPal 10 美元/电汇 500 美元门槛。公开描述不等于本人的收款账户已验证。 |
| S17 | [IDrive Referral Partner Program](https://www.idrive.com/reseller/)，正文 | 与批发转售项目不同：推荐计划公开列 25%，季度结算，客服由商家负责。本站只考虑推荐。 |
| S18 | [IDrive Partner Agreement](https://www.idrive.com/reseller/partner-terms)，正文，页面标注 2026-08-31 更新 | 合格订阅收入 25%；折扣码开户排除、年付按比例、每年至少一个新付费推荐等条件。不能将促销成交价简单乘 25% 当现金到账。 |
| S19 | [Amazon 美国标准佣金表](https://affiliate-program.amazon.com/help/node/topic/GRXPHT8U84RAYDXZ?library=true)，正文 | PC/PC Components 类 2.5%。硬盘等具体商品归类仍须核实，不能对所有设备一概套用。 |
| S20 | [AdSense 资格要求](https://support.google.com/adsense/answer/9724?hl=en)，正文 | 原创内容、政策要求、成年申请人等；页面没有“写满若干篇自动通过”的承诺。 |
| S21 | [AdSense：站点页面准备](https://support.google.com/adsense/answer/7299563?hl=en)，正文 | 原创价值、导航和体验是审核相关要求。整理已有资料不能冒充原创实测。 |
| S22 | [AdSense 项目政策](https://support.google.com/adsense/answer/48182?hl=en)，正文 | 不诱导或制造点击；广告与内容应可区分，不把非内容页面包装成广告页。 |
| S23 | [Mediavine 与 Journey 申请要求](https://www.mediavine.com/application-requirements/)，正文 | 当前主项目列最低年广告收入 5,000 美元；Journey 列 30 天内至少 1,000 次 Tier 1 国家会话。仍有质量审核。 |
| S24 | [Journey Minimum Requirements](https://journeymv.zendesk.com/hc/en-us/articles/24633185741723-Journey-Minimum-Requirements)，正文 | 还要求 GA4、原创与更新、真实受众；最低会话量不是批准保证。静态站接入方式需另行核实。 |
| S25 | [Google：欧洲地区 CMP 要求](https://support.google.com/adsense/answer/13554116?hl=en-GB)，公开完整摘录 | 面向 EEA、英国及瑞士的个性化广告需符合认证 CMP/TCF 等要求。不能仅因用户未登录就忽略广告数据处理。 |
| S26 | [AdSense 支付方式国家表](https://support.google.com/adsense/answer/1714397?hl=en-gb)，正文中国条目 | 中国条目列电汇及 Hyperwallet；不证明本人已通过账户、税务或银行审核。 |
| S27 | [FTC：Endorsement Guides FAQ](https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking)，正文及联盟披露段落 | 有利益关系时在推荐附近清晰披露，仅写“affiliate link”可能不足。此处用于产品披露设计，不代替主体法律审查。 |
| S28 | [Google：标记外链关系](https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links)，正文 | 商业链接使用 sponsored；普通官方参考链接与佣金链接应区别配置。 |
| S29 | [Google 搜索垃圾内容政策](https://developers.google.com/search/docs/essentials/spam-policies)，正文相关段落 | 规模化低价值内容、复制商家描述的薄联盟页存在风险；有原创价值的联盟内容并非一概禁止。 |
| S30 | [Google：高质量评测](https://developers.google.com/search/docs/specialty/ecommerce/write-high-quality-reviews)，正文 | 提倡第一手证据、测量和适用条件。未测试的页面应叫资料比较，不叫亲测排名。 |
| S31 | [Pew：AI 摘要出现时的搜索点击](https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/)，正文 | 基于 900 名美国成年人 2025 年 3 月浏览记录，含摘要结果传统链接点击 8%、不含时 15%。观察关联，不能推成所有网站流量下降同一比例。 |
| S32 | [Astro Content Collections](https://docs.astro.build/en/guides/content-collections/)，正文 schema 段落 | 支持构建时校验内容元数据。仅采用机制，不把文档当前版本直接升级到现有首站。 |
| S33 | [web.dev：Web Vitals](https://web.dev/articles/vitals)，正文指标段落 | 用 LCP、INP、CLS 与第 75 百分位设性能目标；本次没有站点运行测量。 |
| S34 | [NCA：2025 精品咖啡调查](https://www.ncausa.org/Newsroom/Specialty-coffee-consumption-hits-14-year-high)，正文 | 2025 年数据支持家庭咖啡有受众。页面已提示数据过时，因此只作历史候选参考，不冒充 2026 最新需求。 |
| S35 | [Fellow：Sponsorships & Affiliates](https://fellowproducts.com/pages/sponsorships)，正文/相关摘录 | 可申请咖啡设备联盟；公开正文未据此确认具体佣金或大陆结算。 |
| S36 | [CupTune](https://cuptune.com/)，正文 | 已有配方、计算、计时、日志与教程的一体化免费体验。是降低咖啡方案优先级的直接反证，未完整试用。 |
| S37 | [The Infinite Dial 2026](https://ssrs.com/insights/the-infinite-dial-2026/)，研究发布正文 | 美国播客受众增长支持播客领域初筛；听众规模不能推成新创作者规模，无法单独支持播客建站决策。 |
| S38 | [REI 联盟说明](https://www.rei.com/help/categories?a=Become-an-REI-Co-op-Affiliate---id--SnToxfZRRI-o6A7lkasoWA&hc=myOrders)，官方检索摘录 | 存在销售联盟说明；打开正文仅返回动态帮助壳，未确认费率。露营方向仅做浅筛，不作充分商业验证。 |

## 检索反证与访问限制

- `google takeout photos wrong dates missing json metadata` 返回了多家修复工具、开源项目及长文指南。`coffee brew calculator brew journal free pour over` 也返回多种完整免费方案。这里是研究工具的结果抽样，不是指定美国地区、无个性化的 Google 前十名排名审计。
- 照片整理并非空白市场。没有证据证明“PhotoKeep 独有”“竞争低”或“关键词有足够商业搜索量”。
- Backblaze 当前招募页面未成功取得。检索见到终止旧联盟的社区报告，但未据此认定现行官方结论；本次收入模型不依赖 Backblaze。
- ExifTool 官网和 Library of Congress 指定页未成功读取，不计入上面的 38 项。未拿未读资料充当技术依据。
- 原对话中的下载附件未取得。本次依据已读取的对话正文、项目文档和独立公开核查，不声称复核过附件。
