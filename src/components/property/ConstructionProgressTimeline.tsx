'use client';

import { CalendarClock, CheckCircle2, Clock, HardHat, Image as ImageIcon } from 'lucide-react';
import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { resolveAssetUrl } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type { ConstructionMilestone, PropertyStatus } from '@/types';

interface ConstructionProgressTimelineProps {
  title: string;
  handoverDate: string;
  propertyStatus: PropertyStatus;
  milestones: ConstructionMilestone[];
}

export function ConstructionProgressTimeline({
  title,
  handoverDate,
  propertyStatus,
  milestones,
}: ConstructionProgressTimelineProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewTitle, setPreviewTitle] = useState<string>('');

  if (milestones.length === 0) return null;

  const overallPercent = Math.round(
    milestones.reduce((sum, m) => sum + m.percentage, 0) / milestones.length,
  );

  return (
    <section className="space-y-6 rounded-sm border border-stone-border bg-white p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-stone-border pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Site Engineering Tracker
          </p>
          <h2 className="mt-1 font-editorial text-2xl text-obsidian">
            Construction Progress Timeline
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-text">
            <CalendarClock className="h-3.5 w-3.5 text-gold-dark" />
            Target Handover: <span className="font-medium text-obsidian">{handoverDate}</span>
          </p>
        </div>

        <div className="rounded-sm bg-obsidian px-4 py-3 text-ivory sm:min-w-[210px]">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-gold-light">
            <span>Overall Completion</span>
            <span className="font-bold text-ivory">{overallPercent}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/15">
            <div
              style={{ width: `${overallPercent}%` }}
              className="h-full bg-gold transition-all duration-500"
            />
          </div>
          <p className="mt-1.5 text-[10px] text-ivory/70">
            {propertyStatus === 'COMPLETED'
              ? 'Delivered & RAJUK Cleared'
              : 'Live Engineering Audit'}
          </p>
        </div>
      </div>

      <div className="relative space-y-5 pl-6 before:absolute before:bottom-3 before:left-[11px] before:top-3 before:w-px before:bg-stone-border">
        {milestones.map((ms) => {
          const isDone = ms.percentage >= 100;
          const isActive = ms.percentage > 0 && ms.percentage < 100;

          return (
            <div key={ms.id} className="relative">
              <span
                className={cn(
                  'absolute -left-6 top-1 flex h-6 w-6 items-center justify-center rounded-full border bg-white',
                  isDone
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : isActive
                      ? 'border-gold-dark bg-gold text-obsidian'
                      : 'border-stone-border bg-ivory text-stone-text',
                )}
              >
                {isDone ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : isActive ? (
                  <HardHat className="h-3.5 w-3.5" />
                ) : (
                  <Clock className="h-3.5 w-3.5" />
                )}
              </span>

              <div className="rounded-sm border border-stone-border bg-ivory/45 p-4 transition-colors hover:border-gold/50">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-dark">
                      Phase 0{ms.phaseOrder} • {ms.updateDate}
                    </span>
                    <h3 className="font-editorial text-lg text-obsidian">{ms.phaseName}</h3>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        'rounded-sm px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider',
                        isDone
                          ? 'bg-emerald-950/10 text-emerald-800'
                          : isActive
                            ? 'bg-gold/20 text-gold-dark'
                            : 'bg-ivory-muted text-stone-text',
                      )}
                    >
                      {ms.statusLabel} ({ms.percentage}%)
                    </span>
                  </div>
                </div>

                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-stone-border/70">
                  <div
                    style={{ width: `${ms.percentage}%` }}
                    className={cn(
                      'h-full transition-all duration-500',
                      isDone ? 'bg-emerald-700' : isActive ? 'bg-gold' : 'bg-transparent',
                    )}
                  />
                </div>

                <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <p className="text-xs leading-relaxed text-stone-text">{ms.summary}</p>
                  {ms.imageUrl ? (
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewUrl(resolveAssetUrl(ms.imageUrl));
                        setPreviewTitle(`${title} — ${ms.phaseName}`);
                      }}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-stone-border bg-white px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-obsidian transition-colors hover:border-gold hover:text-gold-dark cursor-pointer"
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      Site Photo
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        isOpen={Boolean(previewUrl)}
        onClose={() => setPreviewUrl(null)}
        title={previewTitle}
        maxWidthClass="max-w-4xl"
      >
        {previewUrl ? (
          <img src={previewUrl} alt={previewTitle} className="w-full rounded-sm object-contain" />
        ) : null}
      </Modal>
    </section>
  );
}
