import { defineArrayMember, defineField, defineType } from "sanity";

import { approvalFingerprintField } from "../approval/fingerprint";
import { approvalVersionField } from "../approval/versionedApproval";

const anonymousCaseKeyPattern = /^case-[a-f0-9]{16,32}$/;
const medusaHandlePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const protectedStorageKeyPattern = /^asset_[A-Za-z0-9_-]{24,128}$/;
const sha256Pattern = /^[a-f0-9]{64}$/;
const consentReferencePattern = /^consent_[A-Za-z0-9_-]{24,128}$/;

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function hasLocalizedText(value: unknown): boolean {
  return isRecord(value) && hasText(value.he) && hasText(value.ru);
}

function hasReference(value: unknown): boolean {
  return isRecord(value) && hasText(value._ref);
}

function isProtectedStorageKey(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    value !== value.trim() ||
    !protectedStorageKeyPattern.test(value)
  ) {
    return false;
  }

  return true;
}

function validateProtectedStorageKey(value: unknown): true | string {
  if (value === undefined) return true;

  return isProtectedStorageKey(value)
    ? true
    : "Use a server-generated opaque key in the form asset_<24–128 base64url characters>; URLs, paths, contact details and filenames are forbidden.";
}

function hasProtectedImageDescriptor(value: unknown): boolean {
  return (
    isRecord(value) &&
    isProtectedStorageKey(value.storageKey) &&
    hasText(value.sha256) &&
    sha256Pattern.test(value.sha256) &&
    typeof value.width === "number" &&
    Number.isInteger(value.width) &&
    value.width > 0 &&
    typeof value.height === "number" &&
    Number.isInteger(value.height) &&
    value.height > 0 &&
    hasLocalizedText(value.alt)
  );
}

function protectedImageIdentity(
  value: unknown,
): { sha256: string; storageKey: string } | undefined {
  if (
    !isRecord(value) ||
    !isProtectedStorageKey(value.storageKey) ||
    !hasText(value.sha256) ||
    !sha256Pattern.test(value.sha256)
  ) {
    return undefined;
  }

  return { sha256: value.sha256, storageKey: value.storageKey };
}

function getProductHandles(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter(
        (handle): handle is string =>
          hasText(handle) && medusaHandlePattern.test(handle),
      )
    : [];
}

function hasApprovedWebsiteConsent(
  value: unknown,
  document: UnknownRecord,
): boolean {
  const beforeImage = protectedImageIdentity(document.beforeImage);
  const afterImage = protectedImageIdentity(document.afterImage);

  return (
    isRecord(value) &&
    value.status === "approved" &&
    value.websiteScope === true &&
    hasText(value.approvedAt) &&
    hasText(value.approvalReference) &&
    consentReferencePattern.test(value.approvalReference) &&
    typeof document.contentVersion === "number" &&
    Number.isInteger(document.contentVersion) &&
    document.contentVersion > 0 &&
    value.approvedContentVersion === document.contentVersion &&
    Boolean(beforeImage) &&
    value.approvedBeforeStorageKey === beforeImage?.storageKey &&
    value.approvedBeforeSha256 === beforeImage?.sha256 &&
    Boolean(afterImage) &&
    value.approvedAfterStorageKey === afterImage?.storageKey &&
    value.approvedAfterSha256 === afterImage?.sha256
  );
}

