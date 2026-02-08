import { format, type Locale } from 'date-fns';
import { ko, enUS, ja } from 'date-fns/locale';

const localeMap: Record<string, Locale> = {
  ko,
  en: enUS,
  ja,
};

const formatMap: Record<string, string> = {
  ko: 'yyyy년 M월 d일',
  en: 'MMMM d, yyyy',
  ja: 'yyyy年M月d日',
};

export function formatDate(date: string | Date, locale: string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, formatMap[locale] || formatMap.en, {
    locale: localeMap[locale] || localeMap.en,
  });
}
