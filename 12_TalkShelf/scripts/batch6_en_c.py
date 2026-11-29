from lib_episode import ep, kp

EPISODES = []
n = 34
def add(**kw):
    global n
    n += 1
    EPISODES.append(ep(index=n, **kw))

add(slug="en-travel-exchange-currency", language="en", category="travel", level="A2",
    title_zh="在柜台换钱", title_source="Exchanging currency at the counter",
    scene="在银行或兑换柜台把一种货币换成当地货币，出示护照，询问汇率、手续费，并请求搭配大小面额、开具收据。",
    script="Hi, I'd like to exchange some money into the local currency, please. Here's my passport. Could you tell me today's rate, and is there a fee? I'd like the equivalent of about two hundred in cash. It would help if I could have a mix of large and small notes. Could I also have a receipt? Thank you, I'll go ahead with that.",
    trans="你好，我想把一些钱换成当地货币。护照在这里。能告诉我今天的汇率吗，要不要手续费？我想换大约两百的现金。如果能搭配大面额和小面额，会更方便。收据也能开一张吗？谢谢，那就这样换。",
    phrases=kp(
        ("I'd like to exchange some money into the local currency", "我想换成当地货币", "could I change some money"),
        ("Could you tell me today's rate", "能告诉我今天的汇率吗", "what's today's rate"),
        ("is there a fee", "要不要手续费", "is there a service charge"),
        ("a mix of large and small notes", "搭配大面额和小面额", "some large bills and some small ones"),
        ("Could I also have a receipt", "收据也能开一张吗", "may I have a receipt"),
    ),
    counterparts=("Today's rate is on the board. There is a small fee.", "I can give you a mix of notes.", "Here's your receipt. Please count the cash."))

add(slug="en-travel-lost-passport", language="en", category="travel", level="B1",
    title_zh="护照丢了", title_source="Reporting a lost passport while traveling",
    scene="在旅行中发现护照不见，向酒店或当地警察/使领馆说明最后见到的地点、是否还有复印件，并询问下一步。",
    script="Hi, I need some help. I think I've lost my passport. I last had it this morning at the hotel, and I've already checked my bag and the room. I have a photo of the document on my phone. Could you tell me what I should do first? Do I need to file a report here, and then contact my embassy? If you have a lost-and-found, I'd like that checked as well. Thank you, I really appreciate your help.",
    trans="你好，我需要帮忙。我的护照可能丢了。早上在酒店里还在，行李和房间我都找过了。我手机里有证件的照片。我应该先做什么？需要先在这里报案，然后再联系使领馆吗？如果你们有失物招领，也请帮我查一下。谢谢，真的很感谢。",
    phrases=kp(
        ("I think I've lost my passport", "我的护照可能丢了", "I can't find my passport"),
        ("I last had it this morning", "早上还在", "I last saw it this morning"),
        ("I have a photo of the document on my phone", "我手机里有证件的照片", "I have a copy on my phone"),
        ("what I should do first", "我应该先做什么", "what's the first step"),
        ("Do I need to file a report here", "需要先在这里报案吗", "should I make a report here"),
    ),
    counterparts=("I'll check lost-and-found first. Please wait a moment.", "You'll need a police report before the embassy can help.", "I can give you the address of the embassy."))

add(slug="en-travel-buy-a-city-pass", language="en", category="travel", level="A2",
    title_zh="买城市交通通票", title_source="Buying a city travel pass",
    scene="在交通服务台询问一日或三日通票是否划算、能坐哪些车、在哪里激活，以及能否刷卡购买。",
    script="Hi, I'd like a travel pass for the city, please. I'll be here for three days. Is the three-day pass a better value than buying single tickets? What can I use it on — buses, trains, and trams? Does it need to be activated today? And can I pay by card? If I lose it, can it be replaced? Thank you, I'll take the three-day pass.",
    trans="你好，我想买一张市区交通通票。我会待三天。三日票会比一张张买更划算吗？能坐哪些车，公交、火车和电车都行吗？需要今天激活吗？能用卡付吗？如果弄丢了，能补吗？谢谢，那我买三日票。",
    phrases=kp(
        ("I'd like a travel pass for the city", "我想买一张市区交通通票", "can I get a city pass"),
        ("Is the three-day pass a better value", "三日票会更划算吗", "is the three-day ticket worth it"),
        ("What can I use it on", "能坐哪些车", "which transport does it cover"),
        ("Does it need to be activated today", "需要今天激活吗", "do I have to start it today"),
        ("If I lose it, can it be replaced", "如果弄丢了，能补吗", "can you replace it if it's lost"),
    ),
    counterparts=("For three days, the pass is cheaper than single tickets.", "It works on buses, trains, and trams. You should activate it today.", "Sorry, lost passes can't be replaced. Keep the receipt anyway."))

