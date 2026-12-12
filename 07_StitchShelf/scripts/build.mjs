import {readFile,writeFile,mkdir,readdir,rm,copyFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {injectNeedlepoint,needlepointPatterns,needlepointSvg} from './needlepoint-pages.mjs';
const root=path.resolve(fileURLToPath(new URL('..',import.meta.url)));
const source=path.join(root,'src'), output=path.join(root,'dist');
if(path.dirname(output)!==root || path.basename(output)!=='dist') throw Error('Unexpected build destination');
const config=JSON.parse(await readFile(path.join(root,'site.config.json'),'utf8'));
const links=JSON.parse(await readFile(path.join(root,'commercial-links.json'),'utf8'));
if(!Array.isArray(links)) throw Error('commercial-links.json must be an array');
for(const link of links) {
  if(!link || typeof link.title!=='string' || typeof link.description!=='string' || typeof link.url!=='string' || new URL(link.url).protocol!=='https:') throw Error('Commercial links require a title, description and HTTPS URL');
}
let origin=process.env.SITE_URL?.trim()||'';
if(origin){const u=new URL(origin);if(u.protocol!=='https:'||u.pathname!=='/'||u.search||u.hash||u.username||u.password) throw Error('SITE_URL must be an HTTPS origin without a path');origin=u.origin;}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const promotion=links.length?'<aside class="commercial-note" aria-label="Commercial recommendations"><h2>Useful next steps</h2><p>These are commercial links. We may earn a commission from qualifying purchases. They are optional.</p><ul>'+links.map(l=>'<li><a href="'+esc(l.url)+'" rel="sponsored noopener">'+esc(l.title)+'</a> — '+esc(l.description)+'</li>').join('')+'</ul></aside>':'';
await rm(output,{recursive:true,force:true});await mkdir(output,{recursive:true});
const routes=[];
async function walk(dir,rel=''){
  for(const entry of await readdir(dir,{withFileTypes:true})){
    const next=path.join(rel,entry.name),from=path.join(dir,entry.name),to=path.join(output,next);
    // These modules generate static HTML and SVGs. Browsers never import them.
    if(rel==='assets'&&['needlepoint-patterns.mjs','stitch-diagrams.mjs'].includes(entry.name))continue;
    if(entry.isDirectory()){await mkdir(to,{recursive:true});await walk(from,next);continue;}
    if(entry.name.endsWith('.html')){
      const route='/'+next.replaceAll('\\','/').replace(/index\.html$/,'');
      let page=injectNeedlepoint(await readFile(from,'utf8'))
        .replaceAll('<a href="/#notes">Stitch notes</a>','<a href="/photo-to-cross-stitch/">Photo tool</a><a href="/guides/">Stitch notes</a>')
        .replaceAll('<nav class="footer-links" aria-label="Site information"><a href="/needlepoint/">Needlepoint</a>','<nav class="footer-links" aria-label="Site information"><a href="/needlepoint/">Needlepoint</a><a href="/photo-to-cross-stitch/">Photo tool</a><a href="/guides/">Stitch notes</a>');
      page=page.replace('<a href="'+route+'">','<a href="'+route+'" aria-current="page">');
      const title=page.match(/<title>(.*?)<\/title>/s)?.[1]||config.name;
      const description=page.match(/<meta name="description" content="([^"]*)"/)?.[1]||config.description;
      const headline=page.match(/<h1[^>]*>(.*?)<\/h1>/s)?.[1].replace(/<[^>]+>/g,'').trim()||title;
      const decode=s=>s.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#39;',"'");
      const isArticle=route.startsWith('/guides/')&&route!=='/guides/',isPattern=needlepointPatterns.some(p=>route==='/needlepoint/'+p.id+'/'),isPhotoTool=route==='/photo-to-cross-stitch/';
      const socialId = isPattern ? route.split('/')[2] : isPhotoTool ? 'photo' : 'collection';
      const image = esc(origin + '/assets/social/' + socialId + '.png');
      const alt = isPattern ? esc(decode(headline)) + ' · StitchShelf needlepoint pattern'
        : isPhotoTool ? 'Cross-stitch preview of a sailboat at sunset'
          : 'StitchShelf · Illustrated sailboat and flowers at sunset';
      const share = '<meta property="og:image" content="'+image+'"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/png"><meta property="og:image:alt" content="'+alt+'"><meta name="twitter:image" content="'+image+'"><meta name="twitter:image:alt" content="'+alt+'">';
      const social=share+'<meta property="og:title" content="'+esc(decode(title))+'"><meta property="og:description" content="'+esc(decode(description))+'"><meta property="og:type" content="'+(isArticle?'article':'website')+'">'+(origin?'<meta property="og:url" content="'+esc(origin+route)+'">':'')+'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(decode(title))+'"><meta name="twitter:description" content="'+esc(decode(description))+'">';
      const absolute=r=>origin+r;
      const schema=[];
      if(origin&&entry.name!=='404.html'){
        if(route==='/')schema.push({'@type':'WebSite',name:config.name,url:absolute('/'),description:config.description,inLanguage:'en'});
        if(isArticle||isPattern||isPhotoTool){
          schema.push({'@type':isArticle?'Article':isPhotoTool?'WebApplication':'CreativeWork',name:decode(headline),...(isArticle?{headline:decode(headline)}:{}),...(isPhotoTool?{applicationCategory:'DesignApplication',operatingSystem:'Web browser',isAccessibleForFree:true}:{}),description:decode(description),url:absolute(route),inLanguage:'en',author:{'@type':'Organization',name:config.name}});
          const crumbs=[['Home','/'],...(isPattern?[['Needlepoint','/needlepoint/']]:[]),[decode(headline),route]];
          schema.push({'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,url],i)=>({'@type':'ListItem',position:i+1,name,item:absolute(url)}))});
        }
      }
      const jsonld=schema.length?'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':schema}).replaceAll('<','\\u003c')+'</script>':'';
      page=page.replaceAll('__SEO__',origin&&entry.name!=='404.html'?'<link rel="canonical" href="'+esc(origin+route)+'"><meta name="robots" content="index,follow">':'<meta name="robots" content="noindex,nofollow">')
        .replace('</head>',social+jsonld+'</head>')
        .replaceAll('<template data-recommendations></template>',promotion)
        .replaceAll('__DISCLOSURE__',links.length?'Some links on this website are commercial recommendations. We may earn a commission from qualifying purchases through links marked as commercial.':'There are currently no commissioned links. Ordinary reference links are not paid recommendations.');
      await writeFile(to,page);if(entry.name!=='404.html') routes.push(route);
    }else await copyFile(from,to);
  }
}
await walk(source);
await mkdir(path.join(output,'assets/charts'),{recursive:true});
for(const pattern of needlepointPatterns)await writeFile(path.join(output,'assets/charts',pattern.id+'.svg'),needlepointSvg(pattern,true));
await writeFile(path.join(output,'robots.txt'),origin?'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n');
await writeFile(path.join(output,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+(origin?routes.map(r=>'<url><loc>'+esc(origin+r)+'</loc></url>').join(''):'')+'</urlset>');
console.log(config.name+': '+routes.length+' pages built'+(origin?' for '+origin:' (noindex preview)'));
