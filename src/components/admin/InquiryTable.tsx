'use client';

import { ArrowRight, MessageCircle, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { INQUIRY_STAGE_ORDER, INQUIRY_STATUS_LABELS } from '@/lib/constants';
import { buildWhatsAppUrl, formatBdtCompact, formatDate } from '@/lib/formatters';
import { getScheduleUrgency, SCHEDULE_TONE_CLASSES } from '@/lib/schedule';
import { cn } from '@/lib/utils';
import type { Inquiry, InquiryStatus } from '@/types';

function summarizeLeadPayment(inq: Inquiry) {
  const active = (inq.invoices ?? []).filter((inv) => inv.status !== 'CANCELLED');
  if (active.length === 0) return null;
  const billed = active.reduce((sum, inv) => sum + inv.totalBdt, 0);
  const paid = active.reduce((sum, inv) => sum + inv.paidBdt, 0);
  return { paid, due: Math.max(0, billed - paid) };
}

interface InquiryTableProps {
  inquiries: Inquiry[];
  onUpdateStatus: (id: string, status: InquiryStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function InquiryTable({ inquiries, onUpdateStatus, onDelete }: InquiryTableProps) {
  return (
    <div className="overflow-x-auto rounded-sm border border-stone-border bg-white">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead className="border-b border-stone-border bg-ivory-muted text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-text">
          <tr>
            <th className="px-5 py-3.5">Customer</th>
            <th className="px-4 py-3.5">Project & Flat</th>
            <th className="px-4 py-3.5">Visit Schedule</th>
            <th className="px-4 py-3.5">Status</th>
            <th className="px-4 py-3.5">Payment</th>
            <th className="px-5 py-3.5 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-border">
          {inquiries.map((inq) => {
            const payment = summarizeLeadPayment(inq);
            const projectTitle =
              inq.property?.title || inq.preferredProperty || 'General Inquiry';
            const isCompletedStage = inq.status === 'BOOKED' || inq.status === 'CLOSED';
            const activeIso = !isCompletedStage ? inq.visitDate || inq.followUpDate : null;
            const urgency = getScheduleUrgency(activeIso);

            return (
              <tr key={inq.id} className="hover:bg-ivory/50">
                <td className="px-5 py-4">
                  <Link
                    href={`/admin/inquiries/${encodeURIComponent(inq.id)}`}
                    className="font-medium text-obsidian hover:text-gold-dark hover:underline"
                  >
                    {inq.name}
                  </Link>
                  <p className="text-xs text-stone-text">{inq.phone}</p>
                </td>
                <td className="px-4 py-4">
                  <p className="font-medium text-obsidian">{projectTitle}</p>
                  {inq.unitInterest ? (
                    <p className="text-xs text-stone-text">{inq.unitInterest}</p>
                  ) : null}
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  {urgency && activeIso ? (
                    <span
                      className={cn(
                        'inline-flex items-center rounded-sm border px-2.5 py-0.5 text-xs font-medium',
                        SCHEDULE_TONE_CLASSES[urgency.tone],
                      )}
                    >
                      {urgency.daysDiff === 0 || urgency.daysDiff === 1
                        ? `${urgency.label} • ${urgency.shortDate}`
                        : formatDate(activeIso)}
                    </span>
                  ) : (
                    <span className="text-xs text-stone-text">—</span>
                  )}
                </td>
                <td className="px-4 py-4">
                  <select
                    value={inq.status}
                    onChange={(e) => onUpdateStatus(inq.id, e.target.value as InquiryStatus)}
                    className="rounded-sm border border-stone-border bg-ivory px-2.5 py-1.5 text-xs font-medium text-obsidian focus:border-gold focus:outline-none"
                  >
                    {INQUIRY_STAGE_ORDER.map((stage) => (
                      <option key={stage} value={stage}>
                        {INQUIRY_STATUS_LABELS[stage]}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  {payment ? (
                    <span
                      className={cn(
                        'inline-flex whitespace-nowrap rounded-sm border px-2 py-0.5 text-xs font-medium',
                        payment.due === 0
                          ? 'border-emerald-700/25 bg-emerald-950/10 text-emerald-800'
                          : 'border-amber-700/25 bg-amber-900/10 text-amber-800',
                      )}
                    >
                      {payment.due === 0
                        ? `Paid (${formatBdtCompact(payment.paid)})`
                        : `Due ${formatBdtCompact(payment.due)}`}
                    </span>
                  ) : (
                    <span className="text-xs text-stone-text">No bill yet</span>
                  )}
                </td>
                <td className="px-5 py-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <a
                      href={buildWhatsAppUrl(inq.phone)}
                      target="_blank"
                      rel="noreferrer"
                      title="WhatsApp customer"
                      className="rounded-sm border border-stone-border p-1.5 text-emerald-700 hover:border-emerald-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                    </a>
                    <Link
                      href={`/admin/inquiries/${encodeURIComponent(inq.id)}`}
                      className="inline-flex items-center gap-1 rounded-sm bg-obsidian px-3 py-1.5 text-xs font-medium text-ivory hover:bg-obsidian-soft"
                    >
                      Manage
                      <ArrowRight className="h-3.5 w-3.5 text-gold-light" />
                    </Link>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-red-700 hover:bg-red-50"
                      onClick={() => onDelete(inq.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
