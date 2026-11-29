#!/usr/bin/env python3
"""Turn the raw Echo export into neutralized, publishable episode records."""
from __future__ import annotations
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW = json.loads((ROOT / "data/raw/echo-export.json").read_text(encoding="utf-8"))["episodes"]

# slug, category, level, title tweaks, extra scene / counterparts / alternatives
META = {}

def M(batch, lang, index, **kw):
    META[(batch, lang, index)] = kw

# ---------- English batch 1
M(1,"en",1, slug="en-workplace-self-introduction", category="workplace", level="B1",
  title_zh="自我介绍", title_source="A short self-introduction",
  scene="第一次和同事或面试官见面时，用一小段话介绍自己的工作背景和日常兴趣，不必展开完整履历。",
  counterparts=["Nice to meet you. Thanks for the introduction.", "Great, welcome to the team.", "What kind of work are you hoping to focus on here?"])
M(1,"en",2, slug="en-interview-walk-through-experience", category="interview", level="B2",
  title_zh="工作经历", title_source="Walking through your work experience",
  scene="面试里被要求“简单介绍一下经历”时，按时间线讲清角色变化，以及自己为什么做出这些选择。",
  counterparts=["Thanks, that’s helpful context.", "What made you decide to go back to hands-on work?", "How large were the teams you worked with?"])
M(1,"en",3, slug="en-workplace-explain-a-technical-decision", category="workplace", level="B2",
  title_zh="项目和技术决策", title_source="Explaining a project and a technical decision",
  scene="面试或团队分享时，用一个具体项目说明你发现问题、做出取舍、以及结果是什么。",
  counterparts=["What was the impact after you shipped that change?", "Did you consider any other options?", "How long did the rollout take?"])
M(1,"en",4, slug="en-workplace-daily-standup", category="workplace", level="B1",
  title_zh="每日站会", title_source="Giving a daily standup update",
  scene="日常站会上，按昨天、今天、阻塞三点说完，需要帮忙时直接说明找谁、在哪个频道跟进。",
  counterparts=["Thanks. I’ll take a look at the older module if you ping me.", "Sounds good. Any risk to the release?", "All right, let’s talk after the standup if you’re blocked."])
M(1,"en",5, slug="en-workplace-code-review-comments", category="workplace", level="B1",
  title_zh="Code review", title_source="Leaving code review comments",
  scene="在 pull request 里先肯定整体结构，再就重试等风险提出具体建议，而不是只说“再看看”。",
  counterparts=["Good point, I’ll add a backoff and update the tests.", "Thanks for the review, I’ll follow up this afternoon.", "Would you be open to a quick call if the change is larger than it looks?"])
M(1,"en",6, slug="en-workplace-confirm-a-requirement", category="workplace", level="B1",
  title_zh="确认需求", title_source="Confirming a requirement before you start",
  scene="动手写代码前，把两种理解复述一遍，请对方确认，避免返工。",
  counterparts=["Good catch. Please fall back to the default value.", "Yes, return an error when the field is missing.", "Let me check with the product owner and get back to you."])
M(1,"en",7, slug="en-daily-weekend-small-talk", category="daily", level="A2",
  title_zh="周末闲聊", title_source="Making small talk about the weekend",
  scene="周一进办公室或上会前，用两句真实、不夸张的话回应“周末过得怎么样”，并自然把话递回去。",
  counterparts=["That sounds like a nice reset.", "I had a quiet one too.", "Did you get outside at all?"])
M(1,"en",8, slug="en-travel-rebook-cancelled-flight", category="travel", level="B1",
  title_zh="机场改签", title_source="Rebooking a cancelled flight",
  scene="航班取消后，在柜台清楚说出目的、时限、行李，并接受经停，但要求行李一起改到新航班。",
  counterparts=["I can put you on a flight this evening, with one connection.", "Your bag will be tagged through to the final destination.", "Would you like a window or an aisle seat?"])
M(1,"en",9, slug="en-travel-report-hotel-room-problem", category="travel", level="A2",
  title_zh="酒店遇到问题", title_source="Reporting a problem with a hotel room",
  scene="房间空调故障或太吵时，先报房间号和问题，再提出维修或换房，并说明自己第二天要早起。",
  counterparts=["I’m sorry about that. I’ll send someone up right away.", "We do have a quieter room on another floor. I can move you now.", "Would you like us to check the air conditioning first?"])
M(1,"en",10, slug="en-workplace-disagree-in-a-meeting", category="workplace", level="B1",
  title_zh="会上提出不同意见", title_source="Disagreeing politely in a meeting",
  scene="会议上先承认对方的时间压力，再说明砍测试的风险，并给出一个可执行的折中方案。",
  counterparts=["That’s fair. Let’s keep the critical tests.", "I agree we shouldn’t cut all of them. What’s the smallest set?", "Can we revisit the scope after this sprint?"])

# English batch 2
M(2,"en",1, slug="en-workplace-first-meeting-with-new-team", category="workplace", level="B1",
  title_zh="新团队第一次开会", title_source="Introducing yourself on a first call with a new team",
  scene="加入新团队的第一次会上，用很短的话说明角色、当前工作，以及自己还在熟悉代码库。",
  counterparts=["Welcome, we’re glad you’re here.", "The repo is in the team channel if you need a starting point.", "Feel free to ask if anything in the backlog is unclear."])
M(2,"en",2, slug="en-interview-why-this-role", category="interview", level="B1",
  title_zh="为什么想做这个岗位", title_source="Explaining why you want this role",
  scene="面试被问到“为什么投这个职位”时，把管理经历和回到一线的动机说清楚，并落到这个岗位本身。",
  counterparts=["That makes sense. What are you hoping to learn here?", "How do you see that mix of experience helping this team?", "What would a good first six months look like for you?"])
M(2,"en",3, slug="en-interview-star-tight-deadline", category="interview", level="B2",
  title_zh="面试：赶工交付（STAR）", title_source="A STAR story about delivering under a tight deadline",
  scene="用 STAR 讲一次时间不够的交付：压力是什么、你怎么拆范围、第一期交出了什么、后续怎么补。",
  counterparts=["What did you leave out of the first release?", "How did the client react to the split?", "If you did it again, what would you change?"])
M(2,"en",4, slug="en-workplace-report-a-delay", category="workplace", level="B1",
  title_zh="进度延误怎么说", title_source="Explaining a delay without making excuses",
  scene="进度要晚一天时，先同步事实和原因，再给出新的完成时间和自己正在补的测试缺口。",
  counterparts=["Thanks for the early heads-up.", "Tomorrow is fine. Do you need any help with the test data?", "Let’s update the ticket so the rest of the team can see it."])
M(2,"en",5, slug="en-workplace-ask-a-colleague-for-help", category="workplace", level="B1",
  title_zh="向同事求助", title_source="Asking a colleague for help without dumping the problem",
  scene="改到不熟悉的旧代码时，先说明自己已经看过什么、卡在哪，再请对方指一下仍然有效的路径。",
  counterparts=["Sure, the path you want is in this package. I’ll drop a link.", "The old path is still used in one report. Don’t remove it yet.", "I have ten minutes after lunch if you want to walk through it."])
M(2,"en",6, slug="en-daily-order-at-a-restaurant", category="daily", level="A2",
  title_zh="餐厅点餐", title_source="Ordering food and flagging an allergy",
  scene="两人用餐时，先要位子，再点餐并清楚说明过敏原，避免只说“我不吃这个”。",
  counterparts=["Of course, a window table is free.", "I’ll check with the kitchen about peanut oil.", "Would you like anything to drink?"])
M(2,"en",7, slug="en-daily-see-a-doctor", category="daily", level="B1",
  title_zh="看病", title_source="Describing symptoms at a clinic",
  scene="没有预约但想当天就诊时，按症状、开始时间、饮食、用药和过敏把情况一次说清。",
  counterparts=["We can see you today. Please fill in this form.", "How high has the fever been?", "Are you able to drink water normally?"])
M(2,"en",8, slug="en-travel-ask-for-directions", category="travel", level="A2",
  title_zh="问路", title_source="Asking for directions on the street",
  scene="向路人打听最近的地铁站，先问路，再把自己的理解复述一遍并确认步行时间。",
  counterparts=["Yes, go straight and turn right at the second light.", "It should take about ten minutes on foot.", "If you see a pharmacy, you’ve gone too far."])
M(2,"en",9, slug="en-travel-report-missing-checked-bag", category="travel", level="B1",
  title_zh="托运行李没出来", title_source="Reporting a missing checked bag",
  scene="行李转盘没有自己的箱子时，带护照和行李票去柜台，说明颜色、标记、酒店地址，并要求送达。",
  counterparts=["I’ll file a report and give you a reference number.", "We can deliver the bag to your hotel once it arrives.", "Can you describe any unique marks on the suitcase?"])
