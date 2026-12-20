// Vibe announces the policy without discovering or running host executables.
export function tokenEfficiencyStatus({ env = process.env } = {}) {
  return { state: env.VIBE_TOKEN_EFFICIENCY === 'off' ? 'disabled' : 'manual-host-check' };
}

export function announceTokenEfficiency() {
  const { state } = tokenEfficiencyStatus();
  if (state === "disabled") return;
  console.error(`Vibe token efficiency: ${state} (no external tool was started).`);
}
