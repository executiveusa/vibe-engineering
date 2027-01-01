import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const translations = {
  en: {
    title: 'Local visibility audit',
    market: 'Market',
    date: 'Observed',
    findings: 'Findings',
    status: 'Status',
    evidence: 'Evidence',
    next: 'Next action',
    offer: 'Proposed offer',
    warning:
      'Evidence-based review, not a ranking or revenue guarantee. Unmeasured items remain unknown.',
    noOffer: 'No commercial offer supplied.',
    observed: 'Observed',
    unknown: 'Unknown',
    proposed: 'Proposed',
  },
  es: {
    title: 'Diagnóstico de visibilidad local',
    market: 'Mercado',
    date: 'Observado',
    findings: 'Hallazgos',
    status: 'Estado',
    evidence: 'Evidencia',
    next: 'Siguiente paso',
    offer: 'Oferta propuesta',
    warning:
      'Revisión basada en evidencia; no garantiza posiciones ni ingresos. Lo no medido permanece desconocido.',
    noOffer: 'No se proporcionó una oferta comercial.',
    observed: 'Observado',
    unknown: 'Desconocido',
    proposed: 'Propuesto',
  },
};
const str = (v, label, max = 500) => {
  if (typeof v !== 'string' || !v.trim() || v.length > max) throw Error('Invalid ' + label);
  return v.trim();
};
const esc = (v) =>
  String(v).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const isDate = (v) =>
  typeof v === 'string' &&
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(v) &&
  Number.isFinite(Date.parse(v));
export function renderLocalAudit(input) {
  if (!input || !Object.hasOwn(translations, input.language))
    throw Error('language must be en or es');
  const t = translations[input.language],
    brand = str(input.brand, 'brand', 100),
    business = str(input.business, 'business', 100),
    market = str(input.market, 'market', 100);
  if (!isDate(input.observedAt)) throw Error('Supply an ISO UTC observation time');
  if (!Array.isArray(input.findings) || !input.findings.length || input.findings.length > 20)
    throw Error('Supply 1–20 findings');
  const rows = input.findings
    .map((f, i) => {
      if (!f || !['observed', 'unknown', 'proposed'].includes(f.status))
        throw Error('Invalid finding status');
      const title = str(f.title, 'finding title', 120),
        next = str(f.next, 'next action', 400);
      const evidence =
        f.status === 'observed'
          ? str(f.evidence, 'observed evidence', 1000)
          : f.evidence
            ? str(f.evidence, 'evidence', 1000)
            : '';
      const source = f.source ? str(f.source, 'source', 500) : '';
      if (f.status === 'observed' && !source) throw Error('Observed finding requires source');
      return (
        '<tr><td>' +
        esc(title) +
        '</td><td class="' +
        f.status +
        '">' +
        esc(t[f.status]) +
        '</td><td>' +
        esc(evidence || t.unknown) +
        (source ? '<br><small>' + esc(source) + '</small>' : '') +
        '</td><td>' +
        esc(next) +
        '</td></tr>'
      );
    })
    .join('');
  let offer = '<p>' + esc(t.noOffer) + '</p>';
  if (input.offer !== undefined) {
    const o = input.offer;
    if (
      !o ||
      typeof o.amount !== 'number' ||
      !Number.isFinite(o.amount) ||
      o.amount < 0 ||
      o.amount > 1000000 ||
      !/^[A-Z]{3}$/.test(o.currency)
    )
      throw Error('Invalid explicit offer amount/currency');
    const scope = str(o.scope, 'offer scope', 500),
      timing = str(o.timing, 'offer timing', 150);
    offer =
      '<p><strong>' +
      esc(o.amount.toFixed(2) + ' ' + o.currency) +
      '</strong> · ' +
      esc(scope) +
      ' · ' +
      esc(timing) +
      '</p>';
  }
  return (
    '<!doctype html><html lang="' +
    input.language +
    '"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; style-src &apos;unsafe-inline&apos;; base-uri &apos;none&apos;; form-action &apos;none&apos;"><title>' +
    esc(t.title + ' | ' + business) +
    '</title><style>' +
    'body{margin:0;background:#f1f4f2;color:#152820;font:16px/1.5 system-ui}main{max-width:920px;margin:auto;padding:30px 20px}header{border-bottom:3px solid #28795b;padding-bottom:16px}small{color:#455b52}h1{font-size:2rem;line-height:1.1;margin:8px 0}section{background:white;margin:20px 0;padding:20px;border:1px solid #d6e1db;border-radius:12px}.scroll{overflow:auto}table{border-collapse:collapse;width:100%;font-size:.94rem}th,td{padding:10px;text-align:left;vertical-align:top;border-bottom:1px solid #dde5e0;overflow-wrap:anywhere}th{background:#eaf0ec}.observed{color:#176743;font-weight:700}.unknown{color:#8a5716;font-weight:700}.proposed{color:#235b8c;font-weight:700}@media print{body{background:white}main{padding:0}section{break-inside:avoid;border:none;padding:8px 0}.scroll{overflow:visible}}' +
    '</style><main><header><small>' +
    esc(brand) +
    '</small><h1>' +
    esc(t.title) +
    ' · ' +
    esc(business) +
    '</h1><p>' +
    esc(t.market) +
    ': ' +
    esc(market) +
    '<br>' +
    esc(t.date) +
    ': ' +
    esc(input.observedAt) +
    '</p></header><section><h2>' +
    esc(t.findings) +
    '</h2><div class="scroll"><table><thead><tr><th>' +
    esc(t.findings) +
    '</th><th>' +
    esc(t.status) +
    '</th><th>' +
    esc(t.evidence) +
    '</th><th>' +
    esc(t.next) +
    '</th></tr></thead><tbody>' +
    rows +
    '</tbody></table></div></section><section><h2>' +
    esc(t.offer) +
    '</h2>' +
    offer +
    '</section><p><small>' +
    esc(t.warning) +
    '</small></p></main></html>'
  );
}
export function writeLocalAudit(inputPath, outputPath) {
  if (!inputPath || !outputPath)
    throw Error('Usage: node scripts/generate-local-audit.mjs INPUT.json OUTPUT.html');
  if (path.extname(outputPath).toLowerCase() !== '.html') throw Error('Output must end in .html');
  const stat = fs.statSync(inputPath);
  if (!stat.isFile() || stat.size > 1000000) throw Error('Input must be a JSON file under 1 MB');
  const html = renderLocalAudit(JSON.parse(fs.readFileSync(inputPath, 'utf8')));
  fs.writeFileSync(outputPath, html, { encoding: 'utf8', flag: 'wx', mode: 0o600 });
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    writeLocalAudit(process.argv[2], process.argv[3]);
    console.log('Local evidence report saved. No network requests or account changes.');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