M(2,"en",10, slug="en-interview-ask-questions-at-the-end", category="interview", level="B1",
  title_zh="面试结尾反问", title_source="Asking thoughtful questions at the end of an interview",
  scene="面试最后被问“你有什么想问的吗”时，用前三个月安排、代码评审和需求构成这类具体问题，而不是空泛夸奖。",
  counterparts=["In the first three months you’d work with a mentor on one service.", "We review every pull request, and we release once a week.", "It’s a mix, but there’s a fair amount of maintenance too."])

# English batch 3
M(3,"en",1, slug="en-interview-star-disagreement", category="interview", level="B2",
  title_zh="面试：意见不一致（STAR）", title_source="A STAR story about a disagreement at work",
  scene="讲一次和产品经理意见不同的经历：对方要走捷径，你如何说明风险、提出折中，以及最后怎么落地。",
  counterparts=["How did you keep the relationship constructive?", "What was the final decision?", "Would you handle the conversation the same way now?"])
M(3,"en",2, slug="en-interview-star-a-mistake-and-lesson", category="interview", level="B2",
  title_zh="面试：一次失误和教训", title_source="A STAR story about a mistake and what you changed",
  scene="讲一次预发通过但生产出问题的失误，重点放在你如何回滚、以及之后补上了哪类检查。",
  counterparts=["How quickly did you notice the problem?", "What check do you always add now?", "Who else needed to be informed?"])
M(3,"en",3, slug="en-workplace-walk-through-a-design", category="workplace", level="B2",
  title_zh="会上讲设计", title_source="Walking through a design at a high level",
  scene="设计评审里先按请求路径讲主流程，再主动说明下游故障时如何重试，方便别人提问。",
  counterparts=["What happens if the worker is down for more than an hour?", "Why an outbox table instead of a direct call?", "Can we see a sequence diagram after this?"])
M(3,"en",4, slug="en-workplace-reply-to-pr-review", category="workplace", level="B1",
  title_zh="回复别人对你 PR 的评论", title_source="Responding to review comments on your pull request",
  scene="别人指出重试逻辑的漏洞时，先承认，再说明你准备怎么改、测试怎么补、何时推送。",
  counterparts=["Thanks, that sounds good.", "Could you also add a log line when the max retry is hit?", "I’ll re-review once you push."])
M(3,"en",5, slug="en-workplace-stuck-on-local-setup", category="workplace", level="B1",
  title_zh="本地环境卡住了", title_source="Asking for help when local setup is stuck",
  scene="本地按 README 跑迁移失败时，先说明已尝试的步骤和具体报错，再请对方花一两分钟看一眼。",
  counterparts=["That’s a known gap in the README. You need to create the role first.", "I’ll send you the command we use.", "Are you on the latest Docker image?"])
M(3,"en",6, slug="en-travel-hotel-check-in", category="travel", level="A2",
  title_zh="酒店入住", title_source="Checking into a hotel",
  scene="入住时带护照和确认信息，同时一次问清无烟房、Wi-Fi、早餐和退房时间，避免来回跑前台。",
  counterparts=["Welcome, I have your reservation here.", "Breakfast starts at seven, and checkout is at eleven.", "The Wi-Fi password is on this card."])
M(3,"en",7, slug="en-daily-return-or-exchange-an-item", category="daily", level="A2",
  title_zh="退换货", title_source="Exchanging or returning an item",
  scene="带着收据和未使用的商品去柜台，优先换尺码，没有库存再退回到原卡。",
  counterparts=["We have that size in the back. I can exchange it now.", "If it’s out of stock, I can refund the original card.", "Do you still have the bag and the tags?"])
M(3,"en",8, slug="en-travel-immigration-and-customs", category="travel", level="B1",
  title_zh="入境与海关", title_source="Speaking at immigration and customs",
  scene="入境柜台说明来意、停留天数、住宿和回程，并准备好护照、入境卡和酒店确认。",
  counterparts=["What’s the purpose of your visit?", "How long will you be staying?", "Please go through to baggage claim."])
M(3,"en",9, slug="en-daily-invite-a-colleague-to-dinner", category="daily", level="A2",
  title_zh="约同事吃饭", title_source="Inviting a colleague to a casual dinner",
  scene="下班后约同事吃饭，把时间和地点说得轻松，并明确如果今晚不行可以改期，不施加压力。",
  counterparts=["Tonight works. There’s a place around the corner I like.", "I can’t tonight, but Thursday is open.", "Want to leave around six?"])
M(3,"en",10, slug="en-travel-call-to-extend-a-stay", category="travel", level="B1",
  title_zh="打电话要求延住", title_source="Calling a hotel to extend your stay",
  scene="电话里先报预订信息，再问能否多住一晚；原房没有就接受换房，同时问清费用。",
  counterparts=["We can keep you in the same room for one more night.", "That room is booked, but I can move you next door.", "The extra night would be charged to the same card."])

# English batch 4
M(4,"en",1, slug="en-workplace-flag-production-issue", category="workplace", level="B1",
  title_zh="生产故障同步", title_source="Flagging a production issue to the team",
  scene="生产出现超时错误时，尽快同步现象、开始时间、你已检查的范围和下一步，而不是等完全定位再开口。",
  counterparts=["Thanks, I’ll join the incident channel.", "Is customer impact limited to that one service?", "Can you post the error rate in the thread?"])
M(4,"en",2, slug="en-workplace-ask-for-a-day-off", category="workplace", level="A2",
  title_zh="请一天假", title_source="Asking for a day off with a short handover",
  scene="请一天假时，主动说明当天没有发布、交接写在哪、回来的日期，让经理容易点头。",
  counterparts=["Thursday is fine. Please drop the handover in the channel.", "Thanks for wrapping up the ticket first.", "Enjoy the day off, see you Friday."])
M(4,"en",3, slug="en-workplace-decline-work-this-week", category="workplace", level="B1",
  title_zh="委婉说明这周接不了", title_source="Turning down extra work for this week",
  scene="有人把新任务交给你时，先感谢，再说明本周已有排期，提出下周开始或请对方改派。",
  counterparts=["Monday works on my side.", "I’ll ask if someone else can pick this up this week.", "Thanks for being clear about the conflict."])
M(4,"en",4, slug="en-workplace-thank-a-colleague", category="workplace", level="A2",
  title_zh="感谢同事并记一笔功劳", title_source="Thanking a colleague and giving credit",
  scene="别人帮你避免了疏漏之后，当面或在频道里感谢，并在 PR 里写明对方的贡献。",
  counterparts=["Thanks, I appreciate you writing that down.", "Happy to help anytime.", "I’ll keep an eye on it in production too."])
M(4,"en",5, slug="en-workplace-ask-someone-to-slow-down", category="workplace", level="A2",
  title_zh="没听清，请对方说慢一点", title_source="Asking someone to slow down and confirming what you heard",
  scene="会议上没听清时，请对方说慢一点或写到聊天里，并用一句话确认截止日期和范围。",
  counterparts=["Yes, Friday, same scope.", "I’ll type it in the chat as well.", "Thanks for checking back."])
M(4,"en",6, slug="en-travel-hotel-check-out", category="travel", level="A2",
  title_zh="酒店退房", title_source="Checking out and leaving a bag at the desk",
  scene="退房时一次办完收据、刷卡、寄存行李到下午，并问路去最近的车站。",
  counterparts=["Here’s your receipt. We can hold the bag until three.", "The station is a five-minute walk to the left.", "Please take this luggage tag with you."])
M(4,"en",7, slug="en-travel-check-in-and-security", category="travel", level="A2",
  title_zh="值机和过安检", title_source="Checking in and asking about security",
  scene="柜台值机时确认托运、随身包、登机口和安检方向，并问电脑是否要单独取出。",
  counterparts=["Yes, the backpack can go as carry-on.", "You’re at gate 14. Be there by 10:20.", "Laptops need to come out at security."])
M(4,"en",8, slug="en-travel-ask-lunch-recommendation", category="travel", level="A2",
  title_zh="请人推荐午饭", title_source="Asking for a lunch recommendation",
  scene="在陌生街区向路人或酒店员工打听午饭：要本地、不太贵、不太辣，步行约十分钟，并问清是否要预订、能否刷卡。",
  counterparts=["There’s a small noodle shop around the corner. You can just walk in.", "They take cards, and it’s usually not too spicy.", "If that one is full, try the place next to the pharmacy."])
M(4,"en",9, slug="en-daily-order-at-a-cafe", category="daily", level="A2",
  title_zh="咖啡店点单", title_source="Ordering at a café and asking about wifi",
  scene="在咖啡店点冰咖啡、问 Wi-Fi 和插座，再顺便要一块不太甜的蛋糕，并确认是先付还是后付。",
  counterparts=["The wifi password is on the table card.", "Yes, you can use the outlet at that table.", "You can pay now. I’ll bring the cake over."])
