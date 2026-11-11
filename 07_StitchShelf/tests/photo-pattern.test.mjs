import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {gridDimensions, quantizePhoto, photoSymbols} from '../src/assets/photo-pattern.mjs';
import {photoHeader} from '../src/assets/photo-image.mjs';
import {fabricSize} from '../src/assets/logic.mjs';

test('grid dimensions retain aspect ratio and bound the whole-stitch work', () => {
  assert.deepEqual(gridDimensions(3000, 2000, 60), {width: 60, height: 40});
  assert.deepEqual(gridDimensions(8000, 4000, 200), {width: 200, height: 100});
  assert.deepEqual(gridDimensions(6000, 1, 20), {width: 20, height: 1});
  for (const width of [19, 201, 60.5, NaN]) assert.throws(() => gridDimensions(300, 200, width));
  assert.throws(() => gridDimensions(0, 10, 60));
  assert.throws(() => gridDimensions(100, 500, 200), /too tall or large/);
  assert.throws(() => gridDimensions(100, 10000, 20), /too tall or large/);
});

test('median cut keeps exact simple colours, counts stitches and uses distinct symbols', () => {
  const pixels = Uint8ClampedArray.from([255,0,0,255, 0,0,255,255, 255,0,0,255, 0,0,255,255]);
  const pattern = quantizePhoto(pixels, 2, 2, 12);
  assert.deepEqual(pattern.palette.map(color => color.hex), ['#0000FF', '#FF0000']);
  assert.deepEqual(pattern.palette.map(color => color.count), [2, 2]);
  assert.deepEqual([...pattern.indices], [1, 0, 1, 0]);
  assert.equal(new Set(photoSymbols.slice(0, 30)).size, 30);
  assert.equal(new Set(pattern.palette.map(color => color.symbol)).size, 2);
});

test('a near-solid yellow region with tiny JPEG-like noise uses one colour', () => {
  const pixels = Uint8ClampedArray.from({length: 80 * 60 * 4}, (_, index) => {
    const channel = index % 4;
    if (channel === 3) return 255;
    const stitch = Math.floor(index / 4);
    return [239, 200, 60][channel] + Math.floor(stitch / 3 ** channel) % 3 - 1;
  });
  const pattern = quantizePhoto(pixels, 80, 60, 12);
  assert.equal(pattern.palette.length, 1);
  assert.equal(pattern.palette[0].count, 4800);
  assert.equal(pattern.palette[0].symbol, 'A');
  assert.ok(pattern.indices.every(index => index === 0));
  assert.deepEqual(pattern, quantizePhoto(pixels, 80, 60, 12));
});

test('near-duplicate edge colours keep the dominant colour and reassign every stitch', () => {
  const pixels = Uint8ClampedArray.from({length: 80 * 60 * 4}, (_, index) => {
    const stitch = Math.floor(index / 4);
    const rgba = stitch < 698 ? [239, 200, 60, 255]
      : stitch < 737 ? [238, 201, 61, 255] : [255, 255, 255, 255];
    return rgba[index % 4];
  });
  const pattern = quantizePhoto(pixels, 80, 60, 12);
  assert.deepEqual(pattern.palette.map(color => [color.hex, color.count, color.symbol]), [
    ['#EFC83C', 737, 'A'], ['#FFFFFF', 4063, 'B'],
  ]);
  assert.ok(pattern.indices.slice(0, 737).every(index => index === 0));
  assert.ok(pattern.indices.slice(737).every(index => index === 1));
});

test('transparent pixels flatten over white and are included in the counts', () => {
  const pattern = quantizePhoto([0,0,0,0, 255,0,0,128, 0,0,0,255], 3, 1, 3);
  assert.deepEqual(pattern.palette.map(color => color.hex), ['#000000', '#FF7F7F', '#FFFFFF']);
  assert.equal(pattern.palette.reduce((sum, color) => sum + color.count, 0), 3);
});

