import { isServiceSlug } from "../../content/storefront.ts";

import { computeQuizApprovalFingerprint } from "./approval-fingerprint.ts";
import { validateQuizDefinition } from "./engine.ts";
import type {
  LocalizedQuizText,
  QuizDefinition,
  QuizDestination,
  QuizLocale,
  ResolvedQuizDestination,
} from "./types.ts";

type UnknownRecord = Record<string, unknown>;

export type QuizPageData = Readonly<{
  definition: QuizDefinition;
  resolvedDestinations: readonly ResolvedQuizDestination[];
}>;

export type QuizRepositoryDecision =
  | Readonly<{ status: "available"; data: QuizPageData }>
  | Readonly<{
      status: "unavailable";
      reason: "missing" | "unapproved" | "fingerprint" | "invalid";
    }>;

export type ProductDestinationResolver = (
  handles: readonly string[],
  locale: QuizLocale,
) => Promise<Readonly<{ href: string; label: string }> | null>;

type ApprovalBinding = Readonly<{ flag: string; version: string }>;

const quizApprovalBindings = [
  { flag: "ownerApproved", version: "ownerApprovalVersion" },
  { flag: "contentApproved", version: "contentApprovalVersion" },
  { flag: "privacyApproved", version: "privacyApprovalVersion" },
  { flag: "medicalWordingApproved", version: "medicalApprovalVersion" },
  { flag: "legalApproved", version: "legalApprovalVersion" },
] as const;

const serviceApprovalBindings = [
  { flag: "ownerContentApproved", version: "ownerApprovalVersion" },
  { flag: "medicalWordingApproved", version: "medicalApprovalVersion" },
  { flag: "legalPublicationApproved", version: "legalApprovalVersion" },
] as const;

const leadMagnetApprovalBindings = [
  { flag: "ownerContentApproved", version: "ownerApprovalVersion" },
  { flag: "privacyApproved", version: "privacyApprovalVersion" },
  { flag: "deliverySetupApproved", version: "deliveryApprovalVersion" },
] as const;

function asRecord(value: unknown): UnknownRecord | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as UnknownRecord)
    : undefined;
}

function nonEmptyString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function localizedText(value: unknown): LocalizedQuizText | undefined {
  const record = asRecord(value);
  const he = nonEmptyString(record?.he);
  const ru = nonEmptyString(record?.ru);
  return he && ru ? { he, ru } : undefined;
}

function positiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function referenceId(value: unknown): string | undefined {
  const reference = asRecord(value);
  return reference?._type === "reference" ? nonEmptyString(reference._ref) : undefined;
}

function targetMatchesReference(
  reference: unknown,
  target: unknown,
  expectedType: "service" | "leadMagnet",
): boolean {
  const referenceKey = referenceId(reference);
  const targetRecord = asRecord(target);
  const targetId = nonEmptyString(targetRecord?._id);
  return Boolean(
    referenceKey && targetId && referenceKey === targetId && targetRecord?._type === expectedType,
  );
}

async function hasApprovedSnapshot(
  document: UnknownRecord,
  type: "quiz" | "service" | "leadMagnet",
  bindings: readonly ApprovalBinding[],
): Promise<"approved" | "unapproved" | "fingerprint"> {
  const contentVersion = document.contentVersion;
  if (
    document.lifecycle !== "approved" ||
    !positiveInteger(contentVersion) ||
    document.approvedContentVersion !== contentVersion ||
    !bindings.every(
      ({ flag, version }) => document[flag] === true && document[version] === contentVersion,
    )
  ) {
    return "unapproved";
  }

  const storedFingerprint = nonEmptyString(document.approvedContentFingerprint);
  if (!storedFingerprint || !/^[a-f0-9]{64}$/.test(storedFingerprint)) {
    return "fingerprint";
  }

  try {
    const computedFingerprint = await computeQuizApprovalFingerprint(type, document);
    return computedFingerprint === storedFingerprint ? "approved" : "fingerprint";
  } catch {
    return "fingerprint";
  }
}

function publicQuizFingerprintInput(document: UnknownRecord): UnknownRecord {
  const results = Array.isArray(document.results)
    ? document.results.map((candidate) => {
        const result = asRecord(candidate);
        if (!result) return candidate;

        return Object.fromEntries(
          [
            "_type",
            "key",
            "priority",
            "title",
            "summary",
            "primaryDestination",
            "service",
            "leadMagnet",
            "productHandles",
          ]
            .filter((key) => result[key] !== undefined && result[key] !== null)
            .map((key) => [key, result[key]]),
        );
      })
    : document.results;

  return { ...document, results };
}

