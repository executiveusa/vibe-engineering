// Discogs adapter: label and copyright credits that point at who owns the
// master ((P) line) and the publishing. Needs a personal token (DISCOGS_TOKEN)
// because database search requires auth.
// Terms (https://support.discogs.com/hc/en-us/articles/360009334593):
// show "Data provided by Discogs" with a link next to the data, do not keep
// data longer than needed (nothing here is cached), do not resell access.
import { createPoliteClient } from '../lib/http.mjs';

const BASE = 'https://api.discogs.com';

const ROLE_MAP = [
  [/phonographic copyright|\(p\)/i, 'masterOwners'],
  [/published by|publishing|music publisher/i, 'publishers'],
  [/^copyright|\(c\)/i, 'copyright'],
  [/licensed (from|to|through)|marketed by|distributed by/i, 'licensing'],
];

export function classifyCompanies(companies = []) {
  const out = { masterOwners: [], publishers: [], copyright: [], licensing: [] };
  for (const c of companies) {
    const role = c.entity_type_name ?? '';
    const bucket = ROLE_MAP.find(([re]) => re.test(role))?.[1];
    if (bucket && !out[bucket].includes(c.name)) out[bucket].push(c.name);
  }
  return out;
}

// Free-text notes like "Contains a sample of X by Y". Unverified: a hint only.
export function sampleHintsFromNotes(notes = '') {
  const hints = [];
  const re =
    /contains (?:an? )?(?:uncredited )?(?:samples?|interpolations?|elements?) (?:of|from)\s+([^\n]+?)(?:\.(?:\s|$)|\n|$)/gi;
  for (const m of notes.matchAll(re)) hints.push(m[1].trim());
  return hints;
}

export function createDiscogsAdapter({
  token = process.env.DISCOGS_TOKEN,
  client,
  ...clientOptions
} = {}) {
  if (!token && !client) {
    return {
      id: 'discogs',
      label: 'Discogs API',
      enabled: false,
      disabledReason:
        'Set DISCOGS_TOKEN (free personal token from discogs.com/settings/developers).',
    };
  }
  const http =
    client ??
    createPoliteClient({
      minIntervalMs: 1100, // 60 req/min authenticated
      ...clientOptions,
      headers: {
        'User-Agent': 'vibe-sample-lookup/0.1.0 +https://github.com/executiveusa/vibe-engineering',
        Authorization: `Discogs token=${token}`,
      },
    });

  async function findRelease({ artist, title }) {
    const params = new URLSearchParams({ type: 'release', track: title, per_page: '5' });
    if (artist) params.set('artist', artist);
    const data = await http.getJson(`${BASE}/database/search?${params}`);
    return data.results ?? [];
  }

  return {
    id: 'discogs',
    label: 'Discogs API',
    enabled: true,
    attribution:
      'Data provided by Discogs. This application uses Discogs’ API but is not affiliated with, sponsored or endorsed by Discogs. ‘Discogs’ is a trademark of Zink Media, LLC.',

    async searchTrack({ artist, title, limit = 5 }) {
      const results = await findRelease({ artist, title });
      return results.slice(0, limit).map((r) => ({
        source: 'discogs',
        id: String(r.id),
        title: r.title,
        artist: null,
        year: r.year ? String(r.year) : null,
        labels: r.label ?? [],
        url: `https://www.discogs.com${r.uri ?? `/release/${r.id}`}`,
        attribution: 'Data provided by Discogs',
      }));
    },

    async getRightsHolders({ artist, title, releaseId }) {
      let id = releaseId;
      if (!id) {
        const [first] = await findRelease({ artist, title });
        if (!first) return null;
        id = first.id;
      }
      const rel = await http.getJson(`${BASE}/releases/${encodeURIComponent(id)}`);
      return {
        source: 'discogs',
        releaseId: String(rel.id),
        release: rel.title,
        year: rel.year ? String(rel.year) : null,
        labels: (rel.labels ?? []).map((l) => l.name),
        ...classifyCompanies(rel.companies),
        sampleHints: sampleHintsFromNotes(rel.notes),
        url: rel.uri ?? `https://www.discogs.com/release/${rel.id}`,
        attribution: 'Data provided by Discogs',
      };
    },
  };
}
