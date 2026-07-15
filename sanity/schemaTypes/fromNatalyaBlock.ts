import { defineField, defineType } from "sanity";

const placements = [
  { title: "Hero", value: "hero" },
  { title: "Service", value: "service" },
  { title: "Product", value: "product" },
  { title: "Before / after case", value: "case" },
  { title: "Cart", value: "cart" },
  { title: "Thank-you page", value: "thankYou" },
  { title: "Not-found page", value: "notFound" },
];

export const fromNatalyaBlock = defineType({
  name: "fromNatalyaBlock",
  title: "From Natalya block",
  type: "document",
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
      photo: "media.photo",
      poster: "media.poster",
    },
    prepare: ({ title, placement, photo, poster }) => ({
      title: title || "Untitled From Natalya block",
      subtitle: placement ? `Placement: ${placement}` : "Placement not set",
      media: photo || poster,
    }),
  },
});
