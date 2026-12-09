import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-sm border border-stone-border bg-white transition-all duration-200',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