add(slug="en-travel-book-a-day-tour", language="en", category="travel", level="A2",
    title_zh="订一日游", title_source="Booking a day tour",
    scene="在旅行咨询处或酒店询问一日游的出发时间、包含什么、是否要提前订，以及当天天气不好能否改期。",
    script="Hi, I'd like to ask about a day tour. What time does it leave, and what is included in the price? Do I need to book today, or can I decide in the morning? If the weather is bad, can I change to another day? Is lunch included, or should I bring something? I only need one ticket. Thank you, I'll book it for tomorrow.",
    trans="你好，我想问问一日游。几点出发，费用里包含什么？必须今天订，还是早上再决定也可以？如果天气不好，能改到另一天吗？含午饭吗，还是要自己带？我只要一张票。谢谢，那我订明天的。",
    phrases=kp(
        ("I'd like to ask about a day tour", "我想问问一日游", "can you tell me about the day tour"),
        ("what is included in the price", "费用里包含什么", "what's included"),
        ("Do I need to book today", "必须今天订吗", "do I have to book now"),
        ("If the weather is bad, can I change to another day", "天气不好能改期吗", "can I reschedule if the weather is poor"),
        ("Is lunch included", "含午饭吗", "does the price include lunch"),
    ),
    counterparts=("It leaves at nine, and the ticket includes transport and entry.", "You should book today. Tomorrow is almost full.", "If the weather is poor, we can move you to the next day."))

add(slug="en-travel-ask-hotel-restaurant-allergy", language="en", category="travel", level="B1",
    title_zh="在酒店餐厅说明过敏", title_source="Explaining a food allergy at a hotel restaurant",
    scene="在酒店餐厅点餐前，清楚说明自己对某些坚果或海鲜过敏，请对方确认菜品和高汤，并请推荐可以吃的选项。",
    script="Hi, I have a question before I order. I'm allergic to peanuts and also to shellfish. Could you check whether this dish contains either of those, including in the sauce or the stock? If it does, could you recommend something else that is safe? I want to be careful, so I'd rather confirm first. If you need to ask the kitchen, that's fine, I can wait. Thank you, I'll order that one.",
    trans="你好，点餐前我想先问一下。我对花生过敏，也对贝类过敏。能帮我确认这道菜里有没有这两样，包括酱汁或高汤吗？如果有，能否推荐一道可以安全吃的？我想小心一点，所以想先确认。如果要问厨房，也没关系，我可以等。谢谢，那就点那个。",
    phrases=kp(
        ("I'm allergic to peanuts and also to shellfish", "我对花生过敏，也对贝类过敏", "I have a peanut and shellfish allergy"),
        ("including in the sauce or the stock", "包括酱汁或高汤", "even in the sauce or broth"),
        ("could you recommend something else that is safe", "能否推荐一道可以安全吃的", "what else would be safe for me"),
        ("I'd rather confirm first", "我想先确认", "I want to check first"),
        ("If you need to ask the kitchen, that's fine", "如果要问厨房，也没关系", "please check with the kitchen if needed"),
    ),
    counterparts=("I'll check with the kitchen. Please wait a moment.", "This dish is safe. The other one has shellfish in the stock.", "I can recommend the grilled vegetables and the rice."))

