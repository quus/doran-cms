import { getDriveClient } from './client';
import type { DriveFile, DriveFileWithPath } from './types';
import { GOOGLE_DOC_MIME, MARKDOWN_MIMES } from './types';

function createSlug(filename: string): string {
  // Remove file extension
  const nameWithoutExt = filename.replace(/\.(md|markdown)$/i, '');
  // Convert to lowercase and replace spaces with hyphens
  return nameWithoutExt.toLowerCase().replace(/\s+/g, '-');
}

function shouldSkipFile(filename: string): boolean {
  // Skip hidden files and files starting with underscore (except _index.md)
  if (filename === '_index.md') {
    return false;
  }
  return filename.startsWith('.') || filename.startsWith('_');
}

async function listFilesRecursive(
  folderId: string,
  section: 'blog' | 'docs',
  currentPath: string = ''
): Promise<DriveFileWithPath[]> {
  const drive = getDriveClient();
  const results: DriveFileWithPath[] = [];

  try {
    // List all items in the current folder
    const response = await drive.files.list({
      q: `'${folderId}' in parents and trashed=false`,
      fields: 'files(id, name, mimeType, modifiedTime, createdTime, parents, size)',
      orderBy: 'name',
    });

    const files = response.data.files || [];

    for (const file of files) {
      if (!file.id || !file.name || !file.mimeType) {
        continue;
      }

      // Handle folders recursively
      if (file.mimeType === 'application/vnd.google-apps.folder') {
        const subPath = currentPath ? `${currentPath}/${file.name}` : file.name;
        const subResults = await listFilesRecursive(file.id, section, subPath);
        results.push(...subResults);
        continue;
      }

      // Skip unwanted files
      if (shouldSkipFile(file.name)) {
        continue;
      }

      // Check if it's a supported content type
      const isMarkdown = file.name.endsWith('.md') || file.name.endsWith('.markdown');
      const isGoogleDoc = file.mimeType === GOOGLE_DOC_MIME;

      if (!isMarkdown && !isGoogleDoc) {
        continue;
      }

      const driveFile: DriveFile = {
        id: file.id,
        name: file.name,
        mimeType: file.mimeType,
        modifiedTime: file.modifiedTime || '',
        createdTime: file.createdTime || '',
        parents: file.parents ?? undefined,
        size: file.size ?? undefined,
      };

      const slug = isGoogleDoc ? createSlug(file.name) : createSlug(file.name);
      const relativePath = currentPath
        ? `${currentPath}/${file.name}`
        : file.name;

      results.push({
        ...driveFile,
        path: relativePath,
        section,
        slug,
      });
    }
  } catch (error) {
    throw new Error(
      `Failed to list files in folder ${folderId}: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }

  return results;
}

export async function listFilesInFolder(
  folderId: string,
  section: 'blog' | 'docs',
  basePath?: string
): Promise<DriveFileWithPath[]> {
  return listFilesRecursive(folderId, section, basePath);
}

export async function listAllContent(): Promise<{
  blog: DriveFileWithPath[];
  docs: DriveFileWithPath[];
}> {
  const blogFolderId = process.env.GOOGLE_DRIVE_BLOG_FOLDER_ID;
  const docsFolderId = process.env.GOOGLE_DRIVE_DOCS_FOLDER_ID;

  if (!blogFolderId || !docsFolderId) {
    throw new Error(
      'Missing folder configuration. Please set GOOGLE_DRIVE_BLOG_FOLDER_ID and GOOGLE_DRIVE_DOCS_FOLDER_ID environment variables.'
    );
  }

  const [blog, docs] = await Promise.all([
    listFilesInFolder(blogFolderId, 'blog'),
    listFilesInFolder(docsFolderId, 'docs'),
  ]);

  return { blog, docs };
}
