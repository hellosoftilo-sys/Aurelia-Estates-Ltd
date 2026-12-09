'use client';

import { Banknote, Edit3, FilePlus2, FileText, Printer, Trash2 } from 'lucide-react';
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
  onEditInvoice: (invoice: Invoice) => void;
  onDeleteInvoice: (id: string) => Promise<void>;
}

export function LeadInvoiceSection({
  lead,
  onCreateInvoice,
  onTakePayment,
  onPreviewPdf,
  onEditInvoice,
  onDeleteInvoice,
}: LeadInvoiceSectionProps) {
  return (
    <div className="rounded-sm border border-stone-border bg-white p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-stone-border pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
            Billing & Collections
          </p>
          <h2 className="font-editorial text-xl text-obsidian">
            Client Invoices & Receipts ({lead.invoices.length})
          </h2>
        </div>
        <Button type="button" size="sm" onClick={onCreateInvoice}>
          <FilePlus2 className="h-3.5 w-3.5" />
          Create Invoice
        </Button>
      </div>

      {lead.invoices.length === 0 ? (
        <div className="rounded-sm border border-dashed border-stone-border bg-ivory/60 px-6 py-10 text-center">
          <FileText className="mx-auto h-7 w-7 text-gold-dark" />
          <p className="mt-2 font-editorial text-lg text-obsidian">No Invoices Issued Yet</p>
          <p className="mt-1 text-xs text-stone-text">
            Issue a booking deposit, 15% down payment, or installment invoice directly for {lead.name}.
          </p>
          <Button type="button" size="sm" className="mt-4" onClick={onCreateInvoice}>
            <FilePlus2 className="h-3.5 w-3.5" />
            Create First Invoice
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {lead.invoices.map((inv) => {
            const due = Math.max(0, inv.totalBdt - inv.paidBdt);
            return (
              <div
                key={inv.id}
                className="rounded-sm border border-stone-border bg-ivory/50 p-4 transition-colors hover:border-gold/60"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-obsidian">{inv.invoiceNumber}</span>
                      <Badge variant={STATUS_BADGE[inv.status]}>
                        {INVOICE_STATUS_LABELS[inv.status]}
                      </Badge>
                      {inv.unitCode ? (
                        <span className="rounded-sm bg-white px-2 py-0.5 text-[11px] font-medium text-stone-text">
                          Unit: {inv.unitCode}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-stone-text">
                      {inv.projectTitle} • Issued {formatDate(inv.issueDate)} • Due{' '}
                      <strong className="text-obsidian">{formatDate(inv.dueDate)}</strong>
                    </p>
                  </div>

                  <div className="text-right text-xs">
                    <p className="font-semibold text-obsidian">Total: {formatBdt(inv.totalBdt)}</p>
                    <p className="text-emerald-800">Paid: {formatBdt(inv.paidBdt)}</p>
                    <p className={due > 0 ? 'font-semibold text-amber-800' : 'text-stone-text'}>
                      Balance: {formatBdt(due)}
                    </p>
                  </div>
                </div>

                {inv.items.length > 0 ? (
                  <ul className="mt-3 space-y-1 border-t border-stone-border pt-2.5 text-xs text-stone-text">
                    {inv.items.map((item, idx) => (
                      <li key={idx} className="flex items-center justify-between gap-2">
                        <span className="truncate text-obsidian">
                          {item.description} × {item.quantity}
                        </span>
                        <span className="shrink-0 font-medium text-obsidian">
                          {formatBdt(item.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-stone-border pt-3">
                  <span className="text-[11px] text-stone-text">
                    {inv.paymentMethod
                      ? `Last payment: ${inv.paymentMethod}${inv.paymentRef ? ` (${inv.paymentRef})` : ''}`
                      : 'Awaiting payment'}
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {due > 0 ? (
                      <Button type="button" size="sm" onClick={() => onTakePayment(inv)}>
                        <Banknote className="h-3.5 w-3.5" />
                        Take Payment
                      </Button>
                    ) : null}
                    <Button type="button" variant="outline" size="sm" onClick={() => onPreviewPdf(inv)}>
                      <Printer className="h-3.5 w-3.5" />
                      PDF
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => onEditInvoice(inv)}>
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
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
