import { getDriveClient } from './client';
import type { DriveFile, DriveImage } from './types';
import { IMAGE_MIMES } from './types';
import { promises as fs } from 'fs';
import path from 'path';

export async function fetchImage(fileId: string): Promise<DriveImage> {
  const drive = getDriveClient();

  try {
    // First get file metadata
    const metaResponse = await drive.files.get({
      fileId,
      fields: 'id, name, mimeType',
    });

    const { id, name, mimeType } = metaResponse.data;

    if (!id || !name || !mimeType) {
      throw new Error('Missing required file metadata');
    }

    // Then download the file content
    const response = await drive.files.get(
      {
        fileId,
        alt: 'media',
      },
      {
        responseType: 'arraybuffer',
      }
    );

    const buffer = Buffer.from(response.data as ArrayBuffer);

    return {
      id,
      name,
      mimeType,
      data: buffer,
    };
  } catch (error) {
    throw new Error(
      `Failed to fetch image ${fileId}: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

export async function listImagesInFolder(folderId: string): Promise<DriveFile[]> {
  const drive = getDriveClient();
  const results: DriveFile[] = [];

  try {
    // Build query for image files
    const mimeQuery = IMAGE_MIMES.map(mime => `mimeType='${mime}'`).join(' or ');
    const query = `'${folderId}' in parents and trashed=false and (${mimeQuery})`;

    const response = await drive.files.list({
      q: query,
      fields: 'files(id, name, mimeType, modifiedTime, createdTime, parents, size)',
      orderBy: 'name',
    });

    const files = response.data.files || [];

    for (const file of files) {
      if (!file.id || !file.name || !file.mimeType) {
        continue;
      }

      results.push({
        id: file.id,
        name: file.name,
        mimeType: file.mimeType,
        modifiedTime: file.modifiedTime || '',
        createdTime: file.createdTime || '',
        parents: file.parents ?? undefined,
        size: file.size ?? undefined,
      });
    }
  } catch (error) {
    throw new Error(
      `Failed to list images in folder ${folderId}: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }

  return results;
}

export async function downloadAllImages(
  folderId: string,
  outputDir: string
): Promise<Map<string, string>> {
  const imageMap = new Map<string, string>();

  // Ensure output directory exists
  await fs.mkdir(outputDir, { recursive: true });

  // List all images in the folder
  const images = await listImagesInFolder(folderId);

  // Download each image
  for (const imageFile of images) {
    try {
      const image = await fetchImage(imageFile.id);

      // Determine file extension from mime type
      const ext = path.extname(image.name) || getExtensionFromMimeType(image.mimeType);
      const filename = image.name.endsWith(ext) ? image.name : `${image.name}${ext}`;
      const outputPath = path.join(outputDir, filename);

      // Write image to disk
      await fs.writeFile(outputPath, image.data);

      // Store mapping of Drive ID to local path
      imageMap.set(image.id, outputPath);
    } catch (error) {
      console.error(`Failed to download image ${imageFile.name}:`, error);
      // Continue with other images
    }
  }

  return imageMap;
}

function getExtensionFromMimeType(mimeType: string): string {
  const mimeMap: Record<string, string> = {
    'image/png': '.png',
    'image/jpeg': '.jpg',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'image/svg+xml': '.svg',
  };

  return mimeMap[mimeType] || '';
}
