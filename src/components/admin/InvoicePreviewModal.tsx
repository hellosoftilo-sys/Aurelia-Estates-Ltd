'use client';

import { Printer, X } from 'lucide-react';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { FALLBACK_COMPANY_INFO, INVOICE_STATUS_LABELS } from '@/lib/constants';
import { formatBdt, formatDate } from '@/lib/formatters';
import type { Invoice, InvoiceStatus } from '@/types';

const STATUS_BADGE: Record<InvoiceStatus, BadgeVariant> = {
  DRAFT: 'slate',
  SENT: 'gold',
  PARTIAL: 'amber',
  PAID: 'emerald',
  OVERDUE: 'danger',
  CANCELLED: 'slate',
};

interface InvoicePreviewModalProps {
  invoice: Invoice | null;
  onClose: () => void;
}

export function InvoicePreviewModal({ invoice, onClose }: InvoicePreviewModalProps) {
  if (!invoice) return null;
  const balanceDue = Math.max(0, invoice.totalBdt - invoice.paidBdt);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-obsidian/75 p-4 backdrop-blur-xs print:static print:inset-auto print:overflow-visible print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="mx-auto my-4 max-w-4xl print:my-0 print:max-w-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="print-hidden mb-3 flex items-center justify-between rounded-sm border border-stone-border bg-ivory px-5 py-3 shadow-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-obsidian">
            Invoice Print Preview — {invoice.invoiceNumber}
          </p>
          <div className="flex items-center gap-2">
            <Button type="button" size="sm" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </Button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice preview"
              className="rounded-sm p-1.5 text-stone-text hover:bg-ivory-muted hover:text-obsidian cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="invoice-print-sheet rounded-sm border border-stone-border bg-white p-8 text-sm text-obsidian shadow-2xl sm:p-10 print:border-0 print:p-0 print:shadow-none">
          <div className="flex flex-wrap items-start justify-between gap-6 border-b border-stone-border pb-6">
            <div>
              <BrandLogo variant="light" size="md" />
              <p className="mt-3 text-xs text-stone-text">{FALLBACK_COMPANY_INFO.officeAddress}</p>
              <p className="text-xs text-stone-text">
                {FALLBACK_COMPANY_INFO.phone} • {FALLBACK_COMPANY_INFO.email}
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-wider text-stone-text">
                {FALLBACK_COMPANY_INFO.rehabMembershipNo} • {FALLBACK_COMPANY_INFO.rajukEnlistmentNo}
              </p>
            </div>

            <div className="text-right">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
                Official Tax Invoice
              </p>
              <h2 className="mt-1 font-editorial text-3xl text-obsidian">{invoice.invoiceNumber}</h2>
              <div className="mt-2 inline-block">
                <Badge variant={STATUS_BADGE[invoice.status]}>
                  {INVOICE_STATUS_LABELS[invoice.status]}
                </Badge>
              </div>
              <p className="mt-3 text-xs text-stone-text">
                Issue Date: <strong className="text-obsidian">{formatDate(invoice.issueDate)}</strong>
              </p>
              <p className="text-xs text-stone-text">
                Due Date: <strong className="text-obsidian">{formatDate(invoice.dueDate)}</strong>
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div className="rounded-sm border border-stone-border bg-ivory/60 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-text">
                Billed To
              </p>
              <p className="mt-1 font-editorial text-lg text-obsidian">{invoice.clientName}</p>
              <p className="text-xs text-obsidian">{invoice.clientPhone}</p>
              {invoice.clientEmail ? <p className="text-xs text-stone-text">{invoice.clientEmail}</p> : null}
              {invoice.clientAddress ? <p className="mt-1 text-xs text-stone-text">{invoice.clientAddress}</p> : null}
            </div>

            <div className="rounded-sm border border-stone-border bg-ivory/60 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-text">
                Property & Allocation
              </p>
              <p className="mt-1 font-editorial text-lg text-obsidian">{invoice.projectTitle}</p>
              <p className="text-xs text-obsidian">
                Unit / Plot: <strong>{invoice.unitCode || 'Standard Allocation'}</strong>
              </p>
              {invoice.paymentMethod ? (
                <p className="mt-1 text-xs text-stone-text">
                  Payment: {invoice.paymentMethod}
                  {invoice.paymentRef ? ` (${invoice.paymentRef})` : ''}
                </p>
              ) : null}
            </div>
          </div>

          <table className="mt-6 w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-y border-obsidian bg-ivory-muted uppercase tracking-[0.14em] text-stone-text">
                <th className="px-3 py-3">Description</th>
                <th className="px-3 py-3 text-right">Qty</th>
                <th className="px-3 py-3 text-right">Unit Price</th>
                <th className="px-3 py-3 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-border">
              {invoice.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="px-3 py-3 font-medium text-obsidian">{item.description}</td>
                  <td className="px-3 py-3 text-right text-stone-text">{item.quantity}</td>
                  <td className="px-3 py-3 text-right text-stone-text">{formatBdt(item.unitPrice)}</td>
                  <td className="px-3 py-3 text-right font-semibold text-obsidian">{formatBdt(item.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-6 flex flex-wrap justify-between gap-6 border-t border-stone-border pt-6">
            <div className="max-w-sm text-xs text-stone-text">
              <p className="font-semibold uppercase tracking-wider text-obsidian">Terms & Notes</p>
              <p className="mt-1 leading-relaxed">
                {invoice.notes ||
                  'Payable via Pay Order, Demand Draft, or RTGS/BEFTN in favour of Aurelia Estates Ltd.'}
              </p>
            </div>

            <div className="w-full max-w-xs space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-text">Subtotal</span>
                <span className="font-medium text-obsidian">{formatBdt(invoice.subtotalBdt)}</span>
              </div>
              {invoice.discountBdt > 0 ? (
                <div className="flex justify-between">
                  <span className="text-stone-text">Discount</span>
                  <span className="font-medium text-obsidian">- {formatBdt(invoice.discountBdt)}</span>
                </div>
              ) : null}
              {invoice.taxAmountBdt > 0 ? (
                <div className="flex justify-between">
                  <span className="text-stone-text">Tax / VAT ({invoice.taxPercent}%)</span>
                  <span className="font-medium text-obsidian">{formatBdt(invoice.taxAmountBdt)}</span>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-stone-border pt-2 text-sm font-semibold text-obsidian">
                <span>Total Payable</span>
                <span>{formatBdt(invoice.totalBdt)}</span>
              </div>
              <div className="flex justify-between text-emerald-800">
                <span>Paid to Date</span>
                <span className="font-semibold">{formatBdt(invoice.paidBdt)}</span>
              </div>
              <div className="flex justify-between rounded-sm bg-obsidian px-3 py-2 text-sm font-semibold text-ivory">
                <span>Balance Due</span>
                <span className="text-gold-light">{formatBdt(balanceDue)}</span>
              </div>
            </div>
          </div>

          <div className="mt-10 flex items-end justify-between border-t border-dashed border-stone-border pt-6 text-xs text-stone-text">
            <span>Generated by Aurelia Estates CRM</span>
            <div className="text-right">
              <div className="mb-1 h-px w-44 bg-obsidian/40" />
              <span className="uppercase tracking-wider">Authorized Signatory</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
