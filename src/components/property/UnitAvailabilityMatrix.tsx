'use client';

import { LayoutGrid, List } from 'lucide-react';
import { useMemo, useState } from 'react';
import { UNIT_STATUS_LABELS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { CompanyInfo, Property, PropertyUnit, UnitStatus } from '@/types';
import { UnitDetailPanel } from './UnitDetailPanel';
import { UnitInventoryTable } from './UnitInventoryTable';

type SortMode = 'FLOOR_DESC' | 'PRICE_ASC' | 'SIZE_DESC';

interface UnitAvailabilityMatrixProps {
  property: Property;
  units: PropertyUnit[];
  company: CompanyInfo;
  selectedUnitId?: string | null;
  onSelectUnit?: (unit: PropertyUnit) => void;
  onCalculateEmi?: (unit: PropertyUnit) => void;
}

const TILE_STYLES: Record<UnitStatus, { base: string; selected: string; dot: string; tag: string }> = {
  AVAILABLE: {
    base: 'border-emerald-700/35 bg-emerald-950/[0.04] text-obsidian hover:border-emerald-700 hover:bg-emerald-950/[0.08]',
    selected: 'border-emerald-800 bg-emerald-900 text-white shadow-md ring-1 ring-emerald-700',
    dot: 'bg-emerald-600',
    tag: 'text-emerald-800',
  },
  RESERVED: {
    base: 'border-gold/50 bg-gold/10 text-obsidian hover:border-gold-dark hover:bg-gold/20',
    selected: 'border-gold-dark bg-gold text-obsidian shadow-md ring-1 ring-gold-dark',
    dot: 'bg-gold-dark',
    tag: 'text-gold-dark',
  },
  SOLD: {
    base: 'border-stone-border bg-ivory-muted text-stone-text/80 hover:border-obsidian/35',
    selected: 'border-obsidian bg-obsidian text-ivory shadow-md',
    dot: 'bg-stone-text/60',
    tag: 'text-stone-text',
  },
};

export function UnitAvailabilityMatrix({
  property,
  units,
  company,
  selectedUnitId,
  onSelectUnit,
  onCalculateEmi,
}: UnitAvailabilityMatrixProps) {
  const [statusFilter, setStatusFilter] = useState<'ALL' | UnitStatus>('ALL');
  const [sortMode, setSortMode] = useState<SortMode>('FLOOR_DESC');
  const [viewMode, setViewMode] = useState<'STACK' | 'TABLE'>('STACK');

  const initialUnit = units.find((u) => u.status === 'AVAILABLE') ?? units[0] ?? null;
  const [internalId, setInternalId] = useState<string | null>(initialUnit?.id ?? null);
  const effectiveSelectedId = selectedUnitId !== undefined ? selectedUnitId : internalId;

  const selectUnit = (unit: PropertyUnit) => {
    if (onSelectUnit) onSelectUnit(unit);
    else setInternalId(unit.id);
  };

  const counts = useMemo(
    () => ({
      ALL: units.length,
      AVAILABLE: units.filter((u) => u.status === 'AVAILABLE').length,
      RESERVED: units.filter((u) => u.status === 'RESERVED').length,
      SOLD: units.filter((u) => u.status === 'SOLD').length,
    }),
    [units],
  );

  const filteredSorted = useMemo(() => {
    const list = units.filter((u) => statusFilter === 'ALL' || u.status === statusFilter);
    return [...list].sort((a, b) => {
      if (sortMode === 'PRICE_ASC') {
        return (a.totalPriceBdt ?? 0) - (b.totalPriceBdt ?? 0);
      }
      if (sortMode === 'SIZE_DESC') {
        return b.sizeSqft - a.sizeSqft;
      }
      return b.floorNumber - a.floorNumber || a.unitCode.localeCompare(b.unitCode);
    });
  }, [units, statusFilter, sortMode]);

  const floorGroups = useMemo(() => {
    const map = new Map<number, { floorNumber: number; floorLabel: string; items: PropertyUnit[] }>();
    for (const u of filteredSorted) {
      const existing = map.get(u.floorNumber);
      if (existing) existing.items.push(u);
      else map.set(u.floorNumber, { floorNumber: u.floorNumber, floorLabel: u.floorLabel, items: [u] });
    }
    return Array.from(map.values()).sort((a, b) => b.floorNumber - a.floorNumber);
  }, [filteredSorted]);

  const selectedUnit = units.find((u) => u.id === effectiveSelectedId) ?? filteredSorted[0] ?? null;
  if (units.length === 0) return null;

  const isPlot = property.type === 'PLOT';
  const filterTabs: Array<{ key: 'ALL' | UnitStatus; label: string }> = [
    { key: 'ALL', label: `All (${counts.ALL})` },
    { key: 'AVAILABLE', label: `Available (${counts.AVAILABLE})` },
    { key: 'RESERVED', label: `Reserved (${counts.RESERVED})` },
    { key: 'SOLD', label: `Sold (${counts.SOLD})` },
  ];

  return (
    <section className="space-y-6 rounded-sm border border-stone-border bg-white p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-stone-border pb-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Live Inventory
          </p>
          <h2 className="mt-1 font-editorial text-2xl text-obsidian">
            {isPlot ? 'Block & Plot Availability' : 'Floor & Unit Availability'}
          </h2>
          <p className="mt-1 text-xs text-stone-text">
            Tap any {isPlot ? 'plot' : 'floor plate'} to inspect exact dimensions, pricing, and monthly EMI.
          </p>
        </div>

        {/* View Toggle & Sort */}
        <div className="flex flex-wrap items-center gap-2.5">
          {viewMode === 'TABLE' ? (
            <select
              aria-label="Sort units"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="rounded-sm border border-stone-border bg-ivory px-3 py-1.5 text-xs text-obsidian focus:border-gold focus:outline-none"
            >
              <option value="FLOOR_DESC">Floor: High → Low</option>
              <option value="PRICE_ASC">Price: Low → High</option>
              <option value="SIZE_DESC">Size: Large → Small</option>
            </select>
          ) : null}

          <div className="inline-flex rounded-sm border border-stone-border bg-ivory p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('STACK')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                viewMode === 'STACK' ? 'bg-obsidian text-ivory' : 'text-stone-text hover:text-obsidian',
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Elevation
            </button>
            <button
              type="button"
              onClick={() => setViewMode('TABLE')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                viewMode === 'TABLE' ? 'bg-obsidian text-ivory' : 'text-stone-text hover:text-obsidian',
              )}
            >
              <List className="h-3.5 w-3.5" />
              Table
            </button>
          </div>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key)}
            className={cn(
              'rounded-sm px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider transition-colors cursor-pointer',
              statusFilter === tab.key
                ? 'bg-obsidian text-ivory'
                : 'bg-ivory-muted text-stone-text hover:text-obsidian',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Responsive Split: Elevation/Table (Left 7 cols) + Sticky Inspector (Right 5 cols) */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {filteredSorted.length === 0 ? (
            <p className="rounded-sm border border-dashed border-stone-border py-12 text-center text-sm text-stone-text">
              No units match this availability filter.
            </p>
          ) : viewMode === 'TABLE' ? (
            <UnitInventoryTable
              units={filteredSorted}
              selectedUnitId={selectedUnit?.id ?? null}
              onSelectUnit={selectUnit}
            />
          ) : (
            <div className="overflow-hidden rounded-sm border border-stone-border bg-ivory/40">
              <div className="border-b border-stone-border bg-obsidian px-4 py-2 text-center text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-light">
                {isPlot ? 'Master Enclave Layout' : 'Rooftop Terrace • Top Elevation'}
              </div>

              <div className="divide-y divide-stone-border p-3 space-y-2.5">
                {floorGroups.map((group) => {
                  const gridCols =
                    group.items.length === 1
                      ? 'grid-cols-1'
                      : group.items.length === 2
                        ? 'grid-cols-1 sm:grid-cols-2'
                        : group.items.length === 3
                          ? 'grid-cols-1 sm:grid-cols-3'
                          : 'grid-cols-2 sm:grid-cols-4';

                  return (
                    <div key={group.floorNumber} className="pt-2.5 first:pt-0 space-y-2">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-obsidian">
                          {group.floorLabel}
                        </span>
                        <span className="text-[10px] text-stone-text">
                          {group.items.length} {group.items.length === 1 ? 'Unit' : 'Units'}
                        </span>
                      </div>

                      <div className={cn('grid gap-2', gridCols)}>
                        {group.items.map((unit) => {
                          const isSelected = selectedUnit?.id === unit.id;
                          const theme = TILE_STYLES[unit.status];
                          const isSingleWide = group.items.length === 1;

                          return (
                            <button
                              key={unit.id}
                              type="button"
                              onClick={() => selectUnit(unit)}
                              className={cn(
                                'rounded-sm border px-3.5 py-2.5 text-left transition-all cursor-pointer',
                                isSingleWide && 'flex flex-wrap items-center justify-between gap-3',
                                isSelected ? theme.selected : theme.base,
                              )}
                            >
                              <div className={cn(isSingleWide ? 'space-y-0.5' : 'flex items-center justify-between gap-2')}>
                                <span className="text-xs font-bold tracking-wide">{unit.unitCode}</span>
                                {!isSingleWide ? (
                                  <span className={cn('h-2 w-2 rounded-full', isSelected ? 'bg-current' : theme.dot)} />
                                ) : (
                                  <p className="text-[11px] opacity-80">{unit.unitType}</p>
                                )}
                              </div>
                              <div className={cn(isSingleWide ? 'text-right' : 'mt-1 flex items-baseline justify-between gap-2')}>
                                <span className="text-[11px] opacity-85">
                                  {unit.sizeSqft.toLocaleString('en-US')} Sqft
                                </span>
                                <span className="block text-xs font-semibold">{unit.priceLabel}</span>
                              </div>
                              {isSingleWide ? (
                                <span
                                  className={cn(
                                    'rounded-sm px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider',
                                    isSelected ? 'bg-white/15 text-current' : `bg-white ${theme.tag}`,
                                  )}
                                >
                                  {UNIT_STATUS_LABELS[unit.status]}
                                </span>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-stone-border bg-ivory-muted px-4 py-2 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-text">
                {isPlot ? 'Main Boulevard Access' : 'Arrival Lobby & Basement Parking'}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <UnitDetailPanel
            property={property}
            unit={selectedUnit}
            company={company}
            onCalculateEmi={onCalculateEmi}
          />
        </div>
      </div>
    </section>
  );
}