add(slug="en-travel-buy-a-train-ticket", language="en", category="travel", level="A2",
    title_zh="买火车票", title_source="Buying a train ticket at the counter",
    scene="在车站柜台购买去下一个城市的票，询问下一班时间、要不要预订座位、单程还是往返，以及能否用卡支付。",
    script="Hi, I'd like a ticket to the next city, please. What time is the next train, and do I need a reserved seat? A one-way ticket is fine. Is there a cheaper option if I can take a later train? Can I pay by card? Which platform does it leave from? Thank you, I'll take the next one.",
    trans="你好，我想买一张去下一个城市的票。下一班是几点，需要预订座位吗？单程就好。如果我可以坐晚一点的车，有没有更便宜的？能用卡付吗？从几号站台开？谢谢，那我坐下一班。",
    phrases=kp(
        ("I'd like a ticket to the next city, please", "我想买一张去下一个城市的票", "a ticket to the next city, please"),
        ("do I need a reserved seat", "需要预订座位吗", "is a reservation required"),
        ("A one-way ticket is fine", "单程就好", "just a single, please"),
        ("Is there a cheaper option if I can take a later train", "坐晚一点的有没有更便宜的", "is a later train cheaper"),
        ("Which platform does it leave from", "从几号站台开", "what platform is it"),
    ),
    counterparts=("The next train is at 11:20. A seat reservation isn't required.", "You can pay by card. It leaves from platform four.", "A later train is cheaper, but it takes longer."))

add(slug="en-travel-ask-for-a-power-adapter", language="en", category="travel", level="A2",
    title_zh="向酒店借转换头", title_source="Asking the hotel for a power adapter",
    scene="入住后发现插头不匹配，向前台询问能否借转换头或哪里能买到，并确认归还时间。",
    script="Hi, sorry to bother you at the desk. The sockets in my room don't fit my charger. Could I borrow a power adapter, or is there one in the room I missed? If you don't have one to lend, where can I buy one nearby? I'll be going out this afternoon, so a shop that's still open would help. I can leave a deposit if you need one. Thank you, I'll bring it back tomorrow morning.",
    trans="你好，打扰一下。我房间的插座和充电器对不上。能借一个转换头吗，还是房间里已经有我没注意到？如果不能外借，附近哪里能买到？我下午要出门，还开着的店会比较方便。如果需要，我可以留押金。谢谢，我明天上午还回来。",
    phrases=kp(
        ("The sockets in my room don't fit my charger", "房间的插座和充电器对不上", "my charger doesn't fit the outlet"),
        ("Could I borrow a power adapter", "能借一个转换头吗", "do you have an adapter I could use"),
        ("where can I buy one nearby", "附近哪里能买到", "is there a shop nearby that sells them"),
        ("I can leave a deposit if you need one", "如果需要，我可以留押金", "I'm happy to leave a deposit"),
        ("I'll bring it back tomorrow morning", "我明天上午还回来", "I'll return it in the morning"),
    ),
    counterparts=("We can lend you one. Please bring it back when you check out.", "There's a convenience store two minutes away that sells adapters.", "No deposit is needed, just leave your room number."))

add(slug="en-travel-lost-in-a-mall", language="en", category="travel", level="A2",
    title_zh="在商场迷路", title_source="Asking for directions inside a shopping mall",
    scene="在大型商场找不到出口或地铁入口时，向服务台问路，并复述自己的理解、确认楼层。",
    script="Excuse me, I think I'm a bit lost. I'm trying to get to the subway entrance. Which floor is it on, and which direction should I walk from here? So I go down to the first floor, and then turn left at the bookstore, is that right? How long does it take on foot? Is it signposted? Thank you, I'll follow the signs from there.",
    trans="不好意思，我好像有点迷路了。我想去地铁入口。在几楼，从这里该往哪个方向走？是先到一楼，然后在书店左转，对吗？走过去要多久？有指示牌吗？谢谢，那我就顺着牌子走。",
    phrases=kp(
        ("I think I'm a bit lost", "我好像有点迷路了", "I think I've lost my way"),
        ("I'm trying to get to the subway entrance", "我想去地铁入口", "I'm looking for the subway entrance"),
        ("Which floor is it on", "在几楼", "what floor is that"),
        ("and then turn left at the bookstore, is that right", "然后在书店左转，对吗", "I turn left at the bookstore, right"),
        ("Is it signposted", "有指示牌吗", "are there signs"),
    ),
    counterparts=("It's on the first floor. Take those escalators down.", "Yes, turn left at the bookstore, then you'll see the signs.", "It should take about three minutes on foot."))

