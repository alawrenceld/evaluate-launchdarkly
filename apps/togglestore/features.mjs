// Wired to LaunchDarkly (dry run, 2026-12-17). Original exercise stub: see git history.
// Flags: release-new-checkout (boolean) -> checkoutVersion; store-banner (string) -> banner.
import { init } from '@launchdarkly/node-server-sdk';
import { sdkKey } from '../../scripts/lib/state.mjs';

let clientPromise;

function getClient() {
  if (!clientPromise) {
    const ld = init(sdkKey());
    clientPromise = ld.waitForInitialization({ timeout: 10 }).then(() => ld);
  }
  return clientPromise;
}

export async function getFeatures(userKey) {
  const ld = await getClient();
  const context = { kind: 'user', key: userKey || 'anonymous' };
  const [useV2, banner] = await Promise.all([
    ld.variation('release-new-checkout', context, false),
    ld.variation('store-banner', context, 'none'),
  ]);
  return { checkoutVersion: useV2 ? 'v2' : 'v1', banner };
}

export async function closeFeatures() {
  if (clientPromise) {
    const ld = await clientPromise;
    await ld.flush();
    ld.close();
  }
}
