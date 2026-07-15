import { defineField, defineType } from "sanity";

export const beforeAfterCase = defineType({
  name: "beforeAfterCase",
  title: "Before / after case (Stage 2 placeholder)",
  type: "document",
  description:
    "A minimal relation target for Stage 1 services. T2.1 expands this same document type with case media, consent, protocol, and results.",
  fields: [
    defineField({
      name: "internalTitle",
      title: "Internal title",
      type: "string",
      description:
        "Editorial label only. It is not rendered publicly by the Stage 1 storefront.",
      validation: (rule) => rule.required().max(120),
    }),
  ],
  preview: {
    select: { title: "internalTitle" },
    prepare: ({ title }) => ({
      title: title || "Untitled case placeholder",
      subtitle: "Stage 2 placeholder",
    }),
  },
});
