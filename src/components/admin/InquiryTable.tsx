'use client';

import {
  ArrowUpRight,
  CalendarClock,
  MessageCircle,
  Phone,
  Trash2,
  UserCheck,
} from 'lucide-react';
import Link from 'next/link';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  INQUIRY_STAGE_ORDER,
  INQUIRY_STATUS_LABELS,
  LEAD_PRIORITY_LABELS,
} from '@/lib/constants';
import { buildWhatsAppUrl, formatBdtCompact, formatDate } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type { Inquiry, InquiryStatus, LeadPriority } from '@/types';

const PRIORITY_BADGE: Record<LeadPriority, BadgeVariant> = {
  HIGH: 'danger',
  MEDIUM: 'amber',
  LOW: 'slate',
};

function summarizeLeadBilling(inq: Inquiry) {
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
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  return (
    <div className="overflow-x-auto rounded-sm border border-stone-border bg-white">
      <table className="w-full min-w-[880px] text-left text-sm">
        <thead className="border-b border-stone-border bg-ivory-muted text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-text">
          <tr>
            <th className="px-3.5 py-3">Client & Source</th>
            <th className="px-3 py-3">Project & Unit</th>
            <th className="px-3 py-3">Budget & Billing</th>
            <th className="px-3 py-3">Advisor & Follow-up</th>
            <th className="px-3 py-3">Stage</th>
            <th className="px-3.5 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-border">
          {inquiries.map((inq) => {
            const overdue =
              Boolean(inq.followUpDate) &&
              inq.status !== 'BOOKED' &&
              inq.status !== 'CLOSED' &&
              new Date(inq.followUpDate!) < todayStart;
            const priority = (inq.priority || 'MEDIUM') as LeadPriority;
            const billing = summarizeLeadBilling(inq);

            return (
              <tr key={inq.id} className="hover:bg-ivory/50">
                <td className="px-3.5 py-3">
                  <Link
                    href={`/admin/inquiries/${encodeURIComponent(inq.id)}`}
                    className="font-medium text-obsidian hover:text-gold-dark hover:underline"
                  >
                    {inq.name}
                  </Link>
                  <p className="text-xs text-stone-text">
                    {inq.phone} • {inq.source || 'Website'}
                  </p>
                </td>
                <td className="px-3 py-3">
                  <p className="font-medium text-obsidian">
                    {inq.property?.title || inq.preferredProperty || 'General Consultation'}
                  </p>
                  {inq.unitInterest ? (
                    <p className="text-xs text-stone-text">{inq.unitInterest}</p>
                  ) : null}
                </td>
                <td className="px-3 py-3">
                  <div className="flex flex-col items-start gap-1">
                    <div className="flex items-center gap-1.5">
                      <Badge variant={PRIORITY_BADGE[priority]} className="px-1.5 py-0.5 text-[10px]">
                        {LEAD_PRIORITY_LABELS[priority]}
                      </Badge>
                      <span className="whitespace-nowrap text-xs font-medium text-obsidian">
                        {formatBdtCompact(inq.budgetBdt)}
                      </span>
                    </div>
                    {billing ? (
                      <span
                        className={cn(
                          'whitespace-nowrap rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold',
                          billing.due === 0
                            ? 'border-emerald-700/25 bg-emerald-950/10 text-emerald-800'
                            : 'border-amber-700/25 bg-amber-900/10 text-amber-800',
                        )}
                      >
                        {billing.due === 0
                          ? `Paid (${formatBdtCompact(billing.paid)})`
                          : `Due ${formatBdtCompact(billing.due)}`}
                      </span>
                    ) : (
                      <span className="text-[11px] text-stone-text">No invoice</span>
                    )}
                  </div>
                </td>
                <td className="px-3 py-3 text-xs">
                  <p className="inline-flex items-center gap-1.5 text-obsidian">
                    <UserCheck className="h-3.5 w-3.5 text-gold-dark" />
                    {inq.assignedAdvisor || 'Unassigned'}
                  </p>
                  {inq.followUpDate ? (
                    <p
                      className={cn(
                        'mt-1 inline-flex items-center gap-1 whitespace-nowrap rounded-sm border px-1.5 py-0.5 text-[11px] font-medium',
                        overdue
                          ? 'border-red-200 bg-red-50 text-red-700'
                          : 'border-amber-200 bg-amber-50 text-amber-800',
                      )}
                    >
                      <CalendarClock className="h-3 w-3" />
                      {formatDate(inq.followUpDate)}
                    </p>
                  ) : null}
                </td>
                <td className="px-3 py-3">
                  <select
                    value={inq.status}
                    onChange={(e) => onUpdateStatus(inq.id, e.target.value as InquiryStatus)}
                    className="rounded-sm border border-stone-border bg-ivory px-2 py-1.5 text-xs font-medium text-obsidian focus:border-gold focus:outline-none"
                  >
                    {INQUIRY_STAGE_ORDER.map((stage) => (
                      <option key={stage} value={stage}>
                        {INQUIRY_STATUS_LABELS[stage]}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-3.5 py-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <a
                      href={`tel:${inq.phone}`}
                      title="Call client"
                      className="rounded-sm border border-stone-border p-1.5 text-obsidian hover:border-gold"
                    >
                      <Phone className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={buildWhatsAppUrl(inq.phone)}
                      target="_blank"
                      rel="noreferrer"
                      title="WhatsApp client"
                      className="rounded-sm border border-stone-border p-1.5 text-emerald-700 hover:border-emerald-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                    </a>
                    <Link
                      href={`/admin/inquiries/${encodeURIComponent(inq.id)}`}
                      className="inline-flex items-center gap-1 rounded-sm bg-obsidian px-2.5 py-1.5 text-xs font-medium text-ivory hover:bg-obsidian-soft"
                    >
                      Manage
                      <ArrowUpRight className="h-3.5 w-3.5 text-gold-light" />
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