add(slug="en-travel-store-luggage-at-the-station", language="en", category="travel", level="A2",
    title_zh="在车站寄存行李", title_source="Storing a suitcase at the station",
    scene="在车站询问行李寄存或储物柜位置、能否放下行李箱、收费方式和最晚取件时间。",
    script="Excuse me, is there a place to store luggage here? I have one suitcase, and I'll need it back this evening, around seven. Is there a locker large enough, or a staffed storage desk? How much does it cost, and what's the latest I can pick it up? Do I pay by card or in cash? Thank you, I'll go there now.",
    trans="不好意思，这里有地方寄存行李吗？我有一个行李箱，今天傍晚七点左右来取。有足够大的储物柜，还是有人工寄存处？多少钱，最晚几点能取？是刷卡还是现金？谢谢，我现在就过去。",
    phrases=kp(
        ("is there a place to store luggage here", "这里有地方寄存行李吗", "can I leave a suitcase here"),
        ("I'll need it back this evening, around seven", "今天傍晚七点左右来取", "I'll collect it around seven"),
        ("Is there a locker large enough", "有足够大的储物柜吗", "do you have a locker that fits this"),
        ("what's the latest I can pick it up", "最晚几点能取", "until what time can I collect it"),
        ("Do I pay by card or in cash", "是刷卡还是现金", "can I pay by card"),
    ),
    counterparts=("The lockers are down the corridor on the right. The large size should fit.", "You can pick it up until 10 p.m. Card payment is fine.", "If the lockers are full, the staffed desk is still open."))

add(slug="en-travel-missed-a-tour-bus", language="en", category="travel", level="B1",
    title_zh="错过旅游车", title_source="Asking what to do after missing a tour bus",
    scene="没有赶上约定的旅游车，向酒店或旅行服务台说明原定出发时间，询问能否改乘下一班或改期，以及票是否还能用。",
    script="Hi, I think I've missed the tour bus that was supposed to leave at nine. Is there another departure today? If not, can I change to tomorrow with the same ticket? I'm sorry about this, I misjudged the time. If there's a later bus, I can be ready in ten minutes. Who should I speak to if the ticket needs to be reissued? Thank you, I appreciate your help.",
    trans="你好，九点那班旅游车我好像没赶上。今天还有另一班吗？如果没有，同一张票能改到明天吗？不好意思，是我把时间估错了。如果还有晚一点的车，我十分钟内就能准备好。如果票需要重新开，我该找谁？谢谢，感谢你的帮助。",
    phrases=kp(
        ("I think I've missed the tour bus", "旅游车我好像没赶上", "I missed the bus for the tour"),
        ("Is there another departure today", "今天还有另一班吗", "is there a later departure today"),
        ("can I change to tomorrow with the same ticket", "同一张票能改到明天吗", "can I use this ticket tomorrow"),
        ("I misjudged the time", "是我把时间估错了", "I got the timing wrong"),
        ("if the ticket needs to be reissued", "如果票需要重新开", "if you need to issue a new ticket"),
    ),
    counterparts=("There's a second bus at eleven. I can put you on that one.", "Tomorrow is possible, but I'll need to reissue the ticket.", "Please be at the entrance ten minutes early next time."))

add(slug="en-workplace-write-a-status-update", language="en", category="workplace", level="B1",
    title_zh="写一条进度同步", title_source="Writing a short status update",
    scene="在频道或邮件里用几句话同步进度：已完成什么、下一步是什么、有没有需要别人看的地方。把信息说清楚即可。",
    script="Here's a short update from my side. I finished the API changes we discussed and added tests for the timeout case. Today I'll open the pull request and start on the error messages. I don't have a blocker right now, but I'd like a quick look from someone who knows the older service, just to confirm I'm not missing a path. I'll mention you in the channel if that comes up. Otherwise I should be able to wrap this up today.",
    trans="同步一下我这边的进度。我们讨论过的 API 改动我做完了，也补了超时情况的测试。今天我会提 pull request，然后开始整理错误信息。目前没有卡住的地方，不过希望熟悉旧服务的同事能帮我看一眼，确认我没有漏掉某条路径。如果需要，我会在频道里提到你。除此以外，今天应该能收尾。",
    phrases=kp(
        ("Here's a short update from my side", "同步一下我这边的进度", "a quick update from me"),
        ("I finished the API changes we discussed", "我们讨论过的 API 改动我做完了", "the API changes we talked about are done"),
        ("I don't have a blocker right now", "目前没有卡住的地方", "I'm not blocked at the moment"),
        ("I'd like a quick look from someone who knows the older service", "希望熟悉旧服务的同事能帮我看一眼", "a quick review from someone familiar with the older service would help"),
        ("I should be able to wrap this up today", "今天应该能收尾", "I should finish this today"),
    ),
    counterparts=("Thanks, I'll take a look when you ping me.", "The timeout tests are the ones I was hoping to see.", "If you wrap it up today, we can review it tomorrow morning."))

