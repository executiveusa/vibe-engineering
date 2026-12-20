// MusicBrainz adapter. Core data (recordings, artists, relationships) is CC0.
// API rules: a User-Agent that identifies the app and a contact, about one
// request per second per IP. https://musicbrainz.org/doc/MusicBrainz_API
import { createPoliteClient } from '../lib/http.mjs';

const BASE = 'https://musicbrainz.org/ws/2';
const SITE = 'https://musicbrainz.org';

export function artistName(credit = []) {
  return (
    credit
      .map((c) => `${c.name}${c.joinphrase ?? ''}`)
      .join('')
      .trim() || null
  );
}

function luceneEscape(value) {
  return String(value).replace(/([+\-!(){}[\]^"~*?:\\/]|&&|\|\|)/g, '\\$1');
}

export function toTrack(rec) {
  return {
    source: 'musicbrainz',
    id: rec.id,
    title: rec.title,
    artist: artistName(rec['artist-credit']),
    year: rec['first-release-date']?.slice(0, 4) || null,
    disambiguation: rec.disambiguation || null,
    isrcs: rec.isrcs ?? [],
    score: rec.score ?? null,
    url: `${SITE}/recording/${rec.id}`,
  };
}

// MusicBrainz "samples material" relations. direction "forward" means the
// looked-up recording samples the target; "backward" means the target samples it.
export function parseSampleRelations(rec) {
  const samples = [];
  const sampledBy = [];
  for (const rel of rec.relations ?? []) {
    if (!/sample/i.test(rel.type ?? '')) continue;
    const kind = rel['target-type'];
    const target = rel[kind];
    if (!target || (kind !== 'recording' && kind !== 'release')) continue;
    const entry = {
      source: 'musicbrainz',
      confidence: 'documented',
      relation: rel.type,
      targetType: kind,
      track: {
        id: target.id,
        title: target.title,
        artist: artistName(target['artist-credit']),
        url: `${SITE}/${kind}/${target.id}`,
      },
      attributes: rel.attributes ?? [],
    };
    (rel.direction === 'backward' ? sampledBy : samples).push(entry);
  }
  return { samples, sampledBy };
}

export function createMusicBrainzAdapter({
  contact = process.env.SAMPLE_LOOKUP_CONTACT || 'https://github.com/executiveusa/vibe-engineering',
  client,
  ...clientOptions
} = {}) {
  const http =
    client ??
    createPoliteClient({
      ...clientOptions,
      headers: {
        'User-Agent': `vibe-sample-lookup/0.1.0 ( ${contact} )`,
        Accept: 'application/json',
      },
    });

  return {
    id: 'musicbrainz',
    label: 'MusicBrainz (CC0 core data)',
    enabled: true,
    attribution: 'Metadata from MusicBrainz (musicbrainz.org), CC0.',

    async searchTrack({ artist, title, limit = 5 }) {
      const parts = [`recording:"${luceneEscape(title)}"`];
      if (artist) parts.push(`artist:"${luceneEscape(artist)}"`);
      const q = encodeURIComponent(parts.join(' AND '));
      const data = await http.getJson(
        `${BASE}/recording?query=${q}&limit=${Math.min(limit, 25)}&fmt=json`,
      );
      return (data.recordings ?? []).map(toTrack);
    },

    async getSampleRelations({ id }) {
      const data = await http.getJson(
        `${BASE}/recording/${encodeURIComponent(id)}?inc=recording-rels+release-rels+artist-credits+isrcs&fmt=json`,
      );
      return { track: toTrack(data), ...parseSampleRelations(data) };
    },
  };
}
