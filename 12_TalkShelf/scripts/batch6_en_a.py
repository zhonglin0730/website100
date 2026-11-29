from lib_episode import ep, kp

EPISODES = []
n = 0
def add(**kw):
    global n
    n += 1
    EPISODES.append(ep(index=n, **kw))

add(slug="en-daily-shop-at-a-supermarket", language="en", category="daily", level="A2",
    title_zh="超市购物", title_source="Asking for help in a supermarket",
    scene="在超市找不到低盐酱油和蔬菜柜时，向店员问路，并确认保质期位置、便当能否加热，以及自助收银是否可用。",
    script="Excuse me, could you tell me where the vegetables are? I'm also looking for a soy sauce that isn't too strong. Is the expiration date printed on the side of the bottle? And this boxed lunch — can it be heated here? Is it all right to use the self-checkout? I don't have a loyalty card. I'll pay by card, and one bag is enough, thank you.",
    trans="不好意思，能告诉我蔬菜在哪吗？我还在找不太咸的酱油。保质期是印在瓶子侧面吗？还有这份便当，能在这里加热吗？用自助收银可以吗？我没有积分卡。我用卡付，一个袋子就够了，谢谢。",
    phrases=kp(
        ("could you tell me where the vegetables are", "能告诉我蔬菜在哪吗", "where can I find the vegetables"),
        ("isn't too strong", "不要太浓 / 不太咸", "not too salty"),
        ("can it be heated here", "能在这里加热吗", "could you heat this for me"),
        ("Is it all right to use the self-checkout", "用自助收银可以吗", "can I use the self-checkout"),
        ("one bag is enough", "一个袋子就够了", "I only need one bag"),
    ),
    counterparts=("The vegetables are in aisle three, on the left.", "Yes, we can heat the lunch at the counter.", "Self-checkout is fine, and you can pay by card there."))

add(slug="en-daily-ask-at-a-pharmacy", language="en", category="daily", level="B1",
    title_zh="药店问药", title_source="Asking for over-the-counter medicine",
    scene="没有处方时，在药店说明从昨晚开始的发热、喉咙痛和咳嗽，询问退烧药和喉药，并请店员把用法说慢一点。",
    script="Hi, I don't have a prescription, but I've had a fever since last night, a sore throat, and a light cough. I can still eat, but I feel very tired. I'm not taking any other medicine, and I don't have any allergies that I know of. Do you have something for the fever, and something for the throat? Could you explain how to take it, a little more slowly? I don't need a bag, thank you.",
    trans="你好，我没有处方，但昨晚开始发烧，还有喉咙痛，咳嗽不重。还能吃东西，就是很累。我现在没在吃别的药，也没有已知的过敏。有退烧的药，以及治喉咙的药吗？用法能不能讲慢一点？袋子不用了，谢谢。",
    phrases=kp(
        ("I don't have a prescription", "我没有处方", "I don't have a doctor's note"),
        ("I've had a fever since last night", "从昨晚开始发烧", "I started running a fever last night"),
        ("I'm not taking any other medicine", "我没在吃别的药", "I'm not on any other medication"),
        ("Could you explain how to take it", "能说明一下用法吗", "How should I take this"),
        ("a little more slowly", "再慢一点", "a bit more slowly"),
    ),
    counterparts=("This one is for the fever. Take it after food.", "If the fever lasts more than three days, please see a doctor.", "Would you like the usage printed on the bag?"))

add(slug="en-daily-get-a-haircut", language="en", category="daily", level="A2",
    title_zh="理发", title_source="Asking for a simple haircut",
    scene="走进理发店，说明想剪短一点但不要太短，并问清要多久、怎么洗、如何付款。",
    script="Hi, I'd like a haircut, please. Just a little shorter, but not too short on the sides. I don't want a new style, just a tidy-up. How long does it usually take? Should I wash my hair first, or will you do that here? I'll pay by card when we're done. Thank you, that sounds perfect.",
    trans="你好，我想剪个头。稍微剪短一点，但两边不要太短。不用换发型，整理一下就行。一般要多久？是我先洗头，还是在这里洗？剪完我用卡付。谢谢，那就这样。",
    phrases=kp(
        ("I'd like a haircut, please", "我想剪个头", "Could I get a haircut"),
        ("just a little shorter", "稍微剪短一点", "just a bit off the ends"),
        ("I don't want a new style, just a tidy-up", "不用换发型，整理一下就行", "just a trim, please"),
        ("How long does it usually take", "一般要多久", "How long will it take"),
        ("I'll pay by card when we're done", "剪完我用卡付", "I can pay by card afterwards"),
    ),
    counterparts=("Sure, have a seat. It should take about thirty minutes.", "We'll wash your hair here first.", "A trim on the sides, but not too short, is that right?"))

