import { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import Container from '@/components/ui/Container';
import { getAllDocs } from '@/lib/docs/get-docs';
import { buildDocTree } from '@/lib/docs/build-tree';
import { SITE_NAME } from '@/lib/site-config';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'DocsPage' });

  return {
    title: `${t('title')} - ${SITE_NAME}`,
    description: t('description', { siteName: SITE_NAME }),
  };
}

export default async function DocsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'DocsPage' });

  try {
    const docs = await getAllDocs();
    const tree = buildDocTree(docs);

    const sections = tree.map(node => {
      const sectionDocs = node.children.length > 0 ? node.children : [node];
      const indexDoc = docs.find(d => d.meta.slug === node.slug);

      return {
        title: node.title,
        slug: node.slug,
        path: node.path,
        count: sectionDocs.length,
        description: indexDoc?.meta.excerpt || `Browse ${sectionDocs.length} ${node.title.toLowerCase()} documents.`,
      };
    });

    return (
      <Container className="py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-[#8B6914] mb-4">{t('title')}</h1>
          <p className="text-lg text-gray-600 mb-12">
            {t('description', { siteName: SITE_NAME })}
          </p>

          <div className="grid gap-6 md:grid-cols-2">
            {sections.map(section => (
              <Link
                key={section.slug}
                href={section.path}
                className="block p-6 bg-[#FFF8F0] border-2 border-[#D4A574] rounded-lg hover:shadow-lg hover:border-[#8B6914] transition-all"
              >
                <h2 className="text-2xl font-bold text-[#8B6914] mb-2">{section.title}</h2>
                <p className="text-gray-600 mb-3">{section.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">
                    {section.count === 1
                      ? t('document')
                      : t('documents', { count: section.count })}
                  </span>
                  <svg
                    className="w-5 h-5 text-[#D4A574]"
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
                </div>
              </Link>
            ))}
          </div>

          {sections.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                {t('noDocsFound')}
              </p>
            </div>
          )}
        </div>
      </Container>
    );
  } catch (error) {
    console.error('Error loading docs:', error);
    return (
      <Container className="py-12">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold text-[#8B6914] mb-4">{t('title')}</h1>
          <p className="text-gray-600 mb-6">
            {t('errorLoading')}
          </p>
          <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">
              Error: {error instanceof Error ? error.message : 'Unknown error occurred'}
            </p>
          </div>
        </div>
      </Container>
    );
  }
}
