// Polite HTTP for public music-metadata APIs: one request at a time, a minimum
// gap between requests, and backoff on 429/503. fetch and sleep are injectable
// so tests never touch the network.

const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function createPoliteClient({
  minIntervalMs = 1100,
  retries = 3,
  backoffMs = 2000,
  headers = {},
  fetchImpl = globalThis.fetch,
  sleep = defaultSleep,
  now = () => Date.now(),
} = {}) {
  let last = 0;
  let queue = Promise.resolve();

  async function once(url) {
    const wait = last + minIntervalMs - now();
    if (wait > 0) await sleep(wait);
    last = now();
    return fetchImpl(url, { headers });
  }

  async function getJson(url) {
    for (let attempt = 0; ; attempt += 1) {
      const res = await once(url);
      if (res.ok) return res.json();
      const retryable = res.status === 429 || res.status === 503;
      if (!retryable || attempt >= retries) {
        const err = new Error(`HTTP ${res.status} from ${new URL(url).host}`);
        err.status = res.status;
        throw err;
      }
      await sleep(backoffMs * 2 ** attempt);
    }
  }

  return {
    getJson(url) {
      const run = queue.then(() => getJson(url));
      queue = run.catch(() => {});
      return run;
    },
  };
}