M(4,"en",10, slug="en-daily-chat-about-running", category="daily", level="A2",
  title_zh="用跑步聊两句", title_source="Making small talk about running",
  scene="同事随口问周末时，用跑步作为轻松话题，谈感受即可，不必报成绩或赛事履历，并问问对方怎么运动。",
  counterparts=["I run a couple of times a week too.", "That sounds like a good easy run.", "I mostly swim, but I’ve been meaning to run more."])

# English batch 5
M(5,"en",1, slug="en-interview-why-back-to-hands-on", category="interview", level="B2",
  title_zh="面试：为什么从管理岗回到一线", title_source="Explaining why you went back to a hands-on role",
  scene="面试官问你为什么不再做管理时，诚实说明会议变多、自己更想靠近代码，并把它连到这个一线岗位。",
  counterparts=["What do you miss about leading a team, if anything?", "How do you work with managers now?", "What would make you consider a lead role again later?"])
M(5,"en",2, slug="en-workplace-escalate-a-blocker", category="workplace", level="B1",
  title_zh="向经理升级阻塞", title_source="Escalating a blocker to your manager",
  scene="等环境权限已经跟进多次仍没有结果时，向经理说明等待了多久、影响哪项测试、需要对方帮什么忙。",
  counterparts=["Thanks for flagging this. I’ll follow up with the platform team.", "Can you add the ticket number in the chat?", "Let’s set a cutoff for tomorrow morning."])
M(5,"en",3, slug="en-workplace-ask-to-walk-through-code", category="workplace", level="B1",
  title_zh="请同事一起过代码", title_source="Asking a colleague to walk you through some code",
  scene="能看懂主路径、但不确定超时重试时，先说明自己已经看过什么，再请对方一起走一遍，避免贸然改动。",
  counterparts=["Sure, I can walk you through it after lunch.", "The retry path is in this class. I’ll send you the link.", "Don’t change it yet — let’s read it together first."])
M(5,"en",4, slug="en-workplace-reschedule-a-meeting", category="workplace", level="A2",
  title_zh="请求改会议时间", title_source="Asking to reschedule a meeting",
  scene="临时去不了原定会议时，先道歉，再给出两个可选项，并强调这周仍想把设计过完。",
  counterparts=["Tomorrow at ten works for me.", "Thursday afternoon is better on my side.", "I’ll move the invite now."])
M(5,"en",5, slug="en-travel-missed-connection-risk", category="travel", level="B1",
  title_zh="航班延误，担心误了衔接航班", title_source="Asking about a delayed flight and a tight connection",
  scene="航班延误数小时、担心赶不上衔接航班时，请柜台查询能否赶上，或改到晚一点的航班，并确认行李。",
  counterparts=["You won’t make the original connection. I can rebook you now.", "There’s a later flight tonight with seats.", "Your bag will be moved onto the new itinerary."])
M(5,"en",6, slug="en-travel-ask-how-to-reach-the-city", category="travel", level="A2",
  title_zh="出机场后问怎么去市区", title_source="Asking how to get downtown from the airport",
  scene="抵达后向问讯处打听去市区酒店的方式，比较机场列车和公交，并问购票地点和耗时，必要时才打车。",
  counterparts=["The airport train is the fastest. It takes about forty minutes.", "Tickets are at the machines by those gates.", "A taxi will cost more and may take longer in traffic."])
M(5,"en",7, slug="en-travel-ask-about-breakfast-and-wifi", category="travel", level="A2",
  title_zh="酒店问早餐时间和 Wi-Fi", title_source="Asking about breakfast and hotel wifi",
  scene="入住后在前台一次问清早餐时间、是否含早、以及 Wi-Fi 名称和密码，因为稍后可能有工作电话。",
  counterparts=["Breakfast is from 6:30 to 10:00, and it’s included.", "The network name and password are on this card.", "The signal is strongest in the lobby if you need a backup."])
M(5,"en",8, slug="en-travel-take-a-taxi-to-the-hotel", category="travel", level="A2",
  title_zh="打车去酒店", title_source="Taking a taxi to your hotel",
  scene="上车前出示酒店地址，问清大概时间和能否刷卡，并说明不赶时间，堵车也可以。",
  counterparts=["Yes, I know that hotel. It should take about twenty minutes.", "I can take a card.", "There’s some traffic, but we’ll be fine."])
M(5,"en",9, slug="en-interview-strengths-and-improvements", category="interview", level="B2",
  title_zh="面试：优点和有待改进的地方", title_source="Talking about a strength and an area to improve",
  scene="被问优缺点时，优点举生产故障时能冷静收窄范围，待改进则选一个真实、可改进的点，并说明正在怎么做。",
  counterparts=["Can you give a recent example of that strength?", "How are you working on the area you want to improve?", "How do teammates usually describe you?"])
M(5,"en",10, slug="en-interview-working-with-overseas-clients", category="interview", level="B2",
  title_zh="讲和海外客户合作的经历", title_source="Talking about working with overseas clients",
  scene="面试谈到跨语言合作时，说明自己如何阅读需求、参加会议、写进度，以及从中学到的沟通习惯，不必报具体年份。",
  counterparts=["What was the hardest part of that communication?", "Did you ever need to clarify a requirement in writing?", "How do you handle time-zone differences now?"])

# Japanese batch 1
M(1,"ja",1, slug="ja-workplace-self-introduction", category="workplace", level="B1",
  title_zh="自我介绍", title_source="自己紹介（じこしょうかい）",
  scene="第一次用日语自我介绍时，说明来自哪里、做什么工作、日语使用情况，用礼貌体即可，不必堆履历细节。",
  counterparts=["はじめまして。こちらこそ、よろしくお願（ねが）いします。", "お仕事（しごと）は、どんなことをされているんですか。", "日本語（にほんご）、とても上手（じょうず）ですね。"])
M(1,"ja",2, slug="ja-daily-convenience-store-checkout", category="daily", level="A2",
  title_zh="便利店结账", title_source="コンビニで会計（かいけい）する",
  scene="在便利店买饭团、茶和便当时，请求加热、拒绝袋子和积分卡、用卡支付，并把小票也说清楚。",
  counterparts=["はい、お弁当（べんとう）温めますね。", "袋（ふくろ）はご入用（ごにゅうよう）ですか。", "タッチで大丈夫（だいじょうぶ）です。"])
M(1,"ja",3, slug="ja-travel-hotel-check-in", category="travel", level="A2",
  title_zh="酒店入住", title_source="ホテルにチェックインする",
  scene="晚上入住时出示护照和预订信息，提出无烟房，并确认第二天较早离开时的退房时间与 Wi-Fi。",
  counterparts=["ご予約（よやく）、確認（かくにん）できました。", "禁煙室（きんえんしつ）でご用意（ようい）します。", "チェックアウトは午前（ごぜん）11時（じ）です。"])
M(1,"ja",4, slug="ja-daily-order-teishoku", category="daily", level="A2",
  title_zh="定食屋点餐", title_source="定食屋（ていしょくや）で注文（ちゅうもん）する",
  scene="两个人进定食屋，先问座位，再点日换套餐，必要时请求把鱼换成鸡肉，并要水、结账。",
  counterparts=["はい、あちらお空（す）きです。", "鶏肉（とりにく）に変更（へんこう）できますよ。", "ご一緒（いっしょ）にお会計（かいけい）されますか。"])
M(1,"ja",5, slug="ja-travel-ask-for-directions", category="travel", level="A2",
  title_zh="问路", title_source="道（みち）を尋（たず）ねる",
  scene="向路人打听最近的车站，先问路，再复述“直走、第二个红绿灯右转”，并确认步行大约十分钟。",
  counterparts=["この道（みち）をまっすぐ行（い）って、二つ目（め）の信号（しんごう）を右（みぎ）です。", "歩（ある）いて十分（じゅっぷん）くらいですよ。", "迷（まよ）ったら、また聞（き）いてください。"])
M(1,"ja",6, slug="ja-daily-see-a-doctor", category="daily", level="B1",
  title_zh="看病", title_source="予約（よやく）なしで病院（びょういん）に行（い）く",
  scene="没有预约但想当天就诊，按发热、喉咙痛、咳嗽说明症状，并提到保险和希望对方说慢一点。",
  counterparts=["今日（きょう）診（み）られますので、こちらに記入（きにゅう）してください。", "熱（ねつ）はどれくらいありますか。", "少（すこ）しゆっくり話（はな）しますね。"])
