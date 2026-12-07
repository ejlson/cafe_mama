import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/blog";

// Sitemap for cafemamasons.com — the homepage is the one content surface (the
// standalone /blog routes were removed; posts live in the homepage Blog
// section), plus the /privacy notice. In-page anchors (#menu / #location / etc.) are deliberately NOT
// listed: Google ignores fragments in sitemap entries, and listing them
// dilutes the surface signal.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: new Date("2026-12-07"),
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];
}