add(slug="en-daily-use-an-atm", language="en", category="daily", level="A2",
    title_zh="用 ATM 取现", title_source="Asking for help at an ATM",
    scene="在银行或便利店的取款机前，卡片被退回或看不懂提示时，向工作人员确认能否取现、手续费和日限额。",
    script="Excuse me, I'm trying to withdraw cash, but the machine just returned my card. I'm using a card from another country. Is this ATM able to do international withdrawals? Is there a fee, and is there a daily limit? If this one doesn't work, is there another machine nearby? Thank you, I'll try again with your help.",
    trans="不好意思，我想取现，但机器把卡退回来了。我用的是外国卡。这台 ATM 能做跨境取现吗？有手续费吗，每天有限额吗？如果这台不行，附近还有别的机器吗？谢谢，我按你说的再试一次。",
    phrases=kp(
        ("I'm trying to withdraw cash", "我想取现", "I'd like to take out some cash"),
        ("the machine just returned my card", "机器把卡退回来了", "it gave me my card back"),
        ("Is there a fee", "有手续费吗", "Is there a charge"),
        ("is there a daily limit", "每天有限额吗", "what's the daily maximum"),
        ("is there another machine nearby", "附近还有别的机器吗", "where is the next ATM"),
    ),
    counterparts=("This machine does accept international cards. Try again and choose 'English'.", "There's a small fee, and the daily limit is on the screen.", "If it still fails, there's another ATM just around the corner."))

add(slug="en-daily-send-a-package", language="en", category="daily", level="B1",
    title_zh="邮局寄件", title_source="Sending a package at the post office",
    scene="在邮局把一件不含易碎品的包裹寄到另一个城市，询问时效、能否追踪、是否要报价值，以及能否刷卡。",
    script="Hi, I'd like to send this package to another city. There's only clothing inside, nothing fragile. Can it arrive by Friday? I'd like a tracking number, please. Do I need to declare a value? And can I pay by card? If Friday isn't possible, what's the next fastest option? Thank you, I'll go with that.",
    trans="你好，我想把这个包裹寄到另一个城市。里面只有衣服，没有易碎品。周五之前能到吗？请给我运单号。需要申报价值吗？能用卡付吗？如果周五到不了，下一个最快的选项是什么？谢谢，那就这样寄。",
    phrases=kp(
        ("I'd like to send this package", "我想寄这个包裹", "I want to mail this"),
        ("nothing fragile", "没有易碎品", "there's nothing breakable inside"),
        ("I'd like a tracking number, please", "请给我运单号", "could I have a tracking number"),
        ("Do I need to declare a value", "需要申报价值吗", "do I have to write a value"),
        ("what's the next fastest option", "下一个最快的选项是什么", "what's the quickest alternative"),
    ),
    counterparts=("Friday is possible with express. I'll give you a tracking number.", "You only need to declare a value if it's over this amount.", "Card payment is fine."))

add(slug="en-daily-make-a-phone-appointment", language="en", category="daily", level="B1",
    title_zh="电话预约门诊", title_source="Making a clinic appointment by phone",
    scene="打电话给诊所预约，说明是复诊还是新问题、希望的时间段，并请对方确认需要带什么。",
    script="Hi, I'd like to make an appointment, please. It's not an emergency, but I'd like to be seen this week if possible. Wednesday afternoon or Thursday morning would work on my side. Should I arrive early to fill in a form? And do I need to bring any previous test results? If those times are full, I can also do Friday. Thank you, I'll see you then.",
    trans="你好，我想预约一下。不是急症，但如果可以，希望这周能看病。我这边周三下午或周四上午都可以。需要提前到、填表吗？还要不要带以前的检查结果？如果那两个时间都满了，周五也可以。谢谢，到时见。",
    phrases=kp(
        ("I'd like to make an appointment, please", "我想预约一下", "could I book an appointment"),
        ("It's not an emergency", "不是急症", "it's not urgent"),
        ("would work on my side", "我这边可以", "is fine for me"),
        ("Should I arrive early to fill in a form", "需要提前到、填表吗", "do I need to come early"),
        ("If those times are full", "如果那几个时间都满了", "if those slots are taken"),
    ),
    counterparts=("Thursday at ten is available. Please come ten minutes early.", "Yes, bring any recent test results if you have them.", "I'll send a confirmation to the number you called from."))

