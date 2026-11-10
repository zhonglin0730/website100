// Verify the real container HTTP boundary, including policies Nginx cannot read from _headers.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const origin = process.argv[2] || 'http://127.0.0.1:8080';
const policy = await readFile(new URL('../public/_headers', import.meta.url), 'utf8');
const securityHeaders = [];
let globalRule = false;
for (const line of policy.split(/\r?\n/)) {
  if (!line.trim()) continue;
  if (!line.startsWith(' ')) {
    globalRule = line.trim() === '/*';
  } else if (globalRule) {
    const colon = line.indexOf(':');
    securityHeaders.push([line.slice(0, colon).trim(), line.slice(colon + 1).trim()]);
  }
}

async function request(path, expectedStatus, options) {
  const response = await fetch(new URL(path, origin), options);
  assert.equal(response.status, expectedStatus, path);
  for (const [name, value] of securityHeaders) {
    assert.equal(response.headers.get(name), value, `${path}: ${name}`);
  }
  return response;
}

for (const path of ['/', '/tools/print-size/', '/guides/pixels-and-print-size/', '/privacy/']) {
  const response = await request(path, 200);
  assert.equal(response.headers.get('cache-control'), 'no-cache', path);
  const html = await response.text();
  assert.ok(!html.includes('data-ad-preview'), 'No development advertisement previews');
  assert.ok(!html.includes('data-ad-slot'), 'Empty ad placements must not occupy space');
}

const tool = await (await request('/tools/print-size/', 200)).text();
const cssPath = tool.match(/href="(\/_astro\/[^" ]+\.css)"/)?.[1];
assert.ok(cssPath, 'Built stylesheet exists');
const stylesheet = await request(cssPath, 200, { headers: { 'Accept-Encoding': 'gzip' } });
assert.equal(stylesheet.headers.get('cache-control'), 'public, max-age=31536000, immutable');
assert.equal(stylesheet.headers.get('content-encoding'), 'gzip', 'Stylesheets are compressed');
const etag = stylesheet.headers.get('etag');
assert.ok(etag, 'Static asset validator');
await stylesheet.arrayBuffer();
const unchanged = await request(cssPath, 304, { headers: { 'If-None-Match': etag } });
assert.equal(unchanged.headers.get('cache-control'), 'public, max-age=31536000, immutable');

for (const path of ['/not-a-printready-page/', '/_astro/missing.css', '/_headers']) {
  const response = await request(path, 404);
  assert.equal(response.headers.get('cache-control'), 'no-cache', 'Do not cache missing assets as immutable');
  assert.ok((await response.text()).includes('PrintReady'), 'Use the site 404 page');
}
await request('/', 405, { method: 'POST', body: 'not-an-upload' });
console.log('Docker HTTP checks passed: routes, headers, compression, caching, 404, no ad previews, no upload endpoint.');