test('quantization is deterministic, limited and covers every stitch', () => {
  const pixels = Uint8ClampedArray.from({length: 60 * 40 * 4}, (_, index) => index % 4 === 3 ? 255 : (index * 37 + Math.floor(index / 16)) % 256);
  const first = quantizePhoto(pixels, 60, 40, 12);
  assert.deepEqual(first, quantizePhoto(pixels, 60, 40, 12));
  assert.ok(first.palette.length <= 12);
  assert.equal(first.palette.reduce((sum, color) => sum + color.count, 0), 2400);
  first.indices.forEach(index => assert.ok(index < first.palette.length));
  for (const colors of [1, 31, 2.5, NaN]) assert.throws(() => quantizePhoto(pixels, 60, 40, colors));
  assert.throws(() => quantizePhoto([0, 0], 1, 1, 2));
});

test('finished sizes use unrounded stitch counts before display rounding', () => {
  const size = fabricSize(60, 40, 14, 0);
  assert.equal((size.width / 2.54).toFixed(1), '4.3');
  assert.equal((size.height / 2.54).toFixed(1), '2.9');
  assert.equal(size.width.toFixed(1), '10.9');
  assert.equal(size.height.toFixed(1), '7.3');
});

test('PNG and JPEG headers are read before decode, including EXIF portrait orientation', () => {
  const png = new ArrayBuffer(24);
  const bytes = new Uint8Array(png);
  bytes.set([137,80,78,71,13,10,26,10]);
  const view = new DataView(png);
  view.setUint32(12, 0x49484452);
  view.setUint32(16, 8000);
  view.setUint32(20, 6000);
  assert.deepEqual(photoHeader(png), {width: 8000, height: 6000});
  const jpeg = Uint8Array.from([255,216, 255,225,0,34, 69,120,105,102,0,0, 73,73,42,0,8,0,0,0, 1,0, 18,1,3,0,1,0,0,0,6,0,0,0, 0,0,0,0, 255,192,0,8,8,0,40,0,60,3, 255,217]);
  assert.deepEqual(photoHeader(jpeg.buffer), {width: 40, height: 60});
  assert.throws(() => photoHeader(new Uint8Array([1,2,3]).buffer), /PNG or JPEG/);
  assert.throws(() => photoHeader(new Uint8Array([255,216,255,192,0,255]).buffer), /dimensions/);
});

const load = route => readFile(new URL('../dist/' + route, import.meta.url), 'utf8');
test('the English photo chooser retains the real file input and a visible keyboard-focus target', async () => {
  const html = await load('photo-to-cross-stitch/index.html');
  const input = html.match(/<input\b[^>]*id="photo-file"[^>]*>/)[0];
  assert.match(input, /type="file"/);
  assert.match(input, /class="visually-hidden"/);
  assert.match(input, /aria-describedby="photo-file-name photo-file-help"/);
  assert.doesNotMatch(input, /\shidden(?:\s|>)/);
  assert.doesNotMatch(input, /tabindex="-1"/);
  assert.match(html, /<label for="photo-file" class="button secondary">Choose photo<\/label>/);
  assert.match(html, /id="photo-file-name"[^>]*aria-live="polite">No photo chosen<\/span>/);
  const css = await load('assets/photo.css');
  assert.match(css, /#photo-file:focus-visible\+label\s*\{[^}]*outline:3px solid var\(--accent\)/);
  assert.match(css, /\.photo-file-name\s*\{[^}]*min-width:0;[^}]*overflow-wrap:anywhere/);
  const app = await load('assets/photo-app.mjs');
  assert.ok(app.includes('fileInput.disabled = false'));
  assert.ok(app.includes("fileName.textContent = file ? file.name : 'No photo chosen'"));
});

