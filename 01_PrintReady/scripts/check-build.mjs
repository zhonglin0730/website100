import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

async function walk(directory) {
  const items = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(items.map(item => item.isDirectory() ? walk(path.join(directory, item.name)) : path.join(directory, item.name)))).flat();
}
const root = path.resolve('dist');
const files = await walk(root);
let jsBytes = 0;
let cssBytes = 0;
for (const filename of files) {
  const data = await readFile(filename);
  if (filename.endsWith('.js')) jsBytes += data.length;
  if (filename.endsWith('.css')) cssBytes += data.length;
  if (!filename.endsWith('.html')) continue;
  const html = data.toString();
  assert.ok(!html.includes('data-ad-preview'), 'Local advertisement previews must not be published');
  assert.ok(!/<script\b[^>]*src=["']https?:/i.test(html), 'No third-party scripts');
  assert.ok(!/<script\b(?![^>]*\bsrc=)[^>]*>/i.test(html), 'Scripts must be external for the CSP');
  assert.ok(!/<style\b/i.test(html), 'Styles must be external for the CSP');
  assert.ok(!/https?:\/\/(?:localhost|example\.com)/.test(html), 'No placeholder production origins');
  for (const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
    const href = match[1];
    const target = path.join(root, href.endsWith('/') ? `${href}index.html` : href);
    assert.ok((await stat(target)).isFile(), `Broken local link in ${filename}: ${href}`);
  }
}
assert.ok(jsBytes <= 40 * 1024, `JS budget exceeded: ${jsBytes}`);
assert.ok(cssBytes <= 35 * 1024, `CSS budget exceeded: ${cssBytes}`);
console.log(`Static checks passed: ${files.filter(f => f.endsWith('.html')).length} HTML pages; JS ${(jsBytes/1024).toFixed(2)} KiB; CSS ${(cssBytes/1024).toFixed(2)} KiB (raw, all files).`);
