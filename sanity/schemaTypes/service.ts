import { defineArrayMember, defineField, defineType } from "sanity";

const serviceCategories = [
  { title: "Acne / אקנה / Акне", value: "acne" },
  {
    title: "Pigmentation / פיגמנטציה / Пигментация",
    value: "pigmentation",
  },
  { title: "Longevity", value: "longevity" },
  { title: "Laser / לייזר / Лазер", value: "laser" },
  {
    title: "Laser hair removal / הסרת שיער בלייזר / Лазерная эпиляция",
    value: "laser-hair-removal",
  },
  { title: "Other / אחר / Другое", value: "other" },
];

export const service = defineType({
  name: "service",
  title: "Service",
  type: "document",
  groups: [
    { name: "basics", title: "Basics" },
    { name: "content", title: "Content" },
    { name: "media", title: "Video" },
    { name: "relations", title: "Related content" },
  ],
  fields: [
    defineField({
      name: "name",
      title: "Service name",
      type: "localizedString",
      group: "basics",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      group: "basics",
      description:
        "A language-neutral taxonomy key. Storefront labels are localized for Hebrew and Russian.",
      options: { list: serviceCategories },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "localizedSlug",
      group: "basics",
      description:
        "Set an explicit route segment for Hebrew and Russian. Keep each value stable after launch.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "shortDescription",
      title: "Short description",
      type: "localizedText",
      group: "content",
      description: "Used in service cards and page introductions.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "fullDescription",
      title: "Full description",
      type: "localizedPortableText",
      group: "content",
      description:
        "Explain who the service suits, how it works, and what a visitor can realistically expect without medical guarantees.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "videoFacade",
      title: "Procedure presentation video",
      type: "videoFacade",
      group: "media",
      description:
        "Optional until Natalya supplies the real Type-B video, poster, and caption tracks.",
    }),
    defineField({
      name: "priceFrom",
      title: "Price from (ILS)",
      type: "number",
      group: "basics",
      description:
        "Enter only an owner-confirmed amount in Israeli shekels (₪). Leave empty while pricing is pending.",
      validation: (rule) => rule.min(0).precision(2),
    }),
    defineField({
      name: "faq",
      title: "Frequently asked questions",
      type: "array",
      group: "content",
      of: [defineArrayMember({ type: "faqItem" })],
      validation: (rule) => rule.required().min(1).max(20),
    }),
    defineField({
      name: "relatedCases",
      title: "Related before / after cases",
      type: "array",
      group: "relations",
      description:
        "References use the minimal Stage 1 placeholder document; T2.1 expands that document type without changing this relation.",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "beforeAfterCase" }],
        }),
      ],
      validation: (rule) => rule.unique().max(12),
    }),
    defineField({
      name: "fromNatalyaBlock",
      title: "Related From Natalya block",
      type: "reference",
      group: "relations",
      to: [{ type: "fromNatalyaBlock" }],
      options: {
        filter: "placement == $placement",
        filterParams: { placement: "service" },
      },
    }),
  ],
  preview: {
    select: {
      title: "name.he",
      russianTitle: "name.ru",
      category: "category",
      media: "videoFacade.poster",
    },
    prepare: ({ title, russianTitle, category, media }) => ({
      title: title || russianTitle || "Untitled service",
      subtitle: [category, russianTitle].filter(Boolean).join(" · "),
      media,
    }),
  },
});