function normalizeQuestions(value: unknown): QuizDefinition["questions"] | undefined {
  if (!Array.isArray(value)) return undefined;

  const questions = value.map((candidate) => {
    const question = asRecord(candidate);
    const key = nonEmptyString(question?.key);
    const prompt = localizedText(question?.prompt);
    if (!key || !prompt || !Array.isArray(question?.options)) return null;

    const options = question.options.map((optionCandidate) => {
      const option = asRecord(optionCandidate);
      const optionKey = nonEmptyString(option?.key);
      const label = localizedText(option?.label);
      if (!optionKey || !label || !Array.isArray(option?.scores)) return null;

      const scores = option.scores.map((scoreCandidate) => {
        const score = asRecord(scoreCandidate);
        const resultKey = nonEmptyString(score?.resultKey);
        return resultKey && typeof score?.score === "number"
          ? { resultKey, score: score.score }
          : null;
      });
      if (scores.some((score) => score === null)) return null;

      return { key: optionKey, label, scores };
    });
    if (options.some((option) => option === null)) return null;

    return { key, prompt, options };
  });

  return questions.some((question) => question === null)
    ? undefined
    : (questions as QuizDefinition["questions"]);
}

function normalizeDestination(
  result: UnknownRecord,
  resultKey: string,
): QuizDestination | undefined {
  if (result.primaryDestination === "service" && referenceId(result.service)) {
    return { kind: "service", serviceKey: resultKey };
  }
  if (result.primaryDestination === "leadMagnet" && referenceId(result.leadMagnet)) {
    return { kind: "lead-magnet", leadMagnetKey: resultKey };
  }
  if (
    result.primaryDestination === "products" &&
    Array.isArray(result.productHandles) &&
    result.productHandles.every((handle) => typeof handle === "string")
  ) {
    return {
      kind: "products",
      productHandles: result.productHandles as string[],
    };
  }
  return undefined;
}

function normalizeResults(value: unknown): QuizDefinition["results"] | undefined {
  if (!Array.isArray(value)) return undefined;

  const results = value.map((candidate) => {
    const result = asRecord(candidate);
    const key = nonEmptyString(result?.key);
    const title = localizedText(result?.title);
    const summary = localizedText(result?.summary);
    const destination = result && key ? normalizeDestination(result, key) : undefined;
    if (
      !result ||
      !key ||
      !title ||
      !summary ||
      !destination ||
      typeof result.priority !== "number"
    ) {
      return null;
    }

    return { key, priority: result.priority, title, summary, destination };
  });

  return results.some((result) => result === null)
    ? undefined
    : (results as QuizDefinition["results"]);
}

function normalizeQuizDefinition(document: UnknownRecord): QuizDefinition | undefined {
  const quizKey = nonEmptyString(document.quizKey);
  const title = localizedText(document.title);
  const introduction = localizedText(document.introduction);
  const disclaimer = localizedText(document.disclaimer);
  const answerProcessingConsentCopy = localizedText(document.answerProcessingConsentCopy);
  const questions = normalizeQuestions(document.questions);
  const results = normalizeResults(document.results);

  if (
    !quizKey ||
    !title ||
    !introduction ||
    !disclaimer ||
    !answerProcessingConsentCopy ||
    !questions ||
    !results
  ) {
    return undefined;
  }

  const definition: QuizDefinition = {
    mode: "live",
    quizKey,
    title,
    introduction,
    disclaimer,
    answerProcessingConsentCopy,
    questions,
    results,
  };
  return validateQuizDefinition(definition).valid ? definition : undefined;
}

function localizedSlugMatchesRoute(target: UnknownRecord, routeSlug: string): boolean {
  const slug = asRecord(target.slug);
  return [slug?.he, slug?.ru].every(
    (candidate) => nonEmptyString(asRecord(candidate)?.current) === routeSlug,
  );
}

function hasPortableText(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.some((blockCandidate) => {
      const block = asRecord(blockCandidate);
      return (
        Array.isArray(block?.children) &&
        block.children.some(
          (childCandidate) =>
            asRecord(childCandidate)?._type === "span" &&
            Boolean(nonEmptyString(asRecord(childCandidate)?.text)),
        )
      );
    })
  );
}

