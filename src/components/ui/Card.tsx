import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import clsx from 'clsx';
import Tag from './Tag';

interface CardProps {
  title: string;
  excerpt?: string;
  coverImage?: string;
  tags?: string[];
  date?: string;
  author?: string;
  href?: string;
  className?: string;
}

export default function Card({
  title,
  excerpt,
  coverImage,
  tags,
  date,
  author,
  href,
  className,
}: CardProps) {
  const content = (
    <div
      className={clsx(
        'rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300',
        'bg-white dark:bg-gray-800 border border-gold/10 dark:border-gray-700',
        href && 'cursor-pointer hover:scale-[1.02]',
        className
      )}
    >
      {coverImage && (
        <div className="relative w-full h-48 overflow-hidden">
          <Image
            src={coverImage}
            alt={title}
            fill
            className="object-cover"
          />
        </div>
      )}

      <div className="p-6">
        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {tags.map((tag) => (
              <Tag key={tag} label={tag} />
            ))}
          </div>
        )}

        {/* Title */}
        <h3 className="text-xl font-bold text-warmBrown dark:text-gray-100 mb-2 line-clamp-2">
          {title}
        </h3>

        {/* Excerpt */}
        {excerpt && (
          <p className="text-warmBrown/70 dark:text-gray-400 mb-4 line-clamp-3">
            {excerpt}
          </p>
        )}

        {/* Meta */}
        {(date || author) && (
          <div className="flex items-center text-sm text-warmBrown/60 dark:text-gray-500 space-x-4">
            {date && <span>{date}</span>}
            {author && <span>by {author}</span>}
          </div>
        )}
      </div>
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
