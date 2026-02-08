import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import Container from '@/components/ui/Container';

export default function NotFound() {
  const t = useTranslations('NotFound');

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#FFF8F0] via-[#FFF8F0] to-[#F5E6D3]">
      <Container>
        <div className="text-center">
          <h1 className="text-9xl font-bold text-[#D4A574] mb-4">404</h1>
          <h2 className="text-3xl font-bold text-[#8B6914] mb-4">
            {t('title')}
          </h2>
          <p className="text-lg text-[#8B6914]/80 mb-8 max-w-md mx-auto">
            {t('description')}
          </p>
          <Link
            href="/"
            className="inline-block px-8 py-3 bg-[#D4A574] text-white font-semibold rounded-lg shadow-md hover:bg-[#8B6914] transition-colors"
          >
            {t('backHome')}
          </Link>
        </div>
      </Container>
    </div>
  );
}
