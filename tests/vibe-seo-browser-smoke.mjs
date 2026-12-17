// Optional local-file browser smoke. Install Playwright outside this checkout.
// Run with VIBE_SEO_PLAYWRIGHT pointing to that install's playwright/index.mjs.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { fileURLToPath, pathToFileURL } from 'node:url';

const external = process.env.VIBE_SEO_PLAYWRIGHT;
if (!external) throw new Error('Set VIBE_SEO_PLAYWRIGHT to an external Playwright index.mjs.');
const engines = await import(pathToFileURL(path.resolve(external)).href);
const browserUrl = new URL('../skills/vibe-seo/assets/vibe-seo.html', import.meta.url).href;
const browserNames = (process.env.VIBE_SEO_ENGINES || 'chromium,firefox,webkit').split(',');
const screenshots = process.env.VIBE_SEO_SCREENSHOTS;
const home = new URL('../index.html', import.meta.url);
const fixture = `<!doctype html><html lang="es-MX"><head>
  <title>Pan de masa madre en Seattle</title>
  <meta name="description" content="Pan de masa madre por encargo y recogida.">
  <base href="https://example.invalid/shop/">
  <link rel="canonical" href="bread"><link rel="alternate" hreflang="es-MX" href="bread">
  <link rel="alternate" hreflang="en" href="/en/bread">
  <script type="application/ld+json">{"@type":"Bakery"}</script>
  </head><body><h1>Pan de masa madre</h1><p>Pick up in Seattle.</p></body></html>`;

for (const engine of browserNames) {
  const custom = engine === 'chromium' ? process.env.VIBE_SEO_CHROMIUM : null;
  const browser = await engines[engine].launch(custom ? { executablePath: custom } : {});
  const received = [];
  const server = createServer((request, response) => {
    received.push(request.url);
    response.writeHead(204).end();
  }).listen(0, '127.0.0.1');
  try {
    await once(server, 'listening');
    const origin = `http://127.0.0.1:${server.address().port}`;
    const page = await browser.newPage({
      viewport: { width: 1280, height: 960 },
      colorScheme: 'light',
    });
    const requests = [];
    const pageErrors = [];
    page.on('request', (request) => {
      if (/^https?:/.test(request.url())) requests.push(request.url());
    });
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.goto(browserUrl);
    const submit = page.getByRole('button', { name: 'Check page' });
    const html = page.locator('#html');
    const findings = page.locator('#findings');
    const error = page.locator('#error');
    await submit.click();
    assert.match(await error.textContent(), /Choose an HTML file/);
    await html.fill('Plain text, not an HTML snapshot');
    await submit.click();
    assert.match(await error.textContent(), /does not look like HTML/);
    await html.fill(fixture);
    await page.locator('summary').click();
    await page.locator('#url').fill('https://example.invalid/page');
    await page.locator('#status').fill('200');
    await submit.click();
    assert.match(await findings.innerText(), /Observed · Title: "Pan de masa madre en Seattle"/);
    assert.match(
      await findings.innerText(),
      /Observed · Canonical target: "https:\/\/example\.invalid\/shop\/bread"/,
    );
    assert.match(await findings.innerText(), /2 declarations; 0 without/);
    assert.match(await findings.innerText(), /1 block; 0 could not be parsed/);
    assert.match(await findings.innerText(), /Not checked · X-Robots-Tag/);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'results-title');
    if (screenshots && engine === 'chromium') {
      await mkdir(screenshots, { recursive: true });
      await html.evaluate((field) => {
        field.scrollTop = 0;
      });
      await page.screenshot({
        path: path.join(screenshots, 'vibe-seo-desktop.png'),
        fullPage: true,
      });
      await page.setViewportSize({ width: 390, height: 844 });
      for (const width of [390, 320]) {
        await page.setViewportSize({ width, height: 844 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await page.screenshot({ path: path.join(screenshots, 'vibe-seo-390.png'), fullPage: true });
    }
    await page.locator('#url').fill('https://user:pass@example.invalid');
    await submit.click();
    assert.match(await error.textContent(), /without credentials/);
    await page.locator('#url').fill('https://example.invalid/page');
    await page.locator('#status').fill('abc');
    await submit.click();
    assert.match(await error.textContent(), /100 to 599/);
    await page.locator('#status').fill('404');
    await page.locator('#robots').fill('googlebot: noindex');
    await html.fill(`<!doctype html><html><head><title> Preview </title><meta name="googlebot" content="NoIndex, follow">
      <link rel="canonical" href="https://different.invalid/">
      <script type="application/ld+json">not JSON</script></head><body><h2>Preview</h2>
      <img src="${origin}/image" alt=""><iframe src="${origin}/frame"></iframe>
      <script>document.body.dataset.inputScriptRan = 'yes';</script></body></html>`);
    await submit.click();
    assert.match(await findings.innerText(), /Final response was recorded as 404/);
    assert.match(
      await findings.innerText(),
      /Review · Index directive: "googlebot": "NoIndex, follow"/,
    );
    assert.match(await findings.innerText(), /Review · X-Robots-Tag/);
    assert.match(await findings.innerText(), /points to a different origin/);
    assert.match(await findings.innerText(), /1 block; 1 could not be parsed/);
    assert.equal(await page.locator('img, iframe, [data-input-script-ran]').count(), 0);
    await page.goto(browserUrl);
    await page
      .locator('#file')
      .setInputFiles({
        name: 'not-utf8.html',
        mimeType: 'text/html',
        buffer: Buffer.from([255, 255]),
      });
    await submit.click();
    await error.getByText('This file is not UTF-8.', { exact: false }).waitFor();
    await page.locator('#file').setInputFiles(fileURLToPath(home));
    await submit.click();
    await page.locator('#results').waitFor();
    assert.match(await page.locator('#capture').innerText(), /Source: index.html/);
    assert.match(await findings.innerText(), /HTTP status.*No final response status/);
    assert.deepEqual(requests, [], 'the browser signaled a network request');
    assert.deepEqual(received, [], 'the local test receiver saw a request');
    assert.deepEqual(pageErrors, []);
    console.log(
      `${engine} ${browser.version()} ${process.platform}/${process.arch}: PASS (local file, metadata, error states, input inert, zero remote requests)`,
    );
  } finally {
    server.close();
    await browser.close();
  }
}
