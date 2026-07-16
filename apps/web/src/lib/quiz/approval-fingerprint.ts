export const quizApprovalTypes = ["service", "quiz", "leadMagnet"] as const;

export type QuizApprovalType = (typeof quizApprovalTypes)[number];

const reviewedFieldAllowlist: Record<QuizApprovalType, readonly string[]> = {
  service: [
    "name",
    "category",
    "slug",
    "shortDescription",
    "fullDescription",
    "videoFacade",
    "priceFrom",
    "faq",
    "relatedCases",
    "fromNatalyaBlock",
  ],
  quiz: [
    "quizKey",
    "title",
    "introduction",
    "questions",
    "results",
    "disclaimer",
    "answerProcessingConsentCopy",
  ],
  leadMagnet: [
    "title",
    "description",
    "slug",
    "coverImage",
    "deliveryChannel",
    "processingConsentCopy",
    "marketingConsentCopy",
    "welcomeSequence",
  ],
};

const nestedSystemKeys = new Set(["_id", "_rev", "_createdAt", "_updatedAt", "_key"]);

type JsonPrimitive = boolean | number | string | null;
type CanonicalJson = JsonPrimitive | CanonicalJson[] | { [key: string]: CanonicalJson };
type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as UnknownRecord)
    : undefined;
}

function pickFields(document: UnknownRecord, fields: readonly string[]): UnknownRecord {
  return Object.fromEntries(
    fields
      .filter((field) => document[field] !== undefined)
      .map((field) => [field, document[field]]),
  );
}

function projectPdfAsset(value: unknown): UnknownRecord | undefined {
  const descriptor = asRecord(value);
  return descriptor
    ? pickFields(descriptor, ["filename", "mimeType", "sha256", "sizeBytes"])
    : undefined;
}

function projectReviewedFields(type: QuizApprovalType, document: UnknownRecord): UnknownRecord {
  const reviewedFields = pickFields(document, reviewedFieldAllowlist[type]);

  if (type === "leadMagnet") {
    const pdfAsset = projectPdfAsset(document.pdfAsset);
    if (pdfAsset) reviewedFields.pdfAsset = pdfAsset;
  }

  return reviewedFields;
}

function canonicalize(value: unknown): CanonicalJson | undefined {
  if (value === null || typeof value === "string" || typeof value === "boolean") {
    return value;
  }

  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  if (Array.isArray(value)) {
    return value.map((item) => canonicalize(item) ?? null);
  }

  const record = asRecord(value);
  if (!record) return undefined;

  return Object.fromEntries(
    Object.keys(record)
      .filter((key) => !nestedSystemKeys.has(key))
      .sort()
      .flatMap((key) => {
        const canonicalValue = canonicalize(record[key]);
        return canonicalValue === undefined ? [] : [[key, canonicalValue]];
      }),
  );
}

function toHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Browser-framework-free copy of approval fingerprint v2. Keep the allowlist
 * aligned with `sanity/approval/fingerprintCore.ts`; golden tests protect the
 * server loader from trusting a stale or differently projected snapshot.
 */
export async function computeQuizApprovalFingerprint(
  type: QuizApprovalType,
  document: unknown,
): Promise<string> {
  const record = asRecord(document);
  if (!record) {
    throw new TypeError("Approval fingerprints require a document object.");
  }

  const canonicalPayload = canonicalize({
    fingerprintVersion: 2,
    reviewedFields: projectReviewedFields(type, record),
    type,
  });
  const crypto = globalThis.crypto;
  if (!crypto?.subtle) {
    throw new Error("Web Crypto SHA-256 is unavailable in this environment.");
  }

  const bytes = new TextEncoder().encode(JSON.stringify(canonicalPayload));
  return toHex(await crypto.subtle.digest("SHA-256", bytes));
}
