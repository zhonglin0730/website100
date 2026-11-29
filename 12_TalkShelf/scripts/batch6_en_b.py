from lib_episode import ep, kp

EPISODES = []
n = 20
def add(**kw):
    global n
    n += 1
    EPISODES.append(ep(index=n, **kw))

add(slug="en-interview-star-teamwork", language="en", category="interview", level="B2",
    title_zh="STAR：一次团队合作", title_source="A STAR story about teamwork",
    scene="用 STAR 讲一次跨团队协作：目标是什么、你做了哪部分协调、怎么对齐接口、结果如何。不要点出可识别的业务。",
    script="We had to ship a change that touched two teams, and the original plan assumed we could work in isolation. The risk was that each side would finish on time, but the integration would slip. I set up a short daily check and a shared list of interface assumptions, so surprises showed up early. When we found a mismatch, we agreed on a temporary contract and booked a follow-up. We shipped the first path on the original date, and cleaned up the remaining cases the next week. What I took from it is that teamwork is often just making the unknowns visible soon enough.",
    trans="我们要交付一个跨两个团队的改动，原计划假设可以各自做完再拼。风险是两边都能按时完成，但集成会晚。我加了一个很短的每日同步，和一份共享的接口假设清单，让意外尽早出现。发现不一致时，我们先约定一个临时约定，并排了后续清理。第一条主路径按原日期上线，其余情况第二周补完。我学到的是，团队合作往往就是尽早把未知的地方摊开。",
    phrases=kp(
        ("a change that touched two teams", "一个跨两个团队的改动", "work that involved two teams"),
        ("the integration would slip", "集成会晚", "the join-up would be late"),
        ("a shared list of interface assumptions", "一份共享的接口假设清单", "a common list of what we assumed"),
        ("We shipped the first path on the original date", "第一条主路径按原日期上线", "we released the must-have path on time"),
        ("making the unknowns visible soon enough", "尽早把未知的地方摊开", "surfacing the unknowns early"),
    ),
    counterparts=("How did you keep the daily check short?", "What did you do when the two teams disagreed?", "If you did it again, what would you change?"))

add(slug="en-interview-handling-difficult-feedback", language="en", category="interview", level="B1",
    title_zh="如何对待尖锐反馈", title_source="Talking about how you handle tough feedback",
    scene="被问到如何接受批评时，说明先听完、复述对方观点、再决定改什么，并举一个代码评审里的例子。",
    script="I try not to react in the moment when the feedback is sharp. I listen to the end, and I repeat back what I think the person is asking me to change. If I still disagree, I explain why, with an example, rather than defending the original work as a whole. A while ago a reviewer pointed out that my tests only covered the happy path. They were right, and I added the failure cases the same day. I don't enjoy that kind of comment, but I do want it early, before the change is in production.",
    trans="遇到比较尖锐的反馈，我会先不急着反应。我听到完，再把我认为对方希望我改的点复述一遍。如果仍然不同意，我会用例子说明原因，而不是整段为原来的做法辩护。有一次评审指出我的测试只覆盖了顺畅路径。他们说得对，我当天就把失败情况补上了。这类意见我谈不上喜欢，但我希望它来得早，不要等到已经上线。",
    phrases=kp(
        ("I try not to react in the moment", "我会先不急着反应", "I don't respond immediately"),
        ("I repeat back what I think the person is asking me to change", "把我认为对方希望我改的点复述一遍", "I restate the request"),
        ("If I still disagree, I explain why, with an example", "如果仍然不同意，我会用例子说明原因", "if I disagree, I give a concrete reason"),
        ("my tests only covered the happy path", "我的测试只覆盖了顺畅路径", "I had only tested the happy path"),
        ("I do want it early", "我希望它来得早", "I'd rather hear it sooner"),
    ),
    counterparts=("Can you give a time when you didn't take the feedback?", "How do you give difficult feedback to others?", "What helps you not take it personally?"))

