import { defineField, defineType } from "sanity";

export const divisionType = defineType({
  name: "division",
  title: "Service Divisions",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Division Title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "icon",
      title: "Icon Emoji",
      type: "string",
      initialValue: "🛣️",
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "capabilities",
      title: "Key Capabilities",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "order",
      title: "Display Order",
      type: "number",
    }),
  ],
});
