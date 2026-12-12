import {readFile,writeFile,mkdir,readdir,rm,copyFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {finder, guide, layout} from './templates.mjs';
import {nights} from './nights.mjs';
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
async function publish(route, content) {
  const indexable = route !== '/404.html';
  // Titles and descriptions are already HTML-escaped in the standalone source pages.
  const title = content.match(/<title>([^<]+)<\/title>/)[1].replaceAll('"', '&quot;');
  const description = content.match(/<meta name="description" content="([^"]+)"/)[1];
  const social = `<meta property="og:type" content="${route === '/' ? 'website' : 'article'}">
    <meta property="og:site_name" content="TableTonight">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:url" content="${esc(origin+route)}">
    <meta property="og:image" content="${esc(origin)}/assets/share.png">
    <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="TableTonight board game finder with illustrated cards, dice and a playing piece">
    <meta name="twitter:card" content="summary_large_image">`;
  const seo = origin && indexable
    ? '<link rel="canonical" href="'+esc(origin+route)+'"><meta name="robots" content="index,follow">'+social
    : '<meta name="robots" content="noindex,nofollow">';
  const page = layout(content)
    .replaceAll('__SEO__', seo)
    .replaceAll('<template data-recommendations></template>', () => promotion)
    .replaceAll('__DISCLOSURE__', links.length ? 'Some links on this website are commercial recommendations. We may earn a commission from qualifying purchases through links marked as commercial.' : 'This version has no commissioned links or paid placements. Ordinary reference links are not paid recommendations.');
  const file = path.join(output, route.endsWith('/') ? route+'index.html' : route);
  await mkdir(path.dirname(file), {recursive:true});
  await writeFile(file, page);
  if (indexable) routes.push(route);
}
async function walk(dir,rel=''){
  for(const entry of await readdir(dir,{withFileTypes:true})){
    const next=path.join(rel,entry.name),from=path.join(dir,entry.name),to=path.join(output,next);
    if(entry.isDirectory()){await mkdir(to,{recursive:true});await walk(from,next);continue;}
    if(entry.name.endsWith('.html')){
      const route='/'+next.replaceAll('\\','/').replace(/index\.html$/,'');
      const page=await readFile(from,'utf8');
      await publish(route, route === '/' ? finder(page) : page);
    }else await copyFile(from,to);
  }
}
await walk(source);
for (const night of nights) await publish('/nights/'+night.slug+'/', guide(night));
await writeFile(path.join(output,'robots.txt'),origin?'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n');
await writeFile(path.join(output,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+(origin?routes.map(r=>'<url><loc>'+esc(origin+r)+'</loc></url>').join(''):'')+'</urlset>');
console.log(config.name+': '+routes.length+' pages built'+(origin?' for '+origin:' (noindex preview)'));
