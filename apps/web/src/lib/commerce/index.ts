import "server-only";

import { parseCommerceConfig, type CommerceEnvironment } from "./config.ts";
import { MedusaCommerceStoreAdapter, MockCommerceStoreAdapter } from "./store-adapter.ts";

export { commerceIsEnabled, parseCommerceConfig } from "./config.ts";
export * from "./types.ts";

export function getCommerceStoreAdapter(environment: CommerceEnvironment = process.env) {
  const config = parseCommerceConfig(environment);

  if (!config.enabled) {
    return null;
  }

  return config.mode === "mock"
    ? new MockCommerceStoreAdapter()
    : new MedusaCommerceStoreAdapter({
        backendUrl: config.backendUrl,
        policy: config.policy,
        publishableKey: config.publishableKey,
      });
}
