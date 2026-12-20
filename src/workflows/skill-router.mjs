import registry from '../../skills/workflows/registry.json' with { type: 'json' };
import { getSkill } from '../skills/index.mjs';
import { runAutomaticGateChecks } from '../journey/automatic-gates.mjs';

const ALIASES = {
  '00_intake': 'INTENT', '01_vision': 'SPEC', '02_blueprint': 'PLAN',
  '03_build': 'BUILD', '04_verify': 'PROOF', '05_council': 'COUNCIL',
  '06_judge': 'JUDGE', '07_ship': 'SHIP', '08_improve': 'OPERATE',
};
const FAMILY_NAMES = {
  codex: 'openai', gpt: 'openai', openai: 'openai',
  claude: 'anthropic', anthropic: 'anthropic',
  gemini: 'google', google: 'google', deepseek: 'deepseek',
  kimi: 'moonshot', qwen: 'alibaba', grok: 'xai',
};

export function modelFamily(value) {
  const model = String(value || '').toLowerCase();
  return Object.entries(FAMILY_NAMES).find(([alias]) => model.includes(alias))?.[1] || null;
}

function normalizeStage(value) {
  const stage = String(value || '').trim();
  const canonical = stage.toUpperCase();
  return ALIASES[stage] || (registry.stages[canonical] ? canonical : null);
}

function matchScore(query, term) {
  const safe = term.replace(/[^\w\s-]/g, '\\$&');
  return new RegExp('(^|[^a-z0-9])' + safe + '([^a-z0-9]|$)', 'i').test(query)
    ? (term.includes(' ') ? 6 : 4) : 0;
}

function brief(item) {
  return { id: item.id, title: item.title, entry: item.entry, icmStages: item.stages, stepCount: item.steps.length };
}

export function listWorkflows() {
  return registry.workflows.map(brief);
}

export function getWorkflow(id) {
  return registry.workflows.find((item) => item.id === id) || null;
}

export function listSkillSources(workflowId = null) {
  const local = [...registry.localSkills, ...registry.standaloneSkills].map((item) => ({
    ...item, url: 'https://github.com/executiveusa/vibe-engineering/blob/main/' + item.path,
    notes: item.when,
  }));
  return [...local, ...registry.sources].filter((item) => !workflowId || item.workflow === workflowId);
}

export function getSkillSource(id) {
  const source = listSkillSources().find((item) => item.id === id || item.aliases?.includes(id));
  if (!source) return null;
  const blocked = ['quarantined', 'unavailable'].includes(source.status);
  return {
    ...source,
    nextRead: blocked ? null : source.path ?? source.url,
  };
}

export function routeWorkflow({ request = '', icmStage = null, workflowId = null, builderModel = null, reviewerModel = null, base = null, candidate = null, changedFiles = null } = {}) {
  if (typeof request !== 'string' || request.length > 4000) throw new TypeError('request must be text of at most 4000 characters');
  if (workflowId && !getWorkflow(workflowId)) throw new TypeError('unknown workflowId');
  if (changedFiles != null && (!Array.isArray(changedFiles) || changedFiles.length > 200 ||
    changedFiles.some((file) => typeof file !== 'string' || !file.trim() || file.length > 260))) throw new TypeError('invalid changedFiles');
  const stage = normalizeStage(icmStage);
  const query = request.trim().toLowerCase();
  const namedWorkflows = new Set(registry.localSkills
    .filter((skill) => {
      const name = skill.id.replaceAll('-', ' ');
      return name.includes(' ') && matchScore(query, name);
    })
    .map((skill) => skill.workflow));
  const ranked = registry.workflows.map((item) => ({
    item,
    score: item.terms.reduce((score, term) => score + matchScore(query, term), 0) +
      (namedWorkflows.has(item.id) ? 10 : 0) + (stage && item.stages.includes(stage) ? 2 : 0),
  })).sort((a, b) => b.score - a.score);
  const fallback = registry.stages[stage] || 'w1-intake-to-spec';
  const taskMatched = ranked[0].score > (stage ? 2 : 0);
  const selected = workflowId ? getWorkflow(workflowId) : taskMatched ? ranked[0].item : getWorkflow(fallback);
  const selection = workflowId ? 'explicit' : taskMatched ? 'task-match' : stage ? 'stage-default' : 'unmatched';
  const eligible = new Set(selected.specialists);
  const specialists = registry.sources
    .filter((source) => eligible.has(source.id) || (source.workflow === selected.id && source.status === 'canonical'))
    .sort((a, b) => matchScore(query, b.title.toLowerCase()) - matchScore(query, a.title.toLowerCase()))
    .slice(0, 3).map((source) => ({
      ...source, activation: ['quarantined', 'unavailable'].includes(source.status) ? 'blocked' : 'reference-only',
    }));
  const artifactOnly = (file) =>
    /\.(?:md|txt|pdf|png|jpe?g|webp|gif|mp[34]|wav|mov|docx|pptx)$/i.test(file) &&
    !/(?:^|[\\/])(?:\.github|\.agents|\.vibe|skills|workflows|prompts)(?:[\\/]|$)|(?:^|[\\/])(?:AGENTS|CLAUDE|CONTEXT|ICMR|SKILL|WORKFLOW)\.md$/i.test(file);
  const codeChanged = changedFiles?.some((file) => !artifactOnly(file));
  const codeReviewRequired = codeChanged === true || ['w2-build', 'w3-proof-and-review', 'w5-web-design', 'w4-ship-and-operate'].includes(selected.id);
  const closeoutState = codeReviewRequired ? 'REVIEW_REQUIRED' :
    changedFiles == null ? 'CHANGE_SCOPE_UNVERIFIED' : 'VERIFY_ARTIFACT_ONLY_SCOPE';
  const builderFamily = modelFamily(builderModel);
  const reviewerFamily = modelFamily(reviewerModel);
  const reviewerStatus = !reviewerModel ? 'PICK_REVIEW_MODEL' :
    builderFamily && reviewerFamily && builderFamily !== reviewerFamily ? 'READY_FOR_DISPATCH' : 'INDEPENDENCE_UNVERIFIED';
  const safeRef = (input, fallbackRef) => typeof input === 'string' && /^[A-Za-z0-9._/-]{1,120}$/.test(input) ? input : fallbackRef;
  const candidateSha = typeof candidate === 'string' && /^[0-9a-f]{40}$/i.test(candidate) ? candidate : null;
  const command = 'ocr review --from ' + safeRef(base, '<base>') + ' --to ' + safeRef(candidate, '<candidate>');

  return {
    registryVersion: registry.version, workflow: brief(selected), icmStage: stage, selection,
    readOrder: [...registry.icm, registry.authority, selected.entry],
    lazyLoadRule: 'Read only the selected workflow and its current step source; do not preload the full skills directory or untrusted external repositories.',
    steps: selected.steps.map((step, index) => ({
      order: index + 1, ...step, summary: getSkill(step.skill)?.summary || '',
      load: 'load only at this step',
    })),
    specialists,
    availableLocalSkills: registry.localSkills.filter((item) => item.workflow === selected.id).map((item) => ({
      id: item.id, source: item.path, when: item.when, load: 'on-demand',
    })),
    review: {
      required: true,
      closeout: { order: 'final', source: registry.review.closeout, state: closeoutState },
      codeReview: { engine: registry.review.codeEngine, required: codeReviewRequired || changedFiles == null,
        automaticGate: registry.review.automaticGate, candidateSha, command, status: 'NOT_EXECUTED' },
      independent: {
        builderModel: builderModel || null, reviewerModel: reviewerModel || null,
        state: reviewerStatus, reviewPrompt:
          'Independent reviewer: inspect the exact candidate, current ICM contract, code and tests. Evaluate security, bugs, prompt-injection handling, user journeys, accessibility where relevant, ownership, rollback and missing proof. Record concrete findings with evidence. Do not edit, approve, or judge your own work.',
      },
      judge: registry.review.judge,
    },
    next: selection === 'unmatched'
      ? 'No workflow matched the task. Supply a more specific task, a stage, or an exact skill ID before loading a workflow.'
      : 'Run the current step, keep the evidence, and use the shared review closeout in the approved workspace. This response has not executed any review.',
  };
}

