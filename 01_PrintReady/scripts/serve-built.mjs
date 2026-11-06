// Local QA only: serve the static output with the same headers declared for hosting.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('dist');
const port = Number(process.env.PRINTREADY_PORT || 4321);
const headerText = await readFile(path.join(root, '_headers'), 'utf8');
const rules = [];
for (const line of headerText.split(/\r?\n/)) {
  if (!line.trim()) continue;
  if (!line.startsWith(' ')) rules.push({ pattern: line.trim(), headers: {} });
  else {
    const colon = line.indexOf(':');
    rules.at(-1).headers[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
}
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png' };
createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, `http://127.0.0.1:${port}`).pathname);
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
    let target = path.resolve(root, `.${pathname}`);
    const relative = path.relative(root, target);
    if (relative.startsWith('..') || path.isAbsolute(relative)) { res.writeHead(403); res.end(); return; }
    let status = 200;
    try {
      if ((await stat(target)).isDirectory()) target = path.join(target, 'index.html');
      await stat(target);
    } catch {
      status = 404;
      target = path.join(root, '404.html');
    }
    const headers = { 'Content-Type': types[path.extname(target)] || 'application/octet-stream', 'Cache-Control': 'no-store' };
    for (const rule of rules) if (rule.pattern === '/*' || pathname.startsWith(rule.pattern.replace(/\*$/, ''))) Object.assign(headers, rule.headers);
    const body = await readFile(target);
    res.writeHead(status, headers);
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    res.writeHead(400);
    res.end('Bad request');
  }
}).listen(port, '127.0.0.1', () => console.log(`PrintReady static QA: http://127.0.0.1:${port}/`));
