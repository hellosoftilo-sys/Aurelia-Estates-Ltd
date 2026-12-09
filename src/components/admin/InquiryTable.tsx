'use client';

import { Calendar, Eye, Mail, Phone, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { INQUIRY_STATUS_LABELS } from '@/lib/constants';
import { formatDate } from '@/lib/formatters';
import type { Inquiry, InquiryStatus } from '@/types';

const STATUS_BADGE: Record<InquiryStatus, BadgeVariant> = {
  NEW: 'gold',
  CONTACTED: 'amber',
  CLOSED: 'emerald',
};

interface InquiryTableProps {
  inquiries: Inquiry[];
  onUpdateStatus: (id: string, status: InquiryStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function InquiryTable({
  inquiries,
  onUpdateStatus,
  onDelete,
}: InquiryTableProps) {
  const [selected, setSelected] = useState<Inquiry | null>(null);

  return (
    <>
      <div className="overflow-x-auto rounded-sm border border-stone-border bg-white">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b border-stone-border bg-ivory-muted text-[11px] font-semibold uppercase tracking-[0.15em] text-stone-text">
            <tr>
              <th className="px-5 py-3.5">Client</th>
              <th className="px-4 py-3.5">Project Interest</th>
              <th className="px-4 py-3.5">Visit Date</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Received</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-border">
            {inquiries.map((inq) => (
              <tr key={inq.id} className="hover:bg-ivory/50">
                <td className="px-5 py-4">
                  <p className="font-medium text-obsidian">{inq.name}</p>
                  <p className="text-xs text-stone-text">{inq.phone}</p>
                </td>
                <td className="px-4 py-4 text-obsidian">
                  {inq.property?.title || inq.preferredProperty || 'General Consultation'}
                </td>
                <td className="px-4 py-4 text-xs text-stone-text">
                  {formatDate(inq.visitDate)}
                </td>
                <td className="px-4 py-4">
                  <select
                    value={inq.status}
                    onChange={(e) =>
                      onUpdateStatus(inq.id, e.target.value as InquiryStatus)
                    }
                    className="rounded-sm border border-stone-border bg-ivory px-2.5 py-1.5 text-xs font-medium text-obsidian focus:border-gold focus:outline-none"
                  >
                    <option value="NEW">New</option>
                    <option value="CONTACTED">Contacted</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </td>
                <td className="px-4 py-4 text-xs text-stone-text">
                  {formatDate(inq.createdAt)}
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelected(inq)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Details
                    </Button>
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
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Client Inquiry Dossier"
        maxWidthClass="max-w-xl"
      >
        {selected ? (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between border-b border-stone-border pb-3">
              <div>
                <p className="font-editorial text-xl text-obsidian">{selected.name}</p>
                <p className="text-xs text-stone-text">
                  Submitted {formatDate(selected.createdAt)}
                </p>
              </div>
              <Badge variant={STATUS_BADGE[selected.status]}>
                {INQUIRY_STATUS_LABELS[selected.status]}
              </Badge>
            </div>

            <div className="space-y-2">
              <p className="flex items-center gap-2 text-obsidian">
                <Phone className="h-4 w-4 text-gold-dark" />
                {selected.phone}
              </p>
              {selected.email ? (
                <p className="flex items-center gap-2 text-obsidian">
                  <Mail className="h-4 w-4 text-gold-dark" />
                  {selected.email}
                </p>
              ) : null}
              <p className="flex items-center gap-2 text-obsidian">
                <Calendar className="h-4 w-4 text-gold-dark" />
                Preferred Visit: {formatDate(selected.visitDate)}
              </p>
            </div>

            <div className="rounded-sm border border-stone-border bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-text">
                Project Interest
              </p>
              <p className="mt-1 font-medium text-obsidian">
                {selected.property?.title || selected.preferredProperty || 'General Inquiry'}
              </p>
            </div>

            {selected.message ? (
              <div className="rounded-sm border border-stone-border bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-text">
                  Client Message
                </p>
                <p className="mt-1 leading-relaxed text-obsidian">{selected.message}</p>
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </>
  );
}
