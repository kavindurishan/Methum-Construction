"use client";

import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { apiVersion, dataset, projectId } from "./src/sanity/env";
import { schema } from "./src/sanity/schemaTypes";

const singletonTypes = new Set(["siteSettings"]);

export default defineConfig({
  basePath: "/studio",
  projectId: projectId || "missing-project-id",
  dataset,
  title: "Methum Construction — Admin Panel",
  schema: {
    types: schema.types,
    templates: (templates) =>
      templates.filter(({ schemaType }) => !singletonTypes.has(schemaType)),
  },
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Website Content")
          .items([
            S.listItem()
              .title("Site Settings & Company Info")
              .id("siteSettings")
              .child(
                S.document()
                  .schemaType("siteSettings")
                  .documentId("siteSettings")
              ),
            S.divider(),
            S.documentTypeListItem("project").title("Projects (Ongoing & Completed)"),
            S.documentTypeListItem("machinery").title("Machinery & Equipment (Rent / Sale)"),
            S.documentTypeListItem("division").title("Service Divisions"),
            S.documentTypeListItem("showcasePhoto").title("Live Execution Gallery"),
          ]),
    }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
