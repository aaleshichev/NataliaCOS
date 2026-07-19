import type {
  CreateInventoryLevelInput,
  ExecArgs,
  UpdateInventoryLevelInput,
} from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils";
import {
  createApiKeysWorkflow,
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createServiceZonesWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  createStoresWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateInventoryLevelsWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows";
import {
  assertNoNonTestCatalogHandleCollisions,
  assertTestCatalogSeedAllowed,
  assertTestCatalogStoreReusable,
  mergeTestCatalogStoreCurrencies,
  type TestCatalogStoreRecord,
} from "../lib/test-catalog-seed-guard";
import {
  CANONICAL_TEST_PRODUCT_HANDLES,
  TEST_CATALOG_CATEGORIES,
  TEST_CATALOG_PRODUCTS,
  type TestCatalogProductSeed,
} from "../migration-scripts/test-catalog";

const TEST_SALES_CHANNEL_NAME = "[TEST] Natalya Milner Storefront";
const TEST_PUBLISHABLE_KEY_TITLE = "[TEST] Natalya Milner Storefront";
const TEST_STOCK_LOCATION_NAME = "[TEST] Haifa stock";
const TEST_FULFILLMENT_SET_NAME = "[TEST] Israel delivery";
const TEST_SERVICE_ZONE_NAME = "[TEST] Israel";
const TEST_SHIPPING_OPTION_NAME = "[TEST] Standard Israel delivery";
const TEST_SHIPPING_PROFILE_NAME = "[TEST] Standard products";
const MANUAL_FULFILLMENT_PROVIDER_ID = "manual_manual";
const TEST_SHIPPING_PRICE_ILS = 35;

interface IdRecord {
  id: string;
}

interface SalesChannelRecord extends IdRecord {
  name: string;
}

interface ApiKeyRecord extends IdRecord {
  title: string;
  type: string;
  sales_channels?: IdRecord[];
}

interface RegionRecord extends IdRecord {
  name: string;
  currency_code: string;
  countries?: { iso_2: string }[];
}

interface TaxRegionRecord extends IdRecord {
  country_code: string;
}

interface StockLocationRecord extends IdRecord {
  name: string;
  sales_channels?: IdRecord[];
  fulfillment_providers?: IdRecord[];
  fulfillment_sets?: IdRecord[];
}

interface FulfillmentSetRecord extends IdRecord {
  name: string;
  service_zones?: Array<IdRecord & { name: string }>;
}

interface ShippingProfileRecord extends IdRecord {
  name: string;
  type: string;
}

interface ShippingOptionRecord extends IdRecord {
  name: string;
}

interface ProductCategoryRecord extends IdRecord {
  handle: string;
  metadata?: Record<string, unknown> | null;
}

interface ProductInventoryRecord extends IdRecord {
  handle: string;
  metadata?: Record<string, unknown> | null;
  variants?: Array<
    IdRecord & {
      sku?: string | null;
      inventory_items?: Array<{ inventory_item_id: string }>;
    }
  >;
}

function metadataRecord(
  value: object,
): Record<string, unknown> {
  return value as unknown as Record<string, unknown>;
}

function productVariants(product: TestCatalogProductSeed) {
  if (product.variants?.length) {
    return {
      options: [
        {
          title: "Denomination",
          values: product.variants.map(({ price }) =>
            String(price.amount),
          ),
        },
      ],
      variants: product.variants.map((variant) => ({
        title: variant.title.he,
        sku: variant.sku,
        allow_backorder: false,
        manage_inventory: false,
        options: {
          Denomination: String(variant.price.amount),
        },
        prices: [
          {
            currency_code: variant.price.currencyCode,
            amount: variant.price.amount,
          },
        ],
      })),
    };
  }

  return {
    options: [
      {
        title: "Default",
        values: ["Default"],
      },
    ],
    variants: [
      {
        title: "[TEST] Default",
        sku: product.sku,
        allow_backorder: false,
        manage_inventory: product.manageInventory,
        options: {
          Default: "Default",
        },
        prices: [
          {
            currency_code: product.price.currencyCode,
            amount: product.price.amount,
          },
        ],
      },
    ],
  };
}

export default async function seedTestCatalog({
  container,
  args,
}: ExecArgs) {
  assertTestCatalogSeedAllowed({
    args,
    nodeEnv: process.env.NODE_ENV,
    enableTestCatalog: process.env.NATALYA_ENABLE_TEST_CATALOG,
  });

  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const link = container.resolve(ContainerRegistrationKeys.LINK);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT);
  const inventoryModuleService = container.resolve(Modules.INVENTORY);

  logger.info(
    "Starting explicit TEST-only Natalya Milner catalog seed. No real products or payment capture are enabled.",
  );

  const categoryHandles = TEST_CATALOG_CATEGORIES.map(
    ({ handle }) => handle,
  );
  const { data: categoryRows } = await query.graph({
    entity: "product_category",
    fields: ["id", "handle", "metadata"],
    filters: { handle: categoryHandles },
  });
  const categories = categoryRows as unknown as ProductCategoryRecord[];
  assertNoNonTestCatalogHandleCollisions(categories, "category");

  const { data: existingProductRows } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "metadata"],
    filters: { handle: [...CANONICAL_TEST_PRODUCT_HANDLES] },
  });
  const existingProducts =
    existingProductRows as unknown as ProductInventoryRecord[];
  assertNoNonTestCatalogHandleCollisions(existingProducts, "product");

  const { data: storeRows } = await query.graph({
    entity: "store",
    fields: [
      "id",
      "name",
      "metadata",
      "supported_currencies.currency_code",
      "supported_currencies.is_default",
      "default_sales_channel_id",
      "default_region_id",
      "default_location_id",
    ],
  });
  const stores = storeRows as unknown as TestCatalogStoreRecord[];
  assertTestCatalogStoreReusable(stores);
  const store = stores[0];

  const { data: salesChannelRows } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
    filters: { name: TEST_SALES_CHANNEL_NAME },
  });
  let salesChannel = (
    salesChannelRows as unknown as SalesChannelRecord[]
  )[0];

  if (!salesChannel) {
    const {
      result: [createdSalesChannel],
    } = await createSalesChannelsWorkflow(container).run({
      input: {
        salesChannelsData: [
          {
            name: TEST_SALES_CHANNEL_NAME,
            description:
              "Explicit TEST catalog channel; not approved for real sales.",
          },
        ],
      },
    });
    salesChannel = createdSalesChannel;
  }

  const { data: regionRows } = await query.graph({
    entity: "region",
    fields: ["id", "name", "currency_code", "countries.iso_2"],
  });
  const regions = regionRows as unknown as RegionRecord[];
  let region = regions.find(
    (candidate) =>
      candidate.currency_code.toLowerCase() === "ils" &&
      candidate.countries?.some(
        ({ iso_2 }) => iso_2.toLowerCase() === "il",
      ),
  );

  if (!region) {
    const {
      result: [createdRegion],
    } = await createRegionsWorkflow(container).run({
      input: {
        regions: [
          {
            name: "Israel",
            currency_code: "ils",
            countries: ["il"],
            payment_providers: ["pp_system_default"],
          },
        ],
      },
    });
    region = createdRegion;
  }

  if (region.currency_code.toLowerCase() !== "ils") {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "TEST catalog seed refused to use a non-ILS Israel region.",
    );
  }

  const { data: taxRegionRows } = await query.graph({
    entity: "tax_region",
    fields: ["id", "country_code"],
    filters: { country_code: "il" },
  });
  const taxRegion = (
    taxRegionRows as unknown as TaxRegionRecord[]
  )[0];

  if (!taxRegion) {
    await createTaxRegionsWorkflow(container).run({
      input: [
        {
          country_code: "il",
          provider_id: "tp_system",
        },
      ],
    });
  }

  const { data: stockLocationRows } = await query.graph({
    entity: "stock_location",
    fields: [
      "id",
      "name",
      "sales_channels.id",
      "fulfillment_providers.id",
      "fulfillment_sets.id",
    ],
    filters: { name: TEST_STOCK_LOCATION_NAME },
  });
  let stockLocation = (
    stockLocationRows as unknown as StockLocationRecord[]
  )[0];

  if (!stockLocation) {
    const {
      result: [createdStockLocation],
    } = await createStockLocationsWorkflow(container).run({
      input: {
        locations: [
          {
            name: TEST_STOCK_LOCATION_NAME,
            address: {
              city: "Haifa",
              country_code: "IL",
              address_1: "TEST inventory — not a shipping address",
            },
          },
        ],
      },
    });
    stockLocation = createdStockLocation;
  }

  const { data: refreshedLocationRows } = await query.graph({
    entity: "stock_location",
    fields: [
      "id",
      "name",
      "sales_channels.id",
      "fulfillment_providers.id",
      "fulfillment_sets.id",
    ],
    filters: { id: stockLocation.id },
  });
  stockLocation = (
    refreshedLocationRows as unknown as StockLocationRecord[]
  )[0];

  if (
    !stockLocation.sales_channels?.some(
      ({ id }) => id === salesChannel.id,
    )
  ) {
    await linkSalesChannelsToStockLocationWorkflow(container).run({
      input: {
        id: stockLocation.id,
        add: [salesChannel.id],
      },
    });
  }

  if (
    !stockLocation.fulfillment_providers?.some(
      ({ id }) => id === MANUAL_FULFILLMENT_PROVIDER_ID,
    )
  ) {
    await link.create({
      [Modules.STOCK_LOCATION]: {
        stock_location_id: stockLocation.id,
      },
      [Modules.FULFILLMENT]: {
        fulfillment_provider_id: MANUAL_FULFILLMENT_PROVIDER_ID,
      },
    });
  }

  const { data: fulfillmentSetRows } = await query.graph({
    entity: "fulfillment_set",
    fields: ["id", "name", "service_zones.id", "service_zones.name"],
    filters: { name: TEST_FULFILLMENT_SET_NAME },
  });
  let fulfillmentSet = (
    fulfillmentSetRows as unknown as FulfillmentSetRecord[]
  )[0];

  if (!fulfillmentSet) {
    fulfillmentSet =
      await fulfillmentModuleService.createFulfillmentSets({
        name: TEST_FULFILLMENT_SET_NAME,
        type: "shipping",
        service_zones: [
          {
            name: TEST_SERVICE_ZONE_NAME,
            geo_zones: [
              {
                country_code: "il",
                type: "country",
              },
            ],
          },
        ],
      });
  }

  let serviceZone = fulfillmentSet.service_zones?.find(
    ({ name }) => name === TEST_SERVICE_ZONE_NAME,
  );
  if (!serviceZone) {
    const {
      result: [createdServiceZone],
    } = await createServiceZonesWorkflow(container).run({
      input: {
        data: [
          {
            name: TEST_SERVICE_ZONE_NAME,
            fulfillment_set_id: fulfillmentSet.id,
            geo_zones: [
              {
                type: "country",
                country_code: "il",
              },
            ],
          },
        ],
      },
    });
    serviceZone = createdServiceZone;
  }

  const { data: locationAfterFulfillmentRows } = await query.graph({
    entity: "stock_location",
    fields: ["id", "fulfillment_sets.id"],
    filters: { id: stockLocation.id },
  });
  const locationAfterFulfillment = (
    locationAfterFulfillmentRows as unknown as StockLocationRecord[]
  )[0];

  if (
    !locationAfterFulfillment.fulfillment_sets?.some(
      ({ id }) => id === fulfillmentSet.id,
    )
  ) {
    await link.create({
      [Modules.STOCK_LOCATION]: {
        stock_location_id: stockLocation.id,
      },
      [Modules.FULFILLMENT]: {
        fulfillment_set_id: fulfillmentSet.id,
      },
    });
  }

  const { data: shippingProfileRows } = await query.graph({
    entity: "shipping_profile",
    fields: ["id", "name", "type"],
    filters: { name: TEST_SHIPPING_PROFILE_NAME },
  });
  let shippingProfile = (
    shippingProfileRows as unknown as ShippingProfileRecord[]
  )[0];

  if (!shippingProfile) {
    const {
      result: [createdShippingProfile],
    } = await createShippingProfilesWorkflow(container).run({
      input: {
        data: [
          {
            name: TEST_SHIPPING_PROFILE_NAME,
            type: "default",
          },
        ],
      },
    });
    shippingProfile = createdShippingProfile;
  }

  const { data: shippingOptionRows } = await query.graph({
    entity: "shipping_option",
    fields: ["id", "name"],
    filters: { name: TEST_SHIPPING_OPTION_NAME },
  });
  const shippingOption = (
    shippingOptionRows as unknown as ShippingOptionRecord[]
  )[0];

  if (!shippingOption) {
    await createShippingOptionsWorkflow(container).run({
      input: [
        {
          name: TEST_SHIPPING_OPTION_NAME,
          price_type: "flat",
          provider_id: MANUAL_FULFILLMENT_PROVIDER_ID,
          service_zone_id: serviceZone.id,
          shipping_profile_id: shippingProfile.id,
          type: {
            label: "[TEST] Standard delivery",
            description:
              "TEST checkout option only; no parcel will be dispatched.",
            code: "test-standard-israel",
          },
          prices: [
            {
              currency_code: "ils",
              amount: TEST_SHIPPING_PRICE_ILS,
            },
            {
              region_id: region.id,
              amount: TEST_SHIPPING_PRICE_ILS,
            },
          ],
          rules: [
            {
              attribute: "enabled_in_store",
              value: "true",
              operator: "eq",
            },
            {
              attribute: "is_return",
              value: "false",
              operator: "eq",
            },
          ],
        },
      ],
    });
  }

  const { data: apiKeyRows } = await query.graph({
    entity: "api_key",
    fields: ["id", "title", "type", "sales_channels.id"],
    filters: {
      title: TEST_PUBLISHABLE_KEY_TITLE,
      type: "publishable",
    },
  });
  let publishableApiKey = (
    apiKeyRows as unknown as ApiKeyRecord[]
  )[0];

  if (!publishableApiKey) {
    const {
      result: [createdApiKey],
    } = await createApiKeysWorkflow(container).run({
      input: {
        api_keys: [
          {
            title: TEST_PUBLISHABLE_KEY_TITLE,
            type: "publishable",
            created_by: "",
          },
        ],
      },
    });
    publishableApiKey = createdApiKey;
  }

  if (
    !publishableApiKey.sales_channels?.some(
      ({ id }) => id === salesChannel.id,
    )
  ) {
    await linkSalesChannelsToApiKeyWorkflow(container).run({
      input: {
        id: publishableApiKey.id,
        add: [salesChannel.id],
      },
    });
  }

  if (!store) {
    await createStoresWorkflow(container).run({
      input: {
        stores: [
          {
            name: "[TEST] Natalya Milner",
            supported_currencies: [
              {
                currency_code: "ils",
                is_default: true,
              },
            ],
            default_sales_channel_id: salesChannel.id,
            default_region_id: region.id,
            default_location_id: stockLocation.id,
            metadata: metadataRecord({ testCatalog: true }),
          },
        ],
      },
    });
  } else {
    await updateStoresWorkflow(container).run({
      input: {
        selector: { id: store.id },
        update: {
          name: "[TEST] Natalya Milner",
          supported_currencies: mergeTestCatalogStoreCurrencies(
            store.supported_currencies ?? [],
          ),
          default_sales_channel_id: salesChannel.id,
          default_region_id: region.id,
          default_location_id: stockLocation.id,
          metadata: metadataRecord({
            ...(store.metadata ?? {}),
            testCatalog: true,
          }),
        },
      },
    });
  }

  const existingCategoryHandles = new Set(
    categories.map(({ handle }) => handle),
  );
  const missingCategorySeeds = TEST_CATALOG_CATEGORIES.filter(
    ({ handle }) => !existingCategoryHandles.has(handle),
  );

  if (missingCategorySeeds.length) {
    const { result: createdCategories } =
      await createProductCategoriesWorkflow(container).run({
        input: {
          product_categories: missingCategorySeeds.map((category) => ({
            name: category.title.he,
            handle: category.handle,
            description:
              "TEST catalog category only; not approved for real sales.",
            is_active: true,
            is_internal: false,
            metadata: metadataRecord({
              testCatalog: true,
              axis: category.axis,
              localizedTitle: category.title,
            }),
          })),
        },
      });
    categories.push(...createdCategories);
  }

  const categoryIdByHandle = new Map(
    categories.map(({ handle, id }) => [handle, id]),
  );
  const missingCategoryLink = TEST_CATALOG_PRODUCTS.find((product) =>
    product.categoryHandles.some(
      (handle) => !categoryIdByHandle.has(handle),
    ),
  );
  if (missingCategoryLink) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `TEST catalog seed could not resolve every category for ${missingCategoryLink.handle}.`,
    );
  }

  const existingProductHandles = new Set(
    existingProducts.map(({ handle }) => handle),
  );
  const missingProducts = TEST_CATALOG_PRODUCTS.filter(
    ({ handle }) => !existingProductHandles.has(handle),
  );

  if (missingProducts.length) {
    await createProductsWorkflow(container).run({
      input: {
        products: missingProducts.map((product) => {
          const productVariantData = productVariants(product);
          return {
            title: product.title.he,
            description: product.description.he,
            handle: product.handle,
            is_giftcard: product.metadata.productKind === "gift-card",
            discountable: product.metadata.productKind !== "gift-card",
            status: ProductStatus.PUBLISHED,
            origin_country: "IL",
            metadata: metadataRecord(product.metadata),
            category_ids: product.categoryHandles.map(
              (handle) => categoryIdByHandle.get(handle)!,
            ),
            shipping_profile_id: shippingProfile.id,
            sales_channels: [{ id: salesChannel.id }],
            options: productVariantData.options,
            variants: productVariantData.variants,
          };
        }),
      },
    });
  }

  const { data: seededProductRows } = await query.graph({
    entity: "product",
    fields: [
      "id",
      "handle",
      "metadata",
      "variants.id",
      "variants.sku",
      "variants.inventory_items.inventory_item_id",
    ],
    filters: { handle: [...CANONICAL_TEST_PRODUCT_HANDLES] },
  });
  const seededProducts =
    seededProductRows as unknown as ProductInventoryRecord[];

  if (seededProducts.length !== TEST_CATALOG_PRODUCTS.length) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `TEST catalog seed expected ${TEST_CATALOG_PRODUCTS.length} products but found ${seededProducts.length}.`,
    );
  }

  const quantityByInventoryItem = new Map<string, number>();
  for (const productSeed of TEST_CATALOG_PRODUCTS) {
    if (!productSeed.manageInventory) {
      continue;
    }
    const product = seededProducts.find(
      ({ handle }) => handle === productSeed.handle,
    );
    const inventoryItemIds =
      product?.variants?.flatMap(
        ({ inventory_items }) =>
          inventory_items?.map(
            ({ inventory_item_id }) => inventory_item_id,
          ) ?? [],
      ) ?? [];

    if (!inventoryItemIds.length) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `TEST catalog seed found no inventory item for ${productSeed.handle}.`,
      );
    }

    for (const inventoryItemId of inventoryItemIds) {
      quantityByInventoryItem.set(
        inventoryItemId,
        productSeed.inventoryQuantity,
      );
    }
  }

  const inventoryItemIds = [...quantityByInventoryItem.keys()];
  const existingInventoryLevels =
    inventoryItemIds.length > 0
      ? await inventoryModuleService.listInventoryLevels({
          inventory_item_id: inventoryItemIds,
          location_id: stockLocation.id,
        })
      : [];
  const levelByInventoryItem = new Map(
    existingInventoryLevels.map((level) => [
      level.inventory_item_id,
      level,
    ]),
  );
  const levelsToCreate: CreateInventoryLevelInput[] = [];
  const levelsToUpdate: UpdateInventoryLevelInput[] = [];

  for (const [inventoryItemId, stockedQuantity] of
    quantityByInventoryItem) {
    const existingLevel = levelByInventoryItem.get(inventoryItemId);
    if (!existingLevel) {
      levelsToCreate.push({
        inventory_item_id: inventoryItemId,
        location_id: stockLocation.id,
        stocked_quantity: stockedQuantity,
      });
      continue;
    }

    if (existingLevel.stocked_quantity !== stockedQuantity) {
      levelsToUpdate.push({
        id: existingLevel.id,
        inventory_item_id: inventoryItemId,
        location_id: stockLocation.id,
        stocked_quantity: stockedQuantity,
      });
    }
  }

  if (levelsToCreate.length) {
    await createInventoryLevelsWorkflow(container).run({
      input: { inventory_levels: levelsToCreate },
    });
  }
  if (levelsToUpdate.length) {
    await updateInventoryLevelsWorkflow(container).run({
      input: { updates: levelsToUpdate },
    });
  }

  logger.info(
    `TEST catalog seed complete: ${TEST_CATALOG_PRODUCTS.length} products, ${TEST_CATALOG_CATEGORIES.length} categories, ILS region, manual TEST shipping, and deterministic inventory. Re-running the command is safe.`,
  );
}
