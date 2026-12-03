import createImageUrlBuilder from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";
import { dataset, isSanityConfigured, projectId } from "../env";

const builder = isSanityConfigured
  ? createImageUrlBuilder({ projectId, dataset })
  : null;

export function urlFor(source: SanityImageSource | string | undefined) {
  if (!source) return undefined;
  if (typeof source === "string") return source;
  if (!builder) return undefined;
  return builder.image(source).auto("format").fit("max").url();
}
