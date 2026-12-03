import { defineField, defineType } from "sanity";

export const projectType = defineType({
  name: "project",
  title: "Projects (Completed & Ongoing)",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Project Title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug / ID",
      type: "slug",
      options: { source: "title", maxLength: 96 },
    }),
    defineField({
      name: "status",
      title: "Project Status",
      type: "string",
      options: {
        list: [
          { title: "Ongoing", value: "Ongoing" },
          { title: "Completed", value: "Completed" },
        ],
        layout: "radio",
      },
      initialValue: "Ongoing",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: [
          { title: "Roads & Highways", value: "Roads & Highways" },
          { title: "Commercial Buildings", value: "Commercial Buildings" },
          { title: "Infrastructure", value: "Infrastructure" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "client",
      title: "Client Name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "location",
      title: "Location",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "year",
      title: "Year",
      type: "string",
      initialValue: "2026",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "scope",
      title: "Project Scope / Description",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "highlights",
      title: "Key Highlights",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "image",
      title: "Project Photo (Optional)",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "order",
      title: "Display Order",
      type: "number",
      description: "Lower numbers appear first",
    }),
  ],
  preview: {
    select: {
      title: "title",
      status: "status",
      year: "year",
      media: "image",
    },
    prepare({ title, status, year, media }) {
      return {
        title,
        subtitle: `${status || "Project"} • ${year || ""}`,
        media,
      };
    },
  },
});
