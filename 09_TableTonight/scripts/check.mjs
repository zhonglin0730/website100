import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {games} from './catalogue.mjs';
import {nights} from './nights.mjs';
const root=path.resolve(fileURLToPath(new URL('..',import.meta.url)));
const dist=path.join(root,'dist'),all=[];
async function walk(dir){for(const e of await readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);e.isDirectory()?await walk(p):all.push(p);}}
await walk(dist);
const origin = process.env.SITE_URL?.trim() ? new URL(process.env.SITE_URL.trim()).origin : '';
const sitemap = await readFile(path.join(dist, 'sitemap.xml'), 'utf8');
const robots = await readFile(path.join(dist, 'robots.txt'), 'utf8');
const home = await readFile(path.join(dist, 'index.html'), 'utf8');
const share = await readFile(path.join(dist, 'assets/share.png'));
assert.deepEqual([share.readUInt32BE(16), share.readUInt32BE(20)], [1200,630]);
assert.ok(origin ? robots.includes('Sitemap: '+origin+'/sitemap.xml') && robots.includes('Allow: /') : robots.includes('Disallow: /'));
assert.equal((home.match(/data-game="/g) || []).length, games.length);
for (const game of games) {
  assert.ok(home.includes('data-game="'+game.id+'"'));
  assert.ok(home.includes('href="'+game.source+'"'));
}
for (const night of nights) {
  assert.ok(home.includes('href="/nights/'+night.slug+'/"'));
  const content = await readFile(path.join(dist, 'nights', night.slug, 'index.html'), 'utf8');
  assert.ok(content.includes('data-picks="'+night.picks.map(p => p[0]).join(',')+'"'));
}
let js=0,css=0,html=0;
for(const file of all){
  const bytes=(await stat(file)).size;
  if(/\.(mjs|js)$/.test(file))js+=bytes;
  if(file.endsWith('.css'))css+=bytes;
  if(!file.endsWith('.html'))continue;
  html++;
  const text=await readFile(file,'utf8');
  assert.match(text,/<html lang="en">/);assert.match(text,/<meta name="viewport"/);
  assert.equal((text.match(/<h1(?:\s|>)/g)||[]).length,1,'Each page needs one h1: '+file);
  assert.ok(!/__[A-Z_]+__|TODO|Lorem ipsum/.test(text),'Unresolved placeholder: '+file);
  const route = '/' + path.relative(dist, file).replaceAll('\\','/').replace(/index\.html$/, '');
  if (origin && route !== '/404.html') {
    assert.ok(text.includes('property="og:url" content="'+origin+route+'"'), file);
    assert.ok(text.includes('property="og:image" content="'+origin+'/assets/share.png"'), file);
    assert.ok(text.includes('<link rel="canonical" href="'+origin+route+'">'), file);
    assert.ok(text.includes('name="robots" content="index,follow"'), file);
    assert.ok(sitemap.includes('<loc>'+origin+route+'</loc>'), route);
  } else {
    assert.ok(!text.includes('property="og:url"'), file);
    assert.ok(!text.includes('rel="canonical"'), file);
    assert.ok(text.includes('name="robots" content="noindex,nofollow"'), file);
  }
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>/i.test(text),'Inline script: '+file);
  const ids=[...text.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
  assert.equal(new Set(ids).size,ids.length,'Duplicate IDs: '+file);
  for(const match of text.matchAll(/\b(?:href|src)="([^"]+)"/g)){
    const href=match[1].replaceAll('&amp;','&');
    if(/^(https?:|mailto:|data:|blob:)/.test(href))continue;
    if(href.startsWith('#')){assert.ok(ids.includes(href.slice(1)),'Missing anchor '+href+' in '+file);continue;}
    const [pathname,fragment]=href.split('#');
    let target=path.resolve(pathname.startsWith('/')?dist:path.dirname(file),pathname.replace(/^\//,'').split('?')[0]);
    assert.ok(target.startsWith(dist+path.sep)||target===dist,'Outside-site link');
    if(pathname.endsWith('/'))target=path.join(target,'index.html');
    assert.ok(all.includes(target),'Missing link '+href+' in '+file);
    if(fragment&&target.endsWith('.html'))assert.ok((await readFile(target,'utf8')).includes('id="'+fragment+'"'),'Missing target anchor '+href);
  }
}
assert.equal((sitemap.match(/<loc>/g) || []).length, origin ? html - 1 : 0);
assert.ok(js<60*1024,'JS budget exceeded');assert.ok(css<32*1024,'CSS budget exceeded');
console.log('PASS: '+html+' HTML files, local links/anchors, no inline scripts; JS '+(js/1024).toFixed(1)+' KiB, CSS '+(css/1024).toFixed(1)+' KiB');