add(slug="en-workplace-handover-before-time-off", language="en", category="workplace", level="B1",
    title_zh="休假前交接", title_source="Handing over work before time off",
    scene="请假前在频道里交代未完成事项、谁可以接手、以及紧急情况找谁，让团队在自己不在时仍能继续。",
    script="I'll be off on Thursday, and I wanted to leave a short handover. The current ticket is almost done; the pull request is open and just needs one more review. If anything comes up, please ping Alex, I've already briefed them. The only open question is the wording of the error message, and I've written my suggestion in the ticket. I'll be back on Friday, and I'll catch up on comments then. Thanks, and sorry for any inconvenience.",
    trans="周四我会请假，先留一段简短交接。当前这张票快做完了，pull request 已经打开，只差再看一眼。如果有事，请找 Alex，我已经跟对方说过。唯一还没定的是错误信息的措辞，我已把建议写在工单里。周五回来后，我会补看评论。谢谢，如有不便请多见谅。",
    phrases=kp(
        ("I wanted to leave a short handover", "先留一段简短交接", "here's a brief handover"),
        ("just needs one more review", "只差再看一眼", "it only needs one more review"),
        ("I've already briefed them", "我已经跟对方说过", "I've already filled them in"),
        ("The only open question is", "唯一还没定的是……", "the only thing still open is"),
        ("I'll catch up on comments then", "回来后我会补看评论", "I'll go through the comments when I'm back"),
    ),
    counterparts=("Thanks, that handover is clear.", "I'll review the pull request today.", "Enjoy the day off, see you Friday."))

add(slug="en-workplace-ask-for-a-doc-review", language="en", category="workplace", level="A2",
    title_zh="请人看一份文档", title_source="Asking a colleague to review a document",
    scene="写完设计说明或操作文档后，请一位熟悉背景的同事看，说明希望对方重点看哪些部分、自己何时需要反馈。",
    script="Hi, when you have a moment, could you look at this short design note? It's only two pages, and I don't need a detailed edit. I'd especially like a check on the assumptions in the first section, because that's where I might be wrong. If you could take a look by tomorrow afternoon, that would help me stay on schedule. If you're too busy, please just say so, I can ask someone else. Thanks, I appreciate it.",
    trans="你好，你方便的时候，能看一下这份很短的设计说明吗？只有两页，不需要细改文字。我特别希望你帮我看第一节的假设，那块我最可能出错。如果明天下午前能看一眼，我的进度会比较好安排。如果你太忙，直接告诉我就行，我可以再找别人。谢谢，非常感谢。",
    phrases=kp(
        ("when you have a moment, could you look at this", "你方便的时候，能看一下这个吗", "could you review this when you have time"),
        ("I don't need a detailed edit", "不需要细改文字", "it doesn't need a line-by-line edit"),
        ("I'd especially like a check on the assumptions", "我特别希望你帮我看这些假设", "please focus on the assumptions"),
        ("If you could take a look by tomorrow afternoon", "如果明天下午前能看一眼", "a look by tomorrow afternoon would help"),
        ("If you're too busy, please just say so", "如果你太忙，直接告诉我就行", "if you don't have time, just let me know"),
    ),
    counterparts=("I can look at it this afternoon.", "The assumptions in the first section seem right to me.", "I'm short on time today, but I can do it tomorrow morning."))

add(slug="en-workplace-clarify-meeting-notes", language="en", category="workplace", level="B1",
    title_zh="确认会议结论", title_source="Clarifying what was decided in a meeting",
    scene="会后发现记录可能有出入，用几句话复述你理解的结论和待办，请对方确认或改正。",
    script="Hi, I wrote up a short note after the meeting, and I want to make sure I got this right. My understanding is that we'll keep the current plan for this week, and we'll revisit the optional part on Monday. I'll draft the follow-up, and you'll review it. If I missed a decision, or if the owner is someone else, please correct me. I'd rather check now than go in the wrong direction. Thanks, I'll update the note once I hear from you.",
    trans="你好，会后我写了一小段记录，想确认我理解得对不对。我的理解是：这周仍按现在的计划走，可选部分周一再看。后续由我起草，你来审。如果我漏了哪个决定，或者负责人不是这样，请帮我改正。我宁可现在确认，也不要走错方向。谢谢，收到你的回复后我会改记录。",
    phrases=kp(
        ("I want to make sure I got this right", "想确认我理解得对不对", "just to confirm I've got this right"),
        ("My understanding is that", "我的理解是……", "the way I understood it is"),
        ("we'll revisit the optional part on Monday", "可选部分周一再看", "we'll come back to the optional part on Monday"),
        ("If I missed a decision, please correct me", "如果我漏了哪个决定，请帮我改正", "please correct me if I missed a decision"),
        ("I'd rather check now than go in the wrong direction", "我宁可现在确认，也不要走错方向", "I'd rather confirm now than head the wrong way"),
    ),
    counterparts=("Yes, that's correct. I'll review your draft.", "One correction: I'll draft it, and you'll review.", "Thanks for writing it down, that's exactly what we agreed."))

