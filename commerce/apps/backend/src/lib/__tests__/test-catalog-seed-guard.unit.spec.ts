import {
  assertNoNonTestCatalogHandleCollisions,
  assertTestCatalogStoreReusable,
  assertTestCatalogSeedAllowed,
  mergeTestCatalogStoreCurrencies,
  PRODUCTION_TEST_CATALOG_SEED_TOKEN,
  TEST_CATALOG_SEED_TOKEN,
} from "../test-catalog-seed-guard";

describe("TEST catalog seed gate", () => {
  it("fails closed without an explicit TEST opt-in", () => {
    expect(() =>
      assertTestCatalogSeedAllowed({
        args: [],
        nodeEnv: "development",
      }),
    ).toThrow("TEST catalog seed refused");
  });

  it("accepts either the explicit CLI flag or the exact environment opt-in", () => {
    expect(() =>
      assertTestCatalogSeedAllowed({
        args: [TEST_CATALOG_SEED_TOKEN],
        nodeEnv: "development",
      }),
    ).not.toThrow();

    expect(() =>
      assertTestCatalogSeedAllowed({
        args: [],
        nodeEnv: "test",
        enableTestCatalog: "true",
      }),
    ).not.toThrow();

    expect(() =>
      assertTestCatalogSeedAllowed({
        args: [],
        nodeEnv: "test",
        enableTestCatalog: "1",
      }),
    ).toThrow("TEST catalog seed refused");
  });

  it("requires a second one-off override in production", () => {
    expect(() =>
      assertTestCatalogSeedAllowed({
        args: [PRODUCTION_TEST_CATALOG_SEED_TOKEN],
        nodeEnv: "production",
      }),
    ).toThrow("Production TEST catalog seed refused");

    expect(() =>
      assertTestCatalogSeedAllowed({
        args: [TEST_CATALOG_SEED_TOKEN],
        nodeEnv: "production",
      }),
    ).toThrow("Production TEST catalog seed refused");

    expect(() =>
      assertTestCatalogSeedAllowed({
        args: [PRODUCTION_TEST_CATALOG_SEED_TOKEN],
        nodeEnv: "production",
        enableTestCatalog: "true",
      }),
    ).toThrow("Production TEST catalog seed refused");

    expect(() =>
      assertTestCatalogSeedAllowed({
        args: [
          TEST_CATALOG_SEED_TOKEN,
          PRODUCTION_TEST_CATALOG_SEED_TOKEN,
        ],
        nodeEnv: "production",
      }),
    ).not.toThrow();
  });

  it("refuses to reuse real product or category handles", () => {
    expect(() =>
      assertNoNonTestCatalogHandleCollisions(
        [
          {
            handle: "brand-mesoestetic",
            metadata: { testCatalog: true },
          },
        ],
        "category",
      ),
    ).not.toThrow();

    expect(() =>
      assertNoNonTestCatalogHandleCollisions(
        [
          {
            handle: "brand-mesoestetic",
            metadata: { testCatalog: false },
          },
        ],
        "category",
      ),
    ).toThrow("non-TEST category handle brand-mesoestetic");

    expect(() =>
      assertNoNonTestCatalogHandleCollisions(
        [{ handle: "test-meso-protocol-serum", metadata: null }],
        "product",
      ),
    ).toThrow("non-TEST product handle test-meso-protocol-serum");
  });

  it("only reuses an absent, pristine, or explicitly TEST-owned store", () => {
    expect(() => assertTestCatalogStoreReusable([])).not.toThrow();
    expect(() =>
      assertTestCatalogStoreReusable([
        {
          id: "store_pristine",
          name: "Fresh store",
          metadata: null,
          supported_currencies: [],
        },
      ]),
    ).not.toThrow();
    expect(() =>
      assertTestCatalogStoreReusable([
        {
          id: "store_medusa_default",
          name: "Medusa Store",
          metadata: null,
          supported_currencies: [
            { currency_code: "eur", is_default: true },
          ],
        },
      ]),
    ).not.toThrow();
    expect(() =>
      assertTestCatalogStoreReusable([
        {
          id: "store_test",
          name: "[TEST] Natalya Milner",
          metadata: { testCatalog: true },
          supported_currencies: [
            { currency_code: "ils", is_default: true },
          ],
          default_sales_channel_id: "sc_test",
          default_region_id: "reg_test",
          default_location_id: "loc_test",
        },
      ]),
    ).not.toThrow();

    expect(() =>
      assertTestCatalogStoreReusable([
        {
          id: "store_live",
          name: "Live store",
          metadata: null,
          supported_currencies: [
            { currency_code: "usd", is_default: true },
          ],
        },
      ]),
    ).toThrow("refused to reconfigure non-TEST store Live store");
    expect(() =>
      assertTestCatalogStoreReusable([
        {
          id: "store_medusa_live",
          name: "Medusa Store",
          metadata: null,
          supported_currencies: [
            { currency_code: "eur", is_default: true },
          ],
          default_sales_channel_id: "sc_live",
        },
      ]),
    ).toThrow("refused to reconfigure non-TEST store Medusa Store");
    expect(() =>
      assertTestCatalogStoreReusable([
        {
          id: "store_one",
          name: "One",
        },
        {
          id: "store_two",
          name: "Two",
        },
      ]),
    ).toThrow("refused to choose between multiple stores");
  });

  it("preserves existing currency codes while making ILS the default", () => {
    expect(
      mergeTestCatalogStoreCurrencies([
        { currency_code: "USD", is_default: true },
        { currency_code: "eur", is_default: false },
      ]),
    ).toEqual([
      { currency_code: "usd", is_default: false },
      { currency_code: "eur", is_default: false },
      { currency_code: "ils", is_default: true },
    ]);
    expect(
      mergeTestCatalogStoreCurrencies([
        { currency_code: "ils", is_default: false },
        { currency_code: "usd", is_default: true },
      ]),
    ).toEqual([
      { currency_code: "ils", is_default: true },
      { currency_code: "usd", is_default: false },
    ]);
  });
});
