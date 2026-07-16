import { defineField, defineType } from "sanity";

import { approvalFingerprintField } from "../approval/fingerprint";
import { approvalVersionField } from "../approval/versionedApproval";

const placements = [
  { title: "Hero", value: "hero" },
  { title: "Service", value: "service" },
  { title: "Product", value: "product" },
  { title: "Before / after case", value: "case" },
  { title: "Problem / solution page", value: "problem" },
  { title: "Cart", value: "cart" },
  { title: "Thank-you page", value: "thankYou" },
  { title: "Not-found page", value: "notFound" },
];
const placementValues = new Set(placements.map(({ value }) => value));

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

function hasAsset(value: unknown): boolean {
  return isRecord(value) && isRecord(value.asset) && hasText(value.asset._ref);
}

function hasApprovedMedia(value: unknown): boolean {
  if (!isRecord(value)) return false;

  if (value.kind === "photo") {
    return (
      hasAsset(value.photo) &&
      isRecord(value.photo) &&
      hasLocalizedText(value.photo.alt)
    );
  }

  if (value.kind !== "video") return false;

  const captions = isRecord(value.captions) ? value.captions : undefined;
  return (
    hasAsset(value.video) &&
    hasAsset(value.poster) &&
    isRecord(value.poster) &&
    hasLocalizedText(value.poster.alt) &&
    hasAsset(captions?.he) &&
    hasAsset(captions?.ru) &&
    typeof value.durationSeconds === "number" &&
    Number.isInteger(value.durationSeconds) &&
    value.durationSeconds >= 15 &&
    value.durationSeconds <= 40
  );
}

function validateApprovedBlock(document: unknown): true | string {
  if (!isRecord(document) || document.lifecycle !== "approved") return true;

  const missing: string[] = [];
  if (
    !hasText(document.placement) ||
    !placementValues.has(document.placement)
  ) {
    missing.push("a valid placement");
  }
  if (!hasLocalizedText(document.text)) missing.push("Hebrew/Russian text");
  if (!hasApprovedMedia(document.media)) {
    missing.push("complete accessible public media");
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
    missing.push("professional wording approval");
  }
  if (document.legalPublicationApproved !== true) {
    missing.push("legal/media publication approval");
  }

  return missing.length === 0
    ? true
    : `Cannot approve this From Natalya block. Complete: ${missing.join(", ")}.`;
}

export const fromNatalyaBlock = defineType({
  name: "fromNatalyaBlock",
  title: "From Natalya block",
  type: "document",
  description:
    "Reusable public first-person content. Sanity Publish is not website approval; storefront loaders must require approved lifecycle, matching versions and every review flag.",
  initialValue: {
    lifecycle: "draft",
    contentVersion: 1,
    ownerContentApproved: false,
    medicalWordingApproved: false,
    legalPublicationApproved: false,
  },
  groups: [
    { name: "editorial", title: "Editorial" },
    { name: "content", title: "Content" },
  ],
  fields: [
    defineField({
      name: "internalTitle",
      title: "Internal title",
      type: "string",
      group: "editorial",
      description: "A Studio-only label that helps editors find the block.",
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: "placement",
      title: "Placement",
      type: "string",
      group: "editorial",
      options: {
        layout: "dropdown",
        list: placements,
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "contentVersion",
      title: "Current content version",
      type: "number",
      group: "editorial",
      description:
        "Increment whenever the public text, placement or media changes, return to review and repeat all approvals.",
      validation: (rule) => rule.required().integer().positive(),
    }),
    defineField({
      name: "approvedContentVersion",
      title: "Approved content version",
      type: "number",
      group: "editorial",
      readOnly: true,
      description:
        "Set equal to Current content version only after the exact text and media are re-approved.",
      hidden: ({ document }) => document?.lifecycle === "draft",
      validation: (rule) => rule.integer().positive(),
    }),
    approvalFingerprintField("editorial"),
    defineField({
      name: "lifecycle",
      title: "Editorial lifecycle",
      type: "string",
      group: "editorial",
      options: {
        layout: "radio",
        list: [
          { title: "Draft", value: "draft" },
          { title: "Ready for review", value: "review" },
          { title: "Approved for website", value: "approved" },
        ],
      },
      validation: (rule) =>
        rule
          .required()
          .custom((lifecycle, context) =>
            lifecycle === "approved"
              ? validateApprovedBlock(context.document)
              : true,
          ),
    }),
    defineField({
      name: "ownerContentApproved",
      title: "Content approved by Natalya",
      type: "boolean",
      group: "editorial",
      description:
        "Natalya approved the exact first-person text, placement and media for the current content version.",
      validation: (rule) => rule.required(),
    }),
    approvalVersionField({
      flagName: "ownerContentApproved",
      group: "editorial",
      name: "ownerApprovalVersion",
      title: "Owner approval covers version",
    }),
    defineField({
      name: "medicalWordingApproved",
      title: "Professional wording approved",
      type: "boolean",
      group: "editorial",
      description:
        "Natalya reviewed the current version for claims, limitations and absence of medical guarantees.",
      validation: (rule) => rule.required(),
    }),
    approvalVersionField({
      flagName: "medicalWordingApproved",
      group: "editorial",
      name: "medicalApprovalVersion",
      title: "Professional approval covers version",
    }),
    defineField({
      name: "legalPublicationApproved",
      title: "Legal and media publication approved",
      type: "boolean",
      group: "editorial",
      description:
        "The current text and exact public media have the required legal/privacy/publication approval.",
      validation: (rule) => rule.required(),
    }),
    approvalVersionField({
      flagName: "legalPublicationApproved",
      group: "editorial",
      name: "legalApprovalVersion",
      title: "Legal approval covers version",
    }),
    defineField({
      name: "media",
      title: "Circular media",
      type: "circularMedia",
      group: "content",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "text",
      title: "Personal text",
      type: "localizedText",
      group: "content",
      description:
        "Write 2–4 conversational sentences in Natalya's first-person voice. Do not use medical guarantees or fabricated urgency.",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {
      title: "internalTitle",
      placement: "placement",
      lifecycle: "lifecycle",
      contentVersion: "contentVersion",
      approvedContentVersion: "approvedContentVersion",
      photo: "media.photo",
      poster: "media.poster",
    },
    prepare: ({
      title,
      placement,
      lifecycle,
      contentVersion,
      approvedContentVersion,
      photo,
      poster,
    }) => ({
      title: title || "Untitled From Natalya block",
      subtitle: [
        placement ? `Placement: ${placement}` : "Placement not set",
        lifecycle || "draft",
        `version ${contentVersion ?? "?"}/${approvedContentVersion ?? "not approved"}`,
      ].join(" · "),
      media: photo || poster,
    }),
  },
});
