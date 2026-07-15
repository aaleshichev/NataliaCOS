import { defineArrayMember, defineField, defineType } from "sanity";

const medusaHandlePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const productEnrichment = defineType({
  name: "productEnrichment",
  title: "Product enrichment",
  type: "document",
  description:
    "Editorial product content owned by Natalya. The storefront joins this document to Medusa by the unique product handle.",
  groups: [
    { name: "connection", title: "Medusa connection" },
    { name: "editorial", title: "Natalya's editorial content" },
    { name: "recommendations", title: "Curated cross-sell" },
  ],
  fields: [
    defineField({
      name: "medusaHandle",
      title: "Medusa product handle",
      type: "string",
      group: "connection",
      description:
        "Exact, language-neutral Medusa product handle. This is the stable join key; changing it breaks the storefront relation.",
      validation: (rule) =>
        rule
          .required()
          .regex(medusaHandlePattern, {
            name: "lowercase Medusa handle",
            invert: false,
          })
          .custom(async (value, context) => {
            if (typeof value !== "string" || !context.document?._id) {
              return true;
            }

            const documentId = context.document._id.replace(/^drafts\./, "");
            const isUnique = await context
              .getClient({ apiVersion: "2026-07-15" })
              .fetch<boolean>(
                `!defined(*[
                  _type == "productEnrichment" &&
                  medusaHandle == $handle &&
                  !(_id in [$draftId, $publishedId])
                ][0]._id)`,
                {
                  handle: value,
                  draftId: `drafts.${documentId}`,
                  publishedId: documentId,
                },
              );

            return (
              isUnique ||
              "Another product enrichment already uses this Medusa handle."
            );
          }),
    }),
    defineField({
      name: "whyIRecommend",
      title: "Why I recommend it",
      type: "localizedText",
      group: "editorial",
      description:
        "Two to four honest first-person sentences in Hebrew and Russian, including who should not use the product when relevant. This Sanity field is the editorial source of truth; similarly named Medusa metadata is legacy fallback only.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "videoReview",
      title: "Optional video review",
      type: "videoFacade",
      group: "editorial",
      description:
        "Optional Type-B facade. When present, the nested schema requires a poster, accessible titles, and both Hebrew and Russian WebVTT caption tracks.",
    }),
    defineField({
      name: "crossSellHandles",
      title: "Natalya also recommends",
      type: "array",
      group: "recommendations",
      description:
        "Two to four manually curated Medusa handles. This is not an algorithmic 'frequently bought together' list.",
      of: [
        defineArrayMember({
          type: "string",
          validation: (rule) =>
            rule.required().regex(medusaHandlePattern, {
              name: "lowercase Medusa handle",
              invert: false,
            }),
        }),
      ],
      validation: (rule) =>
        rule
          .required()
          .min(2)
          .max(4)
          .unique()
          .custom((value, context) => {
            if (!Array.isArray(value)) {
              return true;
            }

            const ownHandle = context.document?.medusaHandle;
            return typeof ownHandle !== "string" || !value.includes(ownHandle)
              ? true
              : "A product cannot cross-sell itself.";
          }),
    }),
  ],
  preview: {
    select: {
      handle: "medusaHandle",
      hebrewRecommendation: "whyIRecommend.he",
      russianRecommendation: "whyIRecommend.ru",
      media: "videoReview.poster",
    },
    prepare: ({
      handle,
      hebrewRecommendation,
      russianRecommendation,
      media,
    }) => ({
      title: handle || "Unlinked product enrichment",
      subtitle:
        hebrewRecommendation ||
        russianRecommendation ||
        "Missing editorial recommendation",
      media,
    }),
  },
});
