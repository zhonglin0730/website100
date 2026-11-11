import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { publishedRoutes } from '../src/config/site.ts';

async function walk(directory) {
  const items = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(items.map(item => item.isDirectory() ? walk(path.join(directory, item.name)) : path.join(directory, item.name)))).flat();
}
const root = path.resolve('dist');
const files = await walk(root);
const siteUrl = (process.env.SITE_URL || '').trim();
let jsBytes = 0;
let cssBytes = 0;
const titles = new Set();
const descriptions = new Set();
for (const filename of files) {
  const data = await readFile(filename);
  if (filename.endsWith('.js')) jsBytes += data.length;
  if (filename.endsWith('.css')) cssBytes += data.length;
  if (!filename.endsWith('.html')) continue;
  const html = data.toString();
  const is404 = path.basename(filename) === '404.html';
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  if (!is404) {
    assert.ok(title && !titles.has(title), `Missing or duplicate title in ${filename}`);
    assert.ok(description && !descriptions.has(description), `Missing or duplicate description in ${filename}`);
    titles.add(title);
    descriptions.add(description);
  }
  assert.ok(!html.includes('data-ad-preview'), 'Local advertisement previews must not be published');
  assert.ok(!/<script\b[^>]*src=["']https?:/i.test(html), 'No third-party scripts');
  // Only inert JSON-LD data blocks are allowed inline. Executable scripts remain external.
  const jsonLdBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  const executableHtml = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
  assert.ok(!/<script\b(?![^>]*\bsrc=)[^>]*>/i.test(executableHtml), 'Scripts must be external for the CSP');
  assert.ok(!/<style\b/i.test(html), 'Styles must be external for the CSP');
  assert.ok(!/https?:\/\/(?:localhost|example\.com)/.test(html), 'No placeholder production origins');
  for (const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
    const href = match[1];
    const target = path.join(root, href.endsWith('/') ? `${href}index.html` : href);
    assert.ok((await stat(target)).isFile(), `Broken local link in ${filename}: ${href}`);
  }
  const robots = html.match(/<meta name="robots" content="([^"]*)"/i);
  assert.ok(robots, `Missing robots meta in ${path.relative(root, filename)}`);
  const noindexExpected = is404 || !siteUrl;
  assert.equal(robots[1], noindexExpected ? 'noindex, nofollow' : 'index,follow', `Unexpected robots meta in ${path.relative(root, filename)}: ${robots[1]}`);
  const route = `/${path.relative(root, filename).split(path.sep).join('/')}`.replace(/index\.html$/, '');
  const meta = (key) => html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`))?.[1];
  const image = meta('og:image');
  assert.ok(image, `Missing og:image in ${route}`);
  assert.ok(meta('og:image:alt'), `Missing og:image:alt in ${route}`);
  assert.equal(meta('twitter:card'), 'summary_large_image');
  assert.equal(meta('twitter:image'), image);
  assert.equal(meta('twitter:image:alt'), meta('og:image:alt'));
  assert.equal(meta('twitter:title'), meta('og:title'));
  assert.equal(meta('twitter:description'), meta('og:description'));
  const imagePath = siteUrl ? new URL(image).pathname : image;
  if (siteUrl) assert.equal(new URL(image).origin, new URL(siteUrl).origin);
  else assert.ok(image.startsWith('/') && !image.startsWith('//'), `Share image must stay relative without SITE_URL in ${route}`);
  assert.ok((await stat(path.join(root, imagePath))).isFile(), `Missing share image in ${route}`);

  const graphs = jsonLdBlocks.map(block => {
    const data = JSON.parse(block[1]);
    assert.equal(data['@context'], 'https://schema.org');
    assert.ok(Array.isArray(data['@graph']));
    return data['@graph'];
  }).flat();
  if (!siteUrl || is404) {
    assert.equal(jsonLdBlocks.length, 0, `Unexpected JSON-LD in ${route}`);
    if (!siteUrl) {
      assert.ok(!/<link rel="canonical"/.test(html));
      assert.equal(meta('og:url'), undefined);
    }
    continue;
  }
  const canonical = new URL(route, siteUrl).href;
  assert.ok(html.includes(`<link rel="canonical" href="${canonical}"`), `Canonical mismatch in ${route}`);
  assert.equal(meta('og:url'), canonical);
  const expectedType = route === '/' ? 'WebSite' : route.startsWith('/tools/') ? 'WebApplication' : route.startsWith('/guides/') && route !== '/guides/' ? 'Article' : undefined;
  if (expectedType) {
    const page = graphs.find(item => item['@type'] === expectedType);
    assert.ok(page, `Missing ${expectedType} JSON-LD in ${route}`);
    assert.equal(page.url, canonical);
    if (expectedType === 'Article') {
      for (const key of ['datePublished', 'dateModified']) {
        assert.match(page[key] || '', /^\d{4}-\d{2}-\d{2}$/);
        assert.ok(Number.isFinite(Date.parse(page[key])), `Invalid ${key} in ${route}`);
      }
      assert.ok(page.dateModified >= page.datePublished);
      assert.equal(page.image, image);
      assert.equal(meta('og:type'), 'article');
    }
    if (expectedType === 'WebApplication') {
      for (const key of ['aggregateRating', 'review', 'offers', 'price']) assert.ok(!(key in page), `Unexpected ${key}`);
    }
  }
  if (route !== '/') {
    const breadcrumbs = graphs.find(item => item['@type'] === 'BreadcrumbList');
    assert.ok(breadcrumbs, `Missing breadcrumbs in ${route}`);
    const expectedCrumbs = route.startsWith('/guides/') && route !== '/guides/' ? ['/', '/guides/', route] : ['/', route];
    assert.deepEqual(breadcrumbs.itemListElement.map(item => item.item), expectedCrumbs.map(crumb => new URL(crumb, siteUrl).href));
    breadcrumbs.itemListElement.forEach((item, index) => {
      assert.equal(item['@type'], 'ListItem');
      assert.equal(item.position, index + 1);
      assert.ok(item.name);
    });
  }
}
const sitemap = await readFile(path.join(root, 'sitemap.xml'), 'utf8');
const locations = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map(match => match[1]);
assert.deepEqual(locations, siteUrl ? publishedRoutes.map(route => new URL(route, siteUrl).href) : [], 'Sitemap must match published routes only when SITE_URL is set');
const guideFiles = (await readdir('src/pages/guides')).filter(file => /\.(md|astro)$/.test(file) && file !== 'index.astro');
const guideRoutes = guideFiles.map(guide => `/guides/${guide.replace(/\.(md|astro)$/, '')}/`);
assert.deepEqual([...publishedRoutes.filter(route => route.startsWith('/guides/') && route !== '/guides/')].sort(), [...guideRoutes].sort(), 'Published guides and source pages must match');
const guideIndex = await readFile(path.join(root, 'guides/index.html'), 'utf8');
const toolFiles = (await readdir('src/pages/tools')).filter(file => file.endsWith('.astro'));
assert.deepEqual(publishedRoutes.filter(route => route.startsWith('/tools/')).sort(), toolFiles.map(file => `/tools/${file.replace(/\.astro$/, '')}/`).sort(), 'Published tools and source pages must match');
for (const route of guideRoutes) {
  assert.ok(publishedRoutes.includes(route), `Guide missing from publishedRoutes: ${route}`);
  assert.ok(guideIndex.includes(`href="${route}"`), `Guide missing from index: ${route}`);
  assert.ok(files.includes(path.join(root, route, 'index.html')), `Guide missing from build: ${route}`);
  if (siteUrl) assert.ok(locations.includes(new URL(route, siteUrl).href), `Guide missing from sitemap: ${route}`);
}
const sharePng = await readFile(path.join(root, 'social/printready.png'));
assert.equal(sharePng.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
assert.equal(sharePng.readUInt32BE(16), 1200);
assert.equal(sharePng.readUInt32BE(20), 630);
assert.ok(jsBytes <= 40 * 1024, `JS budget exceeded: ${jsBytes}`);
assert.ok(cssBytes <= 35 * 1024, `CSS budget exceeded: ${cssBytes}`);
console.log(`Static checks passed: ${files.filter(f => f.endsWith('.html')).length} HTML pages; JS ${(jsBytes/1024).toFixed(2)} KiB; CSS ${(cssBytes/1024).toFixed(2)} KiB (raw, all files).`);
