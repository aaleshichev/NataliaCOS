import type {
  CheckoutCustomerInput,
  GiftCardPersonalizationInput,
  SubmitOrderInput,
} from "./types.ts";

type ValidationResult = { ok: true; value: SubmitOrderInput } | { ok: false; reason: "invalid" };

function clean(value: unknown, maximum: number) {
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  return normalized && normalized.length <= maximum ? normalized : null;
}

export function validateSubmitOrderInput(value: unknown): ValidationResult {
  if (!value || typeof value !== "object") return { ok: false, reason: "invalid" };
  const input = value as Record<string, unknown>;
  if (input.locale !== "he" && input.locale !== "ru") return { ok: false, reason: "invalid" };
  if (input.acceptedStoreTerms !== true || !Array.isArray(input.items) || !input.items.length) {
    return { ok: false, reason: "invalid" };
  }
  const items = input.items.map((line) => {
    if (!line || typeof line !== "object") return null;
    const candidate = line as Record<string, unknown>;
    const variantId = clean(candidate.variantId, 160);
    const quantity = Number(candidate.quantity);
    return variantId && Number.isInteger(quantity) && quantity >= 1 && quantity <= 20
      ? { variantId, quantity }
      : null;
  });
  if (items.length > 50 || items.some((line) => line === null))
    return { ok: false, reason: "invalid" };

  const rawGiftPersonalizations = input.giftPersonalizations ?? [];
  if (!Array.isArray(rawGiftPersonalizations) || rawGiftPersonalizations.length > 20) {
    return { ok: false, reason: "invalid" };
  }
  const giftPersonalizations = rawGiftPersonalizations.map((value) => {
    if (!value || typeof value !== "object") return null;
    const candidate = value as Record<string, unknown>;
    const variantId = clean(candidate.variantId, 160);
    const recipientName = clean(candidate.recipientName, 80);
    const recipientEmail = clean(candidate.recipientEmail, 254);
    const message = clean(candidate.message, 500);
    const language =
      candidate.language === "he" || candidate.language === "ru" ? candidate.language : null;
    if (
      !variantId ||
      !recipientName ||
      !recipientEmail?.includes("@") ||
      !message ||
      !language ||
      candidate.electronicDelivery !== true ||
      !items.some((line) => line?.variantId === variantId)
    ) {
      return null;
    }
    return {
      electronicDelivery: true as const,
      language,
      message,
      recipientEmail,
      recipientName,
      variantId,
    };
  });
  if (
    giftPersonalizations.some((item) => item === null) ||
    new Set(giftPersonalizations.map((item) => item?.variantId)).size !==
      giftPersonalizations.length
  ) {
    return { ok: false, reason: "invalid" };
  }

  const rawCustomer = input.customer;
  if (!rawCustomer || typeof rawCustomer !== "object") return { ok: false, reason: "invalid" };
  const candidate = rawCustomer as Record<string, unknown>;
  const customer: Partial<CheckoutCustomerInput> = {
    firstName: clean(candidate.firstName, 80) ?? undefined,
    lastName: clean(candidate.lastName, 80) ?? undefined,
    email: clean(candidate.email, 200) ?? undefined,
    phone: clean(candidate.phone, 40) ?? undefined,
    address1: clean(candidate.address1, 200) ?? undefined,
    city: clean(candidate.city, 120) ?? undefined,
    postalCode: clean(candidate.postalCode, 20) ?? undefined,
  };
  if (
    Object.values(customer).some((field) => !field) ||
    !customer.email?.includes("@") ||
    !customer.phone?.match(/^[+0-9 ()-]{7,40}$/)
  ) {
    return { ok: false, reason: "invalid" };
  }

  return {
    ok: true,
    value: {
      acceptedStoreTerms: true,
      customer: customer as CheckoutCustomerInput,
      ...(giftPersonalizations.length
        ? {
            giftPersonalizations: giftPersonalizations.filter(
              (item): item is GiftCardPersonalizationInput => item !== null,
            ),
          }
        : {}),
      items: items.filter((line): line is NonNullable<typeof line> => line !== null),
      locale: input.locale,
    },
  };
}
