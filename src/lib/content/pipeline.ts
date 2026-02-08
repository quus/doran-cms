import { listAllContent } from '../google-drive/fetch-files';
import { fetchFileContent } from '../google-drive/fetch-content';
import { parseMarkdown } from './parse-markdown';
import { parseGoogleDoc } from './parse-google-doc';
import { processImages, extractBase64Images } from './image-processor';
import {
  loadCacheManifest,
  saveCacheManifest,
  getCachedContent,
  setCachedContent,
  isStale
} from './cache';
import type { ProcessedContent } from './types';

interface ContentResult {
  blog: ProcessedContent[];
  docs: ProcessedContent[];
}

/**
 * Main content build pipeline
 */
export async function buildContent(): Promise<ContentResult> {
  console.log('Starting content build pipeline...');

  // Step 1: List all content from Google Drive
  const allFilesObj = await listAllContent();
  const allFiles = [...allFilesObj.blog, ...allFilesObj.docs];
  console.log(`Found ${allFiles.length} files in Google Drive`);

  // Step 2: Load cache manifest
  const manifest = await loadCacheManifest();

  const processedContent: ProcessedContent[] = [];

  // Step 3: Process each file
  for (const file of allFiles) {
    try {
      const { id: fileId, name: fileName, mimeType, modifiedTime, section } = file;

      // Check if cached content is stale
      const isCacheStale = await isStale(fileId, modifiedTime);

      let content: ProcessedContent;

      if (isCacheStale) {
        console.log(`Processing ${fileName} (cache miss or stale)`);

        // Fetch content from Drive
        const rawContent = await fetchFileContent(file);

        // Parse based on mime type
        if (mimeType === 'text/markdown' || fileName.endsWith('.md')) {
          const slug = generateSlug(fileName);
          content = await parseMarkdown(rawContent, slug, section);
        } else {
          // Assume Google Doc HTML export
          content = await parseGoogleDoc(rawContent, fileName, section);
        }

        // Process images
        content.content = processImages(content.content, section, content.meta.slug);
        const { content: processedHtml, images } = extractBase64Images(content.content);
        content.content = processedHtml;

        // TODO: Save extracted images to public/images/[section]/[slug]/
        // This would require file system access during build

        // Update modified time from Drive
        content.meta.modifiedTime = modifiedTime;

        // Cache the processed content
        await setCachedContent(fileId, content, modifiedTime);
      } else {
        console.log(`Loading ${fileName} from cache`);
        const cached = await getCachedContent(fileId);
        if (!cached) {
          throw new Error(`Cache entry missing for ${fileId}`);
        }
        content = cached;
      }

      processedContent.push(content);
    } catch (error) {
      console.error(`Failed to process ${file.name}:`, error);
      throw error;
    }
  }

  // Save updated manifest
  await saveCacheManifest(manifest);

  // Step 4: Filter out drafts
  const published = processedContent.filter(c => !c.meta.draft);

  // Step 5: Split by section and sort
  const blog = published
    .filter(c => c.meta.section === 'blog')
    .sort((a, b) => new Date(b.meta.date).getTime() - new Date(a.meta.date).getTime());

  const docs = published
    .filter(c => c.meta.section === 'docs')
    .sort((a, b) => {
      // Sort by order field first
      if (a.meta.order !== undefined && b.meta.order !== undefined) {
        return a.meta.order - b.meta.order;
      }
      if (a.meta.order !== undefined) return -1;
      if (b.meta.order !== undefined) return 1;
      // Then alphabetically by title
      return a.meta.title.localeCompare(b.meta.title);
    });

  console.log(`Build complete: ${blog.length} blog posts, ${docs.length} docs`);

  return { blog, docs };
}

/**
 * Check if Google Drive is configured
 */
function isDriveConfigured(): boolean {
  return !!(
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
    process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY &&
    process.env.GOOGLE_DRIVE_BLOG_FOLDER_ID &&
    process.env.GOOGLE_DRIVE_DOCS_FOLDER_ID
  );
}

/**
 * Build content with graceful error handling
 */
export async function buildContentWithFallback(): Promise<ContentResult> {
  if (!isDriveConfigured()) {
    console.warn('Google Drive not configured. Returning empty content.');
    return { blog: [], docs: [] };
  }
  try {
    return await buildContent();
  } catch (error) {
    console.error('Content build failed, attempting partial build:', error);
    try {
      return await buildContentPartial();
    } catch (partialError) {
      console.error('Partial build also failed:', partialError);
      return { blog: [], docs: [] };
    }
  }
}

/**
 * Build content with per-file error handling
 */
async function buildContentPartial(): Promise<ContentResult> {
  const allFilesObj = await listAllContent();
  const allFiles = [...allFilesObj.blog, ...allFilesObj.docs];
  const manifest = await loadCacheManifest();
  const processedContent: ProcessedContent[] = [];

  for (const file of allFiles) {
    try {
      const { id: fileId, name: fileName, mimeType, modifiedTime, section } = file;
      const isCacheStale = await isStale(fileId, modifiedTime);

      let content: ProcessedContent;

      if (isCacheStale) {
        const rawContent = await fetchFileContent(file);

        if (mimeType === 'text/markdown' || fileName.endsWith('.md')) {
          const slug = generateSlug(fileName);
          content = await parseMarkdown(rawContent, slug, section);
        } else {
          content = await parseGoogleDoc(rawContent, fileName, section);
        }

        content.content = processImages(content.content, section, content.meta.slug);
        const { content: processedHtml } = extractBase64Images(content.content);
        content.content = processedHtml;
        content.meta.modifiedTime = modifiedTime;

        await setCachedContent(fileId, content, modifiedTime);
      } else {
        const cached = await getCachedContent(fileId);
        if (!cached) {
          console.warn(`Skipping ${fileName}: cache entry missing`);
          continue;
        }
        content = cached;
      }

      processedContent.push(content);
    } catch (error) {
      console.warn(`Skipping ${file.name} due to error:`, error);
      // Continue processing other files
    }
  }

  await saveCacheManifest(manifest);

  const published = processedContent.filter(c => !c.meta.draft);

  const blog = published
    .filter(c => c.meta.section === 'blog')
    .sort((a, b) => new Date(b.meta.date).getTime() - new Date(a.meta.date).getTime());

  const docs = published
    .filter(c => c.meta.section === 'docs')
    .sort((a, b) => {
      if (a.meta.order !== undefined && b.meta.order !== undefined) {
        return a.meta.order - b.meta.order;
      }
      if (a.meta.order !== undefined) return -1;
      if (b.meta.order !== undefined) return 1;
      return a.meta.title.localeCompare(b.meta.title);
    });

  console.log(`Partial build complete: ${blog.length} blog posts, ${docs.length} docs`);

  return { blog, docs };
}

/**
 * Generate URL-safe slug from filename
 */
function generateSlug(fileName: string): string {
  return fileName
    .replace(/\.(md|html)$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
