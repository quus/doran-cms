import { getDriveClient } from './client';
import type { DriveFileWithPath } from './types';
import { GOOGLE_DOC_MIME } from './types';

export async function fetchMarkdownContent(fileId: string): Promise<string> {
  const drive = getDriveClient();

  try {
    const response = await drive.files.get(
      {
        fileId,
        alt: 'media',
      },
      {
        responseType: 'text',
      }
    );

    if (typeof response.data !== 'string') {
      throw new Error('Expected string response for Markdown content');
    }

    return response.data;
  } catch (error) {
    throw new Error(
      `Failed to fetch Markdown content for file ${fileId}: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

export async function fetchGoogleDocContent(fileId: string): Promise<string> {
  const drive = getDriveClient();

  try {
    const response = await drive.files.export(
      {
        fileId,
        mimeType: 'text/html',
      },
      {
        responseType: 'text',
      }
    );

    if (typeof response.data !== 'string') {
      throw new Error('Expected string response for Google Doc export');
    }

    return response.data;
  } catch (error) {
    throw new Error(
      `Failed to export Google Doc ${fileId} as HTML: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

export async function fetchFileContent(file: DriveFileWithPath): Promise<string> {
  if (file.mimeType === GOOGLE_DOC_MIME) {
    return fetchGoogleDocContent(file.id);
  }

  // Assume it's Markdown or plain text
  return fetchMarkdownContent(file.id);
}