add(slug="en-daily-ask-about-a-bill", language="en", category="daily", level="B1",
    title_zh="账单有疑问", title_source="Asking about an unexpected charge",
    scene="在商店或服务台发现账单上有一笔看不懂的费用，礼貌地请对方解释，并问能否去掉或提供收据说明。",
    script="Hi, sorry to bother you. I have a question about this bill. There's a charge here that I don't recognize. Could you walk me through what it's for? If it was added by mistake, could it be removed? I'd like a printed receipt either way, please. I'm not in a hurry, I just want to make sure I understand it. Thank you for checking.",
    trans="你好，打扰一下。我对这张账单有个问题。这里有一笔费用我看不懂。能不能帮我讲一下是什么？如果是误加的，能去掉吗？无论结果如何，请给我一张打印收据。我不着急，只是想确认清楚。谢谢你帮忙查。",
    phrases=kp(
        ("I have a question about this bill", "我对这张账单有个问题", "can I ask about this charge"),
        ("a charge here that I don't recognize", "有一笔费用我看不懂", "an item I don't understand"),
        ("Could you walk me through what it's for", "能不能帮我讲一下是什么", "could you explain this line"),
        ("If it was added by mistake, could it be removed", "如果是误加的，能去掉吗", "can you take it off if it's wrong"),
        ("I'd like a printed receipt either way", "无论结果如何都请给打印收据", "could I have a receipt in any case"),
    ),
    counterparts=("Let me check. That line is the service fee, not a mistake.", "You're right, that shouldn't be there. I'll remove it now.", "I'll print a new receipt for you."))

add(slug="en-daily-talk-about-the-weather", language="en", category="daily", level="A2",
    title_zh="聊聊天气", title_source="Making small talk about the weather",
    scene="在办公室门口或等电梯时，用天气作为短闲聊，谈谈最近下雨或转晴，并自然把话递回去。",
    script="It's turned much cooler this week, hasn't it? I almost left my jacket at home this morning. The rain yesterday evening was heavier than I expected. At least it's clear now. Do you prefer this kind of weather, or the warmer days? I quite like it for walking, as long as it stays dry. Anyway, have a good one.",
    trans="这周明显变凉了，是不是？今早我差点没带外套。昨晚的雨比我想的要大。还好现在放晴了。你更喜欢这种天气，还是更暖的日子？只要不下雨，我挺喜欢这样走路。那就先这样，祝你今天顺利。",
    phrases=kp(
        ("It's turned much cooler this week, hasn't it", "这周明显变凉了，是不是", "it's gotten a lot cooler, hasn't it"),
        ("I almost left my jacket at home", "我差点没带外套", "I nearly forgot my jacket"),
        ("heavier than I expected", "比我想的要大", "worse than I thought"),
        ("Do you prefer this kind of weather", "你更喜欢这种天气吗", "is this the weather you like"),
        ("as long as it stays dry", "只要不下雨", "as long as it doesn't rain"),
    ),
    counterparts=("Yes, I thought it would stay warm a bit longer.", "I prefer the cooler days, actually.", "Have a good one. See you later."))

add(slug="en-daily-ask-a-neighbor-to-take-a-package", language="en", category="daily", level="A2",
    title_zh="请邻居代收包裹", title_source="Asking a neighbor to take in a package",
    scene="预计白天不在家，向邻居礼貌地请求代收一个小包裹，说明大概送达时间和自己回来取的时间。",
    script="Hi, sorry to bother you. I'm expecting a small package this afternoon, but I won't be home until evening. Would you mind taking it in for me if it arrives? It's nothing large, just a box. I can pick it up after seven. If that's inconvenient, please don't worry, I can arrange another day. Thank you, I really appreciate it.",
    trans="你好，打扰一下。我今天下午有一个小包裹要到，但晚上才回来。如果送到了，能帮我代收一下吗？不大，就是一个纸箱。我七点以后来取。如果麻烦的话也没关系，我可以改到另一天。谢谢，真的很感谢。",
    phrases=kp(
        ("I'm expecting a small package this afternoon", "我今天下午有一个小包裹要到", "a parcel should arrive this afternoon"),
        ("I won't be home until evening", "我晚上才回来", "I'll be out until this evening"),
        ("Would you mind taking it in for me", "能帮我代收一下吗", "could you take it in for me"),
        ("I can pick it up after seven", "我七点以后来取", "I'll collect it after seven"),
        ("If that's inconvenient, please don't worry", "如果麻烦的话也没关系", "if it's a bother, no problem at all"),
    ),
    counterparts=("Of course, just let them leave it with me.", "I'll be home all afternoon, so that's fine.", "Come by after seven, I'll keep it by the door."))

