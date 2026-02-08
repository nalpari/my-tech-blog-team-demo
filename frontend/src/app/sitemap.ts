import type { MetadataRoute } from "next";
import { getServerApiUrl } from "@/lib/server-api";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${BASE_URL}/login`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/signup`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  try {
    const articlesRes = await fetch(
      `${getServerApiUrl()}/articles?size=100`,
      { next: { revalidate: 3600 } }
    );

    if (articlesRes.ok) {
      const data = await articlesRes.json();
      const articlePages: MetadataRoute.Sitemap = data.content.map(
        (article: { slug: string; createdAt: string }) => ({
          url: `${BASE_URL}/articles/${article.slug}`,
          lastModified: new Date(article.createdAt),
          changeFrequency: "weekly" as const,
          priority: 0.8,
        })
      );
      return [...staticPages, ...articlePages];
    }
  } catch {
    // API not available, return static pages only
  }

  return staticPages;
}