function approvedCaseMissingFields(document: UnknownRecord): string[] {
  const missing: string[] = [];

  if (!hasText(document.caseKey)) missing.push("stable case key");
  if (
    typeof document.contentVersion !== "number" ||
    !Number.isInteger(document.contentVersion) ||
    document.contentVersion <= 0
  ) {
    missing.push("positive integer content version");
  }
  if (document.approvedContentVersion !== document.contentVersion) {
    missing.push("approved content version matching the current version");
  }
  if (document.ownerContentApproved !== true) {
    missing.push("owner content approval");
  }
  if (document.medicalWordingApproved !== true) {
    missing.push("professional wording approval");
  }
  if (document.legalPublicationApproved !== true) {
    missing.push("legal publication approval");
  }
  if (!hasLocalizedText(document.title)) missing.push("Hebrew/Russian title");
  if (!hasLocalizedText(document.summary)) {
    missing.push("Hebrew/Russian summary");
  }
  if (!hasReference(document.service)) missing.push("related service");
  if (!hasProtectedImageDescriptor(document.beforeImage)) {
    missing.push(
      "protected before-image descriptor and Hebrew/Russian alt text",
    );
  }
  if (!hasProtectedImageDescriptor(document.afterImage)) {
    missing.push(
      "protected after-image descriptor and Hebrew/Russian alt text",
    );
  }
  if (!hasLocalizedText(document.timeframe)) {
    missing.push("Hebrew/Russian timeframe");
  }
  if (!hasLocalizedText(document.whatWasDone)) {
    missing.push("Hebrew/Russian what-was-done copy");
  }
  if (!hasLocalizedText(document.protocol)) {
    missing.push("Hebrew/Russian protocol copy");
  }

  const productHandles = getProductHandles(document.productHandles);
  if (productHandles.length === 0 && document.productsNotApplicable !== true) {
    missing.push("product handles or an explicit products-not-applicable flag");
  }

  if (!hasApprovedWebsiteConsent(document.consent, document)) {
    missing.push(
      "approved, dated website consent bound to this content version and the exact protected before/after keys and hashes",
    );
  }

  return missing;
}

