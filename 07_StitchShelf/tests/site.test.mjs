import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {checkScripts} from '../scripts/page-checks.mjs';
import {needlepointPatterns} from '../src/assets/needlepoint-patterns.mjs';
import {meshSize} from '../src/assets/needlepoint.mjs';
const load=route=>readFile(new URL('../dist/'+route,import.meta.url),'utf8');
test('the script gate allows data, parses JSON and still blocks executable inline code',()=>{
  checkScripts('<script type="application/ld+json">{"@type":"WebSite"}</script>');
  checkScripts('<script type="module" src="/assets/app.mjs"></script>');
  for(const html of ['<script>alert(1)</script>','<script type="module">alert(1)</script>','<script data-src="x">alert(1)</script>','<script src="x">alert(1)</script>','<img src="x" onerror="alert(1)">'])assert.throws(()=>checkScripts(html));
  assert.throws(()=>checkScripts('<script type="application/ld+json">{broken}</script>'));
});
test('built needlepoint pages have static charts, legends, mesh tables and download files',async()=>{
  for(const p of needlepointPatterns){
    const html=await load('needlepoint/'+p.id+'/index.html');
    assert.ok(html.includes(p.name+' symbol chart with colour legend'));
    assert.ok(html.includes('Free for personal stitching. Do not resell or redistribute the chart as your own design.'));
    assert.ok(html.includes('Use Download SVG chart for a full-size copy.'));
    p.palette.forEach(c=>assert.ok(html.includes(c.hex)&&html.includes(c.name)));
    for(const mesh of [10,13,18]){
      const size=meshSize(p.width,p.height,mesh);
      assert.ok(html.includes(size.width.toFixed(2)+' × '+size.height.toFixed(2)));
      assert.ok(html.includes(size.widthIn.toFixed(2)+' × '+size.heightIn.toFixed(2)));
    }
    assert.ok((await load('assets/charts/'+p.id+'.svg')).includes('personal use'));
  }
  const guide=await load('guides/needlepoint-stitches/index.html');
  assert.equal((guide.match(/class="stitch-panels"/g)||[]).length,4);
  assert.equal((guide.match(/<svg /g)||[]).length,8);assert.ok(!guide.includes('__STITCH'));
});
test('all HTML routes link to needlepoint in both navigation areas and have social tags',async()=>{
  async function walk(dir=''){
    for(const entry of await readdir(new URL('../dist/'+dir,import.meta.url),{withFileTypes:true})){
      const rel=dir+entry.name;
      if(entry.isDirectory())await walk(rel+'/');
      else if(entry.name.endsWith('.html')){
        const html=await load(rel);
        assert.ok(!html.includes('? StitchShelf</title>'),'Damaged title encoding: '+rel);
        assert.ok(/<nav class="nav"[^>]*>[\s\S]*?href="\/needlepoint\/"[\s\S]*?<\/nav>/.test(html),rel);
        assert.ok(/<nav class="footer-links"[^>]*>[\s\S]*?href="\/needlepoint\/"[\s\S]*?<\/nav>/.test(html),rel);
        for(const property of ['og:title','og:description','og:type'])assert.ok(html.includes('property="'+property+'"'),rel);
        assert.ok(html.includes('name="twitter:card"'),rel);
      }
    }
  }
  await walk();
  const guide=await load('guides/needlepoint-stitches/index.html');
  assert.ok(guide.includes('2–3'));assert.ok(!/\d\?\d/.test(guide));
  assert.ok((await load('about/index.html')).includes('seven small needlepoint designs'));
});
test('information pages have specific metadata and the fabric formula retains its division sign',async()=>{
  const descriptions=new Set();
  for(const route of ['about','privacy','disclosure']){
    const html=await load(route+'/index.html');
    const description=html.match(/<meta name="description" content="([^"]+)"/)[1];
    assert.ok(description.length>60,route+' needs a meaningful description');
    assert.ok(!description.includes('at StitchShelf'));
    descriptions.add(description);
    const title=html.match(/<title>(.*?)<\/title>/)[1];
    assert.equal((title.match(/StitchShelf/g)||[]).length,1);
  }
  assert.equal(descriptions.size,3);
  assert.ok((await load('guides/fabric-count-and-size/index.html')).includes('stitches ÷ mesh gives inches'));
  for(const pattern of needlepointPatterns){
    assert.ok(!(await load('needlepoint/'+pattern.id+'/index.html')).includes('christmas'));
  }
});
test('SEO uses a real configured origin, or stays an origin-free noindex preview',async()=>{
  const home=await load('index.html'),sitemap=await load('sitemap.xml'),robots=await load('robots.txt');
  const origin=home.match(/<link rel="canonical" href="(https:\/\/[^/]+)\/"/)?.[1];
  const routes=['/', '/needlepoint/','/guides/needlepoint-stitches/',...needlepointPatterns.map(p=>'/needlepoint/'+p.id+'/')];
  for(const route of routes){
    const html=await load(route.slice(1)+'index.html');
    const schema=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    if(origin){
      assert.ok(html.includes('content="index,follow"'));assert.ok(html.includes('href="'+origin+route+'"'));
      assert.ok(html.includes('property="og:url" content="'+origin+route+'"'));
      assert.ok(sitemap.includes('<loc>'+origin+route+'</loc>'));
      if(route==='/')assert.equal(JSON.parse(schema)['@graph'][0]['@type'],'WebSite');
      else if(route!=='/needlepoint/'){
        const graph=JSON.parse(schema)['@graph'];
        assert.ok(['CreativeWork','Article'].includes(graph[0]['@type']));
        assert.equal(graph[1]['@type'],'BreadcrumbList');
        assert.equal(graph[1].itemListElement.at(-1).item,origin+route);
      }
    }else{
      assert.ok(html.includes('content="noindex,nofollow"'));assert.ok(!html.includes('rel="canonical"'));
      assert.equal(schema,undefined);assert.ok(!html.includes('property="og:url"'));
    }
  }
  assert.ok((await load('404.html')).includes('content="noindex,nofollow"'));
  if(origin)assert.ok(robots.includes('Sitemap: '+origin+'/sitemap.xml'));
  else{assert.ok(robots.includes('Disallow: /'));assert.ok(!sitemap.includes('<loc>'));}
});

test('every share image is local, full size and paired with its public URL and alt text', async () => {
  const routes=['/', '/photo-to-cross-stitch/', ...needlepointPatterns.map(p => '/needlepoint/'+p.id+'/')];
  const paths=new Set();
  for (const route of routes) {
    const html=await load(route.slice(1)+'index.html');
    const origin=html.match(/<link rel="canonical" href="(https:\/\/[^/]+)\//)?.[1] || '';
    const image=html.match(/<meta property="og:image" content="([^"]+)"/)[1];
    assert.ok(image.startsWith(origin+'/assets/social/'));
    assert.ok(html.includes('name="twitter:image" content="'+image+'"'));
    assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
    const alt=html.match(/<meta property="og:image:alt" content="([^"]+)"/)[1];
    assert.ok(html.includes('name="twitter:image:alt" content="'+alt+'"'));
    assert.ok(html.includes('property="og:image:width" content="1200"'));
    assert.ok(html.includes('property="og:image:height" content="630"'));
    paths.add(image);
    const file=await readFile(new URL('../dist'+image.slice(origin.length), import.meta.url));
    assert.equal(file.readUInt32BE(0),0x89504e47);
    assert.equal(file.readUInt32BE(16),1200);
    assert.equal(file.readUInt32BE(20),630);
  }
  assert.equal(paths.size,routes.length);
});
