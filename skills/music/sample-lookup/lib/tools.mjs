// MCP tool definitions and handlers. Adapters are injected, so the same tools
// run against live APIs, a licensed WhoSampled feed, or test fixtures.
import { USES, HOW, checklistForTrack, buildChecklist } from './rights.mjs';

const trackRef = {
  type: 'object',
  properties: {
    artist: { type: 'string' },
    title: { type: 'string' },
    source: { type: 'string', description: 'Adapter id the id belongs to, default musicbrainz.' },
    id: { type: 'string', description: 'Source id, for example a MusicBrainz recording MBID.' },
  },
};

export const TOOL_DEFS = [
  {
    name: 'search_track',
    description:
      'Find a track by title and optional artist across enabled sources (MusicBrainz, Discogs, licensed WhoSampled). Returns ids to use with get_samples.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        artist: { type: 'string' },
        limit: { type: 'integer', minimum: 1, maximum: 25 },
      },
      required: ['title'],
    },
  },
  {
    name: 'get_samples',
    description:
      'List what a track samples and what samples it, from documented sample relationships. Give an id from search_track, or artist and title (the best match is used and reported).',
    inputSchema: trackRef,
  },
  {
    name: 'rights_checklist',
    description:
      'Build a clearance checklist for tracks in a DJ mix or a new sample-based track. Flags each track and upstream sample that needs clearance, with likely master and publishing owners where credits exist. Not legal advice.',
    inputSchema: {
      type: 'object',
      properties: {
        use: { type: 'string', enum: Object.keys(USES) },
        tracks: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              ...trackRef.properties,
              how: { type: 'string', enum: Object.keys(HOW) },
              owned: { type: 'boolean', description: 'Your own original work.' },
              license: { type: 'string', description: 'Short note of a license you already hold.' },
            },
            required: ['title'],
          },
          minItems: 1,
          maxItems: 50,
        },
      },
      required: ['tracks'],
    },
  },
  {
    name: 'list_sources',
    description:
      'Show which data sources are enabled, why any are off, and the attribution each requires.',
    inputSchema: { type: 'object', properties: {} },
  },
];

export function createToolHandlers(adapters) {
  const enabled = () => adapters.filter((a) => a.enabled);
  const byId = (id) => enabled().find((a) => a.id === id);
  const relationSources = () => enabled().filter((a) => a.getSampleRelations);

  async function resolve({ source = 'musicbrainz', id, artist, title }) {
    if (id && byId(source)?.getSampleRelations) return { source, id };
    if (!title) throw new Error('Give an id, or a title (and ideally an artist).');
    const errors = [];
    const tried = new Set();
    for (const a of [byId(source), ...relationSources()].filter(Boolean)) {
      if (tried.has(a.id) || !a.searchTrack || !a.getSampleRelations) continue;
      tried.add(a.id);
      try {
        const [best] = await a.searchTrack({ artist, title, limit: 1 });
        if (best) return { source: a.id, id: best.id };
      } catch (e) {
        errors.push(`${a.id}: ${e.message}`);
      }
    }
    if (errors.length) throw new Error(`Search failed: ${errors.join('; ')}`);
    return null;
  }

  async function samplesFor(ref) {
    const hit = await resolve(ref);
    if (!hit) return null;
    const adapter = byId(hit.source);
    if (!adapter?.getSampleRelations)
      throw new Error(`Source "${hit.source}" is not enabled for sample lookups.`);
    return { ...(await adapter.getSampleRelations({ id: hit.id })), source: hit.source };
  }

  return {
    async search_track({ title, artist, limit = 5 }) {
      const results = [];
      const errors = [];
      for (const a of enabled().filter((x) => x.searchTrack)) {
        try {
          results.push(...(await a.searchTrack({ title, artist, limit })));
        } catch (e) {
          errors.push({ source: a.id, error: e.message });
        }
      }
      return { results, errors };
    },

    async get_samples(args) {
      const found = await samplesFor(args);
      if (!found) return { found: false, note: 'No match. Try search_track and pass an id.' };
      return {
        found: true,
        track: found.track,
        samples: found.samples,
        sampledBy: found.sampledBy,
        coverage:
          'Only documented relationships are listed. No result does not mean a track has no samples.',
        attribution: byId(found.source)?.attribution ?? null,
      };
    },

    async rights_checklist({ tracks, use = 'free_mixtape' }) {
      const rightsSource = enabled().find((a) => a.getRightsHolders);
      const results = [];
      for (const t of tracks) {
        const found = {};
        const notes = [];
        if (!t.owned) {
          try {
            const s = await samplesFor(t);
            if (s) Object.assign(found, { track: s.track, samples: s.samples });
          } catch (e) {
            notes.push(`Sample lookup failed: ${e.message}`);
          }
          if (rightsSource) {
            try {
              found.rights = await rightsSource.getRightsHolders({
                artist: t.artist,
                title: t.title,
                releaseId: t.id && t.source === rightsSource.id ? t.id : undefined,
              });
            } catch (e) {
              notes.push(`Owner lookup failed: ${e.message}`);
            }
          } else {
            notes.push(
              'No owner source enabled. Set DISCOGS_TOKEN to pull label and publisher credits.',
            );
          }
        }
        results.push({ ...checklistForTrack(t, found, use), notes });
      }
      return buildChecklist(results, use);
    },

    async list_sources() {
      return adapters.map((a) => ({
        id: a.id,
        label: a.label,
        enabled: a.enabled,
        reason: a.disabledReason ?? null,
        attribution: a.attribution ?? null,
      }));
    },
  };
}
