import { defineField, defineType } from "sanity";

export const legalPage = defineType({
  name: "legalPage",
  title: "Legal page",
  type: "document",
  initialValue: { status: "draft", version: "draft-1" },
  groups: [
    { name: "meta", title: "Page settings" },
    { name: "content", title: "Localized content" },
  ],
  fields: [
    defineField({
      name: "type",
      title: "Page type",
      type: "string",
      group: "meta",
      options: {
        list: [
          { title: "Privacy policy", value: "privacyPolicy" },
          { title: "Store terms and returns", value: "storeTerms" },
          { title: "Medical disclaimer", value: "medicalDisclaimer" },
          { title: "Before / after photo consent", value: "photoConsent" },
          { title: "Accessibility statement", value: "accessibilityStatement" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "status",
      title: "Approval status",
      type: "string",
      group: "meta",
      description:
        "Publishing in Sanity does not replace the principal's legal approval.",
      options: {
        layout: "radio",
        list: [
          { title: "Draft", value: "draft" },
          { title: "Needs principal review", value: "needsPrincipalReview" },
          { title: "Approved by principal", value: "approved" },
        ],
      },
      validation: (rule) =>
        rule.required().custom((status, context) => {
          if (status !== "approved") {
            return true;
          }

          const document = context.document;
          return document?.effectiveDate && document?.approvedAt && document?.approvalReference
            ? true
            : "Approved documents require an effective date, principal approval date, and approval reference.";
        }),
    }),
    defineField({
      name: "version",
      title: "Document version",
      type: "string",
      group: "meta",
      description: "Human-readable version recorded in the legal approval, for example 1.0.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "effectiveDate",
      title: "Effective date",
      type: "date",
      group: "meta",
      description: "Leave empty while the document is a draft.",
      hidden: ({ document }) => document?.status !== "approved",
    }),
    defineField({
      name: "lastReviewedAt",
      title: "Last legal review",
      type: "datetime",
      group: "meta",
    }),
    defineField({
      name: "approvedAt",
      title: "Principal approval date",
      type: "datetime",
      group: "meta",
      description: "Publishing in Sanity is not approval. Record Natalya's explicit sign-off here.",
      hidden: ({ document }) => document?.status !== "approved",
    }),
    defineField({
      name: "approvalReference",
      title: "Approval reference",
      type: "string",
      group: "meta",
      description:
        "Internal reference to the versioned owner/legal approval. Do not store sensitive client data here.",
      hidden: ({ document }) => document?.status !== "approved",
    }),
    defineField({
      name: "title",
      title: "Title",
      type: "localizedString",
      group: "content",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "localizedSlug",
      group: "meta",
      description:
        "Editorial label only. Public routes are mapped from Page type to fixed bilingual slugs.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "localizedPortableText",
      group: "content",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {
      title: "title.he",
      russianTitle: "title.ru",
      type: "type",
      status: "status",
    },
    prepare: ({ title, russianTitle, type, status }) => ({
      title: title || russianTitle || "Untitled legal page",
      subtitle: [type, status, russianTitle].filter(Boolean).join(" · "),
    }),
  },
});
