'use client';

import { Banknote, FilePlus2, FileText, Printer, Receipt, Trash2 } from 'lucide-react';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { INVOICE_STATUS_LABELS } from '@/lib/constants';
import { formatBdt, formatDate } from '@/lib/formatters';
import type { InquiryDetail, Invoice, InvoiceStatus } from '@/types';

const STATUS_BADGE: Record<InvoiceStatus, BadgeVariant> = {
  DRAFT: 'slate',
  SENT: 'gold',
  PARTIAL: 'amber',
  PAID: 'emerald',
  OVERDUE: 'danger',
  CANCELLED: 'slate',
};

interface LeadInvoiceSectionProps {
  lead: InquiryDetail;
  onCreateInvoice: () => void;
  onTakePayment: (invoice: Invoice) => void;
  onPreviewPdf: (invoice: Invoice) => void;
  onPreviewReceipt: (invoice: Invoice) => void;
  onDeleteInvoice: (id: string) => Promise<void>;
}

export function LeadInvoiceSection({
  lead,
  onCreateInvoice,
  onTakePayment,
  onPreviewPdf,
  onPreviewReceipt,
  onDeleteInvoice,
}: LeadInvoiceSectionProps) {
  return (
    <div className="rounded-sm border border-stone-border bg-white p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-stone-border pb-4">
        <div>
          <h2 className="font-editorial text-xl text-obsidian">
            Unit Booking & Payments ({lead.invoices.length})
          </h2>
          <p className="text-xs text-stone-text">
            Select a unit to create a booking bill, collect payments, or print PDF receipts.
          </p>
        </div>
        <Button type="button" size="sm" onClick={onCreateInvoice}>
          <FilePlus2 className="h-3.5 w-3.5" />
          New Booking / Bill
        </Button>
      </div>

      {lead.invoices.length === 0 ? (
        <div className="rounded-sm border border-dashed border-stone-border bg-ivory/60 px-6 py-10 text-center">
          <FileText className="mx-auto h-7 w-7 text-gold-dark" />
          <p className="mt-2 font-editorial text-lg text-obsidian">No Booking Bills Yet</p>
          <p className="mt-1 text-xs text-stone-text">
            Create a booking bill for {lead.name} to reserve a unit and collect payment.
          </p>
          <Button type="button" size="sm" className="mt-4" onClick={onCreateInvoice}>
            <FilePlus2 className="h-3.5 w-3.5" />
            Create First Bill
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {lead.invoices.map((inv) => {
            const due = Math.max(0, inv.totalBdt - inv.paidBdt);
            const title = inv.items[0]?.description || inv.invoiceNumber;
            return (
              <div
                key={inv.id}
                className="rounded-sm border border-stone-border bg-ivory/50 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-obsidian">{title}</span>
                      <Badge variant={STATUS_BADGE[inv.status]}>
                        {INVOICE_STATUS_LABELS[inv.status]}
                      </Badge>
                      {inv.unitCode ? (
                        <span className="rounded-sm border border-stone-border bg-white px-2 py-0.5 text-[11px] font-medium text-obsidian">
                          Unit: {inv.unitCode}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-stone-text">
                      {inv.invoiceNumber} • {inv.projectTitle} • {formatDate(inv.issueDate)}
                    </p>
                  </div>

                  <div className="text-right text-xs">
                    <p className="font-semibold text-obsidian">Total: {formatBdt(inv.totalBdt)}</p>
                    <p className="text-emerald-800">Paid: {formatBdt(inv.paidBdt)}</p>
                    <p className={due > 0 ? 'font-semibold text-amber-800' : 'text-stone-text'}>
                      Due: {formatBdt(due)}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-stone-border pt-3">
                  <span className="text-[11px] text-stone-text">
                    {inv.paymentMethod
                      ? `Paid via ${inv.paymentMethod}${inv.paymentRef ? ` (${inv.paymentRef})` : ''}`
                      : 'Awaiting payment'}
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {due > 0 ? (
                      <Button type="button" size="sm" onClick={() => onTakePayment(inv)}>
                        <Banknote className="h-3.5 w-3.5" />
                        Take Payment
                      </Button>
                    ) : null}
                    {inv.paidBdt > 0 ? (
                      <Button type="button" variant="outline" size="sm" onClick={() => onPreviewReceipt(inv)}>
                        <Receipt className="h-3.5 w-3.5 text-emerald-700" />
                        Receipt PDF
                      </Button>
                    ) : null}
                    <Button type="button" variant="outline" size="sm" onClick={() => onPreviewPdf(inv)}>
                      <Printer className="h-3.5 w-3.5" />
                      Invoice PDF
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-red-700 hover:bg-red-50"
                      onClick={() => onDeleteInvoice(inv.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
