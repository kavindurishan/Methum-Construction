import { type SchemaTypeDefinition } from "sanity";
import { projectType } from "./project";
import { machineryType } from "./machinery";
import { divisionType } from "./division";
import { showcasePhotoType } from "./showcasePhoto";
import { siteSettingsType } from "./siteSettings";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    projectType,
    machineryType,
    divisionType,
    showcasePhotoType,
    siteSettingsType,
  ],
};