function servicePublicShapeIsComplete(target: UnknownRecord): boolean {
  const description = asRecord(target.fullDescription);
  const faq = target.faq;
  return Boolean(
    localizedText(target.name) &&
    localizedText(target.shortDescription) &&
    hasPortableText(description?.he) &&
    hasPortableText(description?.ru) &&
    Array.isArray(faq) &&
    faq.length > 0 &&
    faq.every((candidate) => {
      const item = asRecord(candidate);
      return Boolean(localizedText(item?.question) && localizedText(item?.answer));
    }) &&
    (target.priceFrom === undefined ||
      (typeof target.priceFrom === "number" && target.priceFrom >= 0)),
  );
}

async function resolveApprovedService(
  rawResult: UnknownRecord,
  destination: QuizDestination,
  locale: QuizLocale,
): Promise<ResolvedQuizDestination | null> {
  if (destination.kind !== "service") return null;
  const target = asRecord(rawResult.serviceTarget);
  if (!target || !targetMatchesReference(rawResult.service, target, "service")) {
    return null;
  }
  if ((await hasApprovedSnapshot(target, "service", serviceApprovalBindings)) !== "approved") {
    return null;
  }

  const category = nonEmptyString(target.category);
  const label = localizedText(target.name)?.[locale];
  if (
    !category ||
    !isServiceSlug(category) ||
    !localizedSlugMatchesRoute(target, category) ||
    !servicePublicShapeIsComplete(target) ||
    !label
  ) {
    return null;
  }

  return {
    destination,
    href: `/${locale}/services/${category}`,
    label,
  };
}

async function approvedLeadMagnetExists(rawResult: UnknownRecord): Promise<boolean> {
  const target = asRecord(rawResult.leadMagnetTarget);
  if (!target || !targetMatchesReference(rawResult.leadMagnet, target, "leadMagnet")) {
    return false;
  }
  if (
    (await hasApprovedSnapshot(target, "leadMagnet", leadMagnetApprovalBindings)) !== "approved"
  ) {
    return false;
  }

  const approvedPdfSha256 = nonEmptyString(target.approvedPdfSha256);
  const currentPdfSha256 = nonEmptyString(asRecord(target.pdfAsset)?.sha256);
  return Boolean(approvedPdfSha256 && currentPdfSha256 && approvedPdfSha256 === currentPdfSha256);
}

export async function approveSanityQuizRecord(
  value: unknown,
  locale: QuizLocale,
  resolveProducts: ProductDestinationResolver,
): Promise<QuizRepositoryDecision> {
  const document = asRecord(value);
  if (!document) return { status: "unavailable", reason: "missing" };

  const approval = await hasApprovedSnapshot(
    publicQuizFingerprintInput(document),
    "quiz",
    quizApprovalBindings,
  );
  if (approval !== "approved") {
    return {
      status: "unavailable",
      reason: approval === "fingerprint" ? "fingerprint" : "unapproved",
    };
  }

  const definition = normalizeQuizDefinition(document);
  if (!definition || !Array.isArray(document.results)) {
    return { status: "unavailable", reason: "invalid" };
  }

  const resolvedDestinations: ResolvedQuizDestination[] = [];
  for (const [index, result] of definition.results.entries()) {
    const rawResult = asRecord(document.results[index]);
    if (!rawResult || rawResult.key !== result.key) {
      return { status: "unavailable", reason: "invalid" };
    }

    if (result.destination.kind === "service") {
      const resolved = await resolveApprovedService(rawResult, result.destination, locale);
      if (resolved) resolvedDestinations.push(resolved);
      continue;
    }

    if (result.destination.kind === "lead-magnet") {
      // T2.2 deliberately has no lead/contact/delivery route. Recheck the
      // dereferenced target anyway, then keep the CTA unavailable until T2.3.
      await approvedLeadMagnetExists(rawResult);
      continue;
    }

    try {
      const resolved = await resolveProducts(result.destination.productHandles, locale);
      if (resolved) {
        resolvedDestinations.push({
          destination: result.destination,
          ...resolved,
        });
      }
    } catch {
      // Current catalog failures are an unavailable destination, never a
      // reason to leak data or substitute a TEST/product URL.
    }
  }

  return {
    status: "available",
    data: { definition, resolvedDestinations },
  };
}
