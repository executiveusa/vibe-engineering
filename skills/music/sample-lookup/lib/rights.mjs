// Rights checklist for DJ mixes and sample-based tracks. It flags what needs
// clearance; it does not grant or decide rights, and it is not legal advice.

export const USES = {
  free_mixtape: {
    label: 'Free mixtape (download or stream)',
    note: 'Giving a mix away for free does not remove the need for licenses. Copying or streaming each track needs permission for the recording (master) and the song (composition) unless a platform license covers it.',
  },
  online_dj_mix: {
    label: 'DJ mix on a streaming platform',
    note: 'Some platforms hold licenses that cover DJ mixes in some countries. Check the platform’s current terms for your country; rights owners can still claim, mute or block a mix.',
  },
  live_set: {
    label: 'Live set at a venue',
    note: 'Public performance of the songs is usually covered by the venue’s performing-rights licenses (ASCAP, BMI, SESAC, GMR in the US). Use legally bought or licensed files. Recording and posting the set is a separate use that needs its own clearance.',
  },
  commercial_release: {
    label: 'Commercial release (sold or monetized)',
    note: 'Every recording and every song in it needs written clearance before release, including each sample.',
  },
};

export const HOW = {
  play_full: 'played as a full track in the mix',
  sample_in_new_track: 'sampled into a new track you make',
};

function ownersLine(list) {
  return list?.length ? list.join(', ') : null;
}

export function checklistForTrack(input, found = {}, use = 'free_mixtape') {
  const how = input.how ?? 'play_full';
  const rights = found.rights ?? null;
  const samples = found.samples ?? [];
  const items = [];

  if (input.owned) {
    items.push({
      item: 'Recording and song',
      status: 'clear',
      detail: 'Marked as your own work or fully owned.',
    });
  } else if (input.license) {
    items.push({
      item: 'Recording and song',
      status: 'clear',
      detail: `License on file: ${input.license}. Check it covers "${USES[use]?.label ?? use}".`,
    });
  } else {
    const masters = ownersLine(rights?.masterOwners) ?? ownersLine(rights?.labels);
    const publishers = ownersLine(rights?.publishers);
    const coveredByVenue = use === 'live_set' && how === 'play_full';
    items.push({
      item: 'Master (sound recording)',
      status: coveredByVenue ? 'check' : 'needs_clearance',
      owner: masters,
      detail: masters
        ? `Likely owner or label from release credits: ${masters}. Confirm the current owner; catalogs get sold.`
        : 'Owner unknown. Look up the (P) line on the release or ask the label.',
    });
    items.push({
      item: 'Composition (song and lyrics)',
      status: coveredByVenue ? 'check' : 'needs_clearance',
      owner: publishers,
      detail: publishers
        ? `Publisher from release credits: ${publishers}. Confirm shares in the PRO and MLC repertoire databases.`
        : 'Publisher unknown. Search the ASCAP, BMI and MLC repertoire databases.',
    });
  }

  for (const s of samples) {
    const name = [s.track?.artist, s.track?.title].filter(Boolean).join(' – ') || s.track?.id;
    items.push({
      item: `Upstream sample: ${name}`,
      status: how === 'sample_in_new_track' ? 'needs_clearance' : 'info',
      detail:
        how === 'sample_in_new_track'
          ? 'If your new track also uses this part, you need this recording’s master and publishing owners too.'
          : 'Cleared by the original release for that release only. If you lift this part directly, or the track is an unofficial remix, clear it separately.',
      source: s.source,
      url: s.track?.url,
    });
  }

  const flags = items.map((i) => i.status);
  const status = flags.includes('needs_clearance')
    ? 'needs_clearance'
    : flags.includes('check')
      ? 'check'
      : 'clear';
  const unofficial = /remix|bootleg|edit|blend|mashup/i.test(
    `${found.track?.disambiguation ?? ''} ${input.title ?? ''}`,
  );

  return {
    track: {
      artist: input.artist ?? found.track?.artist ?? null,
      title: input.title ?? found.track?.title ?? null,
      how: HOW[how] ?? how,
      matched: found.track ?? null,
    },
    status,
    risk:
      unofficial && !input.owned && !input.license
        ? 'high: looks like a remix, edit or bootleg, which often has uncleared parts'
        : null,
    items,
    sources: [found.track?.url, rights?.url].filter(Boolean),
  };
}

export function buildChecklist(results, use = 'free_mixtape') {
  const counts = { clear: 0, check: 0, needs_clearance: 0 };
  for (const r of results) counts[r.status] += 1;
  return {
    use: USES[use]?.label ?? use,
    useNote: USES[use]?.note ?? null,
    summary: `${results.length} tracks: ${counts.needs_clearance} need clearance, ${counts.check} to check, ${counts.clear} clear.`,
    tracks: results,
    disclaimer:
      'Research aid, not legal advice. Metadata can be wrong or out of date; confirm owners before you rely on it.',
  };
}
