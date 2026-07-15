import { defineField, defineType } from "sanity";

export const faqItem = defineType({
  name: "faqItem",
  title: "FAQ item",
  type: "object",
  fields: [
    defineField({
      name: "question",
      title: "Question",
      type: "localizedString",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "answer",
      title: "Answer",
      type: "localizedText",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {
      title: "question.he",
      subtitle: "question.ru",
    },
    prepare: ({ title, subtitle }) => ({
      title: title || subtitle || "Untitled FAQ item",
      subtitle: title && subtitle ? subtitle : undefined,
    }),
  },
});
