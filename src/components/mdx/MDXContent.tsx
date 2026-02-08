'use client';

interface MDXContentProps {
  html: string;
}

export default function MDXContent({ html }: MDXContentProps) {
  return (
    <div
      className="prose prose-lg prose-warm dark:prose-invert max-w-none
        prose-headings:text-warm-brown prose-headings:font-semibold
        prose-a:text-accent-blue prose-a:no-underline hover:prose-a:underline
        prose-code:text-warm-brown prose-code:bg-cream/50 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
        prose-pre:bg-warm-brown prose-pre:text-cream
        prose-blockquote:border-l-gold prose-blockquote:text-warm-brown/80
        prose-strong:text-warm-brown
        prose-img:rounded-lg prose-img:shadow-md"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
