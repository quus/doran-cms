import * as cheerio from 'cheerio';

interface ExtractedImage {
  name: string;
  data: string;
  mimeType: string;
}

/**
 * Process images in content: rewrite URLs and extract base64 images
 */
export function processImages(
  content: string,
  section: string,
  slug: string
): string {
  const $ = cheerio.load(content);

  $('img').each((_, element) => {
    const $img = $(element);
    const src = $img.attr('src');

    if (!src) {
      return;
    }

    // Handle Google Drive image URLs
    if (src.includes('googleusercontent.com') || src.includes('drive.google.com')) {
      const fileName = extractFileNameFromUrl(src) || 'image.png';
      const newPath = `/images/${section}/${slug}/${fileName}`;
      $img.attr('src', newPath);
      return;
    }

    // Handle base64 images (will be extracted separately)
    if (src.startsWith('data:image/')) {
      const fileName = generateImageName($img.attr('alt') || 'image');
      const newPath = `/images/${section}/${slug}/${fileName}`;
      $img.attr('data-original-src', src);
      $img.attr('src', newPath);
      return;
    }

    // Handle relative paths
    if (!src.startsWith('http://') && !src.startsWith('https://') && !src.startsWith('/')) {
      const newPath = `/images/${section}/${slug}/${src}`;
      $img.attr('src', newPath);
      return;
    }
  });

  return $.html();
}

/**
 * Extract base64 encoded images from content
 */
export function extractBase64Images(content: string): {
  content: string;
  images: ExtractedImage[];
} {
  const $ = cheerio.load(content);
  const images: ExtractedImage[] = [];

  $('img[data-original-src^="data:image/"]').each((index, element) => {
    const $img = $(element);
    const dataSrc = $img.attr('data-original-src');

    if (!dataSrc) {
      return;
    }

    // Parse data URL
    const matches = dataSrc.match(/^data:(image\/[a-z+]+);base64,(.+)$/);
    if (!matches) {
      return;
    }

    const mimeType = matches[1];
    const base64Data = matches[2];
    const extension = mimeType.split('/')[1].replace('+', '');
    const altText = $img.attr('alt') || `image-${index}`;
    const fileName = generateImageName(altText) + '.' + extension;

    images.push({
      name: fileName,
      data: base64Data,
      mimeType
    });

    // Update src to match the filename
    const currentSrc = $img.attr('src') || '';
    const newSrc = currentSrc.replace(/[^/]+$/, fileName);
    $img.attr('src', newSrc);
    $img.removeAttr('data-original-src');
  });

  return {
    content: $.html(),
    images
  };
}

/**
 * Extract filename from Google Drive URL
 */
function extractFileNameFromUrl(url: string): string | null {
  try {
    const urlObj = new URL(url);
    const pathParts = urlObj.pathname.split('/');
    const fileName = pathParts[pathParts.length - 1];
    return fileName || null;
  } catch {
    return null;
  }
}

/**
 * Generate safe image filename from alt text or fallback
 */
function generateImageName(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .substring(0, 50) || 'image';
}