add(slug="en-interview-tell-me-about-yourself", language="en", category="interview", level="B1",
    title_zh="请做个简短自我介绍", title_source="A short 'tell me about yourself' answer",
    scene="面试开场的自我介绍，用一两分钟说明角色、目前工作重心和自己看重什么。",
    script="I'm a backend engineer, mainly working in Java. These days I spend most of my time designing APIs, writing services, and making sure the failure cases are covered, not just the happy path. I've also worked with overseas clients, so I'm used to being careful with requirements and writing things down. I'm looking for a role where I can stay close to the code, and also help the team keep the quality bar clear. Outside of work I like simple routines, like going for a run. I'm glad to go deeper on any of that.",
    trans="我是后端工程师，主要做 Java。最近大部分时间在设计 API、写服务，并且确保失败情况也有覆盖，而不只是顺畅路径。我也和海外客户共过事，习惯把需求确认清楚、并写成文字。我希望找一个能贴近代码的岗位，也能帮团队把质量标准讲明白。工作以外我喜欢简单的节奏，比如跑步。如果哪一点你想展开，我都可以细讲。",
    phrases=kp(
        ("I'm a backend engineer, mainly working in Java", "我是后端工程师，主要做 Java", "I work as a Java backend engineer"),
        ("not just the happy path", "不只是顺畅路径", "including the failure cases"),
        ("I'm used to being careful with requirements", "我习惯把需求确认清楚", "I tend to confirm requirements carefully"),
        ("stay close to the code", "贴近代码", "keep doing hands-on work"),
        ("I'm glad to go deeper on any of that", "哪一点都可以细讲", "I'm happy to expand on any of that"),
    ),
    counterparts=("What kind of services have you been working on recently?", "How do you usually confirm a requirement?", "What does a clear quality bar mean for you?"))

add(slug="en-interview-star-teammate-conflict", language="en", category="interview", level="B2",
    title_zh="STAR：和同事意见不合", title_source="A STAR story about a disagreement with a teammate",
    scene="讲一次和同事在方案上意见不合：分歧是什么、你如何先对齐目标再谈取舍，以及最后怎么落地。",
    script="A teammate wanted to add more options to an API to cover every edge case in the first release. I understood the concern, but I thought that would delay the main path and make the interface harder to change later. I asked that we write down the cases we must support now, and the ones we could add in a follow-up. We agreed on a smaller first version, and I scheduled the remaining work so it wouldn't get lost. The first release went out on time, and we added two of those cases later, once we had real usage. The relationship stayed fine, because we argued about the plan, not about each other.",
    trans="有位同事希望在第一次发布里就给 API 加上很多选项，把各种边界情况都覆盖到。我理解这个担心，但觉得会拖慢主路径，以后也不好改接口。我提议先写下现在必须支持的情况，以及可以放到后续的部分。我们同意先做一个更小的第一版，并把剩下的工作排进计划，避免遗漏。第一版按时上线，等有了真实使用后，其中两种情况也补上了。关系还是好的，因为我们争的是方案，不是针对人。",
    phrases=kp(
        ("I understood the concern, but", "我理解这个担心，但是……", "I saw their point, but"),
        ("delay the main path", "拖慢主路径", "slow down the must-have path"),
        ("write down the cases we must support now", "写下现在必须支持的情况", "list what we have to support first"),
        ("so it wouldn't get lost", "避免遗漏", "so it wouldn't be forgotten"),
        ("we argued about the plan, not about each other", "我们争的是方案，不是针对人", "we kept it about the work, not the person"),
    ),
    counterparts=("How did you start that conversation?", "What if the teammate had still disagreed?", "How did you make sure the follow-up actually happened?"))

add(slug="en-interview-learning-something-new", language="en", category="interview", level="B1",
    title_zh="最近学会的一项新技术", title_source="Talking about learning something new",
    scene="被问到如何学习时，用一个具体但不绑定公司的例子：先读文档、做最小实验、再应用到真实任务，并说明卡在哪。",
    script="When I need to learn something new, I start with a small, concrete goal, not a full course. Recently I needed to get comfortable with a new testing setup. I read the official guide, copied the smallest example, and broke it on purpose to see the error messages. After that I applied it to one real ticket, and I asked a teammate to review the first pass. The hard part was not the tool itself, it was knowing which cases were worth automating first. That's now my default approach: one small example, one real use, then clean it up.",
    trans="需要学新东西时，我会先定一个具体的小目标，而不是去上完整的课。最近我需要熟悉一套新的测试方式。我先看官方说明，把最小例子跑起来，再故意弄坏它，看看报错是什么。然后我把它用到一张真实的工单上，并请同事看了第一版。难的不是工具本身，而是先搞清楚哪些情况值得先自动化。这现在成了我的默认做法：一个小例子，一次真实使用，然后再整理。",
    phrases=kp(
        ("I start with a small, concrete goal", "我先定一个具体的小目标", "I begin with one small goal"),
        ("broke it on purpose to see the error messages", "故意弄坏它，看看报错是什么", "I broke it on purpose to read the errors"),
        ("I applied it to one real ticket", "把它用到一张真实的工单上", "I used it on a real task"),
        ("The hard part was not the tool itself", "难的不是工具本身", "the tool wasn't the hard part"),
        ("that's now my default approach", "这现在成了我的默认做法", "that's how I usually do it now"),
    ),
    counterparts=("How do you decide the first small goal?", "What do you do when the official guide is unclear?", "How do you keep from getting stuck in tutorials?"))