M(1,"ja",7, slug="ja-travel-take-a-train", category="travel", level="A2",
  title_zh="坐电车", title_source="電車（でんしゃ）の乗（の）り方（かた）を確認（かくにん）する",
  scene="在站台确认电车是否去新宿、快速和各站停哪个更快、几号线、IC 卡能否用，以及下车门在哪一侧。",
  counterparts=["この電車（でんしゃ）は新宿（しんじゅく）に行（い）きます。", "快速（かいそく）のほうが早（はや）いです。", "ICカードで大丈夫（だいじょうぶ）です。"])
M(1,"ja",8, slug="ja-travel-immigration", category="travel", level="B1",
  title_zh="入境审查", title_source="入国審査（にゅうこくしんさ）で話（はな）す",
  scene="入境时说明旅游目的、大约十天、酒店在东京、回程航司，并出示护照、入境卡和预订确认。",
  counterparts=["滞在目的（たいざいもくてき）は何（なん）ですか。", "何泊（なんぱく）の予定（よてい）ですか。", "どうぞ、お進（すす）みください。"])
M(1,"ja",9, slug="ja-travel-reservation-not-found", category="travel", level="B1",
  title_zh="预订找不到", title_source="予約（よやく）が見（み）つからないとき",
  scene="前台说找不到预订时，出示确认邮件，说明入住晚数；若满房，请求介绍附近或合作酒店，并尽量保持原价条件。",
  counterparts=["確認（かくにん）メールを見（み）せていただけますか。", "少々（しょうしょう）お待（ま）ちください。", "近（ちか）くの提携（ていけい）ホテルをご案内（あんない）できます。"])
M(1,"ja",10, slug="ja-travel-take-a-taxi", category="travel", level="A2",
  title_zh="坐出租车", title_source="タクシーで移動（いどう）する",
  scene="坐出租车去目的地时出示酒店名片或地址，说明不赶时间不必上高速，并提前问能否刷卡、需要收据。",
  counterparts=["かしこまりました。こちらで停（と）めますね。", "カードでお支払（しはら）いできます。", "領収書（りょうしゅうしょ）、どうぞ。"])

# Japanese batch 2
M(2,"ja",1, slug="ja-travel-report-hotel-room-problem", category="travel", level="A2",
  title_zh="酒店房间有问题", title_source="部屋（へや）のトラブルを伝（つた）える",
  scene="房间空调不好用又比较吵时，报房间号，请人上来看，或请求换到更安静的房间，并说明第二天要早出。",
  counterparts=["ご不便（ふべん）、申（もう）し訳（わけ）ありません。すぐに伺（うかが）います。", "静（しず）かな部屋（へや）にご案内（あんない）できます。", "エアコンを確認（かくにん）してから、またご連絡（れんらく）します。"])
M(2,"ja",2, slug="ja-daily-buy-medicine", category="daily", level="B1",
  title_zh="药店买药", title_source="薬局（やっきょく）で市販薬（しはんやく）を買（か）う",
  scene="没有处方时，在药店说明从昨晚开始的发热、喉咙痛和咳嗽，询问退烧药和喉药，并请店员慢慢说明用法。",
  counterparts=["解熱剤（げねつざい）はこちらです。", "食後（しょくご）に飲（の）んでください。", "袋（ふくろ）はご入用（ごにゅうよう）ですか。"])
M(2,"ja",3, slug="ja-travel-buy-souvenirs", category="travel", level="A2",
  title_zh="买伴手礼", title_source="日持（ひも）ちするお土産（みやげ）を買（か）う",
  scene="买不太甜、较耐放的东京点心，问清份数、保质期、包装，并把预算控制在大约三千日元。",
  counterparts=["こちらは日持（ひも）ちしますよ。", "ギフト包装（ほうそう）できます。", "三千円（さんぜんえん）以内（いない）なら、これがおすすめで。"])
M(2,"ja",4, slug="ja-travel-train-delay", category="travel", level="B1",
  title_zh="电车延误", title_source="電車（でんしゃ）の遅延（ちえん）を確認（かくにん）する",
  scene="电车晚点或停运时，问下一班时间、是延误还是停运、换乘是否更快，以及赶不上末班时出租车在哪里。",
  counterparts=["遅（おく）れだけで、運休（うんきゅう）ではありません。", "次（つぎ）は10分（ぷん）後（ご）です。", "タクシー乗（の）り場（ば）は東口（ひがしぐち）です。"])
M(2,"ja",5, slug="ja-travel-lost-phone-on-train", category="travel", level="B1",
  title_zh="车上丢了手机", title_source="電車（でんしゃ）にスマホを忘（わす）れたとき",
  scene="可能把手机落在山手线、在新宿下车后，到柜台说明线路、颜色和型号，并留下联系方式请求通知。",
  counterparts=["忘（わす）れ物（もの）の届（とど）け出（で）はこちらです。", "今（いま）から手続き（てつづき）できます。", "見つかりましたら、ご連絡（れんらく）します。"])
M(2,"ja",6, slug="ja-travel-hotel-check-out", category="travel", level="A2",
  title_zh="酒店退房", title_source="ホテルをチェックアウトする",
  scene="退房时询问能否晚一点离开，或改成寄存行李，并办好收据、刷卡和去最近车站的路线。",
  counterparts=["レイトチェックアウトは難（むずか）しいですが、荷物（にもつ）はお預（あず）かりできます。", "領収書（りょうしゅうしょ）をこちらにご用意（ようい）しました。", "駅（えき）は左（ひだり）に歩（ある）いて五分（ごふん）です。"])
M(2,"ja",7, slug="ja-travel-missing-checked-bag", category="travel", level="B1",
  title_zh="托运行李没出来", title_source="預（あず）けた荷物（にもつ）が出（で）てこないとき",
  scene="到达后托运行李没有出来，出示护照和行李票，说明黑色箱子和红色标签，并请求送到市内酒店、留下查询号。",
  counterparts=["届（とど）け出（で）を取（と）りますので、少々（しょうしょう）お待（ま）ちください。", "ホテルまで配送（はいそう）できます。", "照会番号（しょうかいばんごう）はこちらです。"])
M(2,"ja",8, slug="ja-daily-phone-restaurant-reservation", category="daily", level="B1",
  title_zh="电话订餐厅", title_source="電話（でんわ）でレストランを予約（よやく）する",
  scene="打电话订今晚两个人的位子，给出大概时间、希望安静一些，并说明迟到是否需要联系。不必报出个人真名。",
  counterparts=["七時（しちじ）でしたらご案内（あんない）できます。", "遅（おく）れる場合（ばあい）は、お電話（でんわ）ください。", "ご予約（よやく）をお預（あず）かりしました。"])
M(2,"ja",9, slug="ja-daily-order-at-a-cafe", category="daily", level="A2",
  title_zh="咖啡店", title_source="カフェで注文（ちゅうもん）する",
  scene="在咖啡店点冰咖啡，询问是否可在店内饮用、插座和 Wi-Fi，再要一块不太甜的蛋糕，并确认何时结账。",
  counterparts=["店内（てんない）でどうぞ。", "パスワードはこちらです。", "お会計（かいけい）は先（さき）に済（す）ませてください。"])
M(2,"ja",10, slug="ja-travel-ask-koban-for-directions", category="travel", level="A2",
  title_zh="交番问路", title_source="交番（こうばん）で道（みち）を尋（たず）ねる",
  scene="迷路后到交番，出示酒店名片或地址，确认现在所在位置，并请对方用较慢的语速说明最简单的走法。",
  counterparts=["今（いま）はこちらの交差点（こうさてん）です。", "歩（ある）いて行（い）けますよ。", "地図（ちず）に書（か）きましょうか。"])

# Japanese batch 3
M(3,"ja",1, slug="ja-daily-izakaya-with-coworkers", category="daily", level="A2",
  title_zh="居酒屋和同事吃饭", title_source="居酒屋（いざかや）で注文（ちゅうもん）する",
  scene="三人没有预订进居酒屋，先问能否入座，再点生啤和不太辣的下酒菜，并说明最后一起结账。",
  counterparts=["三人（さんにん）様（さま）でしたら、こちらへどうぞ。", "おすすめはこれです。あまり辛（から）くないですよ。", "お会計（かいけい）はまとめで大丈夫（だいじょうぶ）です。"])
M(3,"ja",2, slug="ja-travel-missed-your-stop", category="travel", level="B1",
  title_zh="坐过站", title_source="乗（の）り過（す）ごしたとき",
  scene="坐过一站后，先问能否在下一站下，再确认如何坐反方向回去，以及用 IC 卡会不会产生追加费用。",
  counterparts=["次（つぎ）の駅（えき）で降（お）りられます。", "反対方向（はんたいほうこう）に乗（の）れば戻（もど）れます。", "ICカードなら、追加料金（ついかりょうきん）はかからないことが多（おお）いです。"])
