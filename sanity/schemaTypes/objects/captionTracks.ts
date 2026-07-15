import { defineField, defineType } from "sanity";

export const captionTracks = defineType({
  name: "captionTracks",
  title: "Caption tracks",
  type: "object",
  description:
    "Upload WebVTT captions for both required storefront languages before publishing real video content.",
  fields: [
    defineField({
      name: "he",
      title: "Hebrew captions",
      type: "file",
      options: { accept: ".vtt,text/vtt" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "ru",
      title: "Russian captions",
      type: "file",
      options: { accept: ".vtt,text/vtt" },
      validation: (rule) => rule.required(),
    }),
  ],
});
