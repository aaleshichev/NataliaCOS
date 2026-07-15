import { randomUUID } from "node:crypto";

import type { CommerceMoney, SubmittedOrder } from "./types.ts";

export type PaymentAuthorizationInput = {
  amount: CommerceMoney;
  orderReference: string;
};

export interface PaymentProvider {
  readonly id: string;
  authorize(input: PaymentAuthorizationInput): Promise<{
    authorizationId: string;
    status: "authorized-test";
  }>;
}

/** Preview-only adapter. It never collects card details or captures money. */
export class MockPaymentProvider implements PaymentProvider {
  readonly id = "mock-no-charge";

  async authorize(input: PaymentAuthorizationInput) {
    if (input.amount.amount <= 0 || input.amount.currencyCode !== "ils") {
      throw new Error("Mock payment authorization requires a positive ILS total.");
    }

    return {
      authorizationId: `mock_auth_${randomUUID()}`,
      status: "authorized-test" as const,
    };
  }
}

export function testOrderResult(total: CommerceMoney): SubmittedOrder {
  const id = `test_order_${randomUUID()}`;

  return {
    id,
    displayId: `TEST-${id.slice(-8).toUpperCase()}`,
    total,
    mode: "test",
  };
}
