'use client';

import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';

const localeLabels: Record<string, string> = {
  ko: '한국어',
  en: 'English',
  ja: '日本語',
};

export default function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLocale = e.target.value as Locale;
    router.replace(pathname, { locale: newLocale });
  };

  return (
    <select
      value={locale}
      onChange={handleChange}
      className="text-sm bg-transparent border border-gold/30 dark:border-gray-600 rounded-md px-2 py-1 text-warmBrown dark:text-gray-300 hover:border-gold dark:hover:border-gray-400 transition-colors cursor-pointer focus:outline-none focus:ring-1 focus:ring-gold"
      aria-label="Select language"
    >
      {routing.locales.map((loc) => (
        <option key={loc} value={loc}>
          {localeLabels[loc]}
        </option>
      ))}
    </select>
  );
}
