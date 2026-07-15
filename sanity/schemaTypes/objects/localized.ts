import { defineArrayMember, defineField, defineType } from "sanity";

const languageTitles = {
  he: "Hebrew",
  ru: "Russian",
} as const;

export const localizedString = defineType({
  name: "localizedString",
  title: "Localized short text",
  type: "object",
  fields: Object.entries(languageTitles).map(([name, title]) =>
    defineField({
      name,
      title,
      type: "string",
      validation: (rule) => rule.required().max(160),
    }),
  ),
});

export const localizedText = defineType({
  name: "localizedText",
  title: "Localized text",
  type: "object",
  fields: Object.entries(languageTitles).map(([name, title]) =>
    defineField({
      name,
      title,
      type: "text",
      rows: 5,
      validation: (rule) => rule.required().max(1600),
    }),
  ),
});

export const localizedPortableText = defineType({
  name: "localizedPortableText",
  title: "Localized rich text",
  type: "object",
  fields: Object.entries(languageTitles).map(([name, title]) =>
    defineField({
      name,
      title,
      type: "array",
      of: [defineArrayMember({ type: "block" })],
      validation: (rule) => rule.required().min(1),
    }),
  ),
});

export const localizedSlug = defineType({
  name: "localizedSlug",
  title: "Localized slug",
  type: "object",
  fields: Object.entries(languageTitles).map(([name, title]) =>
    defineField({
      name,
      title,
      type: "slug",
      options: { maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
  ),
});