add(slug="en-daily-join-a-gym", language="en", category="daily", level="B1",
    title_zh="咨询健身卡", title_source="Asking about a gym membership",
    scene="在健身房前台询问试用、月费、是否要签约，以及高峰时段是否很挤，先不急着办卡。",
    script="Hi, I'd like to ask about a membership, but I'm not ready to sign up today. Do you have a trial day, and what does the monthly fee include? Is there a contract, or can I pay month by month? I'd also like to know whether it's very busy in the early evening. If I can look around first, that would help. Thank you, I'll think it over.",
    trans="你好，我想问问办卡的事，但今天还不打算签。有没有体验日，月费都包含什么？是要签约，还是可以按月付？我还想知道傍晚会不会很挤。如果能先参观一下，会更有帮助。谢谢，我再考虑一下。",
    phrases=kp(
        ("I'm not ready to sign up today", "今天还不打算办", "I don't want to join just yet"),
        ("Do you have a trial day", "有没有体验日", "can I try it for a day"),
        ("what does the monthly fee include", "月费都包含什么", "what's included in the monthly price"),
        ("can I pay month by month", "可以按月付吗", "is it month-to-month"),
        ("whether it's very busy in the early evening", "傍晚会不会很挤", "is it crowded after work"),
    ),
    counterparts=("We do have a one-day trial. I can show you around now.", "You can pay month by month, with no long contract.", "Early evening is the busiest, especially on weekdays."))

add(slug="en-daily-use-a-library", language="en", category="daily", level="A2",
    title_zh="图书馆借书", title_source="Borrowing a book at the library",
    scene="在图书馆询问如何办理借书证、一次能借几本、借期多久，以及能否续借和预约已借出的书。",
    script="Hi, I'd like to borrow a book, but I don't have a library card yet. What do I need to apply for one? How many books can I take at a time, and how long can I keep them? If I need more time, can I renew them online? Also, if a book is already out, can I place a hold? Thank you, that's very clear.",
    trans="你好，我想借书，但还没有借书证。办证需要带什么？一次能借几本，能借多久？如果还要再看几天，能在网上续借吗？另外，如果书已经被借走了，我能预约吗？谢谢，这样就清楚了。",
    phrases=kp(
        ("I don't have a library card yet", "我还没有借书证", "I haven't got a card yet"),
        ("What do I need to apply for one", "办证需要带什么", "what do I need to sign up"),
        ("How many books can I take at a time", "一次能借几本", "what's the loan limit"),
        ("can I renew them online", "能在网上续借吗", "can I extend the loan online"),
        ("can I place a hold", "我能预约吗", "can I reserve it"),
    ),
    counterparts=("A photo ID is enough to get a card today.", "You can borrow up to ten books for three weeks.", "Yes, you can renew online, and you can place a hold in the catalog."))

add(slug="en-daily-book-a-birthday-dinner", language="en", category="daily", level="A2",
    title_zh="订一桌聚餐", title_source="Booking a table for a small dinner",
    scene="打电话或在餐厅前台订一桌周末晚上的位子，说明人数和时间，询问是否要订金、有没有不太吵的位置。",
    script="Hi, I'd like to book a table for Saturday evening, please. We'll be six people, around seven o'clock. Is a quieter table available? Do you need a deposit, or just a name for the booking? One of us would prefer a less spicy menu — is that easy to arrange? If seven is full, we can do seven thirty. Thank you, see you on Saturday.",
    trans="你好，我想订周六晚上的位子。我们六个人，大概七点。有没有安静一点的桌？需要订金，还是留个名字就行？我们有人希望菜不要太辣，好安排吗？如果七点满了，七点半也可以。谢谢，周六见。",
    phrases=kp(
        ("I'd like to book a table", "我想订一桌", "could I reserve a table"),
        ("We'll be six people, around seven o'clock", "我们六个人，大概七点", "a table for six at about seven"),
        ("Is a quieter table available", "有没有安静一点的桌", "do you have a quieter spot"),
        ("Do you need a deposit", "需要订金吗", "is a deposit required"),
        ("If seven is full, we can do seven thirty", "如果七点满了，七点半也可以", "7:30 works if 7 is taken"),
    ),
    counterparts=("Saturday at seven is open. I can put you in the back room, it's quieter.", "No deposit, just a name is enough.", "We can keep the dishes mild, no problem."))