M(3,"ja",3, slug="ja-travel-find-boarding-gate", category="travel", level="A2",
  title_zh="机场找登机口", title_source="空港（くうこう）でゲートを確認（かくにん）する",
  scene="拿着登机牌问讯登机口、起飞时间和安检是否还来得及，并确认水要不要在安检前喝掉。",
  counterparts=["ゲートは12番（ばん）です。", "出発（しゅっぱつ）までまだ間（ま）に合（あ）います。", "お水（みず）は検査（けんさ）の前（まえ）に飲（の）んでください。"])
M(3,"ja",4, slug="ja-travel-send-luggage-to-hotel", category="travel", level="B1",
  title_zh="把行李寄到酒店", title_source="荷物（にもつ）をホテルに送（おく）る",
  scene="在柜台把行李寄到酒店，说明内容没有易碎品，出示地址和名片，询问送达时间、收据、刷卡和追踪号。",
  counterparts=["明日（あした）の午後（ごご）までにお届（とど）けできます。", "カードでお支払（しはら）いできます。", "追跡番号（ついせきばんごう）はこちらです。"])
M(3,"ja",5, slug="ja-daily-wrong-dish-arrived", category="daily", level="A2",
  title_zh="菜上错了", title_source="料理（りょうり）を取（と）り替（か）えてもらう",
  scene="上错菜时礼貌说明自己点的是烤鱼、上来的是肉，请求核对菜单并更换，同时表示不赶时间。",
  counterparts=["申（もう）し訳（わけ）ありません。確認（かくにん）します。", "焼（や）き魚（ざかな）に変更（へんこう）しますね。", "少々（しょうしょう）お待（ま）ちください。"])
M(3,"ja",6, slug="ja-travel-buy-shinkansen-ticket", category="travel", level="B1",
  title_zh="买新干线票", title_source="新幹線（しんかんせん）の切符（きっぷ）を買（か）う",
  scene="从东京去京都时，询问下一班时间、指定席和自由席、靠窗座位，以及回程是否也该先订、IC 卡能否用。",
  counterparts=["次（つぎ）は13時（じ）発（はつ）です。", "指定席（していせき）の窓側（まどがわ）が空（あ）いています。", "帰（かえ）りも今（いま）予約（よやく）できますよ。"])
M(3,"ja",7, slug="ja-travel-extend-hotel-stay", category="travel", level="A2",
  title_zh="酒店延住", title_source="ホテルにもう一泊（いっぱく）する",
  scene="原计划住到明天，询问能否再住一晚、尽量同一间房，若满房可换房，并确认费用、刷卡和退房时间。",
  counterparts=["同（おな）じお部屋（へや）で延長（えんちょう）できます。", "料金（りょうきん）はこちらになります。", "チェックアウトは11時（じ）のままです。"])
M(3,"ja",8, slug="ja-travel-rent-wifi-or-buy-sim", category="travel", level="B1",
  title_zh="租 Wi-Fi 或买 SIM", title_source="SIMカードやポケットWi-Fiを借（か）りる",
  scene="计划停留十天左右，在柜台比较 SIM 和随身 Wi-Fi，询问流量、设置、用法说明，以及能否在机场归还。",
  counterparts=["十日（とおか）でしたら、このプランが足（た）りやすいです。", "設定（せってい）はこちらで行（おこな）います。", "空港（くうこう）での返却（へんきゃく）もできます。"])
M(3,"ja",9, slug="ja-daily-shop-at-a-supermarket", category="daily", level="A2",
  title_zh="超市购物", title_source="スーパーで買（か）い物（もの）する",
  scene="在超市询问蔬菜柜、淡口酱油、保质期位置，以及便当加热、自助收银、袋子和支付方式。",
  counterparts=["野菜（やさい）はあちらの売（う）り場（ば）です。", "賞味期限（しょうみきげん）はここに書（か）いてあります。", "セルフレジでも大丈夫（だいじょうぶ）です。"])
M(3,"ja",10, slug="ja-daily-cancel-restaurant-reservation", category="daily", level="B1",
  title_zh="取消餐厅预约", title_source="レストランの予約（よやく）をキャンセルする",
  scene="因临时有事取消今晚的两人预约，说明人数和时间，询问是否有取消费用，以及改日再订是否可以。",
  counterparts=["キャンセルを受（う）けたまわりました。", "本日（ほんじつ）ですと、キャンセル料（りょう）はかかりません。", "またご予約（よやく）お待（ま）ちしています。"])

# Japanese batch 4
M(4,"ja",1, slug="ja-daily-split-the-bill", category="daily", level="A2",
  title_zh="分开付账", title_source="割（わ）り勘（かん）で会計（かいけい）する",
  scene="三人用餐后要求 AA，确认能否分别刷卡，并请把收据开成三份。",
  counterparts=["割（わ）り勘（かん）で大丈夫（だいじょうぶ）です。", "お一人（ひとり）ずつお願（ねが）いします。", "領収書（りょうしゅうしょ）を三枚（さんまい）ご用意（ようい）します。"])
M(4,"ja",2, slug="ja-daily-politely-decline-drinks", category="daily", level="B1",
  title_zh="礼貌地推掉酒会", title_source="飲み会（のみかい）を丁寧（ていねい）に断（ことわ）る",
  scene="想去但当天已经有约时，先感谢邀请，说明今晚不行，并主动提出下周可以再约，避免只说“没空”。",
  counterparts=["また来週（らいしゅう）、声（こえ）をかけますね。", "分（わ）かりました。お気（き）をつけて。", "今度（こんど）是非（ぜひ）。"])
M(4,"ja",3, slug="ja-travel-tourist-office-recommendations", category="travel", level="A2",
  title_zh="旅游咨询处问路和推荐", title_source="観光案内所（かんこうあんないじょ）で聞（き）く",
  scene="在旅游咨询处询问当天步行可及、不太拥挤的推荐，下雨时的室内选项、门票价格，并请在地图上做标记。",
  counterparts=["歩（ある）いて15分（ぷん）のところに、こちらの施設（しせつ）があります。", "雨（あめ）の日（ひ）は、この博物館（はくぶつかん）がおすすめです。", "地図（ちず）に印（しるし）をつけました。"])
M(4,"ja",4, slug="ja-travel-exchange-money", category="travel", level="A2",
  title_zh="换钱", title_source="両替（りょうがえ）をする",
  scene="在兑换柜台把人民币换成日元，出示护照，询问汇率和手续费，并请求搭配大额和小额纸币、开具收据。",
  counterparts=["今日（きょう）のレートはこちらです。", "手数料（てすうりょう）が少（すこ）しいただきます。", "一万円札（いちまんえんさつ）と千円札（せんえんさつ）でご用意（ようい）します。"])
M(4,"ja",5, slug="ja-travel-take-a-bus", category="travel", level="A2",
  title_zh="坐公交", title_source="バスの乗（の）り方（かた）を確認（かくにん）する",
  scene="上车前确认公交是否去东京站、票价、能否用 IC 卡、在哪里下，以及下车按钮和下一站站名。",
  counterparts=["このバスで東京駅（とうきょうえき）に行（い）けます。", "ICカードが使（つか）えます。", "降車（こうしゃ）ボタンはこちらです。"])
M(4,"ja",6, slug="ja-travel-use-a-coin-locker", category="travel", level="A2",
  title_zh="用投币储物柜", title_source="コインロッカーを使（つか）う",
  scene="询问储物柜位置、能否放下行李箱、一天的费用、是密码还是钥匙，以及最晚可取时间和超时后果。",
  counterparts=["大（おお）きいサイズはあちらです。", "暗証番号式（あんしょうばんごうしき）です。", "時間（じかん）を過（す）ぎると、延長料金（えんちょうりょうきん）がかかります。"])
M(4,"ja",7, slug="ja-travel-ask-about-nearby-dinner", category="travel", level="A2",
  title_zh="问酒店附近的晚饭", title_source="ホテルの近（ちか）くで夕食（ゆうしょく）を探（さが）す",
  scene="向酒店前台打听附近不太贵、不太辣的晚饭，询问是否要预订、步行时间和有没有英文菜单，并要一张地图或名片。",
  counterparts=["歩（ある）いて五分（ごふん）のところで、このお店（みせ）がおすすめです。", "予約（よやく）なしでも入（はい）れますよ。", "地図（ちず）と名刺（めいし）をお渡（わた）しします。"])
M(4,"ja",8, slug="ja-travel-buy-attraction-tickets", category="travel", level="A2",
  title_zh="景点买门票", title_source="入場券（にゅうじょうけん）を買（か）う",
  scene="购买当天两张门票时，确认有效期、闭馆时间、能否存包、可否拍照、有无日语或英语语音导览，以及能否刷卡。",
  counterparts=["本日（ほんじつ）有効（ゆうこう）です。閉館（へいかん）は18時（じ）です。", "荷物（にもつ）はロッカーにお預（あず）けいただけます。", "音声（おんせい）ガイドは日本語（にほんご）と英語（えいご）があります。"])
