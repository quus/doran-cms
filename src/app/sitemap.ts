import type { MetadataRoute } from 'next';
import { getAllPosts } from '@/lib/blog/get-posts';
import { getAllDocs } from '@/lib/docs/get-docs';
import { routing } from '@/i18n/routing';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const currentDate = new Date();
  const locales = routing.locales;

  function buildAlternates(path: string) {
    const languages: Record<string, string> = {};
    for (const locale of locales) {
      languages[locale] = `${baseUrl}/${locale}${path}`;
    }
    return { languages };
  }

  // Static routes
  const staticPaths = ['', '/blog', '/docs'];
  const staticRoutes: MetadataRoute.Sitemap = [];

  for (const path of staticPaths) {
    for (const locale of locales) {
      staticRoutes.push({
        url: `${baseUrl}/${locale}${path}`,
        lastModified: currentDate,
        changeFrequency: path === '' ? 'daily' : 'weekly',
        priority: path === '' ? 1 : 0.8,
        alternates: buildAlternates(path),
      });
    }
  }

  // Blog routes
  let blogRoutes: MetadataRoute.Sitemap = [];
  try {
    const posts = await getAllPosts();
    for (const post of posts) {
      const path = `/blog/${post.meta.slug}`;
      for (const locale of locales) {
        blogRoutes.push({
          url: `${baseUrl}/${locale}${path}`,
          lastModified: new Date(post.meta.date),
          changeFrequency: 'monthly',
          priority: 0.6,
          alternates: buildAlternates(path),
        });
      }
    }
  } catch (error) {
    console.warn('Failed to fetch blog posts for sitemap:', error);
  }

  // Doc routes
  let docRoutes: MetadataRoute.Sitemap = [];
  try {
    const docs = await getAllDocs();
    for (const doc of docs) {
      const path = `/docs/${doc.meta.slug}`;
      for (const locale of locales) {
        docRoutes.push({
          url: `${baseUrl}/${locale}${path}`,
          lastModified: new Date(doc.meta.date),
          changeFrequency: 'monthly',
          priority: 0.6,
          alternates: buildAlternates(path),
        });
      }
    }
  } catch (error) {
    console.warn('Failed to fetch docs for sitemap:', error);
  }

  return [...staticRoutes, ...blogRoutes, ...docRoutes];
}
