import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkScripts} from './page-checks.mjs';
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
  assert.match(text,/<html lang="en">/);assert.match(text,/<meta name="viewport"/);
  assert.equal((text.match(/<h1(?:\s|>)/g)||[]).length,1,'Each page needs one h1: '+file);
  assert.ok(!/__[A-Za-z][A-Za-z0-9_:.-]*__|TODO|Lorem ipsum/.test(text),'Unresolved placeholder: '+file);
  checkScripts(text,file);
  const ids=[...text.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
  assert.equal(new Set(ids).size,ids.length,'Duplicate IDs: '+file);
  for(const match of text.matchAll(/\b(?:href|src)="([^"]+)"/g)){
    const href=match[1].replaceAll('&amp;','&');
    if(/^(https?:|mailto:|data:|blob:)/.test(href))continue;
    if(href.startsWith('#')){assert.ok(ids.includes(href.slice(1)),'Missing anchor '+href+' in '+file);continue;}
    const [resource,fragment]=href.split('#'); const pathname=resource.split('?')[0];
    let target=path.resolve(pathname.startsWith('/')?dist:path.dirname(file),pathname.replace(/^\//,''));
    assert.ok(target.startsWith(dist+path.sep)||target===dist,'Outside-site link');
    if(pathname.endsWith('/'))target=path.join(target,'index.html');
    assert.ok(all.includes(target),'Missing link '+href+' in '+file);
    if(fragment&&target.endsWith('.html'))assert.ok((await readFile(target,'utf8')).includes('id="'+fragment+'"'),'Missing target anchor '+href);
  }
}
assert.ok(js<60*1024,'JS budget exceeded');assert.ok(css<32*1024,'CSS budget exceeded');
console.log('PASS: '+html+' HTML files, local links/anchors, no inline scripts; JS '+(js/1024).toFixed(1)+' KiB, CSS '+(css/1024).toFixed(1)+' KiB');
