import { getMockCommerceCatalog } from "./mock-catalog.ts";
import { sumCommerceMoney } from "./money.ts";
import { MockPaymentProvider, testOrderResult } from "./payment-provider.ts";
import type {
  CommerceCatalog,
  CommerceLocale,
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
      const product = catalog.products.find((candidate) => candidate.variantId === line.variantId);

      if (!product || line.quantity < 1 || line.quantity > 20 || !Number.isInteger(line.quantity)) {
        throw new Error("The test order contains an invalid catalog line.");
      }

      return {
        amount: product.price.amount * line.quantity,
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
  publishableKey: string;
};

/**
 * Real Store API boundary. Catalog mapping is added in the T3.2 slice. Order
 * submission deliberately fails closed until region/shipping/payment data is
 * supplied by the dedicated Medusa runtime; it never falls back to TEST data.
 */
export class MedusaCommerceStoreAdapter implements CommerceStoreAdapter {
  readonly mode = "medusa" as const;
  private readonly config: MedusaAdapterConfig;
  private readonly fetcher: MedusaFetch;

  constructor(config: MedusaAdapterConfig, fetcher: MedusaFetch = fetch) {
    this.config = config;
    this.fetcher = fetcher;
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
      { ...init, cache: "no-store", headers },
    );

    if (!response.ok) {
      throw new Error(`Medusa Store API request failed with status ${response.status}.`);
    }

    return (await response.json()) as ResponseBody;
  }

  async getCatalog(locale: CommerceLocale): Promise<CommerceCatalog> {
    void locale;
    throw new Error("Medusa catalog mapping is not initialized yet.");
  }

  async submitOrder(input: SubmitOrderInput): Promise<SubmittedOrder> {
    void input;
    throw new Error("Live Medusa checkout is not configured.");
  }
}