M(4,"ja",9, slug="ja-workplace-standup-in-japanese", category="workplace", level="B1",
  title_zh="用日语同步站会进度", title_source="日本語（にほんご）でスタンドアップする",
  scene="用日语做简短站会：昨天完成了什么、今天做什么、有没有卡住，需要时再请熟悉旧模块的同事看一眼。",
  counterparts=["了解（りょうかい）です。必要（ひつよう）なら見（み）ますよ。", "プルリクエスト、後（あと）で確認（かくにん）します。", "他（ほか）に共有（きょうゆう）はありますか。"])
M(4,"ja",10, slug="ja-daily-return-or-exchange", category="daily", level="A2",
  title_zh="退换货", title_source="サイズが合（あ）わない商品（しょうひん）を交換（こうかん）する",
  scene="带着昨天的收据和未使用商品去换尺码，没有库存则退回原卡，并确认手续是否还缺材料。",
  counterparts=["別（べつ）のサイズがございます。交換（こうかん）できます。", "在庫（ざいこ）がなければ、元（もと）のカードに返金（へんきん）します。", "レシートがあれば十分（じゅうぶん）です。"])

# Japanese batch 5
M(5,"ja",1, slug="ja-travel-charge-transit-ic-card", category="travel", level="A2",
  title_zh="交通系 IC 卡充值", title_source="交通系（こうつうけい）ICカードにチャージする",
  scene="第一次给交通系 IC 卡现金充值 5000 日元，询问充值后余额、能否在公交和便利店使用，以及有没有期限或注意事项，并要收据。",
  counterparts=["5000円分（ごせんえんぶん）、チャージしました。残高（ざんだか）はこちらです。", "バスやコンビニでも使（つか）えますよ。", "レシート、どうぞ。"])
M(5,"ja",2, slug="ja-travel-leave-luggage-at-hotel", category="travel", level="A2",
  title_zh="出门前在酒店寄存行李", title_source="チェックアウト前（まえ）に荷物（にもつ）を預（あず）ける",
  scene="当天下午才退房时，询问能否先寄存行李箱和袋子到傍晚、中途能否取回、在哪里拿寄存凭证，贵重物品自己带着。",
  counterparts=["夕方（ゆうがた）までお預（あず）かりできます。", "預（あず）かり証（しょう）はフロントでお渡（わた）しします。", "途中（とちゅう）で取（と）りに戻（もど）ることもできます。"])
M(5,"ja",3, slug="ja-travel-confirm-train-on-platform", category="travel", level="A2",
  title_zh="在站台确认列车", title_source="ホームで電車（でんしゃ）を確認（かくにん）する",
  scene="上车前确认这趟是否去新宿、是快速还是各站停、下一站、所需时间、站台是否正确，以及新宿前一站叫什么，以免坐过。",
  counterparts=["この電車（でんしゃ）は新宿（しんじゅく）行（ゆ）きの各駅停車（かくえきていしゃ）です。", "このホームで合（あ）っています。", "一つ前（まえ）はこの駅（えき）です。"])
M(5,"ja",4, slug="ja-travel-ask-about-last-train", category="travel", level="B1",
  title_zh="问末班电车", title_source="終電（しゅうでん）を確認（かくにん）する",
  scene="晚上要去新宿时，询问末班车时间、现在出发是否来得及、误了以后出租车在哪里，以及末班车的站台。",
  counterparts=["終電（しゅうでん）は23時50分（じごじゅっぷん）です。今（いま）から十分（じゅうぶん）間（ま）に合（あ）います。", "乗（の）り場（ば）は3番線（ばんせん）です。", "タクシー乗（の）り場（ば）は西口（にしぐち）です。"])
M(5,"ja",5, slug="ja-daily-order-ramen", category="daily", level="A2",
  title_zh="拉面店点餐", title_source="ラーメン屋（や）で注文（ちゅうもん）する",
  scene="第一次去拉面店，先问推荐，再点酱油拉面、普通硬度、加味玉，确认辣度和大盛价格，并问是吃完再结账吗。",
  counterparts=["おすすめは醤油（しょうゆ）ラーメンです。", "味玉（あじたま）、追加（ついか）できますよ。", "お会計（かいけい）は食（た）べ終（お）わってからで大丈夫（だいじょうぶ）です。"])
M(5,"ja",6, slug="ja-daily-explain-a-food-allergy", category="daily", level="B1",
  title_zh="说明食物过敏", title_source="食物（しょくもつ）アレルギーを伝（つた）える",
  scene="对虾和蟹过敏时，点餐前确认这道菜和高汤有没有海鲜，询问有没有过敏对应菜单，并请对方推荐可以吃的菜。",
  counterparts=["この料理（りょうり）には海鮮（かいせん）がはいっています。", "アレルギー対応（たいおう）のメニューはこちらです。", "だしも確認（かくにん）しますね。"])
M(5,"ja",7, slug="ja-travel-ask-someone-to-slow-down", category="travel", level="A2",
  title_zh="请对方说慢一点并确认理解", title_source="ゆっくり話（はな）してもらい、内容（ないよう）を確認（かくにん）する",
  scene="听懂一些日语但跟不上语速时，请对方说慢一点，复述“坐这趟、下一站换乘”，并请再报一次站名或写在纸上。",
  counterparts=["はい、この電車（でんしゃ）に乗（の）って、次（つぎ）の駅（えき）で乗（の）り換（か）えです。", "駅名（えきめい）を書（か）きますね。", "ゆっくりもう一度（いちど）言（い）います。"])
M(5,"ja",8, slug="ja-travel-airport-tax-refund", category="travel", level="B1",
  title_zh="机场退税", title_source="空港（くうこう）で免税（めんぜい）手続き（てつづき）をする",
  scene="在机场办理退税时，带齐收据和护照，确认在哪里办理、袋子能否打开、退回现金还是退到卡上，以及所需时间。",
  counterparts=["手続き（てつづき）はここでできます。", "カードへの返金（へんきん）になります。", "少々（しょうしょう）お時間（じかん）がかかります。"])
M(5,"ja",9, slug="ja-travel-day-visit-onsen", category="travel", level="B1",
  title_zh="询问温泉能否日帰り入浴", title_source="日帰（ひがえ）りで温泉（おんせん）に入（はい）れるか聞（き）く",
  scene="询问温泉是否对非住宿客人开放、费用、毛巾浴衣能否租、要不要预约、最后受理和闭馆时间，以及淋浴注意事项和贵重物品柜。",
  counterparts=["日帰（ひがえ）り入浴（にゅうよく）できます。予約（よやく）は不要（ふよう）です。", "タオルと浴衣（ゆかた）は貸（か）し出（だ）しがあります。", "最終受付（さいしゅううけつけ）は20時（じ）です。"])
M(5,"ja",10, slug="ja-travel-left-something-in-the-room", category="travel", level="B1",
  title_zh="退房后发现东西落在房间", title_source="チェックアウト後（ご）に忘（わす）れ物（もの）を頼（たの）む",
  scene="退房后发现充电器落在房间，报房间号并询问能否寄到现在住的酒店、运费自理，找不到也请回一下电话。不要使用真实姓名或原来的房间号。",
  counterparts=["お部屋（へや）を確認（かくにん）します。", "見つかれば、着払（ちゃくばら）いでお送（おく）りできます。", "結果（けっか）にかかわらず、ご連絡（れんらく）します。"])

PUBLISHED = {
    "en-travel-ask-lunch-recommendation",
    "ja-travel-charge-transit-ic-card",
}

