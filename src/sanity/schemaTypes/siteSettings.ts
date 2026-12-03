import { defineField, defineType } from "sanity";

export const siteSettingsType = defineType({
  name: "siteSettings",
  title: "Site Settings & Company Info",
  type: "document",
  groups: [
    { name: "company", title: "Company & Registration" },
    { name: "contacts", title: "Contact Details" },
    { name: "leadership", title: "Leadership & About" },
    { name: "stats", title: "Stats & Partners" },
    { name: "faqs", title: "FAQs" },
  ],
  fields: [
    // Company
    defineField({
      name: "companyName",
      title: "Company Name",
      type: "string",
      group: "company",
      initialValue: "Methum Construction",
    }),
    defineField({
      name: "tagline",
      title: "Tagline",
      type: "string",
      group: "company",
      initialValue: "Engineering Excellence & Heavy Plant Solutions",
    }),
    defineField({
      name: "establishedYear",
      title: "Established Year",
      type: "string",
      group: "company",
      initialValue: "2023",
    }),
    defineField({
      name: "experienceYears",
      title: "Experience Years",
      type: "string",
      group: "company",
      initialValue: "10+",
    }),
    defineField({
      name: "cidaGrading",
      title: "CIDA Grading",
      type: "string",
      group: "company",
      initialValue: "CIDA Registered Contractor (Grade C6)",
    }),
    defineField({
      name: "cidaRegNo",
      title: "CIDA Registration No",
      type: "string",
      group: "company",
      initialValue: "C23850",
    }),
    defineField({
      name: "brNo",
      title: "Business Registration (BR) No",
      type: "string",
      group: "company",
      initialValue: "BK/BR/NO/2475",
    }),
    defineField({
      name: "certifications",
      title: "Certifications List",
      type: "array",
      of: [{ type: "string" }],
      group: "company",
    }),

    // Contacts
    defineField({
      name: "headOfficeAddress",
      title: "Head Office Address",
      type: "string",
      group: "contacts",
    }),
    defineField({
      name: "machineryYardAddress",
      title: "Plant & Machinery Yard Address",
      type: "string",
      group: "contacts",
    }),
    defineField({
      name: "hotlines",
      title: "Hotline Numbers",
      type: "array",
      of: [{ type: "string" }],
      group: "contacts",
    }),
    defineField({
      name: "whatsapp",
      title: "WhatsApp Number (with +94)",
      type: "string",
      group: "contacts",
    }),
    defineField({
      name: "whatsappDisplay",
      title: "WhatsApp Display Number",
      type: "string",
      group: "contacts",
    }),
    defineField({
      name: "email",
      title: "Primary Email",
      type: "string",
      group: "contacts",
    }),
    defineField({
      name: "tendersEmail",
      title: "Tenders Email",
      type: "string",
      group: "contacts",
    }),
    defineField({
      name: "workingHours",
      title: "Working Hours",
      type: "string",
      group: "contacts",
    }),

    // Leadership
    defineField({
      name: "directorName",
      title: "Director / Proprietor Name",
      type: "string",
      group: "leadership",
    }),
    defineField({
      name: "directorTitle",
      title: "Director Title",
      type: "string",
      group: "leadership",
    }),
    defineField({
      name: "directorImage",
      title: "Director Portrait",
      type: "image",
      options: { hotspot: true },
      group: "leadership",
    }),
    defineField({
      name: "directorMessage",
      title: "Leadership Message",
      type: "text",
      rows: 4,
      group: "leadership",
    }),

    // Stats & Partners
    defineField({
      name: "stats",
      title: "Key Statistics (4 items)",
      type: "array",
      group: "stats",
      of: [
        {
          type: "object",
          fields: [
            { name: "label", title: "Label", type: "string" },
            { name: "value", title: "Value", type: "string" },
          ],
        },
      ],
    }),
    defineField({
      name: "partners",
      title: "Clients & Government Partners",
      type: "array",
      of: [{ type: "string" }],
      group: "stats",
    }),

    // FAQs
    defineField({
      name: "faqs",
      title: "Frequently Asked Questions",
      type: "array",
      group: "faqs",
      of: [
        {
          type: "object",
          fields: [
            { name: "q", title: "Question", type: "string" },
            { name: "a", title: "Answer", type: "text", rows: 3 },
          ],
        },
      ],
    }),
  ],
  preview: {
    prepare() {
      return {
        title: "Site Settings & Company Info",
      };
    },
  },
});