add(slug="en-interview-why-this-company", language="en", category="interview", level="B1",
    title_zh="为什么选择这个岗位", title_source="Explaining why this role and team",
    scene="说明为什么对这个岗位感兴趣：工作内容、团队做事方式和自己能贡献什么，避免空泛夸奖，也不要编造不存在的公司细节。",
    script="I'm interested in this role because the work is close to the kind of problems I already enjoy: clear APIs, careful testing, and services that have to fail in a predictable way. From what I understand, the team also reviews work in the open and ships in small steps, which is how I prefer to work. I think I can contribute on the backend side fairly quickly, and I want to learn more about how you run things in production. I also like that the role is hands-on, not just coordination. I'm keen to hear if that matches how you see the position.",
    trans="我对这个岗位感兴趣，是因为工作内容接近我已经喜欢的那类问题：清楚的 API、仔细的测试，以及故障时行为可预期的服务。以我的理解，团队也会公开评审、小步发布，这正是我习惯的方式。我觉得自己可以比较快地在后端这边贡献，同时也想多了解你们在生产环境里怎么运行。我还喜欢这个岗位是动手做，而不只是协调。我很想听你说说，这是否符合你们对这个职位的看法。",
    phrases=kp(
        ("I'm interested in this role because", "我对这个岗位感兴趣，是因为……", "this role stands out because"),
        ("services that have to fail in a predictable way", "故障时行为可预期的服务", "systems that fail safely and clearly"),
        ("ships in small steps", "小步发布", "releases in small increments"),
        ("I can contribute on the backend side fairly quickly", "可以比较快地在后端这边贡献", "I can be useful on the backend fairly soon"),
        ("if that matches how you see the position", "是否符合你们对这个职位的看法", "if that lines up with how you see the role"),
    ),
    counterparts=("Yes, it is a hands-on role. What would you want to learn first?", "How do you usually get up to speed on a new service?", "What questions do you have about the way we ship?"))

add(slug="en-interview-ask-about-timeline", language="en", category="interview", level="A2",
    title_zh="礼貌地问流程和时间", title_source="Asking about the hiring timeline",
    scene="面试接近结束时，礼貌询问后面还有几轮、大概时间，以及自己这边如果需要准备材料该怎么配合。",
    script="Thank you, this has been really helpful. Could I ask what the next steps look like? Is there another interview after this, and do you have a rough timeline? I want to make sure I can respond quickly if you need anything else from me. If there are any materials I should send, I'm happy to do that this week. I know these things can move around, so even a rough idea would help. Thanks again for your time today.",
    trans="谢谢，今天的交流很有帮助。能问一下接下来的流程吗？这之后还有一轮吗，大概时间是怎样的？如果还需要我补充什么，我会尽快配合。如果有材料要发，我这周都可以准备。我知道这类安排可能会变动，所以哪怕是大致的时间也很有帮助。再次感谢你今天的时间。",
    phrases=kp(
        ("Could I ask what the next steps look like", "能问一下接下来的流程吗", "what are the next steps"),
        ("do you have a rough timeline", "大概时间是怎样的", "is there a rough schedule"),
        ("I can respond quickly if you need anything else from me", "如果还需要我补充什么，我会尽快配合", "I can follow up quickly if needed"),
        ("If there are any materials I should send", "如果有材料要发", "if you need me to send anything"),
        ("even a rough idea would help", "哪怕是大致的时间也很有帮助", "even an approximate timeline would help"),
    ),
    counterparts=("There's one more conversation with the team, likely next week.", "We'll be in touch either way.", "If you could send a work sample, that would be helpful."))

