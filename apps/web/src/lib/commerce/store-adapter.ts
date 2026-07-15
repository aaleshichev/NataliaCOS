import { getMockCommerceCatalog } from "./mock-catalog.ts";
import {
  mapMedusaCatalog,
  medusaLocale,
  type MedusaProductRow,
  type MedusaRegionRow,
} from "./medusa-catalog.ts";
import { sumCommerceMoney } from "./money.ts";
import { MockPaymentProvider, testOrderResult } from "./payment-provider.ts";
import { getPublishedProductEnrichments } from "./sanity-enrichment.ts";
import type {
  CommerceCatalog,
  CommerceLocale,
  CommercePolicy,
  CommerceStoreAdapter,
  SubmittedOrder,
  SubmitOrderInput,
} from "./types.ts";

export class MockCommerceStoreAdapter implements CommerceStoreAdapter {
  readonly mode = "mock" as const;
  private readonly paymentProvider = new MockPaymentProvider();

  async getCatalog(): Promise<CommerceCatalog> {
    return getMockCommerceCatalog();
  }

  async submitOrder(input: SubmitOrderInput) {
    const catalog = getMockCommerceCatalog();
    const totals = input.items.map((line) => {
      const product = catalog.products.find(
        (candidate) =>
          candidate.variantId === line.variantId ||
          candidate.purchaseOptions?.some((option) => option.variantId === line.variantId),
      );
      const purchaseOption = product?.purchaseOptions?.find(
        (option) => option.variantId === line.variantId,
      );

      if (!product || line.quantity < 1 || line.quantity > 20 || !Number.isInteger(line.quantity)) {
        throw new Error("The test order contains an invalid catalog line.");
      }
      const giftPersonalization = input.giftPersonalizations?.find(
        (item) => item.variantId === line.variantId,
      );
      if (
        (product.metadata.productKind === "gift-card" &&
          (line.quantity !== 1 || !giftPersonalization)) ||
        (product.metadata.productKind !== "gift-card" && giftPersonalization)
      ) {
        throw new Error("The test gift-card line requires one volatile electronic recipient.");
      }

      return {
        amount: (purchaseOption?.price.amount ?? product.price.amount) * line.quantity,
        currencyCode: "ils" as const,
      };
    });
    const total = sumCommerceMoney(totals);
    const result = testOrderResult(total);

    await this.paymentProvider.authorize({ amount: total, orderReference: result.id });
    return result;
  }
}

export type MedusaFetch = (input: string | URL, init?: RequestInit) => Promise<Response>;

type MedusaAdapterConfig = {
  backendUrl: string;
  policy?: CommercePolicy | null;
  publishableKey: string;
};

type EnrichmentLoader = typeof getPublishedProductEnrichments;

type MedusaCartResponse = { cart?: { id?: string } };
type MedusaRegionsResponse = { regions?: MedusaRegionRow[] };
type MedusaProductsResponse = { products?: MedusaProductRow[] };
type MedusaShippingOptionsResponse = {
  shipping_options?: Array<{ id?: string; metadata?: Record<string, unknown> }>;
};
type MedusaPaymentProvidersResponse = { payment_providers?: Array<{ id?: string }> };
type MedusaPaymentCollectionResponse = { payment_collection?: { id?: string } };
type MedusaCompleteCartResponse =
  | {
      type: "order";
      order: { id?: string; display_id?: string | number; total?: number; currency_code?: string };
    }
  | { type: "cart"; error?: { message?: string } };

/**
 * Real Store API boundary. Catalog mapping is added in the T3.2 slice. Order
 * submission deliberately fails closed until region/shipping/payment data is
 * supplied by the dedicated Medusa runtime; it never falls back to TEST data.
 */
export class MedusaCommerceStoreAdapter implements CommerceStoreAdapter {
  readonly mode = "medusa" as const;
  private readonly config: MedusaAdapterConfig;
  private readonly fetcher: MedusaFetch;
  private readonly enrichmentLoader: EnrichmentLoader;

  constructor(
    config: MedusaAdapterConfig,
    fetcher: MedusaFetch = fetch,
    enrichmentLoader: EnrichmentLoader = getPublishedProductEnrichments,
  ) {
    this.config = config;
    this.fetcher = fetcher;
    this.enrichmentLoader = enrichmentLoader;
  }