test('photo routes have unique metadata, local-only processing, exports and shared navigation', async () => {
  const tool = await load('photo-to-cross-stitch/index.html');
  const guide = await load('guides/photo-to-cross-stitch-tips/index.html');
  const index = await load('guides/index.html');
  const home = await load('index.html');
  for (const html of [home, index]) {
    assert.ok(html.includes('href="/photo-to-cross-stitch/"'));
    assert.ok(html.includes('href="/guides/photo-to-cross-stitch-tips/"'));
  }
  for (const html of [tool, guide, index]) {
    assert.ok(html.includes('href="/guides/"'));
    assert.ok(html.includes('href="/needlepoint/"'));
  }
  const titles = [tool, guide, index].map(html => html.match(/<title>(.*?)<\/title>/)[1]);
  const descriptions = [tool, guide, index].map(html => html.match(/<meta name="description" content="([^"]*)"/)[1]);
  assert.equal(new Set(titles).size, 3);
  assert.equal(new Set(descriptions).size, 3);
  assert.ok(tool.includes('never uploaded'));
  assert.ok(tool.includes('data-chart-all-sizes'));
  assert.ok(tool.includes('Download PNG'));
  assert.ok(tool.includes('id="photo-print"'));
  const app = await load('assets/photo-app.mjs');
  assert.ok(app.includes("canvas.toBlob(resolve, 'image/png')"));
  assert.ok(app.includes("window.addEventListener('beforeprint', () =>"));
  assert.ok(!app.includes('preparePrint(); window.print()'));
  assert.ok(app.includes("window.addEventListener('afterprint', () => printPages.replaceChildren())"));
  assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon/.test(app));
  assert.ok(app.indexOf('photoHeader(await file.arrayBuffer())') < app.indexOf('await createImageBitmap(file'));
  const css = await load('assets/photo.css');
  assert.ok(css.includes('.chart-viewer-scroll>canvas{display:block;width:auto;height:auto;max-width:none}'));
  assert.ok(css.includes('.photo-result .chart-scroll>canvas{display:block;width:auto;height:auto;max-width:none}'));
  assert.ok(css.includes('break-before:page'));
});

test('new pages follow configured-origin SEO and origin-free preview behavior', async () => {
  const home = await load('index.html');
  const origin = home.match(/<link rel="canonical" href="(https:\/\/[^/]+)\/"/)?.[1];
  const sitemap = await load('sitemap.xml');
  for (const route of ['/photo-to-cross-stitch/', '/guides/', '/guides/photo-to-cross-stitch-tips/']) {
    const html = await load(route.slice(1) + 'index.html');
    if (origin) {
      assert.ok(html.includes('href="' + origin + route + '"'));
      assert.ok(sitemap.includes('<loc>' + origin + route + '</loc>'));
      if (route !== '/guides/') {
        const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
        assert.equal(graph[0]['@type'], route === '/photo-to-cross-stitch/' ? 'WebApplication' : 'Article');
        assert.equal(graph[1].itemListElement.at(-1).item, origin + route);
      }
    } else {
      assert.ok(html.includes('content="noindex,nofollow"'));
      assert.ok(!html.includes('rel="canonical"'));
      assert.ok(!html.includes('application/ld+json'));
      assert.ok(!sitemap.includes('<loc>'));
    }
  }
  // All routes use the same build-time navigation update.
  async function walk(dir = '') {
    for (const entry of await readdir(new URL('../dist/' + dir, import.meta.url), {withFileTypes: true})) {
      if (entry.isDirectory()) await walk(dir + entry.name + '/');
      else if (entry.name.endsWith('.html')) {
        const html = await load(dir + entry.name);
        assert.match(html, /<nav class="nav"[^>]*>[\s\S]*?href="\/photo-to-cross-stitch\/"[\s\S]*?<\/nav>/);
        assert.match(html, /<nav class="footer-links"[^>]*>[\s\S]*?href="\/guides\/"[\s\S]*?<\/nav>/);
      }
    }
  }
  await walk();
});