CUSTOM_FIELDS = {
    (3, "en", 10): {
        "script_source": "Hi, I'm calling about my reservation. I booked one night starting today, and I was hoping to stay one more night if you have a room. If that room isn't available, would it be possible to move me to another room for the second night? I can also check out and look nearby if that's easier. Could you tell me the rate for the extra night? Thank you, I appreciate your help.",
        "translation_zh": "你好，我打电话是想问一下我的预订。我订的是今天起住一晚，如果还有房，希望能再住一晚。如果原房间没有了，第二天能不能帮我换到别的房间？如果这样更方便，我也可以先退房，再在附近另找。能告诉我多住一晚的房价吗？谢谢，非常感谢你的帮助。",
        "key_phrases": [
            {"phrase": "I'm calling about my reservation", "meaning_zh": "我打电话是想问一下我的预订", "alternative": "I'm calling about a booking I made"},
            {"phrase": "I was hoping to stay one more night", "meaning_zh": "希望能再住一晚", "alternative": "I'd like to extend my stay by one night"},
            {"phrase": "If that room isn't available", "meaning_zh": "如果那间房没有了", "alternative": "If you don't have that room"},
            {"phrase": "I can also check out and look nearby", "meaning_zh": "我也可以先退房，再在附近另找", "alternative": "I can look for another hotel nearby"},
            {"phrase": "the rate for the extra night", "meaning_zh": "多住一晚的房价", "alternative": "the price for one more night"},
        ],
    },
    (5, "en", 10): {
        "script_source": "I spent several years doing Java development for overseas clients, including Japanese teams. A lot of the communication was in Japanese: reading spec documents, joining meetings, and writing status updates. What I learned is that the style is often more precise and more careful. People expect you to confirm the requirement before you start, and to flag a risk early, even if it feels small. That habit has stayed with me. Even now, when I pick up a ticket, I try to restate the requirement and call out any assumptions first. I think that's one reason I can work smoothly with overseas teams, not just Japanese ones. I'm a bit rusty on spoken Japanese now, but the working style is still with me.",
        "translation_zh": "我有几年时间在做面向海外客户的 Java 开发，其中也包括日本团队。很多沟通都是用日语：看规格书、参加会议、写进度说明。我学到的一点是，这种风格往往更精确、也更谨慎。对方会希望你开工前先确认需求，有风险就算看起来不大，也要尽早提出来。这个习惯一直留到了现在。就算现在拿一张工单，我也会先复述需求，并把假设讲清楚。我觉得这也是我能比较顺畅地跟海外团队合作的原因，不只是日本团队。口语日语现在有点生疏了，但这套工作方式还在。",
        "key_phrases": [
            {"phrase": "doing Java development for overseas clients", "meaning_zh": "做面向海外客户的 Java 开发", "alternative": "working with overseas clients on Java projects"},
            {"phrase": "confirm the requirement before you start", "meaning_zh": "开工前先确认需求", "alternative": "double-check the requirement first"},
            {"phrase": "flag a risk early", "meaning_zh": "尽早提出风险", "alternative": "raise a risk early"},
            {"phrase": "restate the requirement and call out any assumptions", "meaning_zh": "先复述需求，并把假设讲清楚", "alternative": "repeat the requirement and mention any assumptions"},
            {"phrase": "I'm a bit rusty on spoken Japanese now", "meaning_zh": "口语日语现在有点生疏了", "alternative": "my spoken Japanese is a little rusty now"},
        ],
    },
    (1, "en", 1): {
        "script_source": "Hi, I'm a software engineer based in China. I've been in software for many years, mostly as a Java backend engineer. I spent a long time working with overseas clients, and later I led engineering teams in a couple of companies. These days I've gone back to hands-on coding, still on the Java side, and I'm enjoying being close to the code again. Outside of work, I like running, and I also try to keep my weekends reasonably quiet. I'm looking forward to working with you.",
        "translation_zh": "你好，我是一名软件工程师，在中国工作。我做软件已经很多年了，主要是 Java 后端。我有很长一段时间在和海外客户协作，后来也带过几家公司的工程团队。现在我又回到一线写代码，还是做 Java，挺享受再靠近代码的感觉。工作以外我喜欢跑步，也尽量把周末过得安静一些。很期待和大家一起工作。",
        "key_phrases": [
            {"phrase": "I'm based in China", "meaning_zh": "我在中国工作 / 我常住中国", "alternative": "I live in China"},
            {"phrase": "I've been in software for many years", "meaning_zh": "我做软件已经很多年了", "alternative": "I've worked in software for a long time"},
            {"phrase": "I led engineering teams", "meaning_zh": "我带过工程团队", "alternative": "I was in a leadership role"},
            {"phrase": "I've gone back to hands-on coding", "meaning_zh": "我回到一线写代码了", "alternative": "I'm back to writing code every day"},
            {"phrase": "I'm looking forward to working with you", "meaning_zh": "很期待和你一起工作", "alternative": "I'm glad to be working with you"},
        ],
    },
    (1, "en", 2): {
        "script_source": "I started my career as a Java developer, mainly on projects for overseas clients, so I got used to working across language and time zones early on. Later I moved into a team-lead role, first on business software, and then on projects for a mix of company and public-sector clients. More recently I've chosen to go back to the front line as a Java backend engineer. I still care about architecture and delivery, but I also wanted to stay close to the code and keep my hands-on skills sharp. That mix of leadership experience and deep backend work is what I hope to bring to a team.",
        "translation_zh": "我是从 Java 开发做起的，主要是面向海外客户的项目，所以很早就习惯了跨语言、跨时区协作。后来我转到了带团队的岗位，先是做企业软件，之后也做过面向公司和公共部门客户的项目。最近我选择回到一线，做 Java 后端工程师。我还是关心架构和交付，但我也想贴近代码，把手上的技术保持在线。我希望带给团队的，就是这段管理经验和比较深的后端功底。",
        "key_phrases": [
            {"phrase": "I started my career as", "meaning_zh": "我是从……开始做起的", "alternative": "I began as"},
            {"phrase": "I moved into a team-lead role", "meaning_zh": "我转到了带团队的岗位", "alternative": "I later led a team"},
            {"phrase": "I've chosen to go back to the front line", "meaning_zh": "我选择回到一线", "alternative": "I decided to return to hands-on work"},
            {"phrase": "stay close to the code", "meaning_zh": "贴近代码", "alternative": "keep working close to the code"},
            {"phrase": "what I hope to bring to a team", "meaning_zh": "我希望带给团队的是……", "alternative": "what I can offer a team"},
        ],
    },
    (1, "ja", 1): {
        "script_source": "はじめまして。ソフトウェアエンジニアの者（もの）です。中国（ちゅうごく）から来（き）ました。ソフトウェアの仕事（しごと）を長年（ながねん）やっていて、以前（いぜん）は海外（かいがい）のお客様（きゃくさま）向（む）けの開発（かいはつ）も担当（たんとう）していました。今（いま）はまた現場（げんば）に戻（もど）って、Javaのバックエンドをしています。日本語（にほんご）は仕事（しごと）でも使（つか）っていたんですが、しばらくブランクがあるので、また勉強（べんきょう）し直（なお）しているところです。どうぞよろしくお願（ねが）いします。",
        "translation_zh": "初次见面。我是做软件工程的，从中国来。我做软件已经很多年了，以前也负责过面向海外客户的开发。现在又回到一线，做 Java 后端。日语在工作里用过，不过有一段时间没用，所以正在重新学。请多关照。",
        "key_phrases": [
            {"phrase": "ソフトウェアエンジニアの者（もの）です", "meaning_zh": "我是做软件工程的（比直接报名更中性）", "alternative": "エンジニアをしています"},
            {"phrase": "〜から来（き）ました", "meaning_zh": "我从……来", "alternative": "〜出身（しゅっしん）です"},
            {"phrase": "現場（げんば）に戻（もど）って", "meaning_zh": "回到现场 / 回到一线", "alternative": "また開発（かいはつ）の仕事（しごと）に戻（もど）って"},
            {"phrase": "勉強（べんきょう）し直（なお）しているところです", "meaning_zh": "正在重新学", "alternative": "復習（ふくしゅう）しているところです"},
            {"phrase": "どうぞよろしくお願（ねが）いします", "meaning_zh": "请多关照", "alternative": "今後（こんご）ともよろしくお願（ねが）いします"},
        ],
    },
}

