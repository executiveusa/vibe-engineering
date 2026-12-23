// Rehearses the fixture lifecycle with a synthetic reviewer distinct from the synthetic builder.
import { buildGrowthFixture } from './fixture.mjs';
import { makeInput, scoped } from './synthetic-example.mjs';
const input = makeInput();
const draft = buildGrowthFixture(input);
const reviewed = buildGrowthFixture({
  ...input,
  review: scoped({
    actorId: 'review-a', taskId: input.task.taskId, runId: input.task.runId,
    digest: draft.digest, decision: 'accept_fixture'
  })
});
console.log(JSON.stringify({ draft, reviewed }, null, 2));
