'use client';

import { Layers, Pencil, Star, Trash2, TrendingUp } from 'lucide-react';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { STATUS_LABELS, TYPE_LABELS } from '@/lib/constants';
import { formatPricePerSqft } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type { Property, PropertyStatus } from '@/types';

const STATUS_VARIANTS: Record<PropertyStatus, BadgeVariant> = {
  ONGOING: 'amber',
  UPCOMING: 'gold',
  COMPLETED: 'emerald',
};

interface PropertyTableProps {
  properties: Property[];
  onEdit: (property: Property) => void;
  onManageUnits: (property: Property) => void;
  onManageProgress: (property: Property) => void;
  onToggleFeatured: (property: Property) => void;
  onDelete: (property: Property) => void;
}

export function PropertyTable({
  properties,
  onEdit,
  onManageUnits,
  onManageProgress,
  onToggleFeatured,
  onDelete,
}: PropertyTableProps) {
  return (
    <div className="overflow-x-auto rounded-sm border border-stone-border bg-white">
      <table className="w-full min-w-[780px] text-left text-sm">
        <thead className="border-b border-stone-border bg-ivory-muted text-[11px] font-semibold uppercase tracking-[0.15em] text-stone-text">
          <tr>
            <th className="px-5 py-3.5">Project</th>
            <th className="px-4 py-3.5">Location</th>
            <th className="px-4 py-3.5">Type</th>
            <th className="px-4 py-3.5">Status</th>
            <th className="px-4 py-3.5">Pricing</th>
            <th className="px-4 py-3.5 text-center">Featured</th>
            <th className="px-5 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-border">
          {properties.map((property) => (
            <tr key={property.id} className="hover:bg-ivory/50">
              <td className="px-5 py-4">
                <p className="font-medium text-obsidian">{property.title}</p>
                <p className="text-xs text-stone-text">{property.flatSize}</p>
              </td>
              <td className="px-4 py-4 text-stone-text">{property.location}</td>
              <td className="px-4 py-4 text-xs uppercase tracking-wider text-obsidian">
                {TYPE_LABELS[property.type]}
              </td>
              <td className="px-4 py-4">
                <Badge variant={STATUS_VARIANTS[property.status]}>
                  {STATUS_LABELS[property.status]}
                </Badge>
              </td>
              <td className="px-4 py-4 text-xs font-medium text-obsidian">
                {formatPricePerSqft(property.pricePerSqft, property.priceLabel)}
              </td>
              <td className="px-4 py-4 text-center">
                <button
                  type="button"
                  onClick={() => onToggleFeatured(property)}
                  title="Toggle featured"
                  className="inline-flex rounded-sm p-1.5 transition-colors hover:bg-ivory-muted cursor-pointer"
                >
                  <Star
                    className={cn(
                      'h-4 w-4',
                      property.isFeatured
                        ? 'fill-gold text-gold'
                        : 'text-stone-text/40',
                    )}
                  />
                </button>
              </td>
              <td className="px-5 py-4 text-right">
                <div className="inline-flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onManageUnits(property)}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    Units
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onManageProgress(property)}
                  >
                    <TrendingUp className="h-3.5 w-3.5" />
                    Progress
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(property)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-red-700 hover:bg-red-50"
                    onClick={() => onDelete(property)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