TEXT_FIXES = [
    (r"\bI'm Lin, and I'll be joining\b", "I'll be joining"),
    (r"\bI'm Lin, and I\b", "I"),
    (r"\bI'm Lin, and\b", "I'm"),
    (r"\bHi, my name is Lin, and\b", "Hi, "),
    (r"\bunder the name Lin\b", "under the name on the reservation"),
    (r"\bunder Lin\b", "under the name on the reservation"),
    (r", under the name Lin\b", ", under the name on the reservation"),
    (r"\bI'm Lin\b", "I have a reservation"),
    (r"我叫 Lin", "我有预订"),
    (r"我是 Lin", "我有预订"),
    (r"名字是 Lin", "预订信息在这里"),
    (r"我叫 Lin。", "我有预订。"),
    (r"\broom 1216\b", "room 305"),
    (r"\broom 502\b", "room 408"),
    (r"房间号是 502", "房间号是 408"),
    (r"房间号是 1216", "房间号是 305"),
    (r"\b1216\b", "305"),
    (r"\bHangzhou, China\b", "China"),
    (r"\bin Hangzhou\b", "in China"),
    (r"\bHangzhou\b", "China"),
    (r"about twenty years", "many years"),
    (r"大概二十年了", "已经很多年了"),
    (r"二十年（にじゅうねん）ほど", "長年（ながねん）"),
    (r"the payment API work", "the integration work"),
    (r"the payment API", "the service API"),
    (r"on the payment API", "on the service API"),
    (r"the payment service", "this service"),
    (r"the payment retry work", "the retry work"),
    (r"the old billing module", "the older module"),
    (r"the billing module", "the older module"),
    (r"the billing change", "the account-update work"),
    (r"stayed home with my family", "stayed home and kept the weekend quiet"),
    (r"spend a lot of time with my family", "try to keep my weekends reasonably quiet"),
    (r"I've done a few marathons, though nothing too serious lately. This weekend was just an easy one",
     "I've been running for a while, though nothing too serious lately. This weekend was just an easy long run"),
    (r"I've done a few marathons, though nothing too serious lately", "I've been running for a while, though nothing too serious lately"),
    (r"I spent quite a few years as a technical director, mainly in ToB and ToG software companies",
     "I spent quite a few years leading engineering teams, mainly at software companies"),
    (r"as a technical director", "in a leadership role"),
    (r"a tech director", "a team lead"),
    (r"tech director", "team lead"),
    (r"名前（なまえ）はリンです。", "予約（よやく）の確認（かくにん）はこちらです。"),
    (r"名前（なまえ）はリンです", "予約（よやく）の確認（かくにん）はこちらです"),
    (r"リンという名前（なまえ）で", "こちらの名前（なまえ）で"),
    (r"リンと申（もう）します。", "ソフトウェアエンジニアの者（もの）です。"),
    (r"リンです。", ""),
    (r"。リンです。", "。"),
    (r"リンです", ""),
    (r"中国（ちゅうごく）の杭州（こうしゅう）から来（き）ました。", "中国（ちゅうごく）から来（き）ました。"),
    (r"部屋番号（へやばんごう）は1216です。", "部屋番号（へやばんごう）は305です。"),
    (r"部屋番号（へやばんごう）は502でした。", "部屋番号（へやばんごう）は408でした。"),
    (r"古（ふる）い課金（かきん）モジュール", "古（ふる）いモジュール"),
    (r"家（いえ）で家族（かぞく）と約束（やくそく）があって。", "先（さき）に約束（やくそく）があって。"),

    (r"I spent quite a few years as a technical director, mainly in ToB and ToG software companies",
     "I spent quite a few years leading engineering teams at software companies"),
    (r"mainly in ToB and ToG software companies", "at software companies"),
    (r"ToB and ToG software companies", "software companies"),
    (r"I've been a backend engineer for about twenty years, so I've seen a lot of production issues",
     "I've been a backend engineer for many years, so I've seen a lot of production issues"),
    (r"I've been a backend engineer for about twenty years", "I've been a backend engineer for many years"),
    (r"I used to be a technical director", "I used to lead a team"),
    (r"from 2005 to 2015, doing Java development for Japanese clients",
     "for several years, doing Java development for overseas clients, including Japanese teams"),
    (r"from 2005 to 2015", "for several years"),
    (r"2005 to 2015", "several years"),
    (r"I spent about ten years, from 2005 to 2015, doing Java development for Japanese clients",
     "I spent several years doing Java development for overseas clients, including Japanese teams"),
    (r"做 Java 大概二十年了", "做 Java 已经很多年了"),
    (r"后端工程师大概二十年", "后端工程师已经很多年了"),
    (r"2005 年到 2015 年", "有几年的时间"),
    (r"从 2005 年到 2015 年", "有几年的时间"),
    (r"马拉松", "长跑"),
    (r"marathons", "long runs"),
    (r"a few marathons", "a few long runs"),
    (r"技术总监", "管理岗"),

    (r"名字为 Lin 的预订", "我的预订"),
    (r"用 Lin 这个名字订过位", "订过位"),
    (r"主要在 ToB、ToG 软件公司", "主要在软件公司"),
    (r"ToB、ToG 软件公司", "软件公司"),
    (r"做后端差不多二十年了", "做后端已经很多年了"),
    (r"我做后端差不多二十年了", "我做后端已经很多年了"),
    (r"从 2005 到 2015，我大概有十年时间在做面向日本客户的 Java 开发。", "我有几年时间在做面向海外客户的 Java 开发，其中也包括日本团队。"),
]

# remove noop
TEXT_FIXES = [(a,b) for a,b in TEXT_FIXES if a != b]

KEY_LINE = re.compile(r"^- `([^`]+)`\s*[：:]\s*(.*)$")
KEY_ONLY = re.compile(r"^- `([^`]+)`\s*$")
PII = re.compile(
    r"(?i)\bLin\b|リン|Hangzhou|杭州|こうしゅう|\b2005\b|\b2015\b|\b2020\b|\b2026\b|"
    r"twenty years|二十年|tech director|technical director|"
    r"online finance|payment API|payment service|payment retry|"
    r"billing module|billing change|課金|\bN2\b|marathon|マラソン|1216|"
    r"(?<![A-Za-z])(?:ToB|ToG)(?![A-Za-z])|"
    r"房间号是 502|部屋番号（へやばんごう）は502"
)
FAMILY = re.compile(r"\bfamily\b|家族", re.I)


def parse_keys(raw: str):
    items = []
    for line in raw.splitlines():
        line = line.strip()
        m = KEY_LINE.match(line) or KEY_ONLY.match(line)
        if not m:
            continue
        phrase = m.group(1).strip()
        meaning = m.group(2).strip() if m.lastindex and m.lastindex >= 2 else ""
        items.append({"phrase": phrase, "meaning_zh": meaning, "alternative": None})
    return items


def apply_fixes(text: str) -> str:
    out = text
    for pat, repl in TEXT_FIXES:
        out = re.sub(pat, repl, out)
    return out


def word_count(lang: str, script: str) -> int:
    cleaned = re.sub(r"（[^）]+）|\([^)]+\)", "", script)
    if lang == "en":
        return len(re.findall(r"[A-Za-z0-9']+", cleaned))
    return len(re.sub(r"\s+", "", cleaned))


def main():
    assert len(META) == 100, len(META)
    episodes = []
    leftovers = []
    for src in RAW:
        key = (src["batch"], src["language"], src["index"])
        meta = META[key]
        custom = CUSTOM_FIELDS.get(key, {})
        script = custom.get("script_source", apply_fixes(src["script_source"]))
        trans = custom.get("translation_zh", apply_fixes(src["translation_zh"]))
        keys = custom.get("key_phrases")
        if keys is None:
            keys = []
            for item in parse_keys(src["key_raw"]):
                item["phrase"] = apply_fixes(item["phrase"])
                item["meaning_zh"] = apply_fixes(item["meaning_zh"])
                keys.append(item)
        blob = "\n".join([script, trans, meta["title_zh"], meta["title_source"]] + [i["phrase"]+" "+i["meaning_zh"] for i in keys])
        if PII.search(blob) or FAMILY.search(blob):
            leftovers.append((key, PII.findall(blob)+FAMILY.findall(blob), blob[:200]))
        slug = meta["slug"]
        rec = {
            "id": slug,
            "slug": slug,
            "language": src["language"],
            "category": meta["category"],
            "title_zh": meta["title_zh"],
            "title_source": meta["title_source"],
            "scene": meta["scene"],
            "script_source": script,
            "translation_zh": trans,
            "key_phrases": keys,
            "counterpart_lines": meta["counterparts"],
            "level": meta["level"],
            "batch": src["batch"],
            "source_index": src["index"],
            "source": "echo-spoken-asset-batches-1-to-5",
            "published": slug in PUBLISHED,
            "audio": f"/assets/audio/{slug}.mp3" if slug in PUBLISHED else None,
            "duration_sec": None,
            "word_count": word_count(src["language"], script),
            "related_slugs": [],
        }
        episodes.append(rec)

    # related: same language + category, prefer published neighbors
    by_lc = {}
    for e in episodes:
        by_lc.setdefault((e["language"], e["category"]), []).append(e["slug"])
    for e in episodes:
        others = [s for s in by_lc[(e["language"], e["category"])] if s != e["slug"]]
        # published first then later slugs
        others.sort(key=lambda s: (s not in PUBLISHED, s))
        e["related_slugs"] = others[:3]

    if leftovers:
        print("PII LEFTOVERS:")
        for item in leftovers:
            print(item[0], item[1])
        raise SystemExit("Refuse to write episodes.json with leftover identifiers.")

    episodes.sort(key=lambda e: (e["language"], e["batch"], e["source_index"]))
    out = {
        "version": 1,
        "note": "Neutralized, publishable copies. Raw Echo wording with personal details is not included.",
        "counts": {
            "total": len(episodes),
            "en": sum(1 for e in episodes if e["language"]=="en"),
            "ja": sum(1 for e in episodes if e["language"]=="ja"),
            "published": sum(1 for e in episodes if e["published"]),
        },
        "episodes": episodes,
    }
    dest = ROOT / "data/episodes.json"
    dest.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("wrote", dest, "total", len(episodes), "published", out["counts"]["published"])

if __name__ == "__main__":
    main()
