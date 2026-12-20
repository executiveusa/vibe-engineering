import assert from 'node:assert/strict';
import test from 'node:test';
import { execFile, execFileSync, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:https';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { checkReleaseHttps, productionOrigin, validateHttpsReceipt } from '../factory/icm/template/shared/https-release-gate.mjs';

const apex = 'https://site.example';
const alias = 'https://www.site.example';
const now = Date.parse('2026-12-10T03:00:00Z');
const certificateExpiresAt = '2027-01-10T03:00:00Z';
const good = async (url) => url.protocol === 'http:'
  ? { status: 308, location: url.origin.replace('http:', 'https:') }
  : { status: 200, certificateExpiresAt };

test('HTTPS gate accepts managed certificates and expected secure redirects', async () => {
  const result = await checkReleaseHttps([apex, alias], { now, probe: (url) =>
    url.protocol === 'https:' && url.origin === alias
      ? { status: 301, location: apex, certificateExpiresAt } : good(url),
  });
  assert.equal(result.status, 'PASS');
  assert.equal(result.checks[1].finalOrigin, apex);
});

test('HTTPS gate blocks plaintext 200, invalid TLS and expired certificates', async () => {
  for (const probe of [
    (url) => url.protocol === 'http:' ? { status: 200 } : good(url),
    () => { throw Object.assign(new Error('TLS rejected'), { code: 'CERT_HAS_EXPIRED' }); },
    (url) => url.protocol === 'https:' ? { status: 200, certificateExpiresAt: '2025-12-01' } : good(url),
  ]) {
    const result = await checkReleaseHttps([apex], { now, probe });
    assert.equal(result.status, 'HOLD');
  }
});

test('HTTPS gate fails closed on loops, downgrades, unapproved targets and incomplete origins', async () => {
  for (const location of ['http://site.example', 'https://elsewhere.example', 'https://site.example']) {
    const result = await checkReleaseHttps([apex], { now, probe: () => ({ status: 308, location, certificateExpiresAt }) });
    assert.equal(result.status, 'HOLD');
  }
  for (const url of ['http://site.example', 'https://127.0.0.1', 'https://site.example:8443', 'https://secret@site.example', 'https://site.example/path']) {
    assert.throws(() => productionOrigin(url));
  }
  await assert.rejects(checkReleaseHttps([], { now, probe: good }));
});

test('receipt requires exact candidate, fresh observation and every approved origin', async () => {
  const result = { candidate: 'revision', ...await checkReleaseHttps([apex], { now, probe: good }) };
  assert.equal(validateHttpsReceipt(result, [apex], 'revision', now), true);
  assert.equal(validateHttpsReceipt(result, [apex], 'other', now), false);
  assert.equal(validateHttpsReceipt(result, [apex, alias], 'revision', now), false);
  assert.equal(validateHttpsReceipt(result, [apex], 'revision', now + 86400001), false);
});


test('each live TLS expiry probe uses a fresh verified session', { timeout: 12000 }, async (t) => {
  const openssl = spawnSync('openssl', ['version']);
  if (openssl.error?.code === 'ENOENT' && process.platform === 'win32') {
    t.skip('OpenSSL not installed on this Windows machine');
    return;
  }
  assert.equal(openssl.status, 0, 'OpenSSL is required for the local certificate fixture');
  const temp = await mkdtemp(join(tmpdir(), 'vibe-tls-test-'));
  let server;
  try {
    const keyPath = join(temp, 'test-only-key.pem');
    const certPath = join(temp, 'test-only-cert.pem');
    execFileSync('openssl', [
      'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-keyout', keyPath,
      '-out', certPath, '-subj', '/CN=127.0.0.1', '-addext', 'subjectAltName=IP:127.0.0.1',
    ], { stdio: 'ignore' });
    const attempts = [];
    server = createServer({ key: await readFile(keyPath), cert: await readFile(certPath), maxVersion: 'TLSv1.2' },
      (req, res) => {
        attempts.push(req.socket.isSessionReused());
        res.setHeader('connection', 'close');
        res.end('local test');
      });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const moduleUrl = new URL('../factory/icm/template/shared/https-release-gate.mjs', import.meta.url).href;
    const url = `https://127.0.0.1:${server.address().port}`;
    const script = `const { readHeaders } = await import(process.argv[1]);
      const rows = [];
      for (let i = 0; i < 3; i++) rows.push(await readHeaders(new URL(process.argv[2])));
      console.log(JSON.stringify(rows));`;
    const { stdout } = await promisify(execFile)(process.execPath,
      ['--input-type=module', '--eval', script, moduleUrl, url],
      { env: { ...process.env, NODE_EXTRA_CA_CERTS: certPath }, timeout: 8000 });
    const rows = JSON.parse(stdout);
    assert.equal(rows.length, 3);
    for (const row of rows) {
      assert.equal(row.status, 200);
      assert.ok(Date.parse(row.certificateExpiresAt) > Date.now(), 'expiry must exist on every HTTPS hop');
    }
    assert.deepEqual(attempts, [false, false, false]);
  } finally {
    server?.closeAllConnections();
    if (server) await new Promise((resolve) => server.close(resolve));
    await rm(temp, { recursive: true, force: true });
  }
});
