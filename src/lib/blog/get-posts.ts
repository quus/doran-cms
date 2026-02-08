import { ProcessedContent, ContentMeta } from '../content/types';
import { buildContentWithFallback } from '../content/pipeline';

let cachedPosts: ProcessedContent[] | null = null;

export async function getAllPosts(): Promise<ProcessedContent[]> {
  if (cachedPosts) return cachedPosts;
  const { blog } = await buildContentWithFallback();
  // Sort by date descending
  cachedPosts = blog.sort((a, b) =>
    new Date(b.meta.date).getTime() - new Date(a.meta.date).getTime()
  );
  return cachedPosts;
}

export async function getPostBySlug(slug: string): Promise<ProcessedContent | undefined> {
  const posts = await getAllPosts();
  return posts.find(p => p.meta.slug === slug);
}

export async function getRecentPosts(count: number = 3): Promise<ProcessedContent[]> {
  const posts = await getAllPosts();
  return posts.slice(0, count);
}

export async function getAllTags(): Promise<string[]> {
  const posts = await getAllPosts();
  const tags = new Set<string>();
  posts.forEach(p => p.meta.tags?.forEach(t => tags.add(t)));
  return Array.from(tags).sort();
}
