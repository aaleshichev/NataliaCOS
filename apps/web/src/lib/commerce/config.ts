import type { CommercePolicy } from "./types.ts";

export const STAGE2_MOCK_COMMERCE_URL = "mock://natalya-stage2";
export const STAGE2_MOCK_PUBLISHABLE_KEY = "pk_stage2_preview";

export type CommerceEnvironment = {
  [key: string]: string | undefined;
  CONTEXT?: string;
  NODE_ENV?: string;
  NEXT_PUBLIC_COMMERCE_URL?: string;
  NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY?: string;
  NATALYA_COMMERCE_LIVE_APPROVED?: string;
  COMMERCE_FREE_SHIPPING_THRESHOLD_ILS?: string;
  COMMERCE_DELIVERY_HE?: string;
  COMMERCE_DELIVERY_RU?: string;
  COMMERCE_RETURNS_HE?: string;
  COMMERCE_RETURNS_RU?: string;
};

export type CommerceConfig =
  | {
      enabled: false;
      reason:
        | "missing"
        | "incomplete"
        | "invalid"
        | "insecure-url"
        | "live-unapproved"
        | "mock-forbidden"
        | "policy-incomplete";
    }
  | {
      enabled: true;
      mode: "mock" | "medusa";
      backendUrl: string;
      policy: CommercePolicy | null;
      publishableKey: string;
    };

function approvedLivePolicy(environment: CommerceEnvironment): CommercePolicy | null {
  const threshold = Number(environment.COMMERCE_FREE_SHIPPING_THRESHOLD_ILS);
  const deliveryHe = environment.COMMERCE_DELIVERY_HE?.trim();
  const deliveryRu = environment.COMMERCE_DELIVERY_RU?.trim();
  const returnsHe = environment.COMMERCE_RETURNS_HE?.trim();
  const returnsRu = environment.COMMERCE_RETURNS_RU?.trim();
  if (
    !Number.isFinite(threshold) ||
    threshold <= 0 ||
    !deliveryHe ||
    !deliveryRu ||
    !returnsHe ||
    !returnsRu
  ) {
    return null;
  }
  return {
    delivery: { he: deliveryHe, ru: deliveryRu },
    freeShippingThreshold: { amount: threshold, currencyCode: "ils" },
    returns: { he: returnsHe, ru: returnsRu },
    testOnly: false,
  };
}

function mockIsAllowed(environment: CommerceEnvironment) {
  return (
    environment.NODE_ENV === "development" ||
    environment.NODE_ENV === "test" ||
    environment.CONTEXT === "deploy-preview"
  );
}

export function parseCommerceConfig(
  environment: CommerceEnvironment = process.env,
): CommerceConfig {
  const backendUrl = environment.NEXT_PUBLIC_COMMERCE_URL?.trim();
  const publishableKey = environment.NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY?.trim();

  if (!backendUrl && !publishableKey) {
    return { enabled: false, reason: "missing" };
  }

  if (!backendUrl || !publishableKey) {
    return { enabled: false, reason: "incomplete" };
  }

  if (backendUrl === STAGE2_MOCK_COMMERCE_URL) {
    if (publishableKey !== STAGE2_MOCK_PUBLISHABLE_KEY) {
      return { enabled: false, reason: "invalid" };
    }

    if (!mockIsAllowed(environment)) {
      return { enabled: false, reason: "mock-forbidden" };
    }

    return {
      enabled: true,
      mode: "mock",
      backendUrl,
      policy: null,
      publishableKey,
    };
  }

  try {
    const parsedUrl = new URL(backendUrl);

    if (
      !["http:", "https:"].includes(parsedUrl.protocol) ||
      parsedUrl.username ||
      parsedUrl.password ||
      parsedUrl.pathname !== "/" ||
      parsedUrl.search ||
      parsedUrl.hash
    ) {
      return { enabled: false, reason: "invalid" };
    }

    // Treat an omitted or unfamiliar NODE_ENV as production. A real backend is
    // allowed without the launch gates only in an explicitly local/test runtime.
    const isProduction = !["development", "test"].includes(environment.NODE_ENV ?? "");
    if (isProduction && parsedUrl.protocol !== "https:") {
      return { enabled: false, reason: "insecure-url" };
    }
    const policy = approvedLivePolicy(environment);
    if (isProduction && environment.NATALYA_COMMERCE_LIVE_APPROVED !== "true") {
      return { enabled: false, reason: "live-unapproved" };
    }
    if (isProduction && !policy) {
      return { enabled: false, reason: "policy-incomplete" };
    }

    return {
      enabled: true,
      mode: "medusa",
      backendUrl: parsedUrl.origin,
      policy,
      publishableKey,
    };
  } catch {
    return { enabled: false, reason: "invalid" };
  }
}

export function commerceIsEnabled(environment: CommerceEnvironment = process.env): boolean {
  return parseCommerceConfig(environment).enabled;
}
