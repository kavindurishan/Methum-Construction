import { defineField, defineType } from "sanity";

export const machineryType = defineType({
  name: "machinery",
  title: "Machinery & Equipment (Rent / Sale)",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Equipment Name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug / ID",
      type: "slug",
      options: { source: "name", maxLength: 96 },
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: [
          { title: "Excavator", value: "Excavator" },
          { title: "Roller", value: "Roller" },
          { title: "Backhoe", value: "Backhoe" },
          { title: "Truck", value: "Truck" },
          { title: "Specialized", value: "Specialized" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "type",
      title: "Listing Type",
      type: "string",
      options: {
        list: [
          { title: "For Rent", value: "rent" },
          { title: "For Sale", value: "sale" },
          { title: "Both (Rent & Sale)", value: "both" },
        ],
        layout: "radio",
      },
      initialValue: "rent",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "availability",
      title: "Availability",
      type: "string",
      options: {
        list: [
          { title: "Available", value: "Available" },
          { title: "Reserved", value: "Reserved" },
          { title: "In-Fleet", value: "In-Fleet" },
        ],
      },
      initialValue: "Available",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "rateOrPrice",
      title: "Rate or Price",
      type: "string",
      description: "e.g., Hourly / Daily / Monthly Rate or LKR Price",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "badge",
      title: "Badge Label",
      type: "string",
      description: "e.g., Fleet Ready, FOR SALE, High Demand",
      initialValue: "Fleet Ready",
    }),
    defineField({
      name: "icon",
      title: "Emoji Icon",
      type: "string",
      initialValue: "🚜",
    }),
    defineField({
      name: "image",
      title: "Equipment Photo",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "specs",
      title: "Technical Specifications",
      type: "object",
      fields: [
        defineField({
          name: "weightOrCap",
          title: "Operating Weight / Capacity",
          type: "string",
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "engine",
          title: "Engine",
          type: "string",
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "modelYear",
          title: "Model Year (Optional)",
          type: "string",
        }),
        defineField({
          name: "hoursUsed",
          title: "Hours Used (Optional)",
          type: "string",
        }),
        defineField({
          name: "operator",
          title: "Operator Info",
          type: "string",
          initialValue: "Experienced Operator Included",
          validation: (rule) => rule.required(),
        }),
      ],
    }),
    defineField({
      name: "order",
      title: "Display Order",
      type: "number",
    }),
  ],
  preview: {
    select: {
      title: "name",
      type: "type",
      availability: "availability",
      media: "image",
    },
    prepare({ title, type, availability, media }) {
      const typeLabel =
        type === "sale" ? "For Sale" : type === "both" ? "Rent & Sale" : "For Rent";
      return {
        title,
        subtitle: `${typeLabel} • ${availability || ""}`,
        media,
      };
    },
  },
});