export async function dispatchIndependentReview(packet, adapter) {
  if (!packet?.review?.independent) throw new TypeError('review packet required');
  if (packet.review.independent.state !== 'READY_FOR_DISPATCH' ||
      !modelFamily(packet.review.independent.builderModel) ||
      !modelFamily(packet.review.independent.reviewerModel) ||
      modelFamily(packet.review.independent.builderModel) === modelFamily(packet.review.independent.reviewerModel)) {
    return { status: 'HOLD', reason: 'REVIEWER_INDEPENDENCE_REQUIRED' };
  }
  if (packet.review.codeReview.required && !packet.review.codeReview.candidateSha) {
    return { status: 'HOLD', reason: 'EXACT_CANDIDATE_REQUIRED' };
  }
  if (typeof adapter !== 'function') {
    return { status: 'PENDING_ADAPTER', reason: 'Connect an authorized Hermes/agent runtime. No subagent was contacted.' };
  }
  const result = await adapter({
    role: 'independent-reviewer',
    reviewerModel: packet.review.independent.reviewerModel,
    workflow: packet.workflow.id,
    instructions: packet.review.independent.reviewPrompt,
    codeReview: packet.review.codeReview,
  });
  return { status: 'DISPATCH_REQUESTED', result, verdict: 'HOLD', note: 'A reviewer receipt tied to the candidate is still required.' };
}


/**
 * Authorized local/orchestrator entry: actually run the repository's existing
 * OCR gate, then request independent review. Never call from a public route.
 * Dispatch/CI success is not a Council receipt or Judge verdict.
 */
export async function runCompletionReview({
  root = process.cwd(), candidate = null, builderModel = null,
  reviewerModel = null, dispatchAdapter = null, commandRunner = undefined,
} = {}) {
  if (typeof candidate !== 'string' || !/^[0-9a-f]{40}$/i.test(candidate)) {
    return { status: 'HOLD', reason: 'EXACT_CANDIDATE_REQUIRED' };
  }
  const packet = routeWorkflow({
    workflowId: 'w3-proof-and-review', request: 'Review exact completed code candidate',
    candidate, builderModel, reviewerModel,
  });
  const automatic = await runAutomaticGateChecks({
    root, stageId: '05-review', candidate, ...(commandRunner ? { commandRunner } : {}),
  });
  if (!automatic.gateResults['open-code-review-pass']) {
    return { status: 'HOLD', reason: 'OPEN_CODE_REVIEW_FAILED',
      codeReview: automatic.diagnostics['open-code-review-pass'], evidence: automatic.evidence };
  }
  const delegated = await dispatchIndependentReview(packet, dispatchAdapter);
  return {
    status: delegated.status === 'DISPATCH_REQUESTED' ? 'PENDING_INDEPENDENT_RECEIPT' : 'HOLD',
    codeReview: automatic.diagnostics['open-code-review-pass'],
    evidence: automatic.evidence,
    delegated,
    judge: 'HOLD',
    note: 'ICM Council evidence, final project-review and owner/Judge decision remain required.',
  };
}
