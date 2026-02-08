import { promises as fs } from 'fs';
import { join } from 'path';
import { createHash } from 'crypto';
import type { CacheManifest, CacheEntry, ProcessedContent } from './types';

const CACHE_DIR = join(process.cwd(), '.content-cache');
const MANIFEST_PATH = join(CACHE_DIR, 'manifest.json');
const CONTENT_DIR = join(CACHE_DIR, 'content');

/**
 * Initialize cache directory structure
 */
async function ensureCacheDir(): Promise<void> {
  await fs.mkdir(CACHE_DIR, { recursive: true });
  await fs.mkdir(CONTENT_DIR, { recursive: true });
}

/**
 * Load cache manifest
 */
export async function loadCacheManifest(): Promise<CacheManifest> {
  await ensureCacheDir();

  try {
    const data = await fs.readFile(MANIFEST_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      // Create new manifest
      const manifest: CacheManifest = {
        version: '1.0',
        lastBuild: new Date().toISOString(),
        files: {}
      };
      await saveCacheManifest(manifest);
      return manifest;
    }
    throw error;
  }
}

/**
 * Save cache manifest
 */
export async function saveCacheManifest(manifest: CacheManifest): Promise<void> {
  await ensureCacheDir();
  manifest.lastBuild = new Date().toISOString();
  await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf-8');
}

/**
 * Get cached content for a file
 */
export async function getCachedContent(fileId: string): Promise<ProcessedContent | null> {
  const contentPath = join(CONTENT_DIR, `${fileId}.json`);

  try {
    const data = await fs.readFile(contentPath, 'utf-8');
    return JSON.parse(data);
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      return null;
    }
    throw error;
  }
}

/**
 * Save processed content to cache
 */
export async function setCachedContent(
  fileId: string,
  content: ProcessedContent,
  modifiedTime: string
): Promise<void> {
  await ensureCacheDir();

  const contentPath = join(CONTENT_DIR, `${fileId}.json`);
  await fs.writeFile(contentPath, JSON.stringify(content, null, 2), 'utf-8');

  // Update manifest
  const manifest = await loadCacheManifest();
  manifest.files[fileId] = {
    fileId,
    modifiedTime,
    contentHash: hashContent(content.rawContent),
    processedAt: new Date().toISOString()
  };
  await saveCacheManifest(manifest);
}

/**
 * Check if cached content is stale
 */
export async function isStale(fileId: string, modifiedTime: string): Promise<boolean> {
  const manifest = await loadCacheManifest();
  const entry = manifest.files[fileId];

  if (!entry) {
    return true; // Not cached
  }

  // Compare modification times
  return entry.modifiedTime !== modifiedTime;
}

/**
 * Clear entire cache
 */
export async function clearCache(): Promise<void> {
  try {
    await fs.rm(CACHE_DIR, { recursive: true, force: true });
  } catch (error: any) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
}

/**
 * Generate content hash for cache validation
 */
function hashContent(content: string): string {
  return createHash('sha256').update(content).digest('hex');
}