export const beforeAfterCase = defineType({
  name: "beforeAfterCase",
  title: "Before / after case",
  type: "document",
  description:
    "Public case content remains ineligible for the storefront until its lifecycle is approved and explicit website consent is approved, dated, and traceable. Every public text field, alt, key and comment must stay anonymous: never enter a client name, contact detail, diagnosis or medical history.",
  initialValue: {
    lifecycle: "draft",
    contentVersion: 1,
    ownerContentApproved: false,
    medicalWordingApproved: false,
    legalPublicationApproved: false,
    productsNotApplicable: false,
    consent: {
      status: "pending",
      websiteScope: false,
    },
  },
  groups: [
    { name: "workflow", title: "Workflow" },
    { name: "content", title: "Public bilingual content" },
    { name: "media", title: "Before / after media" },
    { name: "relations", title: "Services and products" },
    { name: "commentary", title: "Natalya's commentary" },
    { name: "consent", title: "Private consent record" },
  ],
  fields: [
    defineField({
      name: "caseKey",
      title: "Stable case key",
      type: "string",
      group: "workflow",
      description:
        "Language-neutral identifier used by code and analytics. Keep it stable after first use.",
      validation: (rule) =>
        rule
          .required()
          .max(96)
          .regex(anonymousCaseKeyPattern, {
            name: "anonymous case key (case- plus 16–32 lowercase hex characters)",
            invert: false,
          })
          .custom(async (value, context) => {
            if (!hasText(value) || !context.document?._id) return true;

            const documentId = context.document._id.replace(/^drafts\./, "");
            const isUnique = await context
              .getClient({ apiVersion: "2026-07-16" })
              .fetch<boolean>(
                `!defined(*[
                  _type == "beforeAfterCase" &&
                  caseKey == $caseKey &&
                  !(_id in [$draftId, $publishedId])
                ][0]._id)`,
                {
                  caseKey: value,
                  draftId: `drafts.${documentId}`,
                  publishedId: documentId,
                },
              );

            return isUnique || "Another case already uses this stable key.";
          }),
    }),
    defineField({
      name: "lifecycle",
      title: "Editorial lifecycle",
      type: "string",
      group: "workflow",
      description:
        "Sanity Publish is not website approval. The storefront must use only lifecycle=approved documents.",
      options: {
        layout: "radio",
        list: [
          { title: "Draft", value: "draft" },
          { title: "Ready for review", value: "review" },
          { title: "Approved for website", value: "approved" },
        ],
      },
      validation: (rule) =>
        rule.required().custom((lifecycle, context) => {
          if (lifecycle !== "approved") return true;
          if (!context.document) {
            return "The case document is unavailable for approval validation.";
          }

          const missing = approvedCaseMissingFields(context.document);
          return missing.length === 0
            ? true
            : `Cannot approve this case. Complete: ${missing.join(", ")}.`;
        }),
    }),
    defineField({
      name: "contentVersion",
      title: "Public content version",
      type: "number",
      group: "workflow",
      description:
        "Version of the exact bilingual copy, protocol, relations, and media covered by consent. Increment it whenever any public case content or either image changes; approved consent must name the same version.",
      validation: (rule) => rule.required().integer().positive(),
    }),
    defineField({
      name: "approvedContentVersion",
      title: "Last sealed content version",
      type: "number",
      group: "workflow",
      readOnly: true,
      description:
        "Set only by Seal reviewed snapshot. Consent still records its own independently approved version; both must match before website approval.",
      hidden: ({ document }) => document?.lifecycle === "draft",
      validation: (rule) => rule.integer().positive(),
    }),
    approvalFingerprintField("workflow"),
    defineField({
      name: "ownerContentApproved",
      title: "Case content approved by Natalya",
      type: "boolean",
      group: "workflow",
      description:
        "Enable only after Natalya approves the exact bilingual case description and relations.",
      validation: (rule) => rule.required(),
    }),
    approvalVersionField({
      flagName: "ownerContentApproved",
      group: "workflow",
      name: "ownerApprovalVersion",
      title: "Owner approval covers version",
    }),
    defineField({
      name: "medicalWordingApproved",
      title: "Professional wording approved",
      type: "boolean",
      group: "workflow",
      description:
        "Enable only after Natalya verifies the timeframe, protocol, limitations, and result wording.",
      validation: (rule) => rule.required(),
    }),
    approvalVersionField({
      flagName: "medicalWordingApproved",
      group: "workflow",
      name: "medicalApprovalVersion",
      title: "Professional approval covers version",
    }),
    defineField({
      name: "legalPublicationApproved",
      title: "Legal publication approved",
      type: "boolean",
      group: "workflow",
      description:
        "Enable only after the required legal/privacy review approves this case for website publication.",
      validation: (rule) => rule.required(),
    }),
    approvalVersionField({
      flagName: "legalPublicationApproved",
      group: "workflow",
      name: "legalApprovalVersion",
      title: "Legal approval covers version",
    }),
    defineField({
      name: "title",
      title: "Public case title",
      type: "localizedString",
      group: "content",
      description:
        "Use an anonymous, non-identifying title in both Hebrew and Russian.",
    }),
    defineField({
      name: "summary",
      title: "Public summary",
      type: "localizedText",
      group: "content",
      description:
        "Describe the case without identifying the client or promising guaranteed results.",
    }),
    defineField({
      name: "timeframe",
      title: "Result timeframe",
      type: "localizedString",
      group: "content",
      description:
        "State only the anonymous owner-confirmed period between the paired images in Hebrew and Russian; never include client identity or medical history.",
    }),
    defineField({
      name: "whatWasDone",
      title: "What was done",
      type: "localizedText",
      group: "content",
      description:
        "Bilingual factual, anonymous treatment summary. Do not infer procedures from the photographs or include client identity, contacts or medical history.",
    }),
    defineField({
      name: "protocol",
      title: "Protocol",
      type: "localizedText",
      group: "content",
      description:
        "Bilingual professionally approved, anonymous protocol wording without absolute medical guarantees, identity, contacts or medical history.",
    }),
    defineField({
      name: "beforeImage",
      title: "Protected before-image descriptor",
      type: "object",
      group: "media",
      description:
        "Never upload a client image to Sanity: standard Sanity image assets are public even with a private dataset. The real file stays only in the principal-approved private media provider and is delivered server-side through signed/proxied access. Store no URL or PII here. This descriptor is hidden until consent is explicitly approved.",
      hidden: ({ document }) => {
        const consent = document?.consent;
        return !isRecord(consent) || consent.status !== "approved";
      },
      fields: [
        defineField({
          name: "storageKey",
          title: "Opaque private-provider storage key",
          type: "string",
          description:
            "Provider-neutral opaque key only. Do not enter a URL, client name, contact detail, or health information.",
          validation: (rule) =>
            rule.required().custom(validateProtectedStorageKey),
        }),
        defineField({
          name: "sha256",
          title: "SHA-256",
          type: "string",
          validation: (rule) =>
            rule.required().regex(sha256Pattern, {
              name: "lowercase SHA-256",
              invert: false,
            }),
        }),
        defineField({
          name: "width",
          title: "Intrinsic width",
          type: "number",
          validation: (rule) => rule.required().integer().positive().max(20000),
        }),
        defineField({
          name: "height",
          title: "Intrinsic height",
          type: "number",
          validation: (rule) => rule.required().integer().positive().max(20000),
        }),
        defineField({
          name: "alt",
          title: "Alternative text",
          type: "localizedString",
          description:
            "Describe only the visible anonymous treatment state; never identify the client or add diagnosis/history.",
          validation: (rule) => rule.required(),
        }),
      ],
    }),
    defineField({
      name: "afterImage",
      title: "Protected after-image descriptor",
      type: "object",
      group: "media",
      description:
        "Never upload a client image to Sanity: standard Sanity image assets are public even with a private dataset. The real file stays only in the principal-approved private media provider and is delivered server-side through signed/proxied access. Store no URL or PII here. This descriptor is hidden until consent is explicitly approved.",
      hidden: ({ document }) => {
        const consent = document?.consent;
        return !isRecord(consent) || consent.status !== "approved";
      },
      fields: [
        defineField({
          name: "storageKey",
          title: "Opaque private-provider storage key",
          type: "string",
          description:
            "Provider-neutral opaque key only. Do not enter a URL, client name, contact detail, or health information.",
          validation: (rule) =>
            rule.required().custom(validateProtectedStorageKey),
        }),
        defineField({
          name: "sha256",
          title: "SHA-256",
          type: "string",
          validation: (rule) =>
            rule.required().regex(sha256Pattern, {
              name: "lowercase SHA-256",
              invert: false,
            }),
        }),
        defineField({
          name: "width",
          title: "Intrinsic width",
          type: "number",
          validation: (rule) => rule.required().integer().positive().max(20000),
        }),
        defineField({
          name: "height",
          title: "Intrinsic height",
          type: "number",
          validation: (rule) => rule.required().integer().positive().max(20000),
        }),
        defineField({
          name: "alt",
          title: "Alternative text",
          type: "localizedString",
          description:
            "Describe only the visible anonymous treatment state; never identify the client or add diagnosis/history.",
          validation: (rule) => rule.required(),
        }),
      ],
    }),
    defineField({
      name: "service",
      title: "Related service",
      type: "reference",
      group: "relations",
      to: [{ type: "service" }],
      options: { filter: 'lifecycle == "approved"' },
      description:
        "The picker shows approved services only. The storefront must still re-check lifecycle, versions, fingerprint and readiness flags after dereference.",
    }),
    defineField({
      name: "productHandles",
      title: "Products used (Medusa handles)",
      type: "array",
      group: "relations",
      description:
        "Add only confirmed storefront products actually used. Otherwise leave empty and explicitly mark products as not applicable.",
      of: [
        defineArrayMember({
          type: "string",
          validation: (rule) =>
            rule.required().regex(medusaHandlePattern, {
              name: "lowercase Medusa handle",
              invert: false,
            }),
        }),
      ],
      validation: (rule) =>
        rule
          .unique()
          .max(12)
          .custom((value, context) => {
            return context.document?.productsNotApplicable === true &&
              getProductHandles(value).length > 0
              ? "Remove product handles or turn off Products not applicable; both cannot be true."
              : true;
          }),
    }),
    defineField({
      name: "productsNotApplicable",
      title: "Products not applicable",
      type: "boolean",
      group: "relations",
      description:
        "Use only when no storefront product relation truthfully applies to this case. This prevents editors from inventing a product link just to pass approval.",
      validation: (rule) =>
        rule.required().custom((value, context) => {
          return value === true &&
            getProductHandles(context.document?.productHandles).length > 0
            ? "Products not applicable cannot be enabled while product handles are present."
            : true;
        }),
    }),
    defineField({
      name: "natalyaComment",
      title: "Optional comment from Natalya",
      type: "localizedText",
      group: "commentary",
      description:
        "Optional first-person context in both languages. Omit it until Natalya approves the exact anonymous wording; never include client identity, contacts, diagnosis or medical history.",
    }),
    defineField({
      name: "natalyaVideo",
      title: "Optional video comment",
      type: "videoFacade",
      group: "commentary",
      description:
        "Optional caption-complete Type-B video facade. Do not expose client identity in the poster, title, or captions.",
    }),
    defineField({
      name: "consent",
      title: "Website publication consent",
      type: "object",
      group: "consent",
      description:
        "Studio workflow record. Never infer consent from Instagram, Facebook, messages, attendance, or possession of the files. Because a Sanity dataset may be queryable, store only a non-sensitive opaque pointer here; the evidence itself stays in the approved private system.",
      options: { collapsible: true, collapsed: false },
      fields: [
        defineField({
          name: "status",
          title: "Consent status",
          type: "string",
          options: {
            layout: "radio",
            list: [
              { title: "Pending / not evidenced", value: "pending" },
              { title: "Explicitly approved", value: "approved" },
              { title: "Withdrawn", value: "withdrawn" },
            ],
          },
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "websiteScope",
          title: "Consent explicitly covers this website",
          type: "boolean",
          description:
            "Enable only when the recorded consent explicitly includes publication on this website. Social-media consent is not website consent.",
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "approvedAt",
          title: "Consent approval date",
          type: "datetime",
          description:
            "Date of the client's explicit approval. Retain it for audit if consent is later withdrawn.",
          hidden: ({ parent }) => parent?.status === "pending",
        }),
        defineField({
          name: "approvalReference",
          title: "Non-sensitive approval reference",
          type: "string",
          description:
            "Opaque pointer to evidence held in the approved private system. Never enter a client name, contact detail, health information, public URL, or the evidence itself.",
          hidden: ({ parent }) => parent?.status === "pending",
          validation: (rule) =>
            rule.min(8).max(160).regex(consentReferencePattern, {
              name: "opaque consent reference",
              invert: false,
            }),
        }),
        defineField({
          name: "approvedContentVersion",
          title: "Approved public content version",
          type: "number",
          description:
            "Exact Public content version covered by the recorded consent. If the public copy, protocol, relations, or media changes, create a new version and obtain renewed approval before publication.",
          hidden: ({ parent }) => parent?.status === "pending",
          validation: (rule) => rule.integer().positive(),
        }),
        defineField({
          name: "approvedBeforeStorageKey",
          title: "Approved before-image storage key",
          type: "string",
          description:
            "Exact opaque private-provider key for the consented before image. Store no URL, client details, or consent evidence.",
          hidden: ({ parent }) => parent?.status === "pending",
          validation: (rule) => rule.custom(validateProtectedStorageKey),
        }),
        defineField({
          name: "approvedBeforeSha256",
          title: "Approved before-image SHA-256",
          type: "string",
          description:
            "Exact lowercase SHA-256 digest of the consented before image.",
          hidden: ({ parent }) => parent?.status === "pending",
          validation: (rule) =>
            rule.regex(sha256Pattern, {
              name: "lowercase SHA-256",
              invert: false,
            }),
        }),
        defineField({
          name: "approvedAfterStorageKey",
          title: "Approved after-image storage key",
          type: "string",
          description:
            "Exact opaque private-provider key for the consented after image. Store no URL, client details, or consent evidence.",
          hidden: ({ parent }) => parent?.status === "pending",
          validation: (rule) => rule.custom(validateProtectedStorageKey),
        }),
        defineField({
          name: "approvedAfterSha256",
          title: "Approved after-image SHA-256",
          type: "string",
          description:
            "Exact lowercase SHA-256 digest of the consented after image.",
          hidden: ({ parent }) => parent?.status === "pending",
          validation: (rule) =>
            rule.regex(sha256Pattern, {
              name: "lowercase SHA-256",
              invert: false,
            }),
        }),
      ],
      validation: (rule) =>
        rule.required().custom((consent, context) => {
          if (!isRecord(consent)) return "A consent record is required.";

          if (consent.status === "approved") {
            return context.document &&
              hasApprovedWebsiteConsent(consent, context.document)
              ? true
              : "Approved consent requires website scope, approval date, a private approval reference, matching content version, and exact bindings to the current protected before/after storage keys and SHA-256 hashes.";
          }

          return context.document?.lifecycle === "approved"
            ? "Pending or withdrawn consent can never accompany an approved case."
            : true;
        }),
    }),
  ],
  preview: {
    select: {
      title: "title.he",
      russianTitle: "title.ru",
      caseKey: "caseKey",
      lifecycle: "lifecycle",
      consentStatus: "consent.status",
      timeframe: "timeframe.he",
    },
    prepare: ({
      title,
      russianTitle,
      caseKey,
      lifecycle,
      consentStatus,
      timeframe,
    }) => ({
      title: title || russianTitle || caseKey || "Untitled case",
      subtitle: [lifecycle, `consent: ${consentStatus || "missing"}`, timeframe]
        .filter(Boolean)
        .join(" · "),
    }),
  },
});
