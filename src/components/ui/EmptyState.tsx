import type { LucideIcon } from 'lucide-react';
import { Building2 } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon: Icon = Building2,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-stone-border bg-white/70 px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-ivory-muted text-gold-dark">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="font-editorial text-xl text-obsidian">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-stone-text">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