add(slug="en-daily-left-my-wallet", language="en", category="daily", level="B1",
    title_zh="钱包落在店里", title_source="Calling a shop after leaving a wallet behind",
    scene="离开商店后发现钱包可能落下，打电话说明大约什么时间、钱包的大致样子，并询问如果找到如何取回。",
    script="Hi, I was in your shop about an hour ago, and I think I left my wallet at the table by the window. It's a small dark wallet, with a card holder inside. Has anything been handed in? If you have it, could I come back this afternoon to collect it? I can describe a couple of the cards if you need me to confirm. Thank you, I really hope it's there.",
    trans="你好，我大约一小时前在你们店里，可能把钱包落在靠窗的桌子上了。是一个比较小的深色钱包，里面有卡包。有人交上来吗？如果在，我今天下午能过来取吗？需要核对的话，我可以描述里面一两张卡。谢谢，希望还在。",
    phrases=kp(
        ("I think I left my wallet", "我可能把钱包落下了", "I may have left my wallet"),
        ("Has anything been handed in", "有人交上来吗", "has anyone turned it in"),
        ("could I come back this afternoon to collect it", "我今天下午能过来取吗", "can I pick it up this afternoon"),
        ("I can describe a couple of the cards", "我可以描述里面一两张卡", "I can tell you what's inside"),
        ("I really hope it's there", "希望还在", "I hope you have it"),
    ),
    counterparts=("Yes, a wallet was handed in a short while ago. Can you describe it?", "You can collect it at the counter until six.", "Please bring a photo ID when you come."))

add(slug="en-daily-ask-for-the-wifi-password", language="en", category="daily", level="A2",
    title_zh="问店里的 Wi-Fi", title_source="Asking for the wifi at a café",
    scene="在咖啡店打算坐一会儿工作或回消息，询问有没有顾客 Wi-Fi、密码在哪，以及插座能不能用。",
    script="Hi, do you have wifi for customers? Could I have the password, or is it printed somewhere? I'd like to sit for about an hour, if that's all right. Is it okay to use the outlet at that table? I'll order a coffee as well. Should I pay now, or when I leave? Thank you, that's really helpful.",
    trans="你好，你们有给顾客用的 Wi-Fi 吗？能告诉我密码，还是印在什么地方？如果可以，我想坐大概一个小时。那个位子的插座能用吗？我也会点一杯咖啡。是现在付，还是走的时候付？谢谢，这很有帮助。",
    phrases=kp(
        ("do you have wifi for customers", "有给顾客用的 Wi-Fi 吗", "is there customer wifi"),
        ("Could I have the password", "能告诉我密码吗", "what's the wifi password"),
        ("I'd like to sit for about an hour", "我想坐大概一个小时", "I'll be here for about an hour"),
        ("Is it okay to use the outlet at that table", "那个位子的插座能用吗", "may I use the socket there"),
        ("Should I pay now, or when I leave", "是现在付，还是走的时候付", "do I pay first or later"),
    ),
    counterparts=("The password is on the card on each table.", "Yes, you can use that outlet.", "You can pay when you order. Have a seat."))

add(slug="en-daily-drop-off-dry-cleaning", language="en", category="daily", level="A2",
    title_zh="送洗衣店", title_source="Dropping off clothes at the cleaner's",
    scene="把几件外套送到洗衣店，说明有没有污渍、何时能取、是否提供收据，以及能不能刷卡。",
    script="Hi, I'd like to drop these off for cleaning, please. There's a small stain on the sleeve of this jacket. Can it be treated carefully? When will they be ready? I'll need a receipt, and I'd like to pay when I collect them, if that's okay. Do you take cards? Thank you, Saturday works for me.",
    trans="你好，我想把这几件拿来洗。这件外套袖子上有一小块污渍。能小心处理一下吗？什么时候能好？请给我收据，如果可以，我想取件的时候再付款。收卡吗？谢谢，我周六来取就行。",
    phrases=kp(
        ("I'd like to drop these off for cleaning", "我想把这几件拿来洗", "can I leave these for cleaning"),
        ("There's a small stain on the sleeve", "袖子上有一小块污渍", "the sleeve has a little stain"),
        ("Can it be treated carefully", "能小心处理一下吗", "please treat this one gently"),
        ("When will they be ready", "什么时候能好", "when can I pick them up"),
        ("I'd like to pay when I collect them", "我想取件的时候再付款", "I'll pay when I come back"),
    ),
    counterparts=("They should be ready on Saturday after ten.", "I'll make a note of the stain on the ticket.", "You can pay by card when you collect them."))

