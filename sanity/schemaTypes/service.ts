import { defineArrayMember, defineField, defineType } from "sanity";

import { approvalFingerprintField } from "../approval/fingerprint";
import { approvalVersionField } from "../approval/versionedApproval";

const serviceCategories = [
  { title: "Acne / אקנה / Акне", value: "acne" },
  {
    title: "Pigmentation / פיגמנטציה / Пигментация",
    value: "pigmentation",
  },
  { title: "Longevity", value: "longevity" },
  { title: "Laser / לייזר / Лазер", value: "laser" },
  {
    title: "Laser hair removal / הסרת שיער בלייזר / Лазерная эпиляция",
    value: "laser-hair-removal",
  },
  { title: "Other / אחר / Другое", value: "other" },
];
const serviceCategoryValues = new Set(
  serviceCategories.map(({ value }) => value),
);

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

function hasNonEmptyPortableText(value: unknown): boolean {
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

function hasLocalizedPortableText(value: unknown): boolean {
  return (
    isRecord(value) &&
    hasNonEmptyPortableText(value.he) &&
    hasNonEmptyPortableText(value.ru)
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

function approvedServiceMissingFields(document: UnknownRecord): string[] {
  const missing: string[] = [];

  if (!hasLocalizedText(document.name)) missing.push("Hebrew/Russian name");
  if (
    !hasText(document.category) ||
    !serviceCategoryValues.has(document.category)
  ) {
    missing.push("valid service category");
  }
  if (!hasLocalizedSlug(document.slug)) missing.push("Hebrew/Russian slug");
  if (!hasLocalizedText(document.shortDescription)) {
    missing.push("Hebrew/Russian short description");
  }
  if (!hasLocalizedPortableText(document.fullDescription)) {
    missing.push("non-empty Hebrew/Russian full description");
  }
  if (!hasCompleteFaq(document.faq)) missing.push("complete bilingual FAQ");
  if (
    document.priceFrom !== undefined &&
    (typeof document.priceFrom !== "number" || document.priceFrom < 0)
  ) {
    missing.push("valid optional owner-confirmed price");
  }
  if (
    typeof document.contentVersion !== "number" ||
    !Number.isInteger(document.contentVersion) ||
    document.contentVersion < 1 ||
    document.approvedContentVersion !== document.contentVersion
  ) {
    missing.push("matching positive content and approved-content versions");
  }
  if (document.ownerContentApproved !== true) {
    missing.push("owner content approval");
  }
  if (document.medicalWordingApproved !== true) {
    missing.push("professional medical wording approval");
  }
  if (document.legalPublicationApproved !== true) {
    missing.push("legal publication approval");
  }

  return missing;
}

export const service = defineType({
  name: "service",
  title: "Service",
  type: "document",
  description:
    "Public medical-adjacent service content. Sanity Publish alone is not website approval; conversion routes must dereference only approved services with matching versions and readiness flags.",
  initialValue: {
    lifecycle: "draft",
    contentVersion: 1,
    ownerContentApproved: false,
    medicalWordingApproved: false,
    legalPublicationApproved: false,
  },
  groups: [
    { name: "workflow", title: "Workflow and approvals" },
    { name: "basics", title: "Basics" },
    { name: "content", title: "Content" },
    { name: "media", title: "Video" },
    { name: "relations", title: "Related content" },
  ],
  fields: [
    defineField({
      name: "contentVersion",
      title: "Current content version",
      type: "number",
      group: "workflow",
      description:
        "Increment whenever public copy, price, FAQ, video or related content changes; then return to review and repeat every approval.",
      validation: (rule) => rule.required().integer().positive(),
    }),
    defineField({
      name: "approvedContentVersion",
      title: "Approved content version",
      type: "number",
      group: "workflow",
      readOnly: true,
      description:
        "Set equal to Current content version only after the owner, professional and legal reviewers approve that exact snapshot.",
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
        "Storefront and conversion loaders must repeat lifecycle, version, fingerprint and readiness checks after dereferencing this service.",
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
            return "The service document is unavailable for approval validation.";
          }

          const missing = approvedServiceMissingFields(context.document);
          return missing.length === 0
            ? true
            : `Cannot approve this service. Complete: ${missing.join(", ")}.`;
        }),
    }),
    defineField({
      name: "ownerContentApproved",
      title: "Content approved by Natalya",
      type: "boolean",
      group: "workflow",
      description:
        "Natalya approved the exact public content and relations for the matching Current content version.",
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
        "Natalya professionally reviewed claims, limitations and expected-result wording for the matching version.",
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
        "The matching version has the required Israeli legal/privacy/publication review.",
      validation: (rule) => rule.required(),
    }),
    approvalVersionField({
      flagName: "legalPublicationApproved",
      group: "workflow",
      name: "legalApprovalVersion",
      title: "Legal approval covers version",
    }),
    defineField({
      name: "name",
      title: "Service name",
      type: "localizedString",
      group: "basics",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      group: "basics",
      description:
        "A language-neutral taxonomy key. Storefront labels are localized for Hebrew and Russian.",
      options: { list: serviceCategories },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "localizedSlug",
      group: "basics",
      description:
        "Set an explicit route segment for Hebrew and Russian. Keep each value stable after launch.",
      validation: (rule) =>
        rule.required().custom(async (value, context) => {
          if (!hasLocalizedSlug(value) || !context.document?._id) return true;

          const documentId = context.document._id.replace(/^drafts\./, "");
          const localizedSlug = value as UnknownRecord;
          const hebrewSlug = localizedSlug.he as UnknownRecord;
          const russianSlug = localizedSlug.ru as UnknownRecord;
          const isUnique = await context
            .getClient({ apiVersion: "2026-07-16" })
            .fetch<boolean>(
              `!defined(*[
                _type == "service" &&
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

          return isUnique || "A localized service slug is already in use.";
        }),
    }),
    defineField({
      name: "shortDescription",
      title: "Short description",
      type: "localizedText",
      group: "content",
      description: "Used in service cards and page introductions.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "fullDescription",
      title: "Full description",
      type: "localizedPortableText",
      group: "content",
      description:
        "Explain who the service suits, how it works, and what a visitor can realistically expect without medical guarantees.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "videoFacade",
      title: "Procedure presentation video",
      type: "videoFacade",
      group: "media",
      description:
        "Optional until Natalya supplies the real Type-B video, poster, and caption tracks.",
    }),
    defineField({
      name: "priceFrom",
      title: "Price from (ILS)",
      type: "number",
      group: "basics",
      description:
        "Enter only an owner-confirmed amount in Israeli shekels (₪). Leave empty while pricing is pending.",
      validation: (rule) => rule.min(0).precision(2),
    }),
    defineField({
      name: "faq",
      title: "Frequently asked questions",
      type: "array",
      group: "content",
      of: [defineArrayMember({ type: "faqItem" })],
      validation: (rule) => rule.required().min(1).max(20),
    }),
    defineField({
      name: "relatedCases",
      title: "Related before / after cases",
      type: "array",
      group: "relations",
      description:
        "The picker shows only cases currently approved for website publication. The storefront must still independently enforce lifecycle, website-consent status/scope, matching content version, and exact protected-media key/hash bindings on every read.",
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
      validation: (rule) => rule.unique().max(12),
    }),
    defineField({
      name: "fromNatalyaBlock",
      title: "Related From Natalya block",
      type: "reference",
      group: "relations",
      to: [{ type: "fromNatalyaBlock" }],
      options: {
        filter: 'placement == $placement && lifecycle == "approved"',
        filterParams: { placement: "service" },
      },
      description:
        "The picker filter is editorial UX only. The storefront must independently require the block's approved lifecycle, matching versions and all approval flags.",
    }),
  ],
  preview: {
    select: {
      title: "name.he",
      russianTitle: "name.ru",
      category: "category",
      lifecycle: "lifecycle",
      contentVersion: "contentVersion",
      approvedContentVersion: "approvedContentVersion",
      media: "videoFacade.poster",
    },
    prepare: ({
      title,
      russianTitle,
      category,
      lifecycle,
      contentVersion,
      approvedContentVersion,
      media,
    }) => ({
      title: title || russianTitle || "Untitled service",
      subtitle: [
        category,
        lifecycle || "draft",
        `version ${contentVersion ?? "?"}/${approvedContentVersion ?? "not approved"}`,
        russianTitle,
      ]
        .filter(Boolean)
        .join(" · "),
      media,
    }),
  },
});