add(slug="en-workplace-propose-a-small-improvement", language="en", category="workplace", level="B1",
    title_zh="提出一个小改进", title_source="Proposing a small improvement",
    scene="发现一个反复出现的小问题时，提出一个低成本改进，说明现状、建议和自己可以做的部分，请对方决定要不要做。",
    script="I wanted to float a small idea, not a big project. We keep hitting the same setup step when someone joins a ticket, and it usually costs about twenty minutes. I think we could add a short checklist to the README, and I can write the first draft this week. It wouldn't change any behavior, it would just make the path easier to follow. If that sounds useful, I'll open a small ticket. If you'd rather leave it, that's fine too. I just wanted to mention it while it was still fresh.",
    trans="我想提一个很小的想法，不是大项目。每次有人接手一张票，都会卡在同一个准备步骤上，通常要花大约二十分钟。我觉得可以在 README 里加一份短清单，初稿我这周可以写。这不会改变任何行为，只是让路径更好跟。如果觉得有用，我就开一张小票。如果暂时不做，也完全可以。我只是趁还记得提出来。",
    phrases=kp(
        ("I wanted to float a small idea", "我想提一个很小的想法", "I have a small suggestion"),
        ("We keep hitting the same setup step", "我们总是卡在同一个准备步骤上", "we keep getting stuck on the same setup step"),
        ("I can write the first draft this week", "初稿我这周可以写", "I can draft it this week"),
        ("It wouldn't change any behavior", "这不会改变任何行为", "it wouldn't change how the system works"),
        ("If that sounds useful, I'll open a small ticket", "如果觉得有用，我就开一张小票", "if it seems worthwhile, I'll file a small ticket"),
    ),
    counterparts=("Yes, please open a ticket. A checklist would help.", "Good catch. Can you keep it to one page?", "Let's mention it in the retro before we decide."))

add(slug="en-workplace-speak-in-a-retro", language="en", category="workplace", level="B1",
    title_zh="复盘会上发言", title_source="Speaking up in a retrospective",
    scene="在复盘会上用具体例子谈一件进展顺利的事和一件希望改进的事，并给出一个可执行的小建议。",
    script="I can start with something that went well. The written handover on the last ticket saved me a lot of time, and I'd like us to keep doing that. One thing that was harder was that the test data didn't cover a timeout, so we found it late. For the next round, I would suggest we add one failure case to the checklist before we call a change done. It's a small step, but it would have helped this time. That's all from my side.",
    trans="我先说一件进展顺利的事。上一张票的书面交接帮我省了很多时间，希望我们继续这样做。比较不顺利的是，测试数据没有覆盖超时，我们发现得偏晚。下一轮我建议，在宣布改动完成前，把一种失败情况加进清单。这是很小的一步，但这次如果有，就会有帮助。我这边就这些。",
    phrases=kp(
        ("I can start with something that went well", "我先说一件进展顺利的事", "I'll start with what went well"),
        ("I'd like us to keep doing that", "希望我们继续这样做", "I hope we continue to do that"),
        ("we found it late", "我们发现得偏晚", "we caught it later than we should have"),
        ("add one failure case to the checklist", "把一种失败情况加进清单", "include one failure case on the checklist"),
        ("That's all from my side", "我这边就这些", "that's it from me"),
    ),
    counterparts=("That's a good, concrete suggestion. Let's try it for the next ticket.", "I agree about the handover. It helped me too.", "Who wants to own adding that to the checklist?"))

print('en_c', len(EPISODES))
