import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  actionHref?: string;
  actionLabel?: string;
  align?: 'left' | 'center';
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  actionHref,
  actionLabel,
  align = 'left',
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-4',
        align === 'center'
          ? 'items-center text-center'
          : 'md:flex-row md:items-end md:justify-between',
      )}
    >
      <div className={cn('max-w-2xl space-y-2.5', align === 'center' && 'mx-auto')}>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-dark">
          {eyebrow}
        </p>
        <h2 className="font-editorial text-3xl font-normal tracking-tight text-obsidian sm:text-4xl">
          {title}
        </h2>
        {subtitle ? (
          <p className="text-sm leading-relaxed text-stone-text sm:text-base">{subtitle}</p>
        ) : null}
      </div>

      {actionHref && actionLabel ? (
        <Link
          href={actionHref}
          className="inline-flex shrink-0 items-center gap-2 border-b border-obsidian pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-obsidian transition-colors hover:border-gold-dark hover:text-gold-dark"
        >
          {actionLabel}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      ) : null}
    </div>
  );
}
