// Render the three vertical Vegas plates used by make.py.
// Usage: node plates.mjs <template-copy-dir> <plates-dir> [sign]
// Needs `puppeteer-core` in the working folder and CHROME set if not /usr/bin/google-chrome.
// Resumable: frames already on disk are skipped.
import http from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve, extname, sep } from 'node:path';

const [dir, out, sign = 'FIGHT NIGHT'] = process.argv.slice(2);
if (!dir || !out) throw new Error('usage: node plates.mjs <dir> <plates-dir> [sign]');
const puppeteer = createRequire(join(process.cwd(), 'x.js'))('puppeteer-core');
const root = resolve(dir);
const types = { '.html': 'text/html', '.js': 'text/javascript' };
const server = http.createServer(async (req, res) => {
  const path = resolve(root, '.' + new URL(req.url, 'http://x').pathname);
  try {
    if (!path.startsWith(root + sep)) throw new Error('outside');
    const body = await readFile(path);
    res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
await mkdir(out, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  protocolTimeout: 600000,
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewport({ width: 720, height: 1280 });
  const url = `http://127.0.0.1:${server.address().port}/index.html?capture=1&preset=vegas&sign=${encodeURIComponent(sign)}`;
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.waitForFunction('window.ready && window.ready()', { timeout: 60000 });
  for (const shot of [0, 1, 2]) {
    for (let f = 0; f < 96; f++) {
      const file = join(out, `s${shot}_${String(f).padStart(4, '0')}.jpg`);
      if (existsSync(file)) continue;
      await page.evaluate((s, t) => window.renderAt(s, t), shot, (f / 96) * 8);
      await page.screenshot({ path: file, type: 'jpeg', quality: 93 });
    }
  }
  if (errors.length) throw new Error(errors.join('; '));
  console.log(`plates ready in ${out}`);
} finally {
  await browser.close();
  server.close();
}
