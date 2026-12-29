import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const methods = new Set(['code-2d', 'keyframes', 'image-to-video', 'hand-drawn']);
const isText = (value) => typeof value === 'string' && value.trim().length > 0;

export function checkPlan(plan) {
  const errors = [];
  const check = (ok, message) => {
    if (!ok) errors.push(message);
  };
  check(plan?.schema === 1, 'schema must be 1');
  check(isText(plan?.title), 'title is required');
  check(Number.isSafeInteger(plan?.fps) && plan.fps >= 1 && plan.fps <= 120, 'invalid fps');
  check(
    Number.isSafeInteger(plan?.durationSeconds) &&
      plan.durationSeconds > 0 &&
      plan.durationSeconds <= 600,
    'invalid duration',
  );
  for (const field of ['width', 'height'])
    check(
      Number.isSafeInteger(plan?.[field]) &&
        plan[field] > 0 &&
        plan[field] <= 8192 &&
        plan[field] % 2 === 0,
      `invalid ${field}`,
    );
  check(plan?.budgetUsd === 0, 'this local plan fixture requires zero new spend');
  check(['unverified', 'inspected'].includes(plan?.referenceStatus), 'reference status required');
  check(['pending', 'cleared'].includes(plan?.rightsStatus), 'rights status required');
  const shots = plan?.shots;
  check(Array.isArray(shots) && shots.length > 0 && shots.length <= 200, 'invalid shots');
  const ids = new Set();
  let cursor = 0;
  if (Array.isArray(shots))
    for (const shot of shots) {
      check(
        /^S[0-9]{2,4}$/.test(shot?.id ?? '') && !ids.has(shot?.id),
        'invalid or duplicate shot ID',
      );
      ids.add(shot?.id);
      check(
        Number.isSafeInteger(shot?.start) && shot.start === cursor,
        'gap, overlap or invalid start',
      );
      check(Number.isSafeInteger(shot?.end) && shot.end > (shot?.start ?? Infinity), 'invalid end');
      for (const field of ['action', 'camera', 'continuity'])
        check(isText(shot?.[field]), `shot ${shot?.id} missing ${field}`);
      check(methods.has(shot?.method), 'unknown shot method');
      cursor = shot?.end;
    }
  check(cursor === plan?.fps * plan?.durationSeconds, 'frame total mismatch');
  return {
    status: errors.length ? 'INVALID' : 'PLAN_VALID',
    errors,
    frames: errors.length ? null : cursor,
    gate: 'HOLD',
    reason:
      'Plan structure only; requires rights, authority, actual runtime, rendered evidence, direct reference comparison and independent review.',
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const result = checkPlan(JSON.parse(readFileSync(process.argv[2], 'utf8')));
    console.log(JSON.stringify(result, null, 2));
    if (result.status === 'INVALID') process.exitCode = 1;
  } catch {
    console.error('Invalid or unreadable JSON plan.');
    process.exitCode = 1;
  }
}
