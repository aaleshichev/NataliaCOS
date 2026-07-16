import { defineArrayMember, defineField, defineType } from "sanity";

import { approvalFingerprintField } from "../approval/fingerprint";
import { approvalVersionField } from "../approval/versionedApproval";

const medusaHandlePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const stableKeyPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const canonicalKeys = [
  { title: "Acne", value: "acne" },
  { title: "Pigmentation", value: "pigmentation" },
  { title: "Rosacea", value: "rosacea" },
  { title: "Dull skin", value: "dull-skin" },
  { title: "Other", value: "other" },
];
const canonicalKeyValues = new Set(canonicalKeys.map(({ value }) => value));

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

function hasLocalizedSlug(value: unknown): boolean {
  return (
    isRecord(value) &&
    isRecord(value.he) &&
    hasText(value.he.current) &&
    isRecord(value.ru) &&
    hasText(value.ru.current)
  );
}

function hasLocalizedPortableText(value: unknown): boolean {
  return (
    isRecord(value) &&
    hasNonEmptyPortableTextSpan(value.he) &&
    hasNonEmptyPortableTextSpan(value.ru)
  );
}

function hasNonEmptyPortableTextSpan(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.some(
      (block) =>
        isRecord(block) &&
        Array.isArray(block.children) &&
        block.children.some(
          (child) =>
            isRecord(child) && child._type === "span" && hasText(child.text),
        ),
    )
  );
}

function hasReference(value: unknown): boolean {
  return isRecord(value) && hasText(value._ref);
}

function hasReferenceArray(value: unknown): boolean {
  return Array.isArray(value) && value.length > 0 && value.every(hasReference);
}

function hasProductHandles(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((handle) => hasText(handle) && medusaHandlePattern.test(handle))
  );
}

function hasCompleteFaq(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (item) =>
        isRecord(item) &&
        hasLocalizedText(item.question) &&
        hasLocalizedText(item.answer),
    )
  );
}

function hasCompleteSeo(value: unknown): boolean {
  return (
    isRecord(value) &&
    hasLocalizedText(value.title) &&
    hasLocalizedText(value.description)
  );
}

function approvedProblemPageMissingFields(document: UnknownRecord): string[] {
  const missing: string[] = [];

  if (
    !hasText(document.canonicalKey) ||
    !canonicalKeyValues.has(document.canonicalKey)
  ) {
    missing.push("valid canonical key");
  }
  if (
    document.canonicalKey === "other" &&
    (!hasText(document.customKey) || !stableKeyPattern.test(document.customKey))
  ) {
    missing.push("stable custom key for the Other problem type");
  }
  if (
    typeof document.contentVersion !== "number" ||
    !Number.isInteger(document.contentVersion) ||
    document.contentVersion < 1 ||
    document.approvedContentVersion !== document.contentVersion
  ) {
    missing.push("matching positive content and approved-content versions");
  }
  if (!hasLocalizedText(document.title)) missing.push("Hebrew/Russian title");
  if (!hasLocalizedSlug(document.slug)) missing.push("Hebrew/Russian slug");
  if (!hasLocalizedText(document.intro)) missing.push("Hebrew/Russian intro");
  if (!hasLocalizedPortableText(document.problem)) {
    missing.push("Hebrew/Russian problem explanation");
  }
  if (!hasLocalizedPortableText(document.possibleCauses)) {
    missing.push("Hebrew/Russian possible causes");
  }
  if (!hasLocalizedPortableText(document.natalyaApproach)) {
    missing.push("Hebrew/Russian Natalya approach");
  }
  if (!hasReferenceArray(document.services)) missing.push("related services");
  const hasProducts = hasProductHandles(document.productHandles);
  if (!hasProducts && document.productsNotApplicable !== true) {
    missing.push(
      "related products or an explicit products-not-applicable flag",
    );
  }
  if (hasProducts && document.productsNotApplicable === true) {
    missing.push(
      "either related products or products-not-applicable, not both",
    );
  }
  const hasCases = hasReferenceArray(document.beforeAfterCases);
  if (!hasCases && document.casesNotAvailable !== true) {
    missing.push("approved cases or an explicit cases-not-available flag");
  }
  if (hasCases && document.casesNotAvailable === true) {
    missing.push("either approved cases or cases-not-available, not both");
  }
  if (!hasCompleteFaq(document.faq)) missing.push("complete bilingual FAQ");
  const hasFromNatalya = hasReference(document.fromNatalyaBlock);
  if (!hasFromNatalya && document.fromNatalyaNotApplicable !== true) {
    missing.push(
      "a From Natalya block or an explicit From-Natalya-not-applicable flag",
    );
  }
  if (hasFromNatalya && document.fromNatalyaNotApplicable === true) {
    missing.push(
      "either a From Natalya block or From-Natalya-not-applicable, not both",
    );
  }
  if (!hasCompleteSeo(document.seo)) missing.push("complete bilingual SEO");
  if (document.ownerContentApproved !== true) {
    missing.push("owner content approval");
  }
  if (document.medicalWordingApproved !== true) {
    missing.push("medical wording approval");
  }
  if (document.legalApproved !== true) missing.push("legal approval");

  return missing;
}

