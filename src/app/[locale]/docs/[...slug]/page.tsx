import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import Container from '@/components/ui/Container';
import Sidebar from '@/components/layout/Sidebar';
import MDXContent from '@/components/mdx/MDXContent';
import TableOfContents from '@/components/ui/TableOfContents';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import { getDocBySlug, getAllDocs } from '@/lib/docs/get-docs';
import { buildDocTree, flattenTree } from '@/lib/docs/build-tree';
import { SITE_NAME } from '@/lib/site-config';
import { formatDate } from '@/lib/date-utils';

interface DocPageProps {
  params: Promise<{
    locale: string;
    slug: string[];
  }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  try {
    const docs = await getAllDocs();
    return docs.map(doc => ({
      slug: doc.meta.slug.split('/'),
    }));
  } catch (error) {
    console.error('Error generating static params for docs:', error);
    return [];
  }
}

export async function generateMetadata({ params }: DocPageProps): Promise<Metadata> {
  try {
    const { locale, slug } = await params;
    const doc = await getDocBySlug(slug);
    const t = await getTranslations({ locale, namespace: 'DocsDetail' });

    if (!doc) {
      return {
        title: t('notFoundTitle', { siteName: SITE_NAME }),
      };
    }

    return {
      title: `${doc.meta.title} - ${SITE_NAME}`,
      description: doc.meta.excerpt || doc.meta.description,
      openGraph: {
        title: doc.meta.title,
        description: doc.meta.excerpt || doc.meta.description,
        type: 'article',
        publishedTime: doc.meta.date,
        modifiedTime: doc.meta.updatedAt,
        authors: doc.meta.author ? [doc.meta.author] : undefined,
        images: doc.meta.coverImage ? [doc.meta.coverImage] : undefined,
      },
    };
  } catch (error) {
    return {
      title: `Error - ${SITE_NAME}`,
    };
  }
}

export default async function DocPage({ params }: DocPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'DocsDetail' });
  const tNav = await getTranslations({ locale, namespace: 'Navigation' });

  try {
    const doc = await getDocBySlug(slug);

    if (!doc) {
      notFound();
    }

    const allDocs = await getAllDocs();
    const tree = buildDocTree(allDocs);
    const flatDocs = flattenTree(tree);

    const currentIndex = flatDocs.findIndex(node => node.slug === doc.meta.slug);
    const prevDoc = currentIndex > 0 ? flatDocs[currentIndex - 1] : null;
    const nextDoc = currentIndex < flatDocs.length - 1 ? flatDocs[currentIndex + 1] : null;

    const slugParts = doc.meta.slug.split('/');
    const breadcrumbItems = [
      { label: tNav('docs'), href: '/docs' },
      ...slugParts.map((part, index) => {
        const href = `/docs/${slugParts.slice(0, index + 1).join('/')}`;
        const label = part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, ' ');
        return { label, href };
      }),
    ];
    breadcrumbItems[breadcrumbItems.length - 1].label = doc.meta.title;

    return (
      <div className="flex min-h-screen pt-20">
        <Sidebar tree={tree} currentSlug={doc.meta.slug} />

        <main className="flex-1 lg:ml-0">
          <Container className="py-8">
            <div className="max-w-4xl mx-auto">
              <Breadcrumbs items={breadcrumbItems} />

              <article className="mt-8">
                <header className="mb-8">
                  <h1 className="text-4xl font-bold text-[#8B6914] mb-4">{doc.meta.title}</h1>
                  {doc.meta.description && (
                    <p className="text-xl text-gray-600">{doc.meta.description}</p>
                  )}
                  <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-500">
                    {doc.meta.date && (
                      <time dateTime={doc.meta.date}>
                        {t('published')}: {formatDate(doc.meta.date, locale)}
                      </time>
                    )}
                    {doc.meta.updatedAt && (
                      <time dateTime={doc.meta.updatedAt}>
                        {t('updated')}: {formatDate(doc.meta.updatedAt, locale)}
                      </time>
                    )}
                    {doc.meta.author && <span>{t('by', { author: doc.meta.author })}</span>}
                  </div>
                </header>

                <div className="lg:flex lg:gap-8">
                  <div className="flex-1 prose prose-lg max-w-none">
                    <MDXContent html={doc.content} />
                  </div>

                  {doc.headings && doc.headings.length > 0 && (
                    <aside className="hidden xl:block w-64 flex-shrink-0">
                      <div className="sticky top-24">
                        <TableOfContents headings={doc.headings} />
                      </div>
                    </aside>
                  )}
                </div>

                {/* Previous/Next Navigation */}
                <nav className="mt-12 pt-8 border-t border-gray-200">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {prevDoc ? (
                      <Link
                        href={prevDoc.path}
                        className="flex items-center gap-3 p-4 bg-[#FFF8F0] rounded-lg hover:bg-[#D4A574] hover:text-white transition-colors group"
                      >
                        <svg
                          className="w-5 h-5 flex-shrink-0 text-[#8B6914] group-hover:text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 19l-7-7 7-7"
                          />
                        </svg>
                        <div>
                          <div className="text-xs uppercase tracking-wide text-gray-500 group-hover:text-white">
                            {t('previous')}
                          </div>
                          <div className="font-medium text-[#8B6914] group-hover:text-white">
                            {prevDoc.title}
                          </div>
                        </div>
                      </Link>
                    ) : (
                      <div />
                    )}

                    {nextDoc && (
                      <Link
                        href={nextDoc.path}
                        className="flex items-center gap-3 p-4 bg-[#FFF8F0] rounded-lg hover:bg-[#D4A574] hover:text-white transition-colors group md:justify-end text-right"
                      >
                        <div>
                          <div className="text-xs uppercase tracking-wide text-gray-500 group-hover:text-white">
                            {t('next')}
                          </div>
                          <div className="font-medium text-[#8B6914] group-hover:text-white">
                            {nextDoc.title}
                          </div>
                        </div>
                        <svg
                          className="w-5 h-5 flex-shrink-0 text-[#8B6914] group-hover:text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </Link>
                    )}
                  </div>
                </nav>
              </article>
            </div>
          </Container>
        </main>
      </div>
    );
  } catch (error) {
    console.error('Error rendering doc page:', error);
    return (
      <Container className="py-12">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold text-[#8B6914] mb-4">{t('errorTitle')}</h1>
          <p className="text-gray-600 mb-6">
            {t('errorDescription')}
          </p>
          <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">
              Error: {error instanceof Error ? error.message : 'Unknown error occurred'}
            </p>
          </div>
          <Link
            href="/docs"
            className="inline-block mt-6 px-6 py-3 bg-[#D4A574] text-white rounded-lg hover:bg-[#8B6914] transition-colors"
          >
            {t('backToDocs')}
          </Link>
        </div>
      </Container>
    );
  }
}
