import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getAllPosts, getPostBySlug } from '@/lib/blog/get-posts';
import MDXContent from '@/components/mdx/MDXContent';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import TableOfContents from '@/components/ui/TableOfContents';
import Image from 'next/image';
import type { Metadata } from 'next';
import { Link } from '@/i18n/navigation';
import { formatDate } from '@/lib/date-utils';

export const dynamic = 'force-static';
export const dynamicParams = false;

interface BlogPostPageProps {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
}

export async function generateStaticParams() {
  try {
    const posts = await getAllPosts();
    return posts.map((post) => ({
      slug: post.meta.slug,
    }));
  } catch (error) {
    console.warn('Failed to generate static params for blog posts:', error);
    return [];
  }
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  try {
    const { slug } = await params;
    const post = await getPostBySlug(slug);
    const t = await getTranslations('BlogPost');

    if (!post) {
      return {
        title: t('postNotFound'),
      };
    }

    return {
      title: post.meta.title,
      description: post.meta.excerpt || post.meta.description,
      authors: post.meta.author ? [{ name: post.meta.author }] : undefined,
      openGraph: {
        title: post.meta.title,
        description: post.meta.excerpt || post.meta.description,
        type: 'article',
        publishedTime: post.meta.date,
        authors: post.meta.author ? [post.meta.author] : undefined,
        images: post.meta.coverImage ? [post.meta.coverImage] : undefined,
      },
    };
  } catch (error) {
    console.warn('Failed to generate metadata for blog post:', error);
    return {
      title: 'Blog Post',
    };
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'BlogPost' });
  const tNav = await getTranslations({ locale, namespace: 'Navigation' });

  let post;
  try {
    post = await getPostBySlug(slug);
  } catch (error) {
    console.warn('Failed to load blog post:', error);
    notFound();
  }

  if (!post) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumbs
        items={[
          { label: tNav('home'), href: '/' },
          { label: tNav('blog'), href: '/blog' },
          { label: post.meta.title },
        ]}
      />

      <article className="max-w-4xl mx-auto mt-8">
        {post.meta.coverImage && (
          <div className="aspect-video w-full mb-8 rounded-lg overflow-hidden shadow-lg">
            <Image
              src={post.meta.coverImage}
              alt={post.meta.title}
              width={1200}
              height={675}
              className="w-full h-full object-cover"
              priority
            />
          </div>
        )}

        <header className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-warm-brown mb-4">
            {post.meta.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-warm-brown/70 mb-4">
            {post.meta.author && (
              <span className="flex items-center gap-2">
                <span className="text-lg">✍️</span>
                <span>{post.meta.author}</span>
              </span>
            )}
            <time className="flex items-center gap-2">
              <span className="text-lg">📅</span>
              <span>{formatDate(post.meta.date, locale)}</span>
            </time>
          </div>

          {post.meta.tags && post.meta.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {post.meta.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-sm px-3 py-1 rounded-full bg-gold/10 text-warm-brown border border-gold/20"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </header>

        <div className="lg:grid lg:grid-cols-[1fr_250px] lg:gap-8">
          <div className="min-w-0">
            <MDXContent html={post.content} />
          </div>

          {post.headings && post.headings.length > 0 && (
            <aside className="hidden lg:block">
              <TableOfContents headings={post.headings} />
            </aside>
          )}
        </div>

        <div className="mt-12 pt-8 border-t border-gold/20">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-accent-blue hover:underline"
          >
            <span>←</span>
            <span>{t('backToAllPosts')}</span>
          </Link>
        </div>
      </article>
    </div>
  );
}
