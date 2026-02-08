import { ProcessedContent } from '../content/types';
import { buildContentWithFallback } from '../content/pipeline';

let cachedDocs: ProcessedContent[] | null = null;

export async function getAllDocs(): Promise<ProcessedContent[]> {
  if (cachedDocs) return cachedDocs;
  const { docs } = await buildContentWithFallback();
  cachedDocs = docs;
  return cachedDocs;
}

export async function getDocBySlug(slugParts: string[]): Promise<ProcessedContent | undefined> {
  const docs = await getAllDocs();
  const fullSlug = slugParts.join('/');
  return docs.find(d => d.meta.slug === fullSlug || d.meta.path === `/docs/${fullSlug}`);
}

export async function getDocSections(): Promise<string[]> {
  const docs = await getAllDocs();
  const sections = new Set<string>();
  docs.forEach(d => {
    const parts = d.meta.slug.split('/');
    if (parts.length > 1) sections.add(parts[0]);
  });
  return Array.from(sections).sort();
}
