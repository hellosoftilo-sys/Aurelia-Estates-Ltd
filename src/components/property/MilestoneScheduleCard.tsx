import { CheckCircle2 } from 'lucide-react';
import {
  CONSTRUCTION_MILESTONES,
  formatBdtCroreLakh,
  formatBdtExact,
} from '@/lib/finance';
import type { PropertyStatus } from '@/types';

interface MilestoneScheduleCardProps {
  totalPriceBdt: number;
  propertyStatus: PropertyStatus;
}

export function MilestoneScheduleCard({
  totalPriceBdt,
  propertyStatus,
}: MilestoneScheduleCardProps) {
  const bookingDown = Math.round(totalPriceBdt * 0.15);
  const superstructureQuarterly = Math.round((totalPriceBdt * 0.4) / 10);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-sm border border-gold/40 bg-gold/10 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
            Booking & Down Payment (15%)
          </p>
          <p className="mt-1.5 font-editorial text-2xl text-obsidian">
            {formatBdtCroreLakh(bookingDown)}
          </p>
          <p className="mt-0.5 text-xs text-stone-text">{formatBdtExact(bookingDown)}</p>
        </div>

        <div className="rounded-sm border border-stone-border bg-ivory/60 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-text">
            Quarterly Slab Installment
          </p>
          <p className="mt-1.5 font-editorial text-2xl text-obsidian">
            {formatBdtCroreLakh(superstructureQuarterly)}
          </p>
          <p className="mt-0.5 text-xs text-stone-text">
            10 equal quarters during superstructure
          </p>
        </div>

        <div className="rounded-sm border border-stone-border bg-obsidian p-4 text-ivory">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light">
            Total Indicative Price
          </p>
          <p className="mt-1.5 font-editorial text-2xl text-ivory">
            {formatBdtCroreLakh(totalPriceBdt)}
          </p>
          <p className="mt-0.5 text-xs text-ivory/70">
            {propertyStatus === 'COMPLETED'
              ? 'Ready handover — bank mortgage eligible'
              : '0% interest developer milestone plan'}
          </p>
        </div>
      </div>

      <div className="divide-y divide-stone-border rounded-sm border border-stone-border bg-white">
        {CONSTRUCTION_MILESTONES.map((item) => {
          const amount = Math.round((totalPriceBdt * item.percent) / 100);
          return (
            <div
              key={item.stage}
              className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5"
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-ivory-muted text-xs font-semibold text-gold-dark">
                  {item.stage}
                </span>
                <div>
                  <p className="flex items-center gap-2 text-sm font-semibold text-obsidian">
                    {item.title}
                    {item.stage === '01' ? (
                      <span className="inline-flex items-center gap-1 rounded-sm bg-emerald-950/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-emerald-800">
                        <CheckCircle2 className="h-3 w-3" />
                        Due on Booking
                      </span>
                    ) : null}
                  </p>
                  <p className="text-xs text-stone-text">{item.timing}</p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-sm font-semibold text-obsidian">
                  {formatBdtCroreLakh(amount)} ({item.percent}%)
                </p>
                <p className="text-xs text-stone-text">{formatBdtExact(amount)}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
