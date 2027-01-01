import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { renderLocalAudit, writeLocalAudit } from '../scripts/generate-local-audit.mjs';
const fixture = {
  language: 'en',
  brand: 'Example Studio',
  business: 'Fixture <Cafe>',
  market: 'Example market',
  observedAt: '2026-12-26T12:00:00Z',
  findings: [
    {
      title: 'Title',
      status: 'observed',
      evidence: 'Saved page title',
      source: 'Synthetic HTML snapshot',
      next: 'Verify after editing',
    },
    { title: 'Ranking', status: 'unknown', next: 'Collect authorized data' },
  ],
};
test('offline report escapes HTML and distinguishes evidence from unknown', () => {
  const html = renderLocalAudit(fixture);
  assert.match(html, /Fixture &lt;Cafe&gt;/);
  assert.match(html, /Observed/);
  assert.match(html, /Unknown/);
  assert.match(html, /No commercial offer supplied/);
  assert.doesNotMatch(html, /<Cafe>/);
  assert.match(html, /default-src &apos;none&apos;/);
});
test('observed findings require source and evidence', () => {
  assert.throws(
    () => renderLocalAudit({ ...fixture, findings: [{ ...fixture.findings[0], source: '' }] }),
    /requires source/,
  );
  assert.throws(
    () => renderLocalAudit({ ...fixture, findings: [{ ...fixture.findings[0], evidence: '' }] }),
    /observed evidence/,
  );
});
test('Spanish and explicitly supplied price only', () => {
  const html = renderLocalAudit({
    ...fixture,
    language: 'es',
    offer: {
      amount: 490,
      currency: 'USD',
      scope: 'Propuesta de auditoría',
      timing: 'Por confirmar',
    },
  });
  assert.match(html, /Desconocido/);
  assert.match(html, /490\.00 USD/);
  assert.match(html, /Por confirmar/);
  assert.throws(() => renderLocalAudit({ ...fixture, offer: { amount: NaN } }));
});
test('writes only explicit new HTML and refuses overwrite', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'local-audit-test-'));
  try {
    const input = path.join(dir, 'input.json'),
      out = path.join(dir, 'report.html');
    fs.writeFileSync(input, JSON.stringify(fixture));
    writeLocalAudit(input, out);
    const before = fs.readFileSync(out, 'utf8');
    assert.throws(() => writeLocalAudit(input, out), /EEXIST/);
    assert.equal(fs.readFileSync(out, 'utf8'), before);
    assert.throws(() => writeLocalAudit(input, path.join(dir, 'report.js')), /end in .html/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