  async request<ResponseBody>(path: string, init: RequestInit = {}): Promise<ResponseBody> {
    const headers = new Headers(init.headers);
    headers.set("accept", "application/json");
    headers.set("x-publishable-api-key", this.config.publishableKey);

    if (init.body) {
      headers.set("content-type", "application/json");
    }

    const response = await this.fetcher(
      new URL(`/store/${path.replace(/^\/+/, "")}`, this.config.backendUrl),
      { ...init, cache: "no-store", credentials: "include", headers },
    );

    if (!response.ok) {
      throw new Error(`Medusa Store API request failed with status ${response.status}.`);
    }

    return (await response.json()) as ResponseBody;
  }

  async getCatalog(locale: CommerceLocale): Promise<CommerceCatalog> {
    const region = await this.getIsraeliIlsRegion(locale);
    const fields = [
      "*variants.calculated_price",
      "+variants.inventory_quantity",
      "+variants.images",
      "+metadata",
      "+images",
      "+thumbnail",
    ].join(",");
    const query = new URLSearchParams({
      country_code: "il",
      fields,
      limit: "100",
      locale: medusaLocale(locale),
      region_id: String(region.id),
    });
    const response = await this.request<MedusaProductsResponse>(`products?${query}`, {
      headers: { "x-medusa-locale": medusaLocale(locale) },
    });
    const rows = Array.isArray(response.products) ? response.products : [];
    const handles = rows
      .map((row) => (typeof row.handle === "string" ? row.handle : ""))
      .filter(Boolean);
    const enrichmentByHandle = await this.enrichmentLoader(handles);
    const catalog = mapMedusaCatalog({ enrichmentByHandle, products: rows, region });
    const policy = this.config.policy;
    if (catalog.testCatalog) return catalog;
    if (!policy) {
      throw new Error("A verified bilingual commerce policy is required for a live catalog.");
    }
    return { ...catalog, policy };
  }

