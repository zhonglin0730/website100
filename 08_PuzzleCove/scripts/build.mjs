import {readFile,writeFile,mkdir,readdir,rm,copyFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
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
    if(entry.isDirectory()){await mkdir(to,{recursive:true});await walk(from,next);continue;}
    if(entry.name.endsWith('.html')){
      const route='/'+next.replaceAll('\\','/').replace(/index\.html$/,'');
      let page=await readFile(from,'utf8');
      page=page.replaceAll('__SEO__',origin&&entry.name!=='404.html'?'<link rel="canonical" href="'+esc(origin+route)+'"><meta name="robots" content="index,follow">':'<meta name="robots" content="noindex,nofollow">')
        .replaceAll('<template data-recommendations></template>',promotion)
        .replaceAll('__DISCLOSURE__',links.length?'Some links on this website are commercial recommendations. We may earn a commission from qualifying purchases through links marked as commercial.':'This version has no commissioned links or paid placements. Ordinary reference links are not paid recommendations.');
      await writeFile(to,page);if(entry.name!=='404.html') routes.push(route);
    }else await copyFile(from,to);
  }
}
await walk(source);
await writeFile(path.join(output,'robots.txt'),origin?'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n');
await writeFile(path.join(output,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+(origin?routes.map(r=>'<url><loc>'+esc(origin+r)+'</loc></url>').join(''):'')+'</urlset>');
console.log(config.name+': '+routes.length+' pages built'+(origin?' for '+origin:' (noindex preview)'));
