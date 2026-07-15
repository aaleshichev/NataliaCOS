import assert from "node:assert/strict";
import test from "node:test";

import { getCommerceCopy } from "../../content/commerce.ts";
import { getCommerceDetailCopy } from "../../content/commerce-detail.ts";

test("live storefront copy does not describe the catalog, cart, or checkout as TEST", () => {
  for (const locale of ["he", "ru"] as const) {
    const copy = getCommerceCopy(locale, "live");
    const detail = getCommerceDetailCopy(locale, "live");
    const visibleLiveText = [
      copy.shopNavLabel,
      copy.homeIntro,
      copy.filterPrice,
      copy.natalyaChoice,
      copy.priceLabel,
      ...Object.values(copy.inventory),
      detail.addToCart,
      detail.cartTitle,
      detail.cartEmpty,
      detail.subtotal,
      detail.testDelivery,
      detail.checkoutAction,
      detail.checkoutTitle,
      detail.checkoutIntro,
      detail.checkoutNoCard,
      detail.thankYouTitle,
      detail.thankYouBody,
    ];
    assert.equal(
      visibleLiveText.some((value) => value.includes("TEST")),
      false,
    );
    assert.match(detail.checkoutIntro, /אינו אוסף|не собирает/);
  }
});
