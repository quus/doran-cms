import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getAllPosts } from '@/lib/blog/get-posts';
import Card from '@/components/ui/Card';
import { SITE_NAME } from '@/lib/site-config';
import { formatDate } from '@/lib/date-utils';

export const dynamic = 'force-static';

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'BlogPage' });

  let posts: Awaited<ReturnType<typeof getAllPosts>> = [];
  try {
    posts = await getAllPosts();
  } catch (error) {
    console.warn('Failed to load blog posts:', error);
    posts = [];
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-12 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-warm-brown mb-4">
          {t('title')}
        </h1>
        <p className="text-lg text-warm-brown/70 max-w-2xl mx-auto">
          {t('description', { siteName: SITE_NAME })}
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-20">
          <div className="inline-block p-8 rounded-lg bg-cream/50 border border-gold/20">
            <p className="text-xl text-warm-brown/70 mb-2">{t('noPostsYet')}</p>
            <p className="text-sm text-warm-brown/50">{t('checkBackSoon')}</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Link key={post.meta.slug} href={`/blog/${post.meta.slug}`}>
              <div className="h-full">
                <Card
                  title={post.meta.title}
                  excerpt={post.meta.excerpt}
                  coverImage={post.meta.coverImage}
                  tags={post.meta.tags}
                  date={formatDate(post.meta.date, locale)}
                  className="h-full hover:shadow-lg transition-shadow duration-300"
                />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
