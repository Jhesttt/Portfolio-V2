import type { MetadataRoute } from "next";
import { nav, siteUrl } from "@/lib/site";

/** Pages outside the main nav. */
const extraPaths = ["/projects/presyo", "/colophon"];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...nav.map((item) => ({
      url: new URL(item.href, siteUrl).toString(),
      changeFrequency: "monthly" as const,
      priority: item.href === "/" ? 1 : 0.8,
    })),
    ...extraPaths.map((path) => ({
      url: new URL(path, siteUrl).toString(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
