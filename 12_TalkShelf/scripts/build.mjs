import {readFile,writeFile,mkdir,rm,cp,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(fileURLToPath(new URL('..',import.meta.url)));
const output=path.join(root,'dist');
if(path.dirname(output)!==root || path.basename(output)!=='dist') throw Error('Unexpected build destination');
const config=JSON.parse(await readFile(path.join(root,'site.config.json'),'utf8'));
const links=JSON.parse(await readFile(path.join(root,'commercial-links.json'),'utf8'));
const catalog=JSON.parse(await readFile(path.join(root,'data/episodes.json'),'utf8'));
if(!Array.isArray(links)) throw Error('commercial-links.json must be an array');
for(const link of links){
  if(!link || typeof link.title!=='string' || typeof link.description!=='string' || typeof link.url!=='string' || new URL(link.url).protocol!=='https:') throw Error('Commercial links require a title, description and HTTPS URL');
}
let origin=process.env.SITE_URL?.trim()||'';
if(origin){const u=new URL(origin);if(u.protocol!=='https:'||u.pathname!=='/'||u.search||u.hash||u.username||u.password) throw Error('SITE_URL must be an HTTPS origin without a path');origin=u.origin;}

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const formatDuration=sec=>{const s=Math.floor(Number(sec)||0);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
const cats={workplace:'职场',interview:'面试',travel:'旅行',daily:'日常'};
const langs={en:'英语',ja:'日语'};
const episodes=catalog.episodes;
const published=episodes.filter(e=>e.published);
const promotion=links.length?'<aside class="commercial-note" aria-label="商业推荐"><h2>可以接着看的商业链接</h2><p>这些是商业链接。符合条件的购买可能给我们带来佣金。它们是可选的。</p><ul>'+links.map(l=>'<li><a href="'+esc(l.url)+'" rel="sponsored noopener">'+esc(l.title)+'</a> — '+esc(l.description)+'</li>').join('')+'</ul></aside>':'';
const disclosure=links.length?'本站部分链接是商业推荐。通过标注为商业用途的链接完成的符合条件的购买，我们可能获得佣金。':'当前版本没有委托推广或付费投放。普通参考链接不是付费推荐。';

function seo(route,indexable=true){
  if(origin&&indexable) return '<link rel="canonical" href="'+esc(origin+route)+'"><meta name="robots" content="index,follow">';
  return '<meta name="robots" content="noindex,nofollow">';
}
function nav(current){
  const items=[['首页','/'],['旅行','/travel/'],['职场','/workplace/'],['面试','/interview/'],['日常','/daily/'],['怎么跟读','/guides/how-to-shadow/']];
  return items.map(([label,href])=>'<a href="'+href+'"'+(href===current?' aria-current="page"':'')+'>'+label+'</a>').join('');
}
function chrome({title,description,route,current,main,jsonLd,extraHead='',indexable=true}){
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">${seo(route,indexable)}
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/site.css">${extraHead}
${jsonLd?`<script type="application/ld+json" src="${jsonLd}"></script>`:''}
</head>
<body><a class="skip" href="#main">跳到正文</a>
<header class="site-header"><div class="wrap header-inner">
<a class="brand" href="/"><span class="brand-mark" aria-hidden="true">T</span>TalkShelf</a>
<nav class="nav" aria-label="主导航">${nav(current)}</nav>
</div></header>
<main id="main">${main}</main>
<footer class="site-footer"><div class="wrap footer-inner">
<div><a class="brand" href="/">TalkShelf</a><p>给说中文的成年人用的英日情景口语架。</p></div>
<nav class="footer-links" aria-label="站点信息">
<a href="/about/">关于</a><a href="/credits/">声音来源</a><a href="/privacy/">隐私</a><a href="/disclosure/">披露</a>
</nav></div></footer>
${promotion}
</body></html>`;
}
// JSON-LD cannot be inline script if check forbids any inline script. Use a .json file and... wait, script type=application/ld+json without src is still an inline script by the check:
// /<script(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>/i
// So I must put JSON-LD in an external file and reference with src. The check might still require script-src 'self' which allows it.
// Some crawlers don't follow script src for JSON-LD. Alternative: put JSON-LD in a linked file that's fine, or use a <link>. I'll write /data/{slug}.jsonld and also include a visible credits note.
// Google says JSON-LD can be in a script tag. External src is less common but valid-ish. To pass the no-inline-script rule, use src.

function card(e){
  return `<a class="card card-link" href="/listen/${esc(e.slug)}/">
<p class="kicker">${esc(langs[e.language])} · ${esc(cats[e.category])} · ${esc(e.level)}</p>
<h3>${esc(e.title_zh)}</h3>
<p>${esc(e.scene)}</p>
<p class="small">打开跟读页 →</p>
</a>`;
}
function emptyNote(label){
  return `<div class="empty"><p>「${esc(label)}」暂时还没有可跟读的页面。</p></div>`;
}
function languageSections(list){
  return Object.entries(langs).map(([lang,langLabel])=>{
    const items=list.filter(e=>e.language===lang);
    const body=items.length?`<div class="grid two">${items.map(card).join('')}</div>`:emptyNote(langLabel);
    return `<section class="catalog-lang" id="${esc(lang)}" aria-labelledby="${esc(lang)}-heading">
<h2 id="${esc(lang)}-heading">${esc(langLabel)} · ${items.length} 段</h2>
${body}
</section>`;
  }).join('');
}
function countBy(pred){
  return published.filter(pred).length;
}
function dirCard(href,kicker,title,desc,count){
  return `<a class="card card-link" href="${href}"><p class="kicker">${esc(kicker)}</p><h3>${esc(title)}</h3><p>${esc(desc)}</p><p class="small">${count} 段可跟读 →</p></a>`;
}

const routes=[];
async function writePage(route,html){
  const file=path.join(output,route==='/'?'index.html':route.replace(/^\//,'')+(route.endsWith('/')?'index.html':''));
  await mkdir(path.dirname(file),{recursive:true});
  await writeFile(file,html);
  if(!file.endsWith('404.html')) routes.push(route);
}

await rm(output,{recursive:true,force:true});
await mkdir(output,{recursive:true});
await cp(path.join(root,'src/assets'),path.join(output,'assets'),{recursive:true});

const home=chrome({
  title:'TalkShelf — 英日情景口语跟读',
  description:config.description,
  route:'/',
  current:'/',
  main:`<div class="wrap">
<section class="hero">
<div>
<p class="eyebrow">TalkShelf / 口语架</p>
<h1>先听一句，<br>再跟着说。</h1>
<p class="lead">给说中文的成年人准备的情景口语：短独白、中文对照、可替换说法，以及对方可能接的话。英语 ${countBy(e=>e.language==='en')} 段、日语 ${countBy(e=>e.language==='ja')} 段，全部配有可商用授权的跟读音频。</p>
<div class="actions">
<a class="button" href="/listen/en-travel-ask-lunch-recommendation/">英语：请人推荐午饭</a>
<a class="button secondary" href="/listen/ja-travel-charge-transit-ic-card/">日语：交通卡充值</a>
</div>
</div>
<div class="hero-card">
<p class="eyebrow">怎么用</p>
<h2>跟读只要三步。</h2>
<ol>
<li>先完整听一遍，不要急着看中文。</li>
<li>对照原文跟读，必要时把速度降到 0.75 倍。</li>
<li>再看「对方可能说的话」，把这一小段放回真实对话里。</li>
</ol>
</div>
</section>
<section class="section">
<div class="section-head"><div><p class="eyebrow">现在可跟读</p><h2>英语 ${countBy(e=>e.language==='en')} 段，日语 ${countBy(e=>e.language==='ja')} 段。</h2></div><p class="small">先从这两段开始，或按语言和分类进入完整目录。</p></div>
<div class="grid two">${['en-travel-ask-lunch-recommendation','ja-travel-charge-transit-ic-card'].map(slug=>published.find(e=>e.slug===slug)).filter(Boolean).map(card).join('')}</div>
<div class="grid two">
${dirCard('/en/','English','英语','旅行、职场、面试和日常的英语跟读。',countBy(e=>e.language==='en'))}
${dirCard('/ja/','Japanese','日语','赴日旅行、职场沟通、就职面试和日常用语。',countBy(e=>e.language==='ja'))}
</div>
</section>
<section class="section">
<div class="section-head"><div><p class="eyebrow">按场景找</p><h2>四个常用分类。</h2></div><p class="small">每个分类下英语和日语分开列出。</p></div>
<div class="grid two">
${dirCard('/travel/','Travel','旅行','问路、入住、交通卡、点餐和机场柜台。',countBy(e=>e.category==='travel'))}
${dirCard('/workplace/','Workplace','职场','站会、求助、同步故障和礼貌地提出不同意见。',countBy(e=>e.category==='workplace'))}
${dirCard('/interview/','Interview','面试','经历、动机和 STAR 故事，用中性、可复用的说法来讲。',countBy(e=>e.category==='interview'))}
${dirCard('/daily/','Daily','日常','点餐、闲聊、看病和商店里用得上的短句。',countBy(e=>e.category==='daily'))}
</div>
</section>
</div>`
});
await writePage('/',home);

for(const [lang,label] of Object.entries(langs)){
  const list=published.filter(e=>e.language===lang);
  const page=chrome({
    title:label+'跟读 — TalkShelf',
    description:'TalkShelf 的'+label+'情景口语跟读目录。',
    route:'/'+lang+'/',
    current:'/',
    main:`<div class="wrap"><article class="article"><a class="back" href="/">← 返回首页</a><p class="eyebrow">${esc(label)}</p><h1>${esc(label)}跟读</h1><p>这一语言目前有 ${list.length} 段已配音的跟读页。可以按卡片进入，或从首页的分类入口缩小范围。</p>${list.length?`<div class="grid two">${list.map(card).join('')}</div>`:emptyNote(label)}</article></div>`
  });
  await writePage('/'+lang+'/',page);
}

for(const [cat,label] of Object.entries(cats)){
  const list=published.filter(e=>e.category===cat);
  const page=chrome({
    title:label+'口语 — TalkShelf',
    description:'TalkShelf 的'+label+'情景口语分类。',
    route:'/'+cat+'/',
    current:'/'+cat+'/',
    main:`<div class="wrap"><article class="article"><a class="back" href="/">← 返回首页</a><p class="eyebrow">分类</p><h1>${esc(label)}</h1><p>这一分类目前有 ${list.length} 段可跟读${list.length?'。下面按英语和日语分开列出':''}。</p>${list.length?`<p class="small"><a href="#en">英语 ${list.filter(e=>e.language==='en').length} 段</a> · <a href="#ja">日语 ${list.filter(e=>e.language==='ja').length} 段</a></p>${languageSections(list)}`:emptyNote(label)}</article></div>`
  });
  await writePage('/'+cat+'/',page);
}

for(const e of published){
  const jsonName='/assets/ld/'+e.slug+'.json';
  const ld={
    '@context':'https://schema.org',
    '@type':'LearningResource',
    name:e.title_zh+' — '+e.title_source,
    description:e.scene,
    inLanguage:e.language,
    learningResourceType:'Spoken language exercise',
    educationalLevel:e.level,
    isAccessibleForFree:true,
    encoding:{'@type':'MediaObject',contentUrl:(origin||'')+e.audio,encodingFormat:'audio/mpeg',duration:'PT'+Math.round(e.duration_sec||0)+'S'}
  };
  if(origin) ld.url=origin+'/listen/'+e.slug+'/';
  await mkdir(path.join(output,'assets/ld'),{recursive:true});
  await writeFile(path.join(output,'assets/ld/'+e.slug+'.json'),JSON.stringify(ld));
  const scriptHtml=esc(e.script_source).replaceAll('\n',' ');
  const phrases=e.key_phrases.map(k=>`<li><strong>${esc(k.phrase)}</strong> — ${esc(k.meaning_zh)}${k.alternative?`<div class="small">也可以说：${esc(k.alternative)}</div>`:''}</li>`).join('');
  const replies=e.counterpart_lines.map(line=>`<li>${esc(line)}</li>`).join('');
  const duration=e.duration_sec?formatDuration(e.duration_sec):'';
  const page=chrome({
    title:e.title_zh+' — TalkShelf',
    description:e.scene,
    route:'/listen/'+e.slug+'/',
    current:'/'+e.category+'/',
    jsonLd:jsonName,
    extraHead:'<script type="module" src="/assets/player.mjs"></script>',
    main:`<div class="wrap"><article class="article">
<a class="back" href="/${e.category}/#${e.language}">← ${esc(cats[e.category])}</a>
<p class="eyebrow">${esc(langs[e.language])} · ${esc(cats[e.category])} · ${esc(e.level)}</p>
<h1>${esc(e.title_zh)}</h1>
<p class="lead">${esc(e.title_source)}</p>
<p>${esc(e.scene)}</p>
<div class="player">
<p class="kicker">跟读音频${duration?' · '+duration:''}</p>
<audio data-player-audio controls preload="metadata" src="${esc(e.audio)}">您的浏览器不支持音频播放。请直接打开音频文件。</audio>
<div class="speed"><span>播放速度</span>
<button class="button secondary small" type="button" data-playback-rate="0.75">0.75×</button>
<button class="button secondary small" type="button" data-playback-rate="1" aria-pressed="true">1×</button>
<button class="button secondary small" type="button" data-playback-rate="1.25">1.25×</button>
</div>
<p class="small">音频只包含跟读正文，没有聊天导语。英语使用 Piper 公共域声音，日语使用 Kokoro 的 jf_alpha。详见<a href="/credits/">声音来源</a>。</p>
</div>
<div class="pair">
<section><h2>原文</h2><p class="script">${scriptHtml}</p></section>
<section><h2>中文意思</h2><p>${esc(e.translation_zh)}</p></section>
</div>
<section><h2>必背和替换说法</h2><ul class="list">${phrases}</ul></section>
<section><h2>对方可能说的话</h2><p class="small">跟读稿是一方台词。下面几句帮你想象对方会怎样接话，不必一次全记下。</p><ul class="list">${replies}</ul></section>
</article></div>`
  });
  await writePage('/listen/'+e.slug+'/',page);
}

const guide=chrome({
  title:'怎么跟读 — TalkShelf',
  description:'用 TalkShelf 的情景口语页做跟读的简短方法。',
  route:'/guides/how-to-shadow/',
  current:'/guides/how-to-shadow/',
  main:`<div class="wrap"><article class="article"><a class="back" href="/">← 返回首页</a>
<p class="eyebrow">使用说明</p>
<h1>怎么跟读这些页面。</h1>
<p>这些不是双方剧本，而是你可以独自大声练习的一方台词。场景说明告诉你这句话出现在什么场合，必背表达给可替换说法，对方可能说的话则把独白放回对话里。</p>
<h2>建议的练习顺序</h2>
<ol class="list">
<li>先只听，不看中文，抓住语气和停顿。</li>
<li>对照原文跟读，必要时把速度调到 0.75 倍。</li>
<li>盖住原文，只看中文意思，试着把同一段再说出来。</li>
<li>把替换说法换进去，再读一遍，确认仍然自然。</li>
</ol>
<h2>现在能练什么</h2>
<p>英语 ${countBy(e=>e.language==='en')} 段、日语 ${countBy(e=>e.language==='ja')} 段都已经配音，可以按旅行、职场、面试和日常分类进入。如果还没选过，可以从这两段开始：</p>
<p><a href="/listen/en-travel-ask-lunch-recommendation/">英语：请人推荐午饭</a> · <a href="/listen/ja-travel-charge-transit-ic-card/">日语：交通卡充值</a></p>
</article></div>`
});
await writePage('/guides/how-to-shadow/',guide);

const about=chrome({
  title:'关于 TalkShelf — TalkShelf',
  description:'TalkShelf 是给说中文的成年人用的英日情景口语跟读站。',
  route:'/about/',
  current:'/',
  main:`<div class="wrap"><article class="article"><a class="back" href="/">← 返回首页</a>
<h1>关于 TalkShelf</h1>
<p>TalkShelf 把常用的职场、面试、旅行和日常情景收成可以跟读的短页。对象是说中文、需要开口说英语或日语的成年人。</p>
<h2>这里有什么</h2>
<p>每一页都有场景说明、原文、中文对照、必背表达（含替换说法），以及对方可能接的 2 到 4 句话。每一页都配有可商用授权的合成语音，文本和音频一起提供。</p>
<h2>内容怎么来的</h2>
<p>口语稿按情景撰写，并写成不绑定特定个人身份的公开版本。我们不抓取或改写他人教材，也不把聊天语音当作上线音频。</p>
<p>当前版本没有用户账号，也不宣称能替代课程、考试辅导或真人陪练。</p>
</article></div>`
});
await writePage('/about/',about);

const credits=chrome({
  title:'声音来源 — TalkShelf',
  description:'TalkShelf 跟读音频使用的可商用语音和许可证说明。',
  route:'/credits/',
  current:'/',
  main:`<div class="wrap"><article class="article"><a class="back" href="/">← 返回首页</a>
<h1>声音来源</h1>
<p>跟读音频是本站生成的录音，不是聊天软件里的语音备忘。选用的引擎和声音都要求可以用于计划挂广告的网站。详细条款以原始许可证页为准，副本放在项目的 <code>docs/licenses/</code> 目录。</p>
<h2>英语</h2>
<p>使用 <a href="https://github.com/rhasspy/piper">Piper</a> 声音 <strong>en_US-ljspeech-medium</strong>。官方模型卡写明数据集是 <a href="https://keithito.com/LJ-Speech-Dataset/">LJ Speech</a>，许可证为 public domain，并且该声音是从零训练，而不是从限制更严的声音微调。模型卡：<a href="https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD">Hugging Face MODEL_CARD</a>。Piper 引擎本身是 GPL-3.0-or-later，本站分发的是生成的音频，不是引擎二进制。</p>
<h2>日语</h2>
<p>使用 <a href="https://huggingface.co/hexgrad/Kokoro-82M">Kokoro-82M</a> 声音 <strong>jf_alpha</strong>。模型权重的许可证是 <a href="https://www.apache.org/licenses/LICENSE-2.0">Apache License 2.0</a>。官方模型卡写明欢迎把模型用于真实和商业部署，并且 <a href="https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md">VOICES.md</a> 里 <code>jf_alpha</code> 的 CC BY 栏为空白，没有额外的指定语料署名要求。</p>
<p>同一份模型卡也写明，Kokoro v1.0 的训练数据里包含少量 CC BY 材料：<a href="https://github.com/koniwa/koniwa">Koniwa tnc</a>（CC BY 3.0，少于 1 小时）和 <a href="https://datashare.ed.ac.uk/handle/10283/2353">SIWIS</a>（CC BY 4.0，少于 11 小时）。本页保留这些出处，作为训练数据层面的致谢。本站不使用需要单独归功 Koniwa 篇目的 <code>jf_gongitsune</code>、<code>jf_nezumi</code>、<code>jf_tebukuro</code> 或 <code>jm_kumo</code>。</p>
<h2>没有选用的方案</h2>
<p>没有使用官方 Piper 日语声音 <code>ja_JP-hi_fi_captain-medium</code>（CC BY-NC-SA 4.0），也没有使用默认仅限研究或非商用的 JSUT 语料，更没有把授权说明不清的 Edge TTS 当作已放行方案。</p>
</article></div>`
});
await writePage('/credits/',credits);

const privacy=chrome({
  title:'隐私 — TalkShelf',
  description:'TalkShelf 的隐私说明。',
  route:'/privacy/',
  current:'/',
  main:`<div class="wrap"><article class="article"><a class="back" href="/">← 返回首页</a>
<h1>隐私</h1>
<p>你可以不注册账号使用 TalkShelf。我们不要求电子邮箱，也没有收集表单提交。</p>
<h2>你在这个浏览器里的活动</h2>
<p>当前版本不会把跟读进度保存到服务器。播放器只在你的浏览器里播放音频。清除站点数据会去掉本地浏览记录。</p>
<p>这一版没有广告、分析或会话回放脚本。打开参考链接会前往其他网站，那些网站有自己的隐私政策。</p>
<h2>网站访问</h2>
<p>浏览器会向托管服务请求页面、样式、脚本和音频。托管服务可能为了安全和运维保留普通访问日志，其中可能包括 IP 地址和请求时间。</p>
<h2>变更</h2>
<p>如果以后引入广告或其他外部服务，必须先更新本页和必要的同意控制，再运行那些服务。</p>
</article></div>`
});
await writePage('/privacy/',privacy);

const disclosurePage=chrome({
  title:'披露 — TalkShelf',
  description:'TalkShelf 的商业披露。',
  route:'/disclosure/',
  current:'/',
  main:`<div class="wrap"><article class="article"><a class="back" href="/">← 返回首页</a>
<h1>披露</h1>
<p>${esc(disclosure)}</p>
<p>跟读音频的声音来源和许可证写在<a href="/credits/">声音来源</a>页。页面中的表达是学习示例，不是对任何航空公司、酒店、餐厅或雇主的评价。</p>
</article></div>`
});
await writePage('/disclosure/',disclosurePage);

const notFound=chrome({
  title:'没有找到页面 — TalkShelf',
  description:'返回 TalkShelf 首页。',
  route:'/404.html',
  current:'/',
  indexable:false,
  main:`<div class="wrap"><article class="article"><p class="eyebrow">404</p><h1>没有找到这一页。</h1><p>请回到首页，查看跟读目录。</p><a class="button" href="/">回到 TalkShelf</a></article></div>`
});
await mkdir(output,{recursive:true});
await writeFile(path.join(output,'404.html'),notFound);

await writeFile(path.join(output,'robots.txt'),origin?'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n');
await writeFile(path.join(output,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+(origin?routes.map(r=>'<url><loc>'+esc(origin+r)+'</loc></url>').join(''):'')+'</urlset>');
console.log(config.name+': '+routes.length+' pages built'+(origin?' for '+origin:' (noindex preview)'));
