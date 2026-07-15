import { defineField, defineType } from "sanity";

const certificateKinds = [
  { title: "Certificate / תעודה / Сертификат", value: "certificate" },
  { title: "Diploma / דיפלומה / Диплом", value: "diploma" },
  { title: "Training / הכשרה / Обучение", value: "training" },
  {
    title: "Practice milestone / ציון דרך מקצועי / Этап практики",
    value: "practiceMilestone",
  },
];

export const certificate = defineType({
  name: "certificate",
  title: "Certificate / trust shelf item",
  type: "document",
  description:
    "Verified qualifications and experience facts shown on the home and About trust shelves. Do not publish unverified claims.",
  groups: [
    { name: "content", title: "Content" },
    { name: "verification", title: "Verification" },
    { name: "display", title: "Display" },
  ],
  fields: [
    defineField({
      name: "internalTitle",
      title: "Internal title",
      type: "string",
      group: "content",
      description: "Studio-only label for editors.",
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: "kind",
      title: "Item type",
      type: "string",
      group: "content",
      options: { list: certificateKinds },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "title",
      title: "Public title",
      type: "localizedString",
      group: "content",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "issuer",
      title: "Issuing organization",
      type: "localizedString",
      group: "verification",
      description:
        "Use the organization name exactly as it appears on the source document.",
    }),
    defineField({
      name: "issuedYear",
      title: "Year issued",
      type: "number",
      group: "verification",
      validation: (rule) =>
        rule.integer().min(1950).max(new Date().getFullYear()),
    }),
    defineField({
      name: "yearsOfPractice",
      title: "Verified years of practice",
      type: "number",
      group: "verification",
      description:
        "Optional. Add only after Natalya confirms the source date; the storefront must not infer this number.",
      validation: (rule) => rule.integer().positive().max(80),
    }),
    defineField({
      name: "credentialUrl",
      title: "Public verification URL",
      type: "url",
      group: "verification",
      validation: (rule) => rule.uri({ scheme: ["https"] }),
    }),
    defineField({
      name: "image",
      title: "Certificate or diploma image",
      type: "image",
      group: "content",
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
    defineField({
      name: "note",
      title: "Public note",
      type: "localizedText",
      group: "content",
      description:
        "Optional short explanation. Keep it factual and verifiable.",
    }),
    defineField({
      name: "featured",
      title: "Show on trust shelf",
      type: "boolean",
      group: "display",
      initialValue: true,
    }),
    defineField({
      name: "sortOrder",
      title: "Sort order",
      type: "number",
      group: "display",
      initialValue: 100,
      validation: (rule) => rule.required().integer().min(0).max(9999),
    }),
  ],
  orderings: [
    {
      title: "Trust shelf order",
      name: "trustShelfOrder",
      by: [
        { field: "sortOrder", direction: "asc" },
        { field: "issuedYear", direction: "desc" },
      ],
    },
  ],
  preview: {
    select: {
      title: "internalTitle",
      publicTitle: "title.he",
      issuer: "issuer.he",
      year: "issuedYear",
      media: "image",
    },
    prepare: ({ title, publicTitle, issuer, year, media }) => ({
      title: title || publicTitle || "Untitled trust shelf item",
      subtitle: [issuer, year].filter(Boolean).join(" · "),
      media,
    }),
  },
});
