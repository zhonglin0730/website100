import assert from 'node:assert/strict';
import {readdir, readFile, mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {sites, root} from './sites.mjs';

const results = [];
for (const [folder] of sites) {
  const config = JSON.parse(await readFile(path.join(root, folder, 'site.config.json'), 'utf8'));
  const base = 'http://127.0.0.1:' + (18080 + Number(folder.slice(0, 2)));
  const get = route => fetch(base + route, {signal: AbortSignal.timeout(5000)});
  const home = await get('/');
  assert.equal(home.status, 200, folder + ': home');
  assert.match(await home.text(), /name="robots" content="noindex,nofollow"/);
  assert.equal(home.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(home.headers.get('x-frame-options'), 'DENY');
  assert.match(home.headers.get('content-security-policy') || '', /script-src 'self'/);
  assert.match(home.headers.get('content-security-policy') || '', /connect-src 'none'/);
  const routes = ['/about/', '/privacy/', '/disclosure/'];
  for (const guide of await readdir(path.join(root, folder, 'src/guides'))) routes.push('/guides/' + guide + '/');
  for (const route of routes) assert.equal((await get(route)).status, 200, folder + ': ' + route);
  const missing = await get('/this-page-does-not-exist/');
  assert.equal(missing.status, 404);
  assert.ok((await missing.text()).includes(config.name), folder + ': branded 404');
  const script = await get('/assets/app.mjs');
  assert.equal(script.status, 200);
  assert.match(script.headers.get('content-type') || '', /javascript/);
  assert.equal((await get('/assets/site.css')).status, 200);
  assert.match(await (await get('/robots.txt')).text(), /Disallow: \//);
  assert.ok(!(await (await get('/sitemap.xml')).text()).includes('<loc>'));
  const post = await fetch(base + '/', {method: 'POST', signal: AbortSignal.timeout(5000)});
  assert.equal(post.status, 403);
  results.push({folder, base, pages: routes.length + 1, status: 'pass', previewNoindex: true});
  console.log('PASS ' + folder + ': routes, 404, JS MIME, headers, noindex, rejected POST');
}
await mkdir(path.join(root, 'artifacts/batch-02-10'), {recursive: true});
await writeFile(path.join(root, 'artifacts/batch-02-10/docker-http.json'), JSON.stringify(results, null, 2));
