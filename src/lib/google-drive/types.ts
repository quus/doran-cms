export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime: string;
  createdTime: string;
  parents?: string[];
  size?: string;
}

export interface DriveFileWithPath extends DriveFile {
  path: string;        // relative path like "blog/my-post.md"
  section: 'blog' | 'docs';
  slug: string;
}

export interface DriveImage {
  id: string;
  name: string;
  mimeType: string;
  data: Buffer;
}

export type GoogleDocMimeType = 'application/vnd.google-apps.document';
export type MarkdownMimeType = 'text/markdown' | 'text/x-markdown';

export const GOOGLE_DOC_MIME = 'application/vnd.google-apps.document';
export const MARKDOWN_MIMES = ['text/markdown', 'text/x-markdown', 'text/plain'];
export const IMAGE_MIMES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml'];
