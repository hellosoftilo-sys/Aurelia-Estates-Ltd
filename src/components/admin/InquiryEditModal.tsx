'use client';

import { Calendar, Mail, Phone, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { INQUIRY_STAGE_ORDER, INQUIRY_STATUS_LABELS, SALES_ADVISORS } from '@/lib/constants';
import { formatDate } from '@/lib/formatters';
import type { Inquiry, InquiryStatus, UpdateInquiryStatusPayload } from '@/types';

const STAGE_BADGE: Record<InquiryStatus, BadgeVariant> = {
  NEW: 'gold',
  VISIT_SCHEDULED: 'amber',
  NEGOTIATION: 'dark',
  BOOKED: 'emerald',
  CLOSED: 'slate',
};

interface InquiryEditModalProps {
  inquiry: Inquiry | null;
  onClose: () => void;
  onSave: (id: string, payload: UpdateInquiryStatusPayload) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function InquiryEditModal({
  inquiry,
  onClose,
  onSave,
  onDelete,
}: InquiryEditModalProps) {
  const [status, setStatus] = useState<InquiryStatus>('NEW');
  const [assignedAdvisor, setAssignedAdvisor] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!inquiry) return;
    setStatus(inquiry.status);
    setAssignedAdvisor(inquiry.assignedAdvisor ?? '');
    setFollowUpDate(inquiry.followUpDate ? inquiry.followUpDate.slice(0, 10) : '');
    setAdminNotes(inquiry.adminNotes ?? '');
    setError(null);
  }, [inquiry]);

  const advisorOptions = Array.from(
    new Set(
      inquiry?.assignedAdvisor && !SALES_ADVISORS.includes(inquiry.assignedAdvisor)
        ? [inquiry.assignedAdvisor, ...SALES_ADVISORS]
        : SALES_ADVISORS,
    ),
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiry) return;
    setSaving(true);
    setError(null);
    try {
      await onSave(inquiry.id, {
        status,
        assignedAdvisor,
        followUpDate,
        adminNotes,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save CRM updates.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(inquiry)}
      onClose={onClose}
      title="Client Inquiry CRM Dossier"
      maxWidthClass="max-w-xl"
    >
      {inquiry ? (
        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-border pb-3">
            <div>
              <p className="font-editorial text-xl text-obsidian">{inquiry.name}</p>
              <p className="text-xs text-stone-text">Submitted {formatDate(inquiry.createdAt)}</p>
            </div>
            <Badge variant={STAGE_BADGE[inquiry.status]}>
              {INQUIRY_STATUS_LABELS[inquiry.status]}
            </Badge>
          </div>

          <div className="grid gap-2 rounded-sm border border-stone-border bg-white p-3.5 text-xs sm:grid-cols-2">
            <p className="flex items-center gap-2 text-obsidian">
              <Phone className="h-3.5 w-3.5 text-gold-dark" />
              {inquiry.phone}
            </p>
            {inquiry.email ? (
              <p className="flex items-center gap-2 text-obsidian">
                <Mail className="h-3.5 w-3.5 text-gold-dark" />
                {inquiry.email}
              </p>
            ) : null}
            <p className="flex items-center gap-2 text-obsidian sm:col-span-2">
              <Calendar className="h-3.5 w-3.5 text-gold-dark" />
              Preferred Visit: {formatDate(inquiry.visitDate)} •{' '}
              <span className="font-medium">
                {inquiry.property?.title || inquiry.preferredProperty || 'General Consultation'}
              </span>
            </p>
          </div>

          {inquiry.message ? (
            <div className="rounded-sm border border-stone-border bg-ivory p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-text">
                Client Message
              </p>
              <p className="mt-1 leading-relaxed text-obsidian">{inquiry.message}</p>
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-text">
                Pipeline Stage
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as InquiryStatus)}
                className="w-full rounded-sm border border-stone-border bg-white px-3 py-2 text-sm text-obsidian focus:border-gold focus:outline-none"
              >
                {INQUIRY_STAGE_ORDER.map((stage) => (
                  <option key={stage} value={stage}>
                    {INQUIRY_STATUS_LABELS[stage]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-text">
                Assigned Advisor
              </label>
              <select
                value={assignedAdvisor}
                onChange={(e) => setAssignedAdvisor(e.target.value)}
                className="w-full rounded-sm border border-stone-border bg-white px-3 py-2 text-sm text-obsidian focus:border-gold focus:outline-none"
              >
                <option value="">Unassigned</option>
                {advisorOptions.map((advisor) => (
                  <option key={advisor} value={advisor}>
                    {advisor}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-text">
                  Next Follow-up Date
                </label>
                {followUpDate ? (
                  <button
                    type="button"
                    onClick={() => setFollowUpDate('')}
                    className="text-[11px] font-medium text-gold-dark hover:underline cursor-pointer"
                  >
                    Clear date
                  </button>
                ) : null}
              </div>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full rounded-sm border border-stone-border bg-white px-3 py-2 text-sm text-obsidian focus:border-gold focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-text">
                Advisor Notes
              </label>
              <textarea
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Log site tour feedback, unit preferences, or bank financing notes..."
                className="w-full rounded-sm border border-stone-border bg-white px-3 py-2 text-sm text-obsidian focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          {error ? (
            <p className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-border pt-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-red-700 hover:bg-red-50"
              onClick={async () => {
                await onDelete(inquiry.id);
                onClose();
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Lead
            </Button>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? 'Saving...' : 'Save CRM Update'}
              </Button>
            </div>
          </div>
        </form>
      ) : null}
    </Modal>
  );
}
