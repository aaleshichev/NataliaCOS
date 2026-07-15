import { defineField, defineType } from "sanity";

export const videoFacade = defineType({
  name: "videoFacade",
  title: "Type-B video facade",
  type: "object",
  description:
    "The storefront displays only the poster and play control until the visitor explicitly starts the external player.",
  fields: [
    defineField({
      name: "title",
      title: "Accessible video title",
      type: "localizedString",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "provider",
      title: "Video provider",
      type: "string",
      options: {
        list: [
          { title: "YouTube (unlisted)", value: "youtube" },
          { title: "Vimeo", value: "vimeo" },
          { title: "Bunny Stream", value: "bunnyStream" },
          { title: "Cloudflare Stream", value: "cloudflareStream" },
          { title: "Other approved provider", value: "other" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "url",
      title: "Video URL",
      type: "url",
      description:
        "Use a private/unlisted presentation URL. The iframe/player is mounted only after a click.",
      validation: (rule) => rule.required().uri({ scheme: ["https"] }),
    }),
    defineField({
      name: "poster",
      title: "Facade poster",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alternative text",
          type: "localizedString",
          validation: (rule) => rule.required(),
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "captions",
      title: "Caption tracks",
      type: "captionTracks",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "durationSeconds",
      title: "Duration in seconds",
      type: "number",
      validation: (rule) => rule.required().integer().positive().max(1800),
    }),
  ],
  preview: {
    select: {
      title: "title.he",
      subtitle: "title.ru",
      media: "poster",
    },
    prepare: ({ title, subtitle, media }) => ({
      title: title || subtitle || "Untitled video",
      subtitle: title && subtitle ? subtitle : undefined,
      media,
    }),
  },
});
