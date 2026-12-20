#!/usr/bin/env node
import { get as httpGet } from 'node:http';
import { Agent as HttpsAgent, get as httpsGet } from 'node:https';
import { isIP } from 'node:net';
import { pathToFileURL } from 'node:url';

const REDIRECT = new Set([301, 302, 303, 307, 308]);
// A resumed session may not expose a peer certificate to the expiry probe.
const expiryAgent = new HttpsAgent({ keepAlive: false, maxCachedSessions: 0 });

export function productionOrigin(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.port ||
    url.pathname !== '/' || url.search || url.hash || isIP(url.hostname.replace(/^\[|\]$/g, '')) ||
    !url.hostname.includes('.') || url.hostname.endsWith('.localhost') || url.hostname.endsWith('.')) {
    throw new Error('Expected a public HTTPS origin, such as https://example.com');
  }
  return url.origin;
}

export function readHeaders(url) {
  return new Promise((resolve, reject) => {
    const secure = url.protocol === 'https:';
    const get = secure ? httpsGet : httpGet;
    // Explicitly reject untrusted/mismatched certificates even if the shell has an unsafe TLS default.
    const request = get(url, secure ? { agent: expiryAgent, rejectUnauthorized: true, minVersion: 'TLSv1.2' } : {}, (response) => {
      const certificate = secure ? response.socket.getPeerCertificate() : undefined;
      response.destroy();
      resolve({ status: response.statusCode, location: response.headers.location, certificateExpiresAt: certificate?.valid_to });
    });
    const timer = setTimeout(() => request.destroy(new Error('Connection or response timed out')), 8000);
    request.once('response', () => clearTimeout(timer));
    request.once('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
  });
}

function redirectTarget(value, from, allowed) {
  if (typeof value !== 'string') throw new Error('Redirect is missing Location');
  const to = new URL(value, from);
  if (to.protocol !== 'https:' || to.username || to.password || !allowed.has(to.origin)) {
    throw new Error('Redirect does not stay on approved HTTPS origins');
  }
  return to;
}

async function checkHttps(start, allowed, probe, now) {
  const visited = new Set();
  let url = start;
  let expiresAt;
  for (let i = 0; i < 6; i++) {
    if (visited.has(url.href)) throw new Error('HTTPS redirect loop');
    visited.add(url.href);
    const response = await probe(url);
    const expiry = Date.parse(response.certificateExpiresAt);
    if (!Number.isFinite(expiry) || expiry <= now) throw new Error('No valid certificate expiry');
    const iso = new Date(expiry).toISOString();
    expiresAt = !expiresAt || iso < expiresAt ? iso : expiresAt;
    if (REDIRECT.has(response.status)) {
      url = redirectTarget(response.location, url, allowed);
      continue;
    }
    if (response.status < 200 || response.status >= 300 || !Number.isInteger(response.status)) {
      throw new Error('HTTPS returned HTTP ' + response.status);
    }
    return { finalOrigin: url.origin, expiresAt };
  }
  throw new Error('Too many HTTPS redirects');
}

export async function checkReleaseHttps(values, { probe = readHeaders, now = Date.now() } = {}) {
  const origins = [...new Set(values.map(productionOrigin))];
  if (!origins.length) throw new Error('At least one approved public HTTPS origin is required');
  const allowed = new Set(origins);
  const checks = await Promise.all(origins.map(async (origin) => {
    try {
      const first = new URL(origin);
      const secure = await checkHttps(first, allowed, probe, now);
      const plain = new URL(origin);
      plain.protocol = 'http:';
      const response = await probe(plain);
      if (!REDIRECT.has(response.status)) throw new Error('HTTP must redirect to HTTPS; got ' + response.status);
      const upgraded = redirectTarget(response.location, plain, allowed);
      const viaHttp = await checkHttps(upgraded, allowed, probe, now);
      return { origin, ok: true, httpStatus: response.status, ...secure,
        expiresAt: [secure.expiresAt, viaHttp.expiresAt].sort()[0] };
    } catch (error) {
      return { origin, ok: false, reason: error.code || error.message };
    }
  }));
  return { status: checks.every((check) => check.ok) ? 'PASS' : 'HOLD', checkedAt: new Date(now).toISOString(), checks };
}

export function validateHttpsReceipt(receipt, values, candidate, now = Date.now()) {
  if (!Array.isArray(values) || !values.length) return false;
  let origins;
  try {
    origins = new Set(values.map(productionOrigin));
  } catch {
    return false;
  }
  const checked = Date.parse(receipt?.checkedAt);
  if (receipt?.status !== 'PASS' || receipt.candidate !== candidate ||
    !Number.isFinite(checked) || checked > now || now - checked > 24 * 60 * 60 * 1000 ||
    !Array.isArray(receipt.checks) || receipt.checks.length !== origins.size) return false;
  return receipt.checks.every((row) =>
    row?.ok === true && REDIRECT.has(row.httpStatus) && origins.has(row.finalOrigin) &&
    Date.parse(row.expiresAt) > now) &&
    new Set(receipt.checks.map((row) => row.origin)).size === origins.size &&
    receipt.checks.every((row) => origins.has(row.origin));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const args = process.argv.slice(2);
    let candidate;
    if (args[0] === '--candidate') {
      args.shift();
      candidate = args.shift();
      if (!/^[0-9a-f]{40,64}$/.test(candidate ?? '')) throw new Error('Use the exact candidate commit SHA');
    }
    const result = { candidate, ...await checkReleaseHttps(args) };
    console.log(JSON.stringify(result, null, 2));
    if (result.status !== 'PASS') process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