function duplicateReferenceMessage(value: unknown): true | string {
  if (!Array.isArray(value)) return true;

  const references = value
    .filter(isRecord)
    .map((item) => item._ref)
    .filter(hasText);

  return new Set(references).size === references.length
    ? true
    : "Each referenced document may appear only once.";
}

export const problemSolutionPage = defineType({
  name: "problemSolutionPage",
  title: "Problem / solution page",
  type: "document",
  description:
    "SEO-oriented bilingual educational page. Approval fails closed until Natalya, medical wording, and legal review are all explicitly approved.",
  initialValue: {
    lifecycle: "draft",
    contentVersion: 1,
    ownerContentApproved: false,
    medicalWordingApproved: false,
    legalApproved: false,
    productsNotApplicable: false,
    casesNotAvailable: false,
    fromNatalyaNotApplicable: false,
  },
  groups: [
    { name: "workflow", title: "Workflow and approvals" },
    { name: "content", title: "Bilingual page content" },
    { name: "relations", title: "Related content" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "canonicalKey",
      title: "Canonical problem key",
      type: "string",
      group: "workflow",
      description:
        "Stable language-neutral key. Do not change it after a route is released.",
      options: { layout: "dropdown", list: canonicalKeys },
      validation: (rule) =>
        rule.required().custom(async (value, context) => {
          if (!hasText(value) || !context.document?._id) return true;
          if (value === "other") return true;

          const documentId = context.document._id.replace(/^drafts\./, "");
          const isUnique = await context
            .getClient({ apiVersion: "2026-07-16" })
            .fetch<boolean>(
              `!defined(*[
                _type == "problemSolutionPage" &&
                canonicalKey == $canonicalKey &&
                !(_id in [$draftId, $publishedId])
              ][0]._id)`,
              {
                canonicalKey: value,
                draftId: `drafts.${documentId}`,
                publishedId: documentId,
              },
            );

          return (
            isUnique || "Another problem page already uses this canonical key."
          );
        }),
    }),
    defineField({
      name: "customKey",
      title: "Stable custom key",
      type: "string",
      group: "workflow",
      description:
        'Required only for Canonical problem key = "Other". Together they form the effective key `other:<customKey>`, allowing future problem pages without weakening stable known keys.',
      hidden: ({ document }) => document?.canonicalKey !== "other",
      validation: (rule) =>
        rule.max(96).custom(async (value, context) => {
          if (context.document?.canonicalKey !== "other") return true;
          if (!hasText(value)) {
            return 'Canonical key "Other" requires a stable custom key.';
          }
          if (!stableKeyPattern.test(value)) {
            return "Use lowercase letters, numbers, and single hyphens only.";
          }
          if (!context.document?._id) return true;

          const documentId = context.document._id.replace(/^drafts\./, "");
          const isUnique = await context
            .getClient({ apiVersion: "2026-07-16" })
            .fetch<boolean>(
              `!defined(*[
                _type == "problemSolutionPage" &&
                canonicalKey == "other" &&
                customKey == $customKey &&
                !(_id in [$draftId, $publishedId])
              ][0]._id)`,
              {
                customKey: value,
                draftId: `drafts.${documentId}`,
                publishedId: documentId,
              },
            );

          return (
            isUnique ||
            "Another Other problem page already uses this effective key."
          );
        }),
    }),
    defineField({
      name: "contentVersion",
      title: "Current content version",
      type: "number",
      group: "workflow",
      description:
        "Increment this positive integer whenever public HE/RU copy, SEO, FAQ, services, products, cases or From Natalya routing changes. Return the page to review and repeat every approval.",
      validation: (rule) => rule.required().integer().positive(),
    }),
    defineField({
      name: "approvedContentVersion",
      title: "Approved content version",
      type: "number",
      group: "workflow",
      readOnly: true,
      description:
        "Set equal to Current content version only after owner, professional medical and legal review cover that exact version.",
      hidden: ({ document }) => document?.lifecycle === "draft",
      validation: (rule) => rule.integer().positive(),
    }),
    approvalFingerprintField("workflow"),
    defineField({
      name: "lifecycle",
      title: "Editorial lifecycle",
      type: "string",
      group: "workflow",
      description:
        "Sanity Publish is not storefront approval. The storefront must require lifecycle=approved, matching content versions and every readiness flag at runtime.",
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
            return "The page document is unavailable for approval validation.";
          }

          const missing = approvedProblemPageMissingFields(context.document);
          return missing.length === 0
            ? true
            : `Cannot approve this page. Complete: ${missing.join(", ")}.`;
        }),
    }),
    defineField({
      name: "ownerContentApproved",
      title: "Content approved by Natalya",
      type: "boolean",
      group: "workflow",
      description:
        "Enable only after Natalya explicitly approves both Hebrew and Russian public content for the matching Current content version.",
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
      title: "Professional medical wording approved",
      type: "boolean",
      group: "workflow",
      description:
        "Enable only after Natalya professionally reviews all causes, treatment wording, limitations, and claims for the matching Current content version.",
      validation: (rule) => rule.required(),
    }),
    approvalVersionField({
      flagName: "medicalWordingApproved",
      group: "workflow",
      name: "medicalApprovalVersion",
      title: "Professional approval covers version",
    }),
    defineField({
      name: "legalApproved",
      title: "Legal publication approval",
      type: "boolean",
      group: "workflow",
      description:
        "Enable only after the required Israeli legal/privacy review approves publication of the matching Current content version.",
      validation: (rule) => rule.required(),
    }),
    approvalVersionField({
      flagName: "legalApproved",
      group: "workflow",
      name: "legalApprovalVersion",
      title: "Legal approval covers version",
    }),
    defineField({
      name: "title",
      title: "Page title",
      type: "localizedString",
      group: "content",
    }),
    defineField({
      name: "slug",
      title: "Localized slug",
      type: "localizedSlug",
      group: "content",
      description:
        "Explicit stable route segments for Hebrew and Russian. Keep them unchanged after launch.",
      validation: (rule) =>
        rule.custom(async (value, context) => {
          if (!hasLocalizedSlug(value) || !context.document?._id) return true;

          const documentId = context.document._id.replace(/^drafts\./, "");
          const localizedSlug = value as UnknownRecord;
          const hebrewSlug = localizedSlug.he as UnknownRecord;
          const russianSlug = localizedSlug.ru as UnknownRecord;
          const isUnique = await context
            .getClient({ apiVersion: "2026-07-16" })
            .fetch<boolean>(
              `!defined(*[
                _type == "problemSolutionPage" &&
                !(_id in [$draftId, $publishedId]) &&
                (
                  slug.he.current == $hebrewSlug ||
                  slug.ru.current == $russianSlug
                )
              ][0]._id)`,
              {
                hebrewSlug: hebrewSlug.current,
                russianSlug: russianSlug.current,
                draftId: `drafts.${documentId}`,
                publishedId: documentId,
              },
            );

          return (
            isUnique ||
            "A localized slug is already used by another problem page."
          );
        }),
    }),
    defineField({
      name: "intro",
      title: "Introduction",
      type: "localizedText",
      group: "content",
      description:
        "A concise educational introduction in Hebrew and Russian, without diagnostic or guaranteed-result language.",
    }),
    defineField({
      name: "problem",
      title: "Understanding the problem",
      type: "localizedPortableText",
      group: "content",
    }),
    defineField({
      name: "possibleCauses",
      title: "Possible causes",
      type: "localizedPortableText",
      group: "content",
      description:
        "Use cautious educational language. Do not present a page visit as diagnosis.",
    }),
    defineField({
      name: "natalyaApproach",
      title: "Natalya's approach",
      type: "localizedPortableText",
      group: "content",
      description:
        "Professionally approved bilingual explanation of assessment and possible care routes, without promises.",
    }),
    defineField({
      name: "services",
      title: "Related services",
      type: "array",
      group: "relations",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "service" }],
          options: { filter: 'lifecycle == "approved"' },
        }),
      ],
      description:
        "Picker filtering is editorial UX only. Storefront loaders must dereference every service and re-check approved lifecycle, versions, fingerprint and readiness flags.",
      validation: (rule) =>
        rule
          .unique()
          .max(12)
          .custom((value) => duplicateReferenceMessage(value)),
    }),
    defineField({
      name: "productHandles",
      title: "Related Medusa product handles",
      type: "array",
      group: "relations",
      description:
        "Owner-curated, language-neutral product handles. Never infer recommendations from a skin concern.",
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
              hasProductHandles(value)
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
        "Enable only when Natalya has confirmed that no storefront product recommendation truthfully belongs on this page. This prevents invented product links.",
      validation: (rule) =>
        rule.required().custom((value, context) => {
          return value === true &&
            hasProductHandles(context.document?.productHandles)
            ? "Products not applicable cannot be enabled while product handles are present."
            : true;
        }),
    }),
    defineField({
      name: "beforeAfterCases",
      title: "Related before / after cases",
      type: "array",
      group: "relations",
      description:
        "The storefront must additionally filter these references to lifecycle=approved and consent.status=approved with website scope.",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "beforeAfterCase" }],
          options: {
            filter:
              'lifecycle == "approved" && consent.status == "approved" && consent.websiteScope == true',
          },
        }),
      ],
      validation: (rule) =>
        rule
          .unique()
          .max(12)
          .custom((value, context) => {
            const duplicateMessage = duplicateReferenceMessage(value);
            if (duplicateMessage !== true) return duplicateMessage;

            return context.document?.casesNotAvailable === true &&
              hasReferenceArray(value)
              ? "Remove case references or turn off Cases not available; both cannot be true."
              : true;
          }),
    }),
    defineField({
      name: "casesNotAvailable",
      title: "Approved cases not available",
      type: "boolean",
      group: "relations",
      description:
        "Enable only when no consented, approved case is currently available for this page. Never substitute a pending or social-media-only case.",
      validation: (rule) =>
        rule.required().custom((value, context) => {
          return value === true &&
            hasReferenceArray(context.document?.beforeAfterCases)
            ? "Cases not available cannot be enabled while case references are present."
            : true;
        }),
    }),
    defineField({
      name: "faq",
      title: "Frequently asked questions",
      type: "array",
      group: "content",
      of: [defineArrayMember({ type: "faqItem" })],
      validation: (rule) => rule.unique().max(20),
    }),
    defineField({
      name: "fromNatalyaBlock",
      title: "From Natalya block",
      type: "reference",
      group: "relations",
      to: [{ type: "fromNatalyaBlock" }],
      options: {
        filter: 'placement == "problem" && lifecycle == "approved"',
      },
      description:
        "The picker filter is editorial UX only. The storefront must dereference and require the block's approved lifecycle, matching content versions and approval flags on every read.",
      validation: (rule) =>
        rule.custom((value, context) => {
          return context.document?.fromNatalyaNotApplicable === true &&
            hasReference(value)
            ? "Remove the From Natalya reference or turn off From Natalya not applicable; both cannot be true."
            : true;
        }),
    }),
    defineField({
      name: "fromNatalyaNotApplicable",
      title: "From Natalya block not applicable",
      type: "boolean",
      group: "relations",
      description:
        "Enable only after an explicit editorial decision that this page should not include a From Natalya block; do not create filler copy to satisfy approval.",
      validation: (rule) =>
        rule.required().custom((value, context) => {
          return value === true &&
            hasReference(context.document?.fromNatalyaBlock)
            ? "From Natalya not applicable cannot be enabled while a block is referenced."
            : true;
        }),
    }),
    defineField({
      name: "seo",
      title: "Search metadata",
      type: "object",
      group: "seo",
      description:
        "Bilingual metadata. The page remains draft/noindex in the storefront until lifecycle and every approval gate pass.",
      fields: [
        defineField({
          name: "title",
          title: "SEO title",
          type: "localizedString",
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "description",
          title: "SEO description",
          type: "localizedText",
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "shareImage",
          title: "Optional social share image",
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              title: "Alternative text",
              type: "localizedString",
              validation: (rule) => rule.required(),
            }),
          ],
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: "title.he",
      russianTitle: "title.ru",
      canonicalKey: "canonicalKey",
      customKey: "customKey",
      lifecycle: "lifecycle",
      contentVersion: "contentVersion",
      approvedContentVersion: "approvedContentVersion",
      media: "seo.shareImage",
    },
    prepare: ({
      title,
      russianTitle,
      canonicalKey,
      customKey,
      lifecycle,
      contentVersion,
      approvedContentVersion,
      media,
    }) => ({
      title:
        title ||
        russianTitle ||
        customKey ||
        canonicalKey ||
        "Untitled problem page",
      subtitle: [
        canonicalKey === "other" && customKey
          ? `other:${customKey}`
          : canonicalKey,
        lifecycle,
        `version ${contentVersion ?? "?"}/${approvedContentVersion ?? "not approved"}`,
        russianTitle,
      ]
        .filter(Boolean)
        .join(" · "),
      media,
    }),
  },
});
