export const managedApprovalTypes = [
  "service",
  "quiz",
  "leadMagnet",
  "beforeAfterCase",
  "problemSolutionPage",
  "fromNatalyaBlock",
] as const;

export type ManagedApprovalType = (typeof managedApprovalTypes)[number];

const managedApprovalTypeSet = new Set<string>(managedApprovalTypes);

const reviewedFieldAllowlist: Record<ManagedApprovalType, readonly string[]> = {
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
  beforeAfterCase: [
    "caseKey",
    "title",
    "summary",
    "timeframe",
    "whatWasDone",
    "protocol",
    "service",
    "productHandles",
    "productsNotApplicable",
    "natalyaComment",
    "natalyaVideo",
  ],
  problemSolutionPage: [
    "canonicalKey",
    "customKey",
    "title",
    "slug",
    "intro",
    "problem",
    "possibleCauses",
    "natalyaApproach",
    "services",
    "productHandles",
    "productsNotApplicable",
    "beforeAfterCases",
    "casesNotAvailable",
    "faq",
    "fromNatalyaBlock",
    "fromNatalyaNotApplicable",
    "seo",
  ],
  fromNatalyaBlock: ["placement", "media", "text"],
};

const nestedSystemKeys = new Set([
  "_id",
  "_rev",
  "_createdAt",
  "_updatedAt",
  "_key",
]);

type JsonPrimitive = boolean | number | string | null;
type CanonicalJson =
  JsonPrimitive | CanonicalJson[] | { [key: string]: CanonicalJson };
type UnknownRecord = Record<string, unknown>;

export function isManagedApprovalType(
  value: unknown,
): value is ManagedApprovalType {
  return typeof value === "string" && managedApprovalTypeSet.has(value);
}

function asRecord(value: unknown): UnknownRecord | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as UnknownRecord)
    : undefined;
}

function pickFields(
  document: UnknownRecord,
  fields: readonly string[],
): UnknownRecord {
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

function projectProtectedImage(value: unknown): UnknownRecord | undefined {
  const descriptor = asRecord(value);
  return descriptor
    ? pickFields(descriptor, ["sha256", "width", "height", "alt"])
    : undefined;
}

function projectCaseConsent(value: unknown): UnknownRecord | undefined {
  const consent = asRecord(value);
  return consent
    ? pickFields(consent, [
        "status",
        "websiteScope",
        "approvedAt",
        "approvalReference",
        "approvedContentVersion",
        "approvedBeforeStorageKey",
        "approvedBeforeSha256",
        "approvedAfterStorageKey",
        "approvedAfterSha256",
      ])
    : undefined;
}

function projectReviewedFields(
  type: ManagedApprovalType,
  document: UnknownRecord,
): UnknownRecord {
  const reviewedFields = pickFields(document, reviewedFieldAllowlist[type]);

  if (type === "leadMagnet") {
    const pdfAsset = projectPdfAsset(document.pdfAsset);
    if (pdfAsset) reviewedFields.pdfAsset = pdfAsset;
  }

  if (type === "beforeAfterCase") {
    const beforeImage = projectProtectedImage(document.beforeImage);
    const afterImage = projectProtectedImage(document.afterImage);
    const consent = projectCaseConsent(document.consent);
    if (beforeImage) reviewedFields.beforeImage = beforeImage;
    if (afterImage) reviewedFields.afterImage = afterImage;
    if (consent) reviewedFields.consent = consent;
  }

  return reviewedFields;
}

function canonicalize(value: unknown): CanonicalJson | undefined {
  if (value === null || typeof value === "string" || typeof value === "boolean")
    return value;

  if (typeof value === "number") return Number.isFinite(value) ? value : null;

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
  return Array.from(new Uint8Array(bytes), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export async function computeApprovalFingerprint(
  type: ManagedApprovalType,
  document: unknown,
): Promise<string> {
  const record = asRecord(document);
  if (!record)
    throw new TypeError("Approval fingerprints require a document object.");

  const canonicalPayload = canonicalize({
    fingerprintVersion: 2,
    reviewedFields: projectReviewedFields(type, record),
    type,
  });
  const crypto = globalThis.crypto;
  if (!crypto?.subtle)
    throw new Error("Web Crypto SHA-256 is unavailable in this environment.");

  const bytes = new TextEncoder().encode(JSON.stringify(canonicalPayload));
  return toHex(await crypto.subtle.digest("SHA-256", bytes));
}
