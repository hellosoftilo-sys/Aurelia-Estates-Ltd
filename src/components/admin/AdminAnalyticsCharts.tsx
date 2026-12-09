'use client';

import { INQUIRY_STAGE_ORDER, INQUIRY_STATUS_LABELS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { CrmAnalyticsResponse, InquiryStatus } from '@/types';

const STAGE_BAR_COLOR: Record<InquiryStatus, string> = {
  NEW: 'bg-gold',
  VISIT_SCHEDULED: 'bg-amber-600',
  NEGOTIATION: 'bg-obsidian',
  BOOKED: 'bg-emerald-700',
  CLOSED: 'bg-stone-text',
};

function InventoryDonut({
  total,
  available,
  reserved,
  sold,
}: {
  total: number;
  available: number;
  reserved: number;
  sold: number;
}) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const safeTotal = total > 0 ? total : 1;

  const availableLen = (available / safeTotal) * circumference;
  const reservedLen = (reserved / safeTotal) * circumference;
  const soldLen = (sold / safeTotal) * circumference;

  return (
    <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
      <svg viewBox="0 0 112 112" className="h-32 w-32 -rotate-90">
        <circle cx="56" cy="56" r={radius} fill="none" stroke="#EBE6DD" strokeWidth="12" />
        {total > 0 ? (
          <>
            <circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke="#15803d"
              strokeWidth="12"
              strokeDasharray={`${availableLen} ${circumference}`}
              strokeDashoffset={0}
            />
            <circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke="#B08D57"
              strokeWidth="12"
              strokeDasharray={`${reservedLen} ${circumference}`}
              strokeDashoffset={-availableLen}
            />
            <circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke="#141413"
              strokeWidth="12"
              strokeDasharray={`${soldLen} ${circumference}`}
              strokeDashoffset={-(availableLen + reservedLen)}
            />
          </>
        ) : null}
      </svg>
      <div className="absolute text-center">
        <p className="font-editorial text-2xl leading-none text-obsidian">{total}</p>
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-stone-text">
          Units
        </p>
      </div>
    </div>
  );
}

export function AdminAnalyticsCharts({ analytics }: { analytics: CrmAnalyticsResponse }) {
  const { pipelineCounts, conversionRate, inventorySummary } = analytics;
  const topInventoryProjects = inventorySummary.byProperty.filter((p) => p.total > 0).slice(0, 4);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-sm border border-stone-border bg-white p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
              CRM Funnel
            </p>
            <h2 className="font-editorial text-xl text-obsidian">Sales Pipeline Breakdown</h2>
          </div>
          <span className="rounded-sm border border-emerald-700/25 bg-emerald-950/10 px-2.5 py-1 text-xs font-semibold text-emerald-800">
            {conversionRate}% Booked/Closed
          </span>
        </div>

        <div className="space-y-3.5">
          {INQUIRY_STAGE_ORDER.map((stage) => {
            const count = pipelineCounts[stage];
            const pct = pipelineCounts.TOTAL > 0 ? Math.round((count / pipelineCounts.TOTAL) * 100) : 0;
            return (
              <div key={stage}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-obsidian">{INQUIRY_STATUS_LABELS[stage]}</span>
                  <span className="text-stone-text">
                    <strong className="text-obsidian">{count}</strong> leads ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-ivory-muted">
                  <div
                    className={cn('h-full rounded-full transition-all', STAGE_BAR_COLOR[stage])}
                    style={{ width: `${Math.max(count > 0 ? 8 : 0, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-sm border border-stone-border bg-white p-6">
        <div className="mb-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
            Portfolio Allocation
          </p>
          <h2 className="font-editorial text-xl text-obsidian">Unit Inventory Availability</h2>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <InventoryDonut
            total={inventorySummary.totalUnits}
            available={inventorySummary.availableUnits}
            reserved={inventorySummary.reservedUnits}
            sold={inventorySummary.soldUnits}
          />
          <div className="flex-1 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-obsidian">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-700" />
                Available
              </span>
              <span className="font-semibold text-obsidian">{inventorySummary.availableUnits}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-obsidian">
                <span className="h-2.5 w-2.5 rounded-full bg-gold" />
                Reserved
              </span>
              <span className="font-semibold text-obsidian">{inventorySummary.reservedUnits}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-obsidian">
                <span className="h-2.5 w-2.5 rounded-full bg-obsidian" />
                Sold
              </span>
              <span className="font-semibold text-obsidian">{inventorySummary.soldUnits}</span>
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-2.5 border-t border-stone-border pt-4">
          {topInventoryProjects.map((proj) => {
            const availPct = Math.round((proj.available / proj.total) * 100);
            const resPct = Math.round((proj.reserved / proj.total) * 100);
            const soldPct = Math.max(0, 100 - availPct - resPct);
            return (
              <div key={proj.propertyId} className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="truncate font-medium text-obsidian">{proj.title}</span>
                  <span className="shrink-0 text-stone-text">
                    {proj.available}/{proj.total} open
                  </span>
                </div>
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-ivory-muted">
                  <div className="bg-emerald-700" style={{ width: `${availPct}%` }} />
                  <div className="bg-gold" style={{ width: `${resPct}%` }} />
                  <div className="bg-obsidian" style={{ width: `${soldPct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
