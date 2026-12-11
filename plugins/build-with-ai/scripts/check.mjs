// Load the built site in a headless browser at desktop and phone sizes; save the screenshots and the share card.
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { chromium } from 'playwright-core';
import { installed } from './env.mjs';

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.csv': 'text/csv', '.txt': 'text/plain',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
const views = [['desktop', 1280, 800, 'process/screenshots/desktop.png'], ['phone', 390, 844, 'process/screenshots/mobile.png'], ['card', 1200, 630, 'app/public/card.png']];

export function phonePreview(src) {
  return `<!doctype html><title>Phone-width preview</title><style>body{margin:0;background:#eee}iframe{display:block;width:min(390px,100%);height:min(844px,100vh);margin:auto;border:0;background:white}</style><iframe title="Interactive phone-width preview" src="${src}"></iframe>`;
}

export async function verifyPreviewRuntime() {
  const server = createServer((_request, response) => response.end('Course preview check'));
  let browser;
  try {
    server.listen(0, '127.0.0.1');
    await new Promise((resolve, reject) => server.once('listening', resolve).once('error', reject));
    browser = await chromium.launch({ executablePath: installed('browser') });
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    if (await page.locator('body').innerText() !== 'Course preview check') throw Error('Unexpected preview content');
    await page.screenshot();
  } catch (error) {
    const diagnostic = error.message.split('\n').find(line => /FATAL|reason:|listen E[A-Z]+/.test(line)) ?? error.message.split('\n')[0];
    throw Error('The course preview could not render under the selected permissions. Keep those permissions and send this message to the instructor. ' + diagnostic);
  } finally {
    await browser?.close();
    server.close();
  }
}

export async function pages(dir, keepPreview) {
  const dist = join(dir, 'dist');
  const base = `/${randomUUID()}/`;
  const files = new Map();
  for (const entry of readdirSync(dist, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const path = join(entry.parentPath, entry.name);
    const url = base + relative(dist, path).split(sep).join('/');
    files.set(url, keepPreview ? readFileSync(path) : path);
  }

  const phonePath = base + '__course_phone';
  const server = createServer((request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    let path;
    try { path = decodeURIComponent(new URL(request.url, 'http://local').pathname); }
    catch { response.writeHead(400).end(); return; }
    if (keepPreview && path === phonePath) {
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(
        phonePreview(base));
      return;
    }
    if (path.endsWith('/')) path += 'index.html';
    const file = files.get(path);
    if (file === undefined) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' })
      .end(keepPreview ? file : readFileSync(file));
  }).listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => server.once('listening', resolve).once('error', reject));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ executablePath: installed('browser') });
  const problems = new Set();
  mkdirSync(join(dir, 'process/screenshots'), { recursive: true });
  for (const [name, width, height, file] of views) {
    const page = await browser.newPage({ viewport: { width, height } });
    const local = url => url.startsWith(origin) || /^(data|blob):/.test(url);
    page.on('request', r => local(r.url()) || problems.add(`the page requested another website: ${r.url()}`));
    page.on('requestfailed', r => local(r.url()) && problems.add(`a request failed: ${r.url()}`));
    page.on('response', r => r.status() >= 400 && problems.add(`a file is missing: ${r.url().replace(origin, '')}`));
    page.on('pageerror', error => problems.add(`the page reported an error: ${error.message}`));
    page.on('console', message => message.type() === 'error' && problems.add(`the console reported an error: ${message.text()}`));
    await page.goto(origin + base, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    if (!(await page.locator('body').innerText()).trim()) problems.add(`the page is blank at ${name} size`);
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) problems.add(`the page scrolls sideways at ${name} size`);
    await page.screenshot({ path: join(dir, file), fullPage: name !== 'card' });
  }
  await browser.close();
  if (!keepPreview || problems.size) server.close();
  return { problems: [...problems], desktop: origin + base, phone: origin + phonePath };
}