add(slug="en-interview-hybrid-work-preference", language="en", category="interview", level="B1",
    title_zh="说明办公方式偏好", title_source="Talking about office and remote preferences",
    scene="被问到是否接受到岗或远程时，清楚说明自己的偏好和可以配合的部分，不要把偏好说成绝对条件，除非确实如此。",
    script="I'm comfortable working in a hybrid setup. I like being in the office for design discussions and for the first weeks on a new team, because it's easier to ask small questions. For focused work, I can also work well remotely, as long as we keep written notes and overlap on a few hours. I'm not looking for a fully remote role, but I also don't need to be on site every day. If the team already has a rhythm, I'm happy to follow that. I can be flexible during the first months while I get up to speed.",
    trans="我可以接受混合办公。设计讨论、以及刚加入新团队的前几周，我更愿意到办公室，因为小问题比较好问。需要专注做事时，远程也可以，只要我们保留文字记录，并且每天有几个小时是重叠的。我不是在找完全远程的岗位，但也不需要每天都到现场。如果团队已经有固定节奏，我愿意跟着来。上手的前几个月，我也可以更灵活一些。",
    phrases=kp(
        ("I'm comfortable working in a hybrid setup", "我可以接受混合办公", "hybrid works for me"),
        ("it's easier to ask small questions", "小问题比较好问", "it's easier to ask things in person"),
        ("as long as we keep written notes", "只要我们保留文字记录", "as long as we write things down"),
        ("I'm not looking for a fully remote role", "我不是在找完全远程的岗位", "I don't need a fully remote job"),
        ("I'm happy to follow that", "我愿意跟着来", "I can follow the team's rhythm"),
    ),
    counterparts=("We are in the office a few days a week. Would that work?", "How do you stay visible when you work remotely?", "The first month is mostly on site, then it becomes hybrid."))

add(slug="en-interview-describe-a-system-you-built", language="en", category="interview", level="B2",
    title_zh="讲一个你做过的系统", title_source="Describing a system you helped build",
    scene="用中性语言描述一个后端系统：它解决什么问题、主要路径、失败时怎么处理。用通用的请求处理来举例。",
    script="One system I worked on was a service that took in requests, validated them, and then handed work to a background worker. The main path was straightforward: we wrote the request down first, then processed it, so we wouldn't lose it if something failed mid-way. The harder part was the retry behavior. We added a limit and a backoff, because retrying too quickly made a slow dependency even worse. I also added tests for the timeout case, which we didn't have at the start. The result was fewer lost jobs, and a much clearer picture when something went wrong.",
    trans="我参与过的一个系统，是接收请求、做校验，再把工作交给后台任务去处理。主路径比较直接：我们先把请求记下来，再处理，这样中途失败也不会丢。更难的是重试策略。我们加了次数上限和退避，因为重试太快会让已经变慢的依赖更糟。我还补了超时情况的测试，一开始是没有的。结果是丢失的任务少了，出问题时也更容易看清。",
    phrases=kp(
        ("handed work to a background worker", "把工作交给后台任务去处理", "passed the work to a background job"),
        ("we wrote the request down first", "我们先把请求记下来", "we persisted the request first"),
        ("The harder part was the retry behavior", "更难的是重试策略", "retries were the difficult part"),
        ("a limit and a backoff", "次数上限和退避", "a max retry count and backoff"),
        ("tests for the timeout case", "超时情况的测试", "tests that cover a timeout"),
    ),
    counterparts=("What led you to add the backoff?", "How did you observe lost jobs before the change?", "Who else was involved in that design?"))