  async submitOrder(input: SubmitOrderInput): Promise<SubmittedOrder> {
    if (input.giftPersonalizations?.length) {
      throw new Error(
        "Real gift-card issuance is disabled until a dedicated Medusa module is configured.",
      );
    }
    const catalog = await this.getCatalog(input.locale);
    if (catalog.testCatalog) {
      throw new Error("A TEST catalog cannot create a real Medusa order.");
    }
    for (const line of input.items) {
      const product = catalog.products.find(
        (candidate) =>
          candidate.variantId === line.variantId ||
          candidate.purchaseOptions?.some((option) => option.variantId === line.variantId),
      );
      if (!product || product.inventory === "unavailable") {
        throw new Error("The requested variant is not in the published curated catalog.");
      }
      if (product.metadata.productKind === "gift-card") {
        throw new Error(
          "Real gift-card issuance is disabled until a dedicated Medusa module is configured.",
        );
      }
    }
    const locale = medusaLocale(input.locale);
    const headers = { "x-medusa-locale": locale };
    const region = await this.getIsraeliIlsRegion(input.locale);
    const created = await this.request<MedusaCartResponse>("carts", {
      body: JSON.stringify({ email: input.customer.email, region_id: region.id }),
      headers,
      method: "POST",
    });
    const cartId = created.cart?.id;
    if (!cartId) throw new Error("Medusa did not return a cart ID.");

    for (const item of input.items) {
      await this.request<MedusaCartResponse>(`carts/${cartId}/line-items`, {
        body: JSON.stringify({ quantity: item.quantity, variant_id: item.variantId }),
        headers,
        method: "POST",
      });
    }

    const address = {
      address_1: input.customer.address1,
      city: input.customer.city,
      country_code: "il",
      first_name: input.customer.firstName,
      last_name: input.customer.lastName,
      phone: input.customer.phone,
      postal_code: input.customer.postalCode,
    };
    await this.request<MedusaCartResponse>(`carts/${cartId}`, {
      body: JSON.stringify({
        billing_address: address,
        email: input.customer.email,
        shipping_address: address,
      }),
      headers,
      method: "POST",
    });

    const shipping = await this.request<MedusaShippingOptionsResponse>(
      `shipping-options?${new URLSearchParams({ cart_id: cartId, locale })}`,
      { headers },
    );
    const shippingOptions = (shipping.shipping_options ?? []).filter(
      (option): option is { id: string; metadata?: Record<string, unknown> } =>
        typeof option.id === "string" && Boolean(option.id),
    );
    const explicitDefault = shippingOptions.filter(
      (option) => option.metadata?.storefront_default === true,
    );
    const shippingOption =
      explicitDefault.length === 1
        ? explicitDefault[0]
        : shippingOptions.length === 1
          ? shippingOptions[0]
          : undefined;
    if (!shippingOption) {
      throw new Error(
        "Medusa requires exactly one default shipping option for on-domain checkout.",
      );
    }
    await this.request<MedusaCartResponse>(`carts/${cartId}/shipping-methods`, {
      body: JSON.stringify({ option_id: shippingOption.id }),
      headers,
      method: "POST",
    });

    const providerResponse = await this.request<MedusaPaymentProvidersResponse>(
      `payment-providers?${new URLSearchParams({ locale, region_id: String(region.id) })}`,
      { headers },
    );
    const systemProviders = (providerResponse.payment_providers ?? []).filter((provider) =>
      provider.id?.startsWith("pp_system"),
    );
    const systemProvider =
      systemProviders.find((provider) => provider.id === "pp_system_default") ??
      systemProviders.find((provider) => provider.id === "pp_system");
    if (!systemProvider?.id) {
      throw new Error(
        "The Medusa region must enable pp_system_default (or legacy pp_system) as its manual payment provider.",
      );
    }
    if (systemProviders.length > 1 && systemProvider.id !== "pp_system_default") {
      throw new Error("The Medusa region exposes ambiguous pp_system payment providers.");
    }

    const paymentCollectionResponse = await this.request<MedusaPaymentCollectionResponse>(
      "payment-collections",
      {
        body: JSON.stringify({ cart_id: cartId }),
        headers,
        method: "POST",
      },
    );
    const paymentCollectionId = paymentCollectionResponse.payment_collection?.id;
    if (!paymentCollectionId) throw new Error("Medusa did not create a payment collection.");
    await this.request<MedusaPaymentCollectionResponse>(
      `payment-collections/${paymentCollectionId}/payment-sessions`,
      {
        body: JSON.stringify({ provider_id: systemProvider.id }),
        headers,
        method: "POST",
      },
    );

    const completion = await this.request<MedusaCompleteCartResponse>(`carts/${cartId}/complete`, {
      headers,
      method: "POST",
    });
    if (completion.type !== "order") {
      throw new Error("Medusa returned the cart instead of a completed order.");
    }
    const id = completion.order.id;
    const displayId = completion.order.display_id;
    const amount = Number(completion.order.total);
    if (
      !id ||
      (typeof displayId !== "string" && typeof displayId !== "number") ||
      !Number.isFinite(amount) ||
      String(completion.order.currency_code).toLowerCase() !== "ils"
    ) {
      throw new Error("Medusa returned an incomplete ILS order.");
    }
    return {
      displayId: String(displayId),
      id,
      mode: "medusa",
      total: { amount, currencyCode: "ils" },
    };
  }

  private async getIsraeliIlsRegion(locale: CommerceLocale): Promise<MedusaRegionRow> {
    const response = await this.request<MedusaRegionsResponse>(
      `regions?${new URLSearchParams({ currency_code: "ils", limit: "100", locale: medusaLocale(locale) })}`,
      { headers: { "x-medusa-locale": medusaLocale(locale) } },
    );
    const region = response.regions?.find((candidate) => {
      const countries = Array.isArray(candidate.countries)
        ? (candidate.countries as Array<{ iso_2?: unknown }>)
        : [];
      return (
        typeof candidate.id === "string" &&
        String(candidate.currency_code).toLowerCase() === "ils" &&
        countries.some((country) => String(country.iso_2).toLowerCase() === "il")
      );
    });
    if (!region) throw new Error("No Medusa ILS region configured for Israel.");
    return region;
  }
}
