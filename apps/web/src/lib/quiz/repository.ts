import "server-only";

import { createClient } from "@sanity/client";

import type { QuizLocale } from "./types.ts";
import { parseQuizSourceConfig } from "./config.ts";
import {
  approveSanityQuizRecord,
  type ProductDestinationResolver,
  type QuizRepositoryDecision,
} from "./repository-contract.ts";
import { APPROVED_QUIZ_QUERY } from "./repository-query.ts";
import { TEST_QUIZ_FIXTURE } from "./test-fixture.ts";
import { getCommerceStoreAdapter } from "../commerce/index.ts";

const LIVE_QUIZ_KEY = "skin-guidance";

const testDestinationLabel = {
  he: "TEST — מעבר לסקירת השירותים",
  ru: "ТЕСТ — перейти к обзору услуг",
} as const;

const productDestinationLabel = {
  he: "לצפייה במבחר המאושר",
  ru: "Посмотреть одобренную подборку",
} as const;

function testQuiz(locale: QuizLocale): QuizRepositoryDecision {
  const destination = TEST_QUIZ_FIXTURE.results.find(
    (result) =>
      result.destination.kind === "service" &&
      result.destination.serviceKey === "test-service-placeholder",
  )?.destination;

  return {
    status: "available",
    data: {
      definition: TEST_QUIZ_FIXTURE,
      resolvedDestinations: destination
        ? [
            {
              destination,
              href: `/${locale}/services`,
              label: testDestinationLabel[locale],
            },
          ]
        : [],
    },
  };
}

const resolveCurrentProducts: ProductDestinationResolver = async (handles, locale) => {
  const adapter = getCommerceStoreAdapter();
  if (!adapter || adapter.mode !== "medusa") return null;

  const catalog = await adapter.getCatalog(locale);
  if (catalog.testCatalog) return null;

  const products = handles.map((handle) =>
    catalog.products.find((product) => product.handle === handle),
  );
  if (
    products.some(
      (product) => !product || product.inventory === "unavailable" || product.metadata.testCatalog,
    )
  ) {
    return null;
  }

  return {
    href: handles.length === 1 ? `/${locale}/shop/products/${handles[0]}` : `/${locale}/shop`,
    label: productDestinationLabel[locale],
  };
};

export async function getQuizPageData(locale: QuizLocale): Promise<QuizRepositoryDecision> {
  const config = parseQuizSourceConfig();
  if (config.mode === "test") return testQuiz(locale);
  if (config.mode === "unavailable") {
    return { status: "unavailable", reason: "missing" };
  }

  try {
    const client = createClient({
      apiVersion: config.apiVersion,
      dataset: config.dataset,
      perspective: "published",
      projectId: config.projectId,
      token: config.readToken,
      useCdn: false,
    });
    const document = await client.fetch<unknown>(
      APPROVED_QUIZ_QUERY,
      { quizKey: LIVE_QUIZ_KEY },
      { cache: "no-store" },
    );

    return approveSanityQuizRecord(document, locale, resolveCurrentProducts);
  } catch {
    return { status: "unavailable", reason: "missing" };
  }
}
