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

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  groups: [
    { name: "contact", title: "Contact" },
    { name: "social", title: "Social media" },
    { name: "whatsApp", title: "WhatsApp" },
    { name: "legal", title: "Legal pages" },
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
      fields: localizedTextFields,
      validation: (rule) => rule.required(),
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
      validation: (rule) => rule.uri({ allowRelative: true, scheme: ["http", "https"] }),
    }),
    defineField({
      name: "storeTermsUrl",
      title: "Store terms and returns URL",
      type: "url",
      group: "legal",
      validation: (rule) => rule.uri({ allowRelative: true, scheme: ["http", "https"] }),
    }),
    defineField({
      name: "medicalDisclaimerUrl",
      title: "Medical disclaimer URL",
      type: "url",
      group: "legal",
      validation: (rule) => rule.uri({ allowRelative: true, scheme: ["http", "https"] }),
    }),
    defineField({
      name: "accessibilityStatementUrl",
      title: "Accessibility statement URL",
      type: "url",
      group: "legal",
      validation: (rule) => rule.uri({ allowRelative: true, scheme: ["http", "https"] }),
    }),
  ],
  preview: {
    prepare: () => ({ title: "Site settings" }),
  },
});
