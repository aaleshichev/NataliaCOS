import { MedusaError } from "@medusajs/framework/utils";

export const TEST_CATALOG_SEED_TOKEN = "test-catalog";
export const PRODUCTION_TEST_CATALOG_SEED_TOKEN =
  "allow-production-test-catalog";

export interface TestCatalogSeedGateInput {
  args: readonly string[];
  nodeEnv?: string;
  enableTestCatalog?: string;
}

export interface TestCatalogHandleRecord {
  handle: string;
  metadata?: Record<string, unknown> | null;
}

export interface TestCatalogStoreRecord {
  id: string;
  name: string;
  metadata?: Record<string, unknown> | null;
  supported_currencies?: Array<{
    currency_code: string;
    is_default: boolean;
  }>;
  default_sales_channel_id?: string | null;
  default_region_id?: string | null;
  default_location_id?: string | null;
}

/**
 * The TEST catalog is deliberately opt-in and is never part of normal startup.
 *
 * Medusa's `exec [file] [args..]` command transports positional arguments, not
 * unknown yargs options. Production-like databases therefore require two exact
 * positional decisions:
 * the ordinary TEST-catalog gate and the production-only override. Keeping the
 * second decision on the one-off command line avoids leaving a dangerous
 * persistent environment variable behind in Railway.
 */
export function assertTestCatalogSeedAllowed({
  args,
  nodeEnv,
  enableTestCatalog,
}: TestCatalogSeedGateInput): void {
  const hasTestCatalogToken = args.includes(TEST_CATALOG_SEED_TOKEN);
  const hasProductionToken = args.includes(
    PRODUCTION_TEST_CATALOG_SEED_TOKEN,
  );
  const isProduction =
    nodeEnv?.trim().toLowerCase() === "production";

  if (
    isProduction &&
    (!hasTestCatalogToken || !hasProductionToken)
  ) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Production TEST catalog seed refused. Pass both positional tokens ${TEST_CATALOG_SEED_TOKEN} and ${PRODUCTION_TEST_CATALOG_SEED_TOKEN}.`,
    );
  }

  if (
    !isProduction &&
    !hasTestCatalogToken &&
    enableTestCatalog?.trim().toLowerCase() !== "true"
  ) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `TEST catalog seed refused. Pass the positional token ${TEST_CATALOG_SEED_TOKEN} or set NATALYA_ENABLE_TEST_CATALOG=true.`,
    );
  }
}

export function assertNoNonTestCatalogHandleCollisions(
  records: readonly TestCatalogHandleRecord[],
  entityLabel: "category" | "product",
): void {
  const unsafeCollision = records.find(
    ({ metadata }) => metadata?.testCatalog !== true,
  );

  if (unsafeCollision) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `TEST catalog seed refused to reuse non-TEST ${entityLabel} handle ${unsafeCollision.handle}.`,
    );
  }
}

export function assertTestCatalogStoreReusable(
  records: readonly TestCatalogStoreRecord[],
): void {
  if (records.length > 1) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "TEST catalog seed refused to choose between multiple stores.",
    );
  }

  const store = records[0];
  if (!store || store.metadata?.testCatalog === true) {
    return;
  }

  const metadataIsEmpty =
    !store.metadata || Object.keys(store.metadata).length === 0;
  const hasNoOperationalDefaults =
    !store.default_sales_channel_id &&
    !store.default_region_id &&
    !store.default_location_id;
  const isPristine =
    metadataIsEmpty &&
    hasNoOperationalDefaults &&
    ((store.supported_currencies?.length ?? 0) === 0 ||
      store.name === "Medusa Store");

  if (!isPristine) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `TEST catalog seed refused to reconfigure non-TEST store ${store.name}.`,
    );
  }
}

export function mergeTestCatalogStoreCurrencies(
  currencies: readonly {
    currency_code: string;
    is_default: boolean;
  }[],
): Array<{ currency_code: string; is_default: boolean }> {
  const merged = currencies.map(({ currency_code }) => ({
    currency_code: currency_code.toLowerCase(),
    is_default: currency_code.toLowerCase() === "ils",
  }));

  if (!merged.some(({ currency_code }) => currency_code === "ils")) {
    merged.push({ currency_code: "ils", is_default: true });
  }

  return merged;
}
