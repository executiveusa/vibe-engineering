import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createPoliteClient } from '../skills/music/sample-lookup/lib/http.mjs';
import {
  createMusicBrainzAdapter,
  parseSampleRelations,
} from '../skills/music/sample-lookup/adapters/musicbrainz.mjs';
import {
  createDiscogsAdapter,
  classifyCompanies,
  sampleHintsFromNotes,
} from '../skills/music/sample-lookup/adapters/discogs.mjs';
import { createWhoSampledLicensedAdapter } from '../skills/music/sample-lookup/adapters/whosampled-licensed.mjs';
import { createServer } from '../skills/music/sample-lookup/server.mjs';

const dir = new URL('../skills/music/sample-lookup/', import.meta.url);
const fixture = async (name) =>
  JSON.parse(await readFile(new URL(`fixtures/${name}`, dir), 'utf8'));

// Fake client that routes URLs to fixtures and records calls. No network.
async function fakeClient(routes) {
  const loaded = await Promise.all(routes.map(async ([re, file]) => [re, await fixture(file)]));
  const calls = [];
  return {
    calls,
    async getJson(url) {
      calls.push(url);
      const hit = loaded.find(([re]) => re.test(url));
      if (!hit) throw new Error(`unrouted ${url}`);
      return structuredClone(hit[1]);
    },
  };
}

