import {
  Bath,
  BedDouble,
  Building,
  CalendarClock,
  Compass,
  Layers,
  MapPin,
  Maximize2,
  Tag,
} from 'lucide-react';
import { STATUS_LABELS, TYPE_LABELS } from '@/lib/constants';
import { formatPricePerSqft } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type { Property } from '@/types';

interface PropertySpecsGridProps {
  property: Property;
  columns?: 2 | 3;
}

export function PropertySpecsGrid({ property, columns = 3 }: PropertySpecsGridProps) {
  const specs = [
    { icon: MapPin, label: 'Location', value: property.location },
    { icon: Building, label: 'Category', value: TYPE_LABELS[property.type] },
    { icon: Compass, label: 'Project Status', value: STATUS_LABELS[property.status] },
    {
      icon: Tag,
      label: 'Pricing',
      value: formatPricePerSqft(property.pricePerSqft, property.priceLabel),
    },
    { icon: Maximize2, label: 'Land Area', value: property.landArea },
    { icon: Layers, label: 'Total Floors', value: property.totalFloors },
    { icon: Maximize2, label: 'Unit / Plot Size', value: property.flatSize },
    ...(property.bedrooms !== null
      ? [{ icon: BedDouble, label: 'Bedrooms', value: `${property.bedrooms} Suites` }]
      : []),
    ...(property.bathrooms !== null
      ? [{ icon: Bath, label: 'Bathrooms', value: `${property.bathrooms} Baths` }]
      : []),
    { icon: CalendarClock, label: 'Handover Target', value: property.handoverDate },
  ];

  return (
    <div
      className={cn(
        'grid gap-3.5 sm:grid-cols-2',
        columns === 3 && 'lg:grid-cols-3',
      )}
    >
      {specs.map((spec) => {
        const Icon = spec.icon;
        return (
          <div
            key={spec.label}
            className="flex items-start gap-3.5 rounded-sm border border-stone-border bg-white p-4"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-ivory-muted text-gold-dark">
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-stone-text">
                {spec.label}
              </p>
              <p className="mt-1 text-sm font-semibold text-obsidian">{spec.value}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
