import { defineArrayMember, defineField, defineType } from "sanity";

const localizedTextFields = [
  defineField({
    name: "he",
    title: "Hebrew",
    type: "text",
    rows: 3,
    validation: (rule) => rule.required(),
  }),
  defineField({
    name: "ru",
    title: "Russian",
    type: "text",
    rows: 3,
    validation: (rule) => rule.required(),
  }),
];

const localizedShortTextFields = [
  defineField({
    name: "he",
    title: "Hebrew",
    type: "string",
    validation: (rule) => rule.required().max(120),
  }),
  defineField({
    name: "ru",
    title: "Russian",
    type: "string",
    validation: (rule) => rule.required().max(120),
  }),
];

const schemaDays = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
].map((day) => ({ title: day, value: day }));

const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  groups: [
    { name: "contact", title: "Contact" },
    { name: "social", title: "Social media" },
    { name: "whatsApp", title: "WhatsApp" },
    { name: "legal", title: "Legal pages" },
    { name: "seo", title: "SEO and structured data" },
  ],
  fields: [
    defineField({
      name: "phone",
      title: "Phone",
      type: "string",
      group: "contact",
      description: "International format is recommended, for example +972…",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "email",
      title: "Email",
      type: "string",
      group: "contact",
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: "clinicAddress",
      title: "Clinic address",
      type: "object",
      group: "contact",
      description:
        "Leave empty until Natalya confirms the exact public address.",
      fields: localizedTextFields,
    }),
    defineField({
      name: "schemaOrgType",
      title: "Schema.org business type",
      type: "string",
      group: "seo",
      description:
        "Keep LocalBusiness unless Natalya has explicitly confirmed that MedicalBusiness accurately reflects the business and professional status.",
      initialValue: "LocalBusiness",
      options: {
        list: [
          { title: "LocalBusiness", value: "LocalBusiness" },
          {
            title: "MedicalBusiness (requires explicit confirmation)",
            value: "MedicalBusiness",
          },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "addressLocality",
      title: "Clinic locality",
      type: "object",
      group: "seo",
      description:
        "City/locality only. Keep the exact street address in Clinic address.",
      fields: localizedShortTextFields,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "addressCountry",
      title: "Clinic country",
      type: "string",
      group: "seo",
      description: "ISO 3166-1 alpha-2 country code.",
      initialValue: "IL",
      options: {
        list: [{ title: "Israel (IL)", value: "IL" }],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "openingHours",
      title: "Opening hours",
      type: "array",
      group: "seo",
      description:
        "Optional until Natalya confirms the public reception schedule. Do not enter appointment placeholders.",
      of: [
        defineArrayMember({
          name: "openingHoursEntry",
          title: "Opening-hours entry",
          type: "object",
          fields: [
            defineField({
              name: "label",
              title: "Visible day label",
              type: "object",
              description:
                "Displayed on the contact page, for example Sunday–Thursday. It must describe the selected days accurately.",
              fields: localizedShortTextFields,
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "daysOfWeek",
              title: "Days of week",
              type: "array",
              of: [
                defineArrayMember({
                  type: "string",
                  options: { list: schemaDays },
                }),
              ],
              validation: (rule) => rule.required().min(1).max(7).unique(),
            }),
            defineField({
              name: "opens",
              title: "Opens",
              type: "string",
              description: "24-hour HH:mm format, for example 09:00.",
              validation: (rule) => rule.required().regex(timePattern),
            }),
            defineField({
              name: "closes",
              title: "Closes",
              type: "string",
              description: "24-hour HH:mm format, for example 18:00.",
              validation: (rule) => rule.required().regex(timePattern),
            }),
          ],
          preview: {
            select: { closes: "closes", days: "daysOfWeek", opens: "opens" },
            prepare: ({ closes, days, opens }) => ({
              title: Array.isArray(days) ? days.join(", ") : "Opening hours",
              subtitle: opens && closes ? `${opens}–${closes}` : "Incomplete",
            }),
          },
        }),
      ],
      validation: (rule) => rule.unique().max(14),
    }),
    defineField({
      name: "socialLinks",
      title: "Social links",
      type: "array",
      group: "social",
      of: [
        defineArrayMember({
          name: "socialLink",
          title: "Social link",
          type: "object",
          fields: [
            defineField({
              name: "platform",
              title: "Platform",
              type: "string",
              options: {
                list: [
                  { title: "Instagram", value: "instagram" },
                  { title: "Facebook", value: "facebook" },
                  { title: "Threads", value: "threads" },
                  { title: "YouTube", value: "youtube" },
                ],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "url",
              title: "URL",
              type: "url",
              validation: (rule) =>
                rule.required().uri({ scheme: ["http", "https"] }),
            }),
          ],
          preview: {
            select: { title: "platform", subtitle: "url" },
          },
        }),
      ],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: "defaultWhatsAppMessages",
      title: "Default WhatsApp messages",
      type: "object",
      group: "whatsApp",
      fields: localizedTextFields,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "privacyPolicyUrl",
      title: "Privacy policy URL",
      type: "url",
      group: "legal",
      validation: (rule) =>
        rule.uri({ allowRelative: true, scheme: ["http", "https"] }),
    }),
    defineField({
      name: "storeTermsUrl",
      title: "Store terms and returns URL",
      type: "url",
      group: "legal",
      validation: (rule) =>
        rule.uri({ allowRelative: true, scheme: ["http", "https"] }),
    }),
    defineField({
      name: "medicalDisclaimerUrl",
      title: "Medical disclaimer URL",
      type: "url",
      group: "legal",
      validation: (rule) =>
        rule.uri({ allowRelative: true, scheme: ["http", "https"] }),
    }),
    defineField({
      name: "photoConsentUrl",
      title: "Photo consent information URL",
      type: "url",
      group: "legal",
      validation: (rule) =>
        rule.uri({ allowRelative: true, scheme: ["http", "https"] }),
    }),
    defineField({
      name: "accessibilityStatementUrl",
      title: "Accessibility statement URL",
      type: "url",
      group: "legal",
      validation: (rule) =>
        rule.uri({ allowRelative: true, scheme: ["http", "https"] }),
    }),
  ],
  preview: {
    prepare: () => ({ title: "Site settings" }),
  },
});
