import * as cheerio from 'cheerio';
import { unified } from 'unified';
import rehypeParse from 'rehype-parse';
import rehypeRemark from 'rehype-remark';
import remarkStringify from 'remark-stringify';
import { parseMarkdown } from './parse-markdown';
import type { ProcessedContent } from './types';

/**
 * Parse Google Doc HTML export into processed content
 */
export async function parseGoogleDoc(
  html: string,
  fileName: string,
  section: 'blog' | 'docs'
): Promise<ProcessedContent> {
  const $ = cheerio.load(html);

  // Extract metadata from 2-column table at the top
  const metadata = extractMetadataTable(html);

  // Remove metadata table from content
  $('table').first().remove();

  // Clean up Google Doc specific styling
  $('[style]').removeAttr('style');
  $('.c0, .c1, .c2, .c3, .c4, .c5, .c6, .c7, .c8, .c9').each((_, el) => {
    $(el).removeAttr('class');
  });

  // Get cleaned HTML
  const cleanedHtml = $.html();

  // Convert HTML to Markdown
  const file = await unified()
    .use(rehypeParse, { fragment: true })
    .use(rehypeRemark)
    .use(remarkStringify, {
      bullet: '-',
      emphasis: '_',
      fences: true,
      incrementListMarker: true
    })
    .process(cleanedHtml);

  const markdown = String(file);

  // Build frontmatter from metadata
  const frontmatterLines = ['---'];

  const title = metadata.title || fileName.replace(/\.(md|html)$/, '').replace(/-/g, ' ');
  frontmatterLines.push(`title: "${title}"`);

  const date = metadata.date || new Date().toISOString().split('T')[0];
  frontmatterLines.push(`date: "${date}"`);

  if (metadata.author) {
    frontmatterLines.push(`author: "${metadata.author}"`);
  }

  if (metadata.tags) {
    const tags = metadata.tags.split(',').map(t => t.trim()).filter(Boolean);
    if (tags.length > 0) {
      frontmatterLines.push(`tags: [${tags.map(t => `"${t}"`).join(', ')}]`);
    }
  }

  if (metadata.excerpt) {
    frontmatterLines.push(`excerpt: "${metadata.excerpt}"`);
  }

  if (metadata.draft === 'true') {
    frontmatterLines.push('draft: true');
  }

  if (metadata.order) {
    frontmatterLines.push(`order: ${metadata.order}`);
  }

  frontmatterLines.push('---');
  frontmatterLines.push('');

  const fullMarkdown = frontmatterLines.join('\n') + markdown;

  // Generate slug from filename
  const slug = fileName
    .replace(/\.(md|html)$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  // Process through markdown pipeline
  return parseMarkdown(fullMarkdown, slug, section);
}

/**
 * Extract metadata from 2-column key-value table at top of Google Doc
 */
export function extractMetadataTable(html: string): Record<string, string> {
  const $ = cheerio.load(html);
  const metadata: Record<string, string> = {};

  // Find first table
  const $table = $('table').first();
  if ($table.length === 0) {
    return metadata;
  }

  // Check if it looks like a metadata table (2 columns)
  const $firstRow = $table.find('tr').first();
  const cellCount = $firstRow.find('td, th').length;

  if (cellCount !== 2) {
    return metadata;
  }

  // Extract key-value pairs
  $table.find('tr').each((_, row) => {
    const $cells = $(row).find('td, th');
    if ($cells.length === 2) {
      const key = $cells.eq(0).text().trim().toLowerCase();
      const value = $cells.eq(1).text().trim();

      if (key && value) {
        metadata[key] = value;
      }
    }
  });

  return metadata;
}
