import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeStringify from 'rehype-stringify';
import * as cheerio from 'cheerio';
import type { ProcessedContent, ContentMeta, Heading } from './types';

/**
 * Parse markdown file into processed content
 */
export async function parseMarkdown(
  raw: string,
  slug: string,
  section: 'blog' | 'docs'
): Promise<ProcessedContent> {
  // Extract frontmatter
  const { data: frontmatter, content: body } = matter(raw);

  // Process markdown to HTML
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(rehypeAutolinkHeadings, {
      behavior: 'wrap',
      properties: {
        className: ['anchor-link']
      }
    })
    .use(rehypeStringify)
    .process(body);

  const html = String(file);

  // Extract headings
  const headings = extractHeadings(html);

  // Build metadata
  const meta: ContentMeta = {
    title: frontmatter.title || slug,
    date: frontmatter.date || new Date().toISOString(),
    author: frontmatter.author,
    tags: Array.isArray(frontmatter.tags) ? frontmatter.tags : [],
    excerpt: frontmatter.excerpt,
    coverImage: frontmatter.coverImage,
    draft: frontmatter.draft === true,
    order: typeof frontmatter.order === 'number' ? frontmatter.order : undefined,
    slug,
    section,
    path: section === 'blog' ? `/blog/${slug}` : `/docs/${slug}`,
    modifiedTime: frontmatter.modifiedTime || new Date().toISOString()
  };

  return {
    meta,
    content: html,
    rawContent: body,
    headings
  };
}

/**
 * Extract headings (h2, h3) from HTML for table of contents
 */
export function extractHeadings(html: string): Heading[] {
  const $ = cheerio.load(html);
  const headings: Heading[] = [];

  $('h2, h3').each((_, element) => {
    const $el = $(element);
    const id = $el.attr('id') || '';
    const text = $el.text().trim();
    const level = element.tagName === 'h2' ? 2 : 3;

    if (id && text) {
      headings.push({ id, text, level });
    }
  });

  return headings;
}