async function adapters() {
  const mb = await fakeClient([
    [/\/recording\?query=/, 'mb-search-otis.json'],
    [/\/recording\/[0-9a-f-]+\?inc=/, 'mb-lookup-otis.json'],
  ]);
  const dc = await fakeClient([
    [/database\/search/, 'discogs-search.json'],
    [/\/releases\//, 'discogs-release.json'],
  ]);
  return {
    mb,
    dc,
    list: [
      createMusicBrainzAdapter({ client: mb }),
      createDiscogsAdapter({ client: dc }),
      createWhoSampledLicensedAdapter(),
    ],
  };
}

async function call(handle, name, args) {
  const res = await handle({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: { name, arguments: args },
  });
  assert.equal(res.result.isError, undefined, res.result.content?.[0]?.text);
  return res.result.structuredContent;
}

test('MCP handshake lists the four tools', async () => {
  const handle = createServer((await adapters()).list);
  const init = await handle({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: { protocolVersion: '2025-06-18' },
  });
  assert.equal(init.result.protocolVersion, '2025-06-18');
  assert.equal(init.result.serverInfo.name, 'sample-lookup');
  assert.equal(await handle({ jsonrpc: '2.0', method: 'notifications/initialized' }), null);
  const list = await handle({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.deepEqual(
    list.result.tools.map((t) => t.name),
    ['search_track', 'get_samples', 'rights_checklist', 'list_sources'],
  );
  const bad = await handle({ jsonrpc: '2.0', id: 3, method: 'nope' });
  assert.equal(bad.error.code, -32601);
});

test('search_track merges MusicBrainz and Discogs results with a polite query', async () => {
  const a = await adapters();
  const out = await call(createServer(a.list), 'search_track', { artist: 'Jay-Z', title: 'Otis' });
  assert.equal(out.results.filter((r) => r.source === 'musicbrainz').length, 2);
  assert.equal(out.results.filter((r) => r.source === 'discogs').length, 1);
  assert.equal(out.results[0].artist, 'Jay‐Z & Kanye West');
  assert.match(decodeURIComponent(a.mb.calls[0]), /recording:"Otis" AND artist:"Jay\\-Z"/);
});

test('get_samples splits samples from sampled-by and ignores other relations', async () => {
  const out = await call(createServer((await adapters()).list), 'get_samples', {
    artist: 'Jay-Z',
    title: 'Otis',
  });
  assert.equal(out.found, true);
  assert.deepEqual(
    out.samples.map((s) => s.track.title),
    ['Try a Little Tenderness'],
  );
  assert.equal(out.samples[0].track.artist, 'Otis Redding');
  assert.deepEqual(
    out.sampledBy.map((s) => s.track.title),
    ['Otis (Remix)'],
  );
  assert.match(out.attribution, /MusicBrainz/);
});

test('rights_checklist flags clearance and fills owners from Discogs credits', async () => {
  const out = await call(createServer((await adapters()).list), 'rights_checklist', {
    use: 'free_mixtape',
    tracks: [
      { artist: 'Jay-Z', title: 'Otis' },
      { title: 'My Own Intro', owned: true },
    ],
  });
  assert.match(out.summary, /2 tracks: 1 need clearance, 0 to check, 1 clear/);
  const [otis, intro] = out.tracks;
  assert.equal(otis.status, 'needs_clearance');
  assert.equal(otis.items.find((i) => i.item.startsWith('Master')).owner, 'UMG Recordings, Inc.');
  assert.equal(
    otis.items.find((i) => i.item.startsWith('Composition')).owner,
    'Example Music Publishing',
  );
  assert.equal(otis.items.find((i) => i.item.startsWith('Upstream')).status, 'info');
  assert.equal(intro.status, 'clear');
  assert.match(out.disclaimer, /not legal advice/);
});

test('sampling into a new track makes upstream samples need clearance; live play is "check"', async () => {
  const a = await adapters();
  const sampled = await call(createServer(a.list), 'rights_checklist', {
    use: 'commercial_release',
    tracks: [{ artist: 'Jay-Z', title: 'Otis', how: 'sample_in_new_track' }],
  });
  assert.equal(
    sampled.tracks[0].items.find((i) => i.item.startsWith('Upstream')).status,
    'needs_clearance',
  );
  const live = await call(createServer((await adapters()).list), 'rights_checklist', {
    use: 'live_set',
    tracks: [{ artist: 'Jay-Z', title: 'Otis' }],
  });
  assert.equal(live.tracks[0].status, 'check');
});

test('remix titles are marked high risk', async () => {
  const out = await call(createServer((await adapters()).list), 'rights_checklist', {
    tracks: [{ artist: 'Jay-Z', title: 'Otis (Club Edit)' }],
  });
  assert.match(out.tracks[0].risk, /^high/);
});

test('WhoSampled stays off without a license and never fetches by itself', async () => {
  const off = createWhoSampledLicensedAdapter();
  assert.equal(off.enabled, false);
  assert.match(off.disabledReason, /written permission/);
  assert.throws(() => createWhoSampledLicensedAdapter({ client: { searchTrack() {} } }), /license/);
  const on = createWhoSampledLicensedAdapter({
    client: {
      license: 'test grant',
      searchTrack: async () => [],
      getSampleRelations: async () => ({}),
    },
  });
  assert.equal(on.enabled, true);
  const src = await readFile(new URL('adapters/whosampled-licensed.mjs', dir), 'utf8');
  assert.doesNotMatch(src, /fetch\(|https?:\/\/(www\.)?whosampled\.com/);
  // No file in the skill fetches whosampled.com.
  for (const sub of ['adapters', 'lib']) {
    for (const f of await readdir(new URL(`${sub}/`, dir))) {
      assert.doesNotMatch(
        await readFile(new URL(`${sub}/${f}`, dir), 'utf8'),
        /https?:\/\/(www\.)?whosampled\.com/,
        f,
      );
    }
  }
});

test('list_sources reports why Discogs is off without a token', async () => {
  const handle = createServer([
    createMusicBrainzAdapter({ client: { getJson: async () => ({}) } }),
    createDiscogsAdapter({ token: '' }),
    createWhoSampledLicensedAdapter(),
  ]);
  const out = await call(handle, 'list_sources', {});
  assert.deepEqual(
    out.sources.map((s) => [s.id, s.enabled]),
    [
      ['musicbrainz', true],
      ['discogs', false],
      ['whosampled', false],
    ],
  );
  assert.match(out.sources[1].reason, /DISCOGS_TOKEN/);
});

test('parsers handle credits, notes and release targets', () => {
  assert.deepEqual(
    classifyCompanies([
      { name: 'A', entity_type_name: 'Phonographic Copyright (p)' },
      { name: 'B', entity_type_name: 'Published By' },
    ]).publishers,
    ['B'],
  );
  assert.deepEqual(sampleHintsFromNotes('Contains samples from "X" by Y.\nOther.'), ['"X" by Y']);
  const r = parseSampleRelations({
    relations: [
      {
        type: 'samples material',
        direction: 'forward',
        'target-type': 'release',
        release: { id: 'r1', title: 'LP' },
      },
    ],
  });
  assert.equal(r.samples[0].track.url, 'https://musicbrainz.org/release/r1');
});

test('polite client spaces requests and backs off on 503', async () => {
  let t = 0;
  const slept = [];
  const statuses = [503, 200, 200];
  const seen = [];
  const client = createPoliteClient({
    minIntervalMs: 1000,
    backoffMs: 50,
    now: () => t,
    sleep: async (ms) => {
      slept.push(ms);
      t += ms;
    },
    fetchImpl: async (url) => {
      seen.push([url, t]);
      const status = statuses.shift();
      return { ok: status === 200, status, json: async () => ({ ok: true }) };
    },
  });
  await client.getJson('https://example.test/a');
  await client.getJson('https://example.test/b');
  assert.equal(seen.length, 3);
  assert.ok(slept.includes(50), 'backoff used');
  assert.ok(seen[2][1] - seen[1][1] >= 1000, 'requests at least 1s apart');
});

test('a failing source does not stop the next sample source', async () => {
  const failing = {
    id: 'musicbrainz',
    enabled: true,
    searchTrack: async () => {
      throw new Error('HTTP 503 from musicbrainz.org');
    },
    getSampleRelations: async () => ({}),
  };
  const backup = createWhoSampledLicensedAdapter({
    client: {
      license: 'test grant',
      searchTrack: async () => [{ id: 'w1' }],
      getSampleRelations: async () => ({
        track: { title: 'Otis' },
        samples: [{ track: { title: 'Try a Little Tenderness' } }],
        sampledBy: [],
      }),
    },
  });
  const out = await call(createServer([failing, backup]), 'get_samples', {
    title: 'Otis',
  });
  assert.equal(out.found, true);
  assert.equal(out.samples[0].track.title, 'Try a Little Tenderness');
});

test('a chosen Discogs release id is used for owner lookup', async () => {
  const a = await adapters();
  await call(createServer(a.list), 'rights_checklist', {
    tracks: [{ artist: 'Jay-Z', title: 'Otis', source: 'discogs', id: '222' }],
  });
  assert.ok(a.dc.calls.some((u) => u.endsWith('/releases/222')));
  assert.ok(!a.dc.calls.some((u) => /database\/search/.test(u)));
});
