import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { getSkillSource, routeWorkflow, listWorkflows } from '../src/workflows/skill-router.mjs';
import { checkPlan } from '../skills/video/cinematic-video-studio/recipes/anime-studio/scripts/check-plan.mjs';

const root = 'skills/video/cinematic-video-studio/recipes/anime-studio';
const read = (file) => readFileSync(root + '/' + file, 'utf8');
const manifest = JSON.parse(read('sources.json'));
const plan = JSON.parse(read('examples/short-plan.json'));

test('one anime recipe discoverable through existing W8 route, not a tenth workflow', () => {
  const route = routeWorkflow({
    request: 'Create an original anime studio short',
    icmStage: 'SPEC',
  });
  assert.equal(route.workflow.id, 'w8-media-gen');
  assert.equal(route.availableLocalSkills.filter((x) => x.id === 'anime-studio').length, 1);
  assert.equal(getSkillSource('anime-studio').nextRead, root + '/SKILL.md');
  assert.equal(listWorkflows().length, 9);
  for (const name of ['board', 'look', 'motion', 'finish', 'proof'])
    assert.ok(existsSync(root + '/stages/' + name + '.md'));
});

test('all twelve official upstream references pinned, not installed or licensed by assertion', () => {
  const expected = [
    'wonderunit/storyboarder',
    'tencent-ailab/IP-Adapter',
    'Comfy-Org/ComfyUI',
    'Doubiiu/ToonCrafter',
    'lllyasviel/FramePack',
    'hzwer/Practical-RIFE',
    'opentoonz/opentoonz',
    'SkyTNT/anime-segmentation',
    'robbyant-research/AniDoc',
    'NatronGitHub/Natron',
    'nagadomi/waifu2x',
    'Lightricks/LTX-Video',
  ];
  assert.deepEqual(
    manifest.sources.map((x) => x.repo),
    expected,
  );
  for (const source of manifest.sources) {
    assert.match(source.commit, /^[a-f0-9]{40}$/);
    assert.equal(source.url, 'https://github.com/' + source.repo);
    assert.equal(source.status, 'reference-only');
    assert.ok(source.rightsGate);
  }
  assert.match(manifest.reference.url, /de1lymoon\/status\/2137302400721379668$/);
  assert.match(manifest.reference.inspection, /403/);
});

test('30-second planning fixture covers 720 exact frames; never self-approves proof', () => {
  const result = checkPlan(plan);
  assert.equal(result.status, 'PLAN_VALID');
  assert.equal(result.frames, 720);
  assert.equal(result.gate, 'HOLD');
  assert.equal(
    checkPlan({ ...plan, referenceStatus: 'inspected', rightsStatus: 'cleared' }).gate,
    'HOLD',
  );
});

test('refuses budget, gaps, overlaps, duplicate ids, bad continuity or unknown methods', () => {
  const mutations = [
    (p) => (p.budgetUsd = 1),
    (p) => p.shots[1].start++,
    (p) => p.shots[1].start--,
    (p) => (p.shots[1].id = p.shots[0].id),
    (p) => (p.shots[1].continuity = ''),
    (p) => (p.shots[1].method = 'auto-remote'),
    (p) => p.shots[5].end--,
  ];
  for (const mutate of mutations) {
    const candidate = structuredClone(plan);
    mutate(candidate);
    assert.equal(checkPlan(candidate).status, 'INVALID');
  }
});
