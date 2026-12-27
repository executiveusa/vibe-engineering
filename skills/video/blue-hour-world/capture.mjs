// Render the two camera moves to an MP4 with headless Chrome and ffmpeg.
// Usage: node capture.mjs <template-copy-dir> <out.mp4> [query]
// Needs `puppeteer-core` in the working folder and CHROME set if not /usr/bin/google-chrome.
import http from 'node:http';
import { readFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { join, resolve, extname, sep } from 'node:path';
import { tmpdir } from 'node:os';

const [dir, out, query = ''] = process.argv.slice(2);
if (!dir || !out) throw new Error('usage: node capture.mjs <dir> <out.mp4> [query]');
const puppeteer = createRequire(join(process.cwd(), 'x.js'))('puppeteer-core');
const root = resolve(dir);
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};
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
const frames = await mkdtemp(join(tmpdir(), 'bluehour-'));
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  protocolTimeout: 600000,
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewport({ width: 1280, height: 720 });
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?capture=1&${query}`, {
    waitUntil: 'networkidle0',
  });
  await page.waitForFunction('window.ready && window.ready()', { timeout: 60000 });
  await mkdir(frames, { recursive: true });
  const fps = 12,
    seconds = 4;
  let n = 0;
  for (const shot of [0, 1]) {
    for (let f = 0; f < fps * seconds; f++) {
      await page.evaluate((s, t) => window.renderAt(s, t), shot, (f / fps) * 2);
      await page.screenshot({ path: join(frames, `${String(n++).padStart(4, '0')}.png`) });
    }
  }
  if (errors.length) throw new Error(errors.join('; '));
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-y',
    '-framerate',
    String(fps),
    '-i',
    join(frames, '%04d.png'),
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-crf',
    '20',
    resolve(out),
  ]);
  console.log(`wrote ${out} (${n} frames)`);
} finally {
  await browser.close();
  server.close();
  await rm(frames, { recursive: true, force: true });
}
