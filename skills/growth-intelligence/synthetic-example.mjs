// Synthetic demonstration only. No real clients, accounts, dollars or events.
const tenantId = 'studio-a', clientId = 'fixture-client';
export const scoped = (object) => ({ tenantId, clientId, ...object });
export function makeInput() {
  return {
    mode: 'fixture',
    principal: scoped({ actorId: 'worker-a', sandboxId: 'sandbox-a', role: 'worker' }),
    membership: [scoped({ actorId: 'worker-a', role: 'worker', sandboxId: 'sandbox-a' }), scoped({ actorId: 'review-a', role: 'reviewer' })],
    task: scoped({ taskId: 'task-001', runId: 'run-001', beadId: 'fixture-001', sandboxId: 'sandbox-a', observedAt: '2026-12-22T12:00:00.000Z', budgetCents: 0 }),
    account: scoped({ domain: 'painter.example', lifecycle: 'prospect', optedOut: false }),
    signals: [scoped({ id: 's1', source: 'fixture website check', observedAt: '2026-12-21T12:00:00.000Z', statement: 'The synthetic quote form is absent.' })],
    approvedClaims: [scoped({ id: 'c1', statement: 'A quote request can be recorded.' })],
    destination: 'https://example.test/quote',
    angles: [
      { id: 'angle-1', journeyStage: 'discovery', title: 'Why quoting barriers lose opportunities', signalId: 's1', claimId: 'c1' },
      { id: 'angle-2', journeyStage: 'consideration', title: 'See how a quote request is recorded', signalId: 's1', claimId: 'c1' },
      { id: 'angle-3', journeyStage: 'decision', title: 'Request a quote', signalId: 's1', claimId: 'c1' },
    ],
    campaignBudget: { platform: 'meta', campaignId: 'camp-1', mode: 'campaign_budget', hypotheticalCeilingCents: 50000, optimizationEvent: 'qualified_lead', autoIncrease: false },
    googleSearch: { campaignId: 'google-camp-1', aiMaxEnabledAt: '2026-12-01T12:00:00.000Z', optimizationEvent: 'qualified_lead', intentCutoff: 3 },
    policy: { graceDays: 14, targetCacCents: 10000, maxMetricAgeHours: 24, minImpressions: 1000, maxPauseProposals: 2, maxNegativeProposals: 2, protectedTerms: ['brand x', 'painting estimate'], currency: 'USD' },
    ads: [
      scoped({ id: 'ad-1', campaignId: 'camp-1', creativeId: 'creative-a', angleId: 'angle-1', conversionEvent:'qualified_lead', currency:'USD', attributionSettled:true, startAt: '2026-12-01T12:00:00.000Z', observedAt: '2026-12-22T11:00:00.000Z', impressions: 2000, spendCents: 21000, conversions: 0, status: 'active' }),
      scoped({ id: 'ad-2', campaignId: 'camp-1', creativeId: 'creative-b', angleId: 'angle-2', conversionEvent:'qualified_lead', currency:'USD', attributionSettled:true, startAt: '2026-12-01T12:00:00.000Z', observedAt: '2026-12-22T11:00:00.000Z', impressions: 2000, spendCents: 21000, conversions: 1, status: 'active' }),
    ],
    searchTerms: [
      scoped({ campaignId: 'google-camp-1', term: 'free wall palette', classification: 'irrelevant', intentScore: 1, observedAt: '2026-12-22T11:00:00.000Z', impressions: 10, conversions: 0, rationale: 'Fixture unrelated to paid painting' }),
      scoped({ campaignId: 'google-camp-1', term: 'brand x', classification: 'irrelevant', intentScore: 1, observedAt: '2026-12-22T11:00:00.000Z', impressions: 10, conversions: 0, rationale: 'Fixture conflicting classification' }),
    ],
    events: [
      scoped({ id: 'ev-1', kind: 'qualified_lead', leadId: 'lead-1', dealId: null, paymentId: null, angleId: 'angle-2', amountCents: 0, currency: 'USD', observedAt: '2026-12-19T12:00:00.000Z' }),
      scoped({ id: 'ev-2', kind: 'accepted_deal', leadId: 'lead-1', dealId: 'deal-1', paymentId: null, angleId: 'angle-2', amountCents: 0, currency: 'USD', observedAt: '2026-12-20T12:00:00.000Z' }),
      scoped({ id: 'ev-3', kind: 'settled_payment', leadId: 'lead-1', dealId: 'deal-1', paymentId: 'pay-1', angleId: 'angle-2', amountCents: 50000, currency: 'USD', observedAt: '2026-12-21T12:00:00.000Z' }),
    ],
  };
}
