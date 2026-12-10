import assert from 'node:assert/strict';
import test from 'node:test';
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
