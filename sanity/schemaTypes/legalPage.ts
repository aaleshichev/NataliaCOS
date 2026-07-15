import { defineField, defineType } from "sanity";

export const legalPage = defineType({
  name: "legalPage",
  title: "Legal page",
  type: "document",
  initialValue: { status: "draft" },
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
      validation: (rule) => rule.required(),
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
        "Set an explicit route segment for Hebrew and Russian. Keep each value stable after launch.",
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
