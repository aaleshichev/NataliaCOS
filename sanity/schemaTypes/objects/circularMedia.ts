import { defineField, defineType } from "sanity";

type CircularMediaKind = "photo" | "video";

type CircularMediaParent = {
  kind?: CircularMediaKind;
};

function hasKind(parent: unknown, kind: CircularMediaKind) {
  return (parent as CircularMediaParent | undefined)?.kind === kind;
}

export const circularMedia = defineType({
  name: "circularMedia",
  title: "Circular photo or video",
  type: "object",
  description:
    "Use the same centered face crop in every placement. The storefront renders this asset at 96px on mobile and 128px on desktop.",
  initialValue: { kind: "photo" },
  fields: [
    defineField({
      name: "kind",
      title: "Media type",
      type: "string",
      options: {
        layout: "radio",
        list: [
          { title: "Photo", value: "photo" },
          { title: "Short video", value: "video" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "photo",
      title: "Circular photo",
      type: "image",
      options: { hotspot: true },
      hidden: ({ parent }) => !hasKind(parent, "photo"),
      fields: [
        defineField({
          name: "alt",
          title: "Alternative text",
          type: "localizedString",
          validation: (rule) => rule.required(),
        }),
      ],
      validation: (rule) =>
        rule.custom((value, context) =>
          hasKind(context.parent, "photo") && !value
            ? "A photo is required when the media type is Photo."
            : true,
        ),
    }),
    defineField({
      name: "video",
      title: "Circular video file",
      type: "file",
      options: { accept: "video/mp4,video/webm" },
      hidden: ({ parent }) => !hasKind(parent, "video"),
      validation: (rule) =>
        rule.custom((value, context) =>
          hasKind(context.parent, "video") && !value
            ? "A video file is required when the media type is Short video."
            : true,
        ),
    }),
    defineField({
      name: "poster",
      title: "Video poster",
      type: "image",
      options: { hotspot: true },
      hidden: ({ parent }) => !hasKind(parent, "video"),
      fields: [
        defineField({
          name: "alt",
          title: "Alternative text",
          type: "localizedString",
          validation: (rule) => rule.required(),
        }),
      ],
      validation: (rule) =>
        rule.custom((value, context) =>
          hasKind(context.parent, "video") && !value
            ? "A poster is required for the click-to-play video facade."
            : true,
        ),
    }),
    defineField({
      name: "captions",
      title: "Video captions",
      type: "captionTracks",
      hidden: ({ parent }) => !hasKind(parent, "video"),
      validation: (rule) =>
        rule.custom((value, context) =>
          hasKind(context.parent, "video") && !value
            ? "Hebrew and Russian caption tracks are required for real video content."
            : true,
        ),
    }),
    defineField({
      name: "durationSeconds",
      title: "Duration in seconds",
      type: "number",
      description: "The From Natalya video format is 15–40 seconds.",
      hidden: ({ parent }) => !hasKind(parent, "video"),
      validation: (rule) =>
        rule
          .integer()
          .min(15)
          .max(40)
          .custom((value, context) =>
            hasKind(context.parent, "video") && value === undefined
              ? "Duration is required for video media."
              : true,
          ),
    }),
  ],
});
