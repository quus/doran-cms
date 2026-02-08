import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { navItems } from './Navigation';
import { SITE_NAME } from '@/lib/site-config';

export default async function Footer() {
  const tNav = await getTranslations('Navigation');
  const tFooter = await getTranslations('Footer');

  return (
    <footer className="border-t border-gold/20 dark:border-gray-800 bg-cream dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row md:justify-between items-center space-y-4 md:space-y-0">
          {/* Quick Links */}
          <div className="flex space-x-6">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm text-warmBrown dark:text-gray-400 hover:text-gold dark:hover:text-gold transition-colors"
              >
                {tNav(item.labelKey)}
              </Link>
            ))}
          </div>

          {/* Copyright */}
          <div className="text-sm text-warmBrown/70 dark:text-gray-500">
            {tFooter('copyright', { siteName: SITE_NAME })}
          </div>
        </div>
      </div>
    </footer>
  );
}
