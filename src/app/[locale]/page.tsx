import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import Card from '@/components/ui/Card';
import Container from '@/components/ui/Container';
import { getRecentPosts } from '@/lib/blog/get-posts';
import { SITE_NAME } from '@/lib/site-config';
import { formatDate } from '@/lib/date-utils';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'HomePage' });

  let recentPosts: Awaited<ReturnType<typeof getRecentPosts>> = [];
  let driveFailed = false;

  try {
    recentPosts = await getRecentPosts(3);
  } catch (error) {
    console.warn('Failed to fetch recent posts:', error);
    driveFailed = true;
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FFF8F0] via-[#FFF8F0] to-[#F5E6D3] py-20 md:py-32">
        <Container>
          <div className="relative z-10 text-center">
            <h1 className="mb-4 text-5xl font-bold tracking-tight text-[#8B6914] md:text-6xl lg:text-7xl">
              {SITE_NAME}
            </h1>
            <p className="text-xl text-[#8B6914]/80 md:text-2xl">
              {t('subtitle')}
            </p>
            <div className="mx-auto mt-8 h-1 w-24 rounded-full bg-gradient-to-r from-transparent via-[#D4A574] to-transparent"></div>
          </div>
        </Container>
      </section>

      {/* Recent Blog Posts Section */}
      <section className="py-16">
        <Container>
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              {t('recentPosts')}
            </h2>
            <Link
              href="/blog"
              className="text-[#4A90D9] hover:text-[#D4A574] transition-colors font-medium"
            >
              {t('viewAllPosts')}
            </Link>
          </div>

          {driveFailed ? (
            <div className="rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-8 text-center">
              <p className="text-gray-600 dark:text-gray-400">
                {t('driveNotConfigured')}
              </p>
            </div>
          ) : recentPosts.length === 0 ? (
            <div className="rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-8 text-center">
              <p className="text-gray-600 dark:text-gray-400">
                {t('noPostsFound')}
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {recentPosts.map((post) => (
                <Card
                  key={post.meta.slug}
                  href={`/blog/${post.meta.slug}`}
                  title={post.meta.title}
                  excerpt={post.meta.excerpt}
                  coverImage={post.meta.coverImage}
                  tags={post.meta.tags}
                  date={formatDate(post.meta.date, locale)}
                />
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* Section Cards */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <Container>
          <div className="grid gap-8 md:grid-cols-2">
            <div className="group rounded-2xl bg-white dark:bg-gray-800 p-8 shadow-sm transition-all hover:shadow-md hover:scale-[1.02]">
              <Link href="/blog" className="block">
                <div className="mb-4 text-4xl">📝</div>
                <h3 className="mb-2 text-2xl font-bold text-gray-900 dark:text-gray-100 group-hover:text-[#D4A574] transition-colors">
                  {t('blogTitle')}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {t('blogDescription')}
                </p>
              </Link>
            </div>

            <div className="group rounded-2xl bg-white dark:bg-gray-800 p-8 shadow-sm transition-all hover:shadow-md hover:scale-[1.02]">
              <Link href="/docs" className="block">
                <div className="mb-4 text-4xl">📚</div>
                <h3 className="mb-2 text-2xl font-bold text-gray-900 dark:text-gray-100 group-hover:text-[#D4A574] transition-colors">
                  {t('docsTitle')}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {t('docsDescription')}
                </p>
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