add(slug="en-daily-ask-someone-to-take-a-photo", language="en", category="daily", level="A2",
    title_zh="请人帮忙拍照", title_source="Asking a stranger to take a photo",
    scene="在景点或街头请路人帮忙拍一张，说明用自己的手机、大概怎么构图，并礼貌致谢。",
    script="Excuse me, sorry to bother you. Would you mind taking a photo for me with this phone? You can just tap here. I'd like the entrance in the background, if possible. A horizontal photo is fine. Thank you so much. One more, just in case? That's perfect. Thanks again, I really appreciate it.",
    trans="不好意思，打扰一下。能用这部手机帮我拍一张吗？按这里就行。如果可以，我想把入口留在背景里。横着拍就好。非常感谢。再拍一张防备一下，可以吗？这张很好。再次谢谢，真的很感谢。",
    phrases=kp(
        ("Would you mind taking a photo for me", "能帮我拍一张吗", "could you take a picture for me"),
        ("You can just tap here", "按这里就行", "just press this button"),
        ("I'd like the entrance in the background", "我想把入口留在背景里", "please include the entrance behind me"),
        ("A horizontal photo is fine", "横着拍就好", "landscape is fine"),
        ("One more, just in case", "再拍一张防备一下", "could you take one more"),
    ),
    counterparts=("Sure, smile. I'll take a couple.", "How's this? The entrance is in the shot.", "You're welcome, have a nice day."))

add(slug="en-daily-chat-about-a-show", language="en", category="daily", level="A2",
    title_zh="聊聊最近看的剧", title_source="Chatting about a show you've been watching",
    scene="同事随口问最近在看什么时，用一部剧作为轻松话题，不剧透关键情节，并问问对方在看什么。",
    script="Pretty good, thanks. I've been watching a short series in the evenings, nothing too serious, just something light after work. I'm only a few episodes in, so I don't want to spoil it. The pacing is pretty tight, which I like. Have you been watching anything lately? If you have a recommendation that isn't too heavy, I'd be glad to hear it. I usually only have time for one episode a night.",
    trans="还不错，谢谢。晚上我在看一部短剧，不算正经大片，就是下班后轻松看看。才看了几集，就不剧透了。节奏挺紧，我喜欢这样。你最近有在看什么吗？如果你有不太沉的推荐，我很愿意听听。我通常一晚只看得完一集。",
    phrases=kp(
        ("I've been watching a short series", "我在看一部短剧", "I've been watching a show"),
        ("I don't want to spoil it", "我不想剧透", "no spoilers"),
        ("The pacing is pretty tight", "节奏挺紧", "it moves pretty quickly"),
        ("Have you been watching anything lately", "你最近有在看什么吗", "seen anything good recently"),
        ("that isn't too heavy", "不要太沉的", "something light"),
    ),
    counterparts=("I started a documentary, but I can share a lighter one too.", "If you like tight pacing, I know one you might enjoy.", "I only have time for an episode at night as well."))

