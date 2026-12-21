import { execFileSync } from 'node:child_process';
import test from 'node:test';

// Hosted Verify is read-only: all fixture commits and transport checks are local.
test('static preview lane archives only the approved Git tree and accepts only its preview host', () => {
  execFileSync('python3', ['-B', 'factory/operations/preview/test_static_preview.py'], {
    stdio: 'pipe',
  });
});
