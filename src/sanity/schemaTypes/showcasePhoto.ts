import { defineField, defineType } from "sanity";

export const showcasePhotoType = defineType({
  name: "showcasePhoto",
  title: "Live Execution Gallery",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Photo Title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category Tag",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "location",
      title: "Site Location",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "image",
      title: "Photo",
      type: "image",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "column",
      title: "Gallery Column",
      type: "number",
      options: {
        list: [
          { title: "Left Column (Roadway & Excavation)", value: 1 },
          { title: "Right Column (Civil & Fleet)", value: 2 },
        ],
      },
      initialValue: 1,
    }),
    defineField({
      name: "order",
      title: "Display Order",
      type: "number",
    }),
  ],
});
