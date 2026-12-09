import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { UNIT_STATUS_LABELS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { PropertyUnit, UnitStatus } from '@/types';

const STATUS_BADGE: Record<UnitStatus, BadgeVariant> = {
  AVAILABLE: 'emerald',
  RESERVED: 'amber',
  SOLD: 'slate',
};

interface UnitInventoryTableProps {
  units: PropertyUnit[];
  selectedUnitId: string | null;
  onSelectUnit: (unit: PropertyUnit) => void;
}

export function UnitInventoryTable({
  units,
  selectedUnitId,
  onSelectUnit,
}: UnitInventoryTableProps) {
  return (
    <div className="overflow-x-auto rounded-sm border border-stone-border bg-white">
      <table className="w-full min-w-[560px] text-left text-xs">
        <thead className="border-b border-stone-border bg-ivory-muted text-[10px] font-semibold uppercase tracking-[0.15em] text-stone-text">
          <tr>
            <th className="px-4 py-3">Unit</th>
            <th className="px-3 py-3">Floor / Block</th>
            <th className="px-3 py-3">Area</th>
            <th className="px-3 py-3">Orientation</th>
            <th className="px-3 py-3">Offering</th>
            <th className="px-4 py-3 text-right">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-border">
          {units.map((unit) => {
            const selected = unit.id === selectedUnitId;
            return (
              <tr
                key={unit.id}
                onClick={() => onSelectUnit(unit)}
                className={cn(
                  'cursor-pointer transition-colors',
                  selected ? 'bg-gold/15' : 'hover:bg-ivory/70',
                )}
              >
                <td className="px-4 py-3 font-bold text-obsidian">{unit.unitCode}</td>
                <td className="px-3 py-3 text-stone-text">{unit.floorLabel}</td>
                <td className="px-3 py-3 font-medium text-obsidian">
                  {unit.sizeSqft.toLocaleString('en-US')} Sqft
                </td>
                <td className="px-3 py-3 text-stone-text">{unit.facing}</td>
                <td className="px-3 py-3 font-semibold text-obsidian">{unit.priceLabel}</td>
                <td className="px-4 py-3 text-right">
                  <Badge variant={STATUS_BADGE[unit.status]}>
                    {UNIT_STATUS_LABELS[unit.status]}
                  </Badge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
