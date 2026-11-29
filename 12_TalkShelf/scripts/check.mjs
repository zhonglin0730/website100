import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(fileURLToPath(new URL('..',import.meta.url)));
const dist=path.join(root,'dist'),all=[];
async function walk(dir){for(const e of await readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);e.isDirectory()?await walk(p):all.push(p);}}
await walk(dist);
let js=0,css=0,html=0;
for(const file of all){
  const bytes=(await stat(file)).size;
  if(/\.(mjs|js)$/.test(file))js+=bytes;
  if(file.endsWith('.css'))css+=bytes;
  if(!file.endsWith('.html'))continue;
  html++;
  const text=await readFile(file,'utf8');
  assert.match(text,/<html lang="zh-CN">/);
  assert.match(text,/<meta name="viewport"/);
  assert.equal((text.match(/<h1(?:\s|>)/g)||[]).length,1,'Each page needs one h1: '+file);
  assert.ok(!/__SEO__|__DISCLOSURE__|TODO|Lorem ipsum/.test(text),'Unresolved placeholder: '+file);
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
assert.ok(js<60*1024,'JS budget exceeded');
assert.ok(css<32*1024,'CSS budget exceeded');
const catalog=JSON.parse(await readFile(path.join(root,'data/episodes.json'),'utf8'));
const published=catalog.episodes.filter(e=>e.published);
for(const episode of published){
  const page=path.join(dist,'listen',episode.slug,'index.html');
  const audio=path.join(dist,'assets/audio',episode.slug+'.mp3');
  assert.ok(all.includes(page),'Missing listen page for '+episode.slug);
  assert.ok(all.includes(audio),'Missing audio for '+episode.slug);
  const text=await readFile(page,'utf8');
  assert.match(text,/<audio /);
  assert.match(text,/application\/ld\+json/);
  assert.ok(!/<ruby/i.test(text),'HTML ruby is not allowed: '+episode.slug);
}
for(const slug of ['en-travel-ask-lunch-recommendation','ja-travel-charge-transit-ic-card']){
  assert.ok(published.some(e=>e.slug===slug),'Missing protected sample '+slug);
  assert.ok(all.includes(path.join(dist,'listen',slug,'index.html')));
}
for(const cat of ['travel','workplace','interview','daily']){
  const page=path.join(dist,cat,'index.html');
  const text=await readFile(page,'utf8');
  const enPos=text.indexOf('id="en"');
  const jaPos=text.indexOf('id="ja"');
  assert.ok(enPos>=0 && jaPos>enPos,'English section must come before Japanese on /'+cat+'/');
  const enChunk=text.slice(enPos,jaPos);
  const jaChunk=text.slice(jaPos);
  assert.equal((enChunk.match(/href="\/listen\/ja-/g)||[]).length,0,'Japanese card in English section: /'+cat+'/');
  assert.equal((jaChunk.match(/href="\/listen\/en-/g)||[]).length,0,'English card in Japanese section: /'+cat+'/');
  assert.match(enChunk,/href="\/listen\/en-/);
  assert.match(jaChunk,/href="\/listen\/ja-/);
}
const home=await readFile(path.join(dist,'index.html'),'utf8');
assert.doesNotMatch(home,/每个分类都同时收录英语和日语/);
const unpublished=catalog.episodes.filter(e=>!e.published);
for(const episode of unpublished){
  const page=path.join(dist,'listen',episode.slug,'index.html');
  assert.equal(all.includes(page),false,'Unpublished episode must not have a page: '+episode.slug);
}
console.log('PASS: '+html+' HTML files, '+published.length+' listen pages, local links/anchors, no inline scripts; JS '+(js/1024).toFixed(1)+' KiB, CSS '+(css/1024).toFixed(1)+' KiB');
