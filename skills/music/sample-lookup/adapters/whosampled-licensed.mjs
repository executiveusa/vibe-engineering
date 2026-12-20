// WhoSampled slot. WhoSampled's Terms and Conditions (whosampled.com/terms/)
// forbid robots, spiders, scraping and data mining without their prior express
// written permission, and forbid feeding their content into AI systems. There
// is no public API. So this adapter makes no network calls of its own: it is
// disabled until a licensed client is passed in, for example a feed or API key
// that WhoSampled grants in writing.
//
// A licensed client must implement:
//   searchTrack({ artist, title, limit }) -> Track[]
//   getSampleRelations({ id }) -> { track, samples: Relation[], sampledBy: Relation[] }
// and carry `license`, a short note of the written permission it relies on.

export function createWhoSampledLicensedAdapter({ client } = {}) {
  if (!client) {
    return {
      id: 'whosampled',
      label: 'WhoSampled (licensed access only)',
      enabled: false,
      disabledReason:
        'WhoSampled terms forbid scraping and AI use without written permission. Pass a licensed client once WhoSampled grants access.',
    };
  }
  if (!client.license)
    throw new Error(
      'WhoSampled client must state the written license it relies on (client.license).',
    );
  return {
    id: 'whosampled',
    label: 'WhoSampled (licensed)',
    enabled: true,
    attribution: `WhoSampled data used under: ${client.license}`,
    searchTrack: (args) => client.searchTrack(args),
    getSampleRelations: (args) => client.getSampleRelations(args),
  };
}