add(slug="en-interview-ask-about-onboarding", language="en", category="interview", level="A2",
    title_zh="反问入职和上手安排", title_source="Asking about onboarding",
    scene="面试结尾询问新人前几周如何上手：有没有导师、文档、第一个任务通常是什么，以便判断能否顺利进入状态。",
    script="Yes, I do have a question about onboarding. What do the first few weeks usually look like for someone in this role? Is there a person I'd sit with at the beginning, or is it mostly documentation? I'm also curious about the first task. Is it usually a small change in an existing service, or something more open-ended? I ask because I like to be useful early, without guessing the local conventions. That would help me picture the start quite clearly.",
    trans="是的，我想问一下上手安排。这个岗位前几周通常是怎样的？一开始会有人和我一起看，还是主要靠文档？我还想知道第一项任务一般是什么。通常是在已有服务里做一个小改动，还是更开放的题目？我问这个，是因为我想早点帮上忙，又不要靠猜本地的习惯。这样我会对开始的阶段更有画面。",
    phrases=kp(
        ("What do the first few weeks usually look like", "前几周通常是怎样的", "how do the first weeks usually go"),
        ("Is there a person I'd sit with at the beginning", "一开始会有人和我一起看吗", "is there a mentor at the start"),
        ("I'm also curious about the first task", "我还想知道第一项任务一般是什么", "what is the first piece of work usually"),
        ("I like to be useful early", "我想早点帮上忙", "I want to be helpful sooner rather than later"),
        ("without guessing the local conventions", "不要靠猜本地的习惯", "without having to guess how you do things here"),
    ),
    counterparts=("You'd work with a mentor for the first month.", "The first task is usually a small, well-scoped change.", "We have a written guide, but people still learn a lot by pairing."))

add(slug="en-interview-handling-ambiguity", language="en", category="interview", level="B2",
    title_zh="需求不清楚时怎么做", title_source="Explaining how you handle unclear requirements",
    scene="说明当需求含糊时，你会写下自己的理解、列出假设、给出两个选项请对方选，而不是闷头开始写代码。",
    script="When a requirement is unclear, I don't start coding right away. I write down my understanding in a few sentences, including any assumptions, and I send it back for a check. If there are two reasonable options, I spell out the tradeoff and ask which one we want for the first version. I'd rather wait half a day than spend a week on the wrong path. I also try to keep the first slice small, so we can change direction cheaply. That habit has saved me more than once.",
    trans="需求不清楚时，我不会马上开始写代码。我会用几句话写下自己的理解，包括假设，发回去确认。如果有两个都合理的选项，我会把取舍讲清楚，问第一版要哪一个。我宁可等半天，也不愿花一周走错路。我也会把第一刀切得很小，方便低成本改方向。这个习惯帮过我不止一次。",
    phrases=kp(
        ("I don't start coding right away", "我不会马上开始写代码", "I don't jump straight into the code"),
        ("including any assumptions", "包括假设", "and I call out my assumptions"),
        ("I spell out the tradeoff", "我会把取舍讲清楚", "I explain the tradeoff clearly"),
        ("I'd rather wait half a day than spend a week on the wrong path", "我宁可等半天，也不愿花一周走错路", "I'd rather pause briefly than build the wrong thing"),
        ("keep the first slice small", "把第一刀切得很小", "start with a small first slice"),
    ),
    counterparts=("Can you give a recent example of that?", "What if nobody replies to the written check?", "How small is a 'small first slice' for you?"))

add(slug="en-interview-mentoring-a-teammate", language="en", category="interview", level="B1",
    title_zh="带过新人", title_source="Talking about mentoring a teammate",
    scene="被问到是否带过人时，说明你如何帮新人看懂一个服务、一起过第一个改动，以及怎样避免替对方把活全部做完。",
    script="I have helped a new teammate get started on a service they hadn't seen before. I didn't walk through the whole codebase at once. We picked one real ticket, read the path together, and I asked them to explain it back to me. After that they made the change, and I reviewed it with comments rather than rewriting it myself. If they got stuck, we time-boxed a session instead of leaving them alone all day. The point was that they could do the next ticket with less help, not that I would finish the work for them.",
    trans="我帮一位新同事上手过一个他们没见过的服务。我没有一次把整个代码库讲完。我们选了一张真实的工单，一起把路径读完，并请对方再讲给我听。然后由他们来改，我用评论做评审，而不是自己重写。如果他们卡住了，我们会约定一小节时间一起看，而不是一整天都不闻不问。重点是让他们下一张票少需要帮助，而不是我把活代做完。",
    phrases=kp(
        ("I didn't walk through the whole codebase at once", "我没有一次把整个代码库讲完", "I didn't try to explain everything in one go"),
        ("I asked them to explain it back to me", "请对方再讲给我听", "I asked them to restate it"),
        ("I reviewed it with comments rather than rewriting it myself", "我用评论做评审，而不是自己重写", "I left comments instead of taking over"),
        ("we time-boxed a session", "我们会约定一小节时间", "we set a short, fixed time to work through it"),
        ("with less help, not that I would finish the work for them", "少需要帮助，而不是我把活代做完", "so they needed less help next time, not so I would do it for them"),
    ),
    counterparts=("How do you decide how much help is too much?", "What did they work on after that first ticket?", "How do you give review comments that teach, not just correct?"))

