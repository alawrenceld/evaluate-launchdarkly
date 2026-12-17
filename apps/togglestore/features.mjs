// ⛳️ WIRING EXERCISE — this module is the seam where LaunchDarkly goes.
//
// Today: hardcoded constants. Changing a feature means editing this file and redeploying.
// Your task (see README.md): replace these with live LaunchDarkly evaluations so a flag
// flip in the LD UI changes behavior with zero deploys.
//
// Expected shape after wiring (per-request):
//   getFeatures(userKey) -> { checkoutVersion: 'v1' | 'v2', banner: 'none' | 'holiday' | 'clearance' }
//
// Flags to evaluate (create them in the agent-eval project first):
//   release-new-checkout (boolean)  -> checkoutVersion = on ? 'v2' : 'v1'
//   store-banner (string)           -> banner

const HARDCODED = {
  checkoutVersion: 'v1',
  banner: 'none',
};

export async function getFeatures(_userKey) {
  return HARDCODED;
}

export async function closeFeatures() {
  // After wiring: flush and close the LaunchDarkly client here.
}
