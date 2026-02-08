import clsx from 'clsx';

interface TagProps {
  label: string;
  variant?: 'default' | 'gold' | 'blue';
  className?: string;
}

export default function Tag({ label, variant = 'default', className }: TagProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-3 py-1 rounded-full text-xs font-medium transition-colors',
        {
          'bg-gold/10 text-gold dark:bg-gold/20 dark:text-gold': variant === 'default',
          'bg-gold text-cream dark:bg-gold dark:text-warmBrown': variant === 'gold',
          'bg-accentBlue/10 text-accentBlue dark:bg-accentBlue/20 dark:text-accentBlue': variant === 'blue',
        },
        className
      )}
    >
      {label}
    </span>
  );
}
