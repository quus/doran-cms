export interface ContentMeta {
  title: string;
  date: string;
  author?: string;
  tags?: string[];
  excerpt?: string;
  description?: string;
  coverImage?: string;
  draft?: boolean;
  order?: number;       // docs only, for sidebar ordering
  slug: string;
  section: 'blog' | 'docs';
  path: string;         // URL path
  modifiedTime: string; // from Drive
  updatedAt?: string;   // for docs
}

export interface ProcessedContent {
  meta: ContentMeta;
  content: string;       // compiled MDX source string
  rawContent: string;    // original markdown
  headings: Heading[];
}

export interface Heading {
  id: string;
  text: string;
  level: number;
}

export interface CacheManifest {
  version: string;
  lastBuild: string;
  files: Record<string, CacheEntry>;
}

export interface CacheEntry {
  fileId: string;
  modifiedTime: string;
  contentHash: string;
  processedAt: string;
}
