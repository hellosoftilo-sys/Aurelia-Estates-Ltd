import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type BadgeVariant = 'dark' | 'gold' | 'emerald' | 'amber' | 'slate' | 'danger';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, string> = {
  dark: 'bg-obsidian text-ivory border-obsidian',
  gold: 'bg-gold/15 text-gold-dark border-gold/40',
  emerald: 'bg-emerald-950/10 text-emerald-800 border-emerald-700/25',
  amber: 'bg-amber-900/10 text-amber-800 border-amber-700/25',
  slate: 'bg-ivory-muted text-stone-text border-stone-border',
  danger: 'bg-red-50 text-red-700 border-red-200',
};

export function Badge({ className, variant = 'slate', children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sm border px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em]',
        variantStyles[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
