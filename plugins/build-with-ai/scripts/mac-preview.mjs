// A read-only loopback server. Only frozen build assets are addressable over HTTP.
import { randomUUID } from 'node:crypto';
import { createServer, get } from 'node:http';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, extname, join, relative, sep } from 'node:path';
import { course } from './env.mjs';
import { phonePreview, types } from './preview-html.mjs';

const ports = Object.fromEntries(readFileSync(new URL('./preview-ports.txt', import.meta.url), 'utf8').trim().split(/\r?\n/).map(line => line.split(' ')));
const port = ports[basename(course)];
const origin = 'http://127.0.0.1:' + port;
const pointer = join(course, '.course-preview-session');
const folder = id => join(course, '.course-preview-' + id);
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const csp = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; worker-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'self'";

export async function activeSession() {
  if (!port || !existsSync(pointer)) throw Error('start course serve in this workspace and wait for its ready message');
  const id = readFileSync(pointer, 'utf8');
  if (!uuid.test(id)) throw Error('restart the course preview server');
  const reply = await new Promise((resolve, reject) => {
    const req = get(origin + '/__course_ready', res => {
      res.setEncoding('utf8');
      let text = '';
      res.on('data', chunk => { text += chunk; if (text.length > 64) req.destroy(Error('unexpected listener')); });
      res.on('end', () => resolve(text));
      res.on('error', reject);
    }).on('error', reject);
    req.setTimeout(2000, () => req.destroy(Error('preview server timed out')));
  }).catch(() => '');
  if (reply !== id) throw Error('the course server does not own its preview port; restart course serve before opening a link');
  return folder(id);
}

export async function serve() {
  if (!port) throw Error('open the assigned course workspace to start the preview');
  const id = randomUUID(), root = folder(id), snapshots = new Map();
  const server = createServer((req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Security-Policy', csp);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (req.method !== 'GET' || req.headers.host !== '127.0.0.1:' + port) return res.writeHead(403).end();
    if (req.url === '/__course_ready') return res.end(id);
    if (basename(course) === 'setup' && req.url === '/' + id + '/setup') return res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'}).end('<!doctype html><title>Course preview</title><h1>Course preview is ready</h1>');
    try {
      const path = decodeURIComponent(new URL(req.url, origin).pathname);
      const [, build, ...parts] = path.split('/');
      if (!uuid.test(build)) return res.writeHead(404).end();
      if (!snapshots.has(build)) snapshots.set(build, JSON.parse(readFileSync(join(root, build, 'assets.json'), 'utf8')));
      const assets = snapshots.get(build);
      const name = parts.join('/') || 'index.html';
      if (name === '__course_phone') return res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'}).end(phonePreview('/' + build + '/'));
      if (!Object.hasOwn(assets, name)) return res.writeHead(404).end();
      res.writeHead(200, {'Content-Type':types[extname(name)] || 'application/octet-stream'}).end(Buffer.from(assets[name], 'base64'));
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((resolve, reject) => server.once('error', reject).listen(port, '127.0.0.1', resolve))
    .catch(error => { throw Error(error.code === 'EADDRINUSE' ? 'the course preview port is occupied; close the previous course preview before starting another' : error.message); });
  mkdirSync(root, {mode:0o700});
  writeFileSync(pointer, id);
  const close = () => { server.close(); process.exit(); };
  process.once('SIGINT', close);
  process.once('SIGTERM', close);
  process.once('exit', () => {
    if (existsSync(pointer) && readFileSync(pointer, 'utf8') === id) rmSync(pointer);
    rmSync(root, {recursive:true, force:true});
  });
  console.log('OK course preview server ready at ' + origin);
  if (basename(course) === 'setup') {
    console.log('OK sign-in preview: ' + origin + '/' + id + '/setup');
    console.log('OK save the setup screenshot to ' + join(root, 'setup.jpg'));
  }
}

export async function freeze(dir) {
  const root = await activeSession(), id = randomUUID(), dist = join(dir, 'dist');
  const assets = Object.create(null);
  for (const entry of readdirSync(dist, {recursive:true, withFileTypes:true})) {
    if (!entry.isFile()) continue;
    const file = join(entry.parentPath, entry.name);
    assets[relative(dist, file).split(sep).join('/')] = readFileSync(file).toString('base64');
  }
  if (!assets['index.html']) throw Error('the built page is missing index.html');
  const captures = join(root, id);
  mkdirSync(captures);
  writeFileSync(join(captures, 'assets.json'), JSON.stringify(assets));
  const desktop = origin + '/' + id + '/';
  return {id, captures, desktop, phone:desktop + '__course_phone'};
}
