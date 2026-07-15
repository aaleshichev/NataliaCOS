export const STAGE2_MOCK_COMMERCE_URL = "mock://natalya-stage2";
export const STAGE2_MOCK_PUBLISHABLE_KEY = "pk_stage2_preview";

export type CommerceEnvironment = {
  [key: string]: string | undefined;
  CONTEXT?: string;
  NODE_ENV?: string;
  NEXT_PUBLIC_COMMERCE_URL?: string;
  NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY?: string;
};

export type CommerceConfig =
  | { enabled: false; reason: "missing" | "incomplete" | "invalid" | "mock-forbidden" }
  | {
      enabled: true;
      mode: "mock" | "medusa";
      backendUrl: string;
      publishableKey: string;
    };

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

    return {
      enabled: true,
      mode: "medusa",
      backendUrl: parsedUrl.origin,
      publishableKey,
    };
  } catch {
    return { enabled: false, reason: "invalid" };
  }
}

export function commerceIsEnabled(environment: CommerceEnvironment = process.env): boolean {
  return parseCommerceConfig(environment).enabled;
}
