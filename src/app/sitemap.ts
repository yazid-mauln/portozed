import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/data/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.baseUrl.replace(/\/$/, "");

  return [
    {
      url: baseUrl,
      lastModified: "2026-12-07",
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