add(slug="en-daily-return-a-wrong-order-delivery", language="en", category="daily", level="B1",
    title_zh="外卖送错了", title_source="Reporting a wrong delivery",
    scene="外卖送到但不是自己点的餐，打电话或在门口向骑手说明订单号大概信息、自己点的是什么，并问是补送还是退款。",
    script="Hi, I think this order isn't mine. I ordered a vegetarian set, but this looks like a meat dish. I still have the order confirmation on my phone. Could you check the address and the item list? I'd prefer a replacement if it's not too late, otherwise a refund is fine. I'm at the door now, so I can hand this back. Thank you for sorting it out.",
    trans="你好，这份外卖好像不是我的。我点的是套餐里的素食，但这个看起来是肉菜。我手机里还有订单确认。能帮我核对一下地址和菜品吗？如果还来得及，我想要补送；不然退款也可以。我就在门口，可以把这个还回去。谢谢你帮忙处理。",
    phrases=kp(
        ("I think this order isn't mine", "这份外卖好像不是我的", "this doesn't look like my order"),
        ("I still have the order confirmation", "我还有订单确认", "I have the confirmation on my phone"),
        ("I'd prefer a replacement if it's not too late", "如果还来得及，我想要补送", "could you send the right one if there's still time"),
        ("otherwise a refund is fine", "不然退款也可以", "a refund would also be okay"),
        ("I can hand this back", "我可以把这个还回去", "I can return this now"),
    ),
    counterparts=("You're right, that's the wrong item. I'll arrange a replacement.", "If you can wait twenty minutes, we'll send the correct set.", "I can take this back and process a refund right away."))

# interviews 19-34
add(slug="en-interview-describe-a-typical-day", language="en", category="interview", level="B1",
    title_zh="描述典型工作日", title_source="Describing a typical workday",
    scene="面试被问到“你通常一天怎么安排”时，按站会、深度工作、沟通和收尾来讲，避免报具体公司和项目名称。",
    script="A typical day usually starts with a short standup, so I know what the team is focusing on. After that I try to keep a quiet block for focused work, like finishing a change or writing tests. Late morning I often check messages and unblock anything that's waiting on me. In the afternoon I might review a pull request or join a design discussion. I like to leave a short written update before I finish, so the next person can pick it up. That's the rhythm I work best in, though I adjust when there's an incident or a deadline.",
    trans="我通常一天会先开一个短站会，了解团队当天的重点。然后我会留一段安静时间做专注的工作，比如改完一个改动或补测试。上午晚些时候，我会看消息，把等我处理的事推开。下午可能会评审一个 pull request，或参加设计讨论。下班前我喜欢留一段简短的文字同步，方便下一个人接上。这是我最顺的节奏，不过遇到故障或截止日期，我会调整。",
    phrases=kp(
        ("A typical day usually starts with", "我通常一天会先……", "most days I begin with"),
        ("keep a quiet block for focused work", "留一段安静时间做专注的工作", "protect some time for deep work"),
        ("unblock anything that's waiting on me", "把等我处理的事推开", "clear anything blocked on me"),
        ("leave a short written update", "留一段简短的文字同步", "write a brief status note"),
        ("I adjust when there's an incident or a deadline", "遇到故障或截止日期我会调整", "I change the plan if something urgent comes up"),
    ),
    counterparts=("How do you protect that focus time when meetings pile up?", "What does a good written update include for you?", "How do you handle a day that doesn't go to plan?"))

add(slug="en-interview-why-you-are-leaving", language="en", category="interview", level="B1",
    title_zh="为什么考虑新机会", title_source="Explaining why you're looking for a new role",
    scene="被问到为什么看新机会时，向前看地说明想做的事，避免抱怨前东家。",
    script="I'm considering a new role because I want to spend more of my time close to the product and the code. I've learned a lot in my current environment, and I'm grateful for that. At this point I'm looking for a team where I can own a service end to end, and also learn from people who are strong at testing and operations. I'm not leaving in a hurry, and I want the next step to be a deliberate one. This role looks like a good match for that. I'm happy to talk through the kind of work I want to do more of.",
    trans="我考虑新机会，是因为想把更多时间花在产品和代码上。在现在的环境里我学到很多，也很感激。到了这一步，我希望能在一个团队里从头到尾负责一个服务，并向擅长测试和运维的人学习。我并不是急着离开，希望下一步是认真选过的。这个岗位看起来比较符合。我也很愿意具体谈谈我想多做的那类工作。",
    phrases=kp(
        ("I'm considering a new role because", "我考虑新机会，是因为……", "I'm looking around because"),
        ("I want to spend more of my time close to the product and the code", "想把更多时间花在产品和代码上", "I want to be closer to building the product"),
        ("own a service end to end", "从头到尾负责一个服务", "take full ownership of a service"),
        ("I'm not leaving in a hurry", "我并不是急着离开", "this isn't a rushed move"),
        ("a good match for that", "比较符合这一点", "a good fit for what I want"),
    ),
    counterparts=("What would you want to own in the first six months?", "What are you hoping to learn here?", "Is there anything you want to do less of?"))

print('en_a', len(EPISODES))