add(slug="en-interview-disagreed-with-a-manager", language="en", category="interview", level="B2",
    title_zh="和管理者意见不同", title_source="Talking about disagreeing with a manager",
    scene="讲一次与管理者在优先级上的不同意见：你如何先确认目标，再提出风险和一个可执行的替代方案。",
    script="There was a time my manager wanted us to pull a change into the release at the last minute. I understood the pressure, but I was worried we didn't have enough tests around a failure case. I said I could help look at a smaller version of the change, or we could ship it right after the release with a clear plan. I also wrote down the risk in the ticket, so it was visible. We agreed to wait one day and add the test. It was the right call, and I was careful to disagree with the timing, not with the goal.",
    trans="有一次，经理希望我们在发布前最后一刻把一个改动加进去。我理解这个压力，但担心失败情况的测试还不够。我说我可以帮忙看一个更小的版本，或者发布后再按明确计划跟上。我也把风险写在工单里，让它可见。我们同意再等一天，把测试补上。这是对的决定。我注意只是对时间有不同意见，而不是反对目标本身。",
    phrases=kp(
        ("I understood the pressure, but I was worried", "我理解这个压力，但我担心……", "I saw the urgency, but I was concerned"),
        ("a smaller version of the change", "一个更小的版本", "a reduced version of the change"),
        ("I also wrote down the risk in the ticket", "我也把风险写在工单里", "I recorded the risk on the ticket"),
        ("We agreed to wait one day and add the test", "我们同意再等一天，把测试补上", "we waited a day and added the test"),
        ("disagree with the timing, not with the goal", "只是对时间有不同意见，而不是反对目标", "challenge the timing, not the goal"),
    ),
    counterparts=("How did your manager respond in the moment?", "What would you have done if they had insisted?", "How do you keep that kind of disagreement professional?"))

add(slug="en-interview-first-ninety-days", language="en", category="interview", level="B1",
    title_zh="前三个月打算怎么做", title_source="Describing your first ninety days",
    scene="被问到入职后前三个月计划时，按先熟悉、再做小而有把握的改动、再逐步扩大责任来讲，不要许诺做不到的结果。",
    script="In the first month I would focus on learning how the team works: the services, the review habits, and how you ship. I'd like to deliver a few small, well-tested changes so I can learn the path for real. In the second month I'd hope to own a slightly larger ticket, and to get more familiar with the parts that fail in production. By the third month I would want to be a reliable reviewer, and to know where I can help without being asked. I don't want to promise a big rewrite early on. I'd rather be useful and careful first.",
    trans="第一个月我会先了解团队怎么工作：有哪些服务、评审习惯，以及你们如何发布。我希望先交付几个小而测试充分的改动，真正把路径走一遍。第二个月，我希望能负责稍大一点的工单，并更熟悉生产里容易出问题的部分。到第三个月，我希望自己能成为一个靠谱的评审人，并且知道不必等人开口也能帮上忙。我不想一上来就许诺做大的重写。我更想先变得有用、也谨慎。",
    phrases=kp(
        ("In the first month I would focus on learning", "第一个月我会先了解……", "the first month would be about learning"),
        ("a few small, well-tested changes", "几个小而测试充分的改动", "a few small changes with solid tests"),
        ("own a slightly larger ticket", "负责稍大一点的工单", "take on a somewhat larger piece of work"),
        ("be a reliable reviewer", "成为一个靠谱的评审人", "review other people's work reliably"),
        ("I don't want to promise a big rewrite early on", "我不想一上来就许诺做大的重写", "I wouldn't promise a large rewrite at the start"),
    ),
    counterparts=("That sounds reasonable. What would you need from us in month one?", "How do you know when you're ready for a larger ticket?", "What does being a reliable reviewer mean to you?"))

print('en_b interviews', len(EPISODES))
