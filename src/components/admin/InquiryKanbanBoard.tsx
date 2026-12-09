'use client';

import {
  ArrowRight,
  CalendarClock,
  FilePlus2,
  GripVertical,
  MessageCircle,
  Phone,
  UserCheck,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import {
  INQUIRY_STAGE_ORDER,
  INQUIRY_STATUS_LABELS,
  LEAD_PRIORITY_LABELS,
} from '@/lib/constants';
import { buildWhatsAppUrl, formatBdtCompact, formatDate } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type { Inquiry, InquiryStatus, LeadPriority } from '@/types';

const STAGE_META: Record<InquiryStatus, { dotClass: string; headerBg: string; countBadge: string }> = {
  NEW: { dotClass: 'bg-gold', headerBg: 'border-gold/30 bg-gold/10', countBadge: 'bg-gold/20 text-gold-dark' },
  VISIT_SCHEDULED: { dotClass: 'bg-amber-600', headerBg: 'border-amber-600/25 bg-amber-500/10', countBadge: 'bg-amber-600/15 text-amber-800' },
  NEGOTIATION: { dotClass: 'bg-obsidian', headerBg: 'border-obsidian/20 bg-obsidian/5', countBadge: 'bg-obsidian text-ivory' },
  BOOKED: { dotClass: 'bg-emerald-700', headerBg: 'border-emerald-700/25 bg-emerald-700/10', countBadge: 'bg-emerald-700/15 text-emerald-800' },
  CLOSED: { dotClass: 'bg-stone-text', headerBg: 'border-stone-border bg-ivory-muted', countBadge: 'bg-white text-stone-text' },
};

const PRIORITY_BADGE: Record<LeadPriority, BadgeVariant> = {
  HIGH: 'danger',
  MEDIUM: 'amber',
  LOW: 'slate',
};

interface InquiryKanbanBoardProps {
  inquiries: Inquiry[];
  onMoveStage: (id: string, status: InquiryStatus) => Promise<void>;
  onSelect: (inquiry: Inquiry) => void;
}

export function InquiryKanbanBoard({
  inquiries,
  onMoveStage,
  onSelect,
}: InquiryKanbanBoardProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<InquiryStatus | null>(null);

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  return (
    <div className="flex gap-4 overflow-x-auto pb-3">
      {INQUIRY_STAGE_ORDER.map((stage, stageIndex) => {
        const columnItems = inquiries.filter((item) => item.status === stage);
        const style = STAGE_META[stage];
        const nextStage = INQUIRY_STAGE_ORDER[stageIndex + 1];

        return (
          <div
            key={stage}
            onDragOver={(e) => {
              e.preventDefault();
              if (dragOverStage !== stage) setDragOverStage(stage);
            }}
            onDragLeave={() => {
              if (dragOverStage === stage) setDragOverStage(null);
            }}
            onDrop={async (e) => {
              e.preventDefault();
              const id = e.dataTransfer.getData('text/plain') || draggedId;
              setDragOverStage(null);
              setDraggedId(null);
              if (!id) return;
              const current = inquiries.find((item) => item.id === id);
              if (current && current.status !== stage) await onMoveStage(id, stage);
            }}
            className={cn(
              'flex min-h-[440px] min-w-[278px] flex-1 flex-col rounded-sm border bg-ivory/70 transition-colors',
              dragOverStage === stage ? 'border-gold bg-gold/5' : 'border-stone-border',
            )}
          >
            <div className={cn('flex items-center justify-between border-b px-3.5 py-3', style.headerBg)}>
              <div className="flex items-center gap-2">
                <span className={cn('h-2 w-2 rounded-full', style.dotClass)} />
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-obsidian">
                  {INQUIRY_STATUS_LABELS[stage]}
                </h2>
              </div>
              <span className={cn('rounded-sm px-2 py-0.5 text-[11px] font-semibold', style.countBadge)}>
                {columnItems.length}
              </span>
            </div>

            <div className="flex-1 space-y-2.5 p-2.5">
              {columnItems.length === 0 ? (
                <div className="flex h-28 items-center justify-center rounded-sm border border-dashed border-stone-border px-3 text-center text-xs text-stone-text">
                  Drag leads here or advance stage
                </div>
              ) : (
                columnItems.map((inq) => {
                  const overdue =
                    Boolean(inq.followUpDate) &&
                    inq.status !== 'BOOKED' &&
                    inq.status !== 'CLOSED' &&
                    new Date(inq.followUpDate!) < todayStart;
                  const priority = (inq.priority || 'MEDIUM') as LeadPriority;

                  return (
                    <div
                      key={inq.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', inq.id);
                        setDraggedId(inq.id);
                      }}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverStage(null);
                      }}
                      onClick={() => onSelect(inq)}
                      className={cn(
                        'cursor-pointer rounded-sm border border-stone-border bg-white p-3.5 shadow-2xs transition-all hover:border-gold/70',
                        draggedId === inq.id ? 'opacity-50' : 'opacity-100',
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-medium text-obsidian">{inq.name}</p>
                          <p className="mt-0.5 text-[11px] text-stone-text">{inq.phone}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <Badge variant={PRIORITY_BADGE[priority]} className="px-1.5 py-0.5 text-[10px]">
                            {LEAD_PRIORITY_LABELS[priority]}
                          </Badge>
                          <GripVertical className="h-3.5 w-3.5 text-stone-text/50" />
                        </div>
                      </div>

                      <p className="mt-2 line-clamp-1 rounded-sm bg-ivory-muted px-2 py-1 text-[11px] font-medium text-obsidian">
                        {inq.property?.title || inq.preferredProperty || 'General Consultation'}
                      </p>

                      {(inq.unitInterest || inq.budgetBdt) ? (
                        <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-stone-text">
                          <span className="truncate">{inq.unitInterest || inq.source}</span>
                          {inq.budgetBdt ? (
                            <span className="shrink-0 font-semibold text-gold-dark">
                              {formatBdtCompact(inq.budgetBdt)}
                            </span>
                          ) : null}
                        </div>
                      ) : null}

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                        <span className="inline-flex items-center gap-1 rounded-sm border border-stone-border bg-ivory px-1.5 py-0.5 text-obsidian">
                          <UserCheck className="h-3 w-3 text-gold-dark" />
                          {inq.assignedAdvisor || 'Unassigned'}
                        </span>
                        {inq.followUpDate ? (
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 font-medium',
                              overdue
                                ? 'border-red-200 bg-red-50 text-red-700'
                                : 'border-amber-200 bg-amber-50 text-amber-800',
                            )}
                          >
                            <CalendarClock className="h-3 w-3" />
                            {formatDate(inq.followUpDate)}
                          </span>
                        ) : null}
                      </div>

                      <div
                        className="mt-3 flex items-center justify-between gap-1.5 border-t border-stone-border pt-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center gap-1">
                          <a
                            href={`tel:${inq.phone}`}
                            title="Call client"
                            className="rounded-sm border border-stone-border p-1 text-obsidian hover:border-gold hover:text-gold-dark"
                          >
                            <Phone className="h-3 w-3" />
                          </a>
                          <a
                            href={buildWhatsAppUrl(inq.phone)}
                            target="_blank"
                            rel="noreferrer"
                            title="WhatsApp client"
                            className="rounded-sm border border-stone-border p-1 text-emerald-700 hover:border-emerald-700"
                          >
                            <MessageCircle className="h-3 w-3" />
                          </a>
                          <Link
                            href={`/admin/inquiries/${encodeURIComponent(inq.id)}`}
                            title="Open Lead Workspace & Billing"
                            className="rounded-sm border border-stone-border p-1 text-gold-dark hover:border-gold"
                          >
                            <FilePlus2 className="h-3 w-3" />
                          </Link>
                        </div>

                        {nextStage ? (
                          <button
                            type="button"
                            onClick={() => onMoveStage(inq.id, nextStage)}
                            className="inline-flex items-center gap-1 rounded-sm bg-ivory-muted px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-obsidian hover:bg-obsidian hover:text-ivory cursor-pointer"
                          >
                            {INQUIRY_STATUS_LABELS[nextStage]}
                            <ArrowRight className="h-2.5 w-2.5" />
                          </button>
                        ) : (
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-800">
                            Completed
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
