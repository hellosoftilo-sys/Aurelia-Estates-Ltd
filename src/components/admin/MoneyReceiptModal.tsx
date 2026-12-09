'use client';

import { Printer, X } from 'lucide-react';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { FALLBACK_COMPANY_INFO } from '@/lib/constants';
import { formatBdt, formatDate, numberToBdtWords } from '@/lib/formatters';
import type { Invoice } from '@/types';

interface MoneyReceiptModalProps {
  invoice: Invoice | null;
  onClose: () => void;
}

export function MoneyReceiptModal({ invoice, onClose }: MoneyReceiptModalProps) {
  if (!invoice) return null;

  const receiptNo = invoice.invoiceNumber.replace(/^INV-/, 'MR-');
  const balanceDue = Math.max(0, invoice.totalBdt - invoice.paidBdt);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-obsidian/75 p-4 backdrop-blur-xs print:static print:inset-auto print:overflow-visible print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div className="mx-auto my-4 max-w-3xl print:my-0 print:max-w-none" onClick={(e) => e.stopPropagation()}>
        <div className="print-hidden mb-3 flex items-center justify-between rounded-sm border border-stone-border bg-ivory px-5 py-3 shadow-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-obsidian">
            Official Money Receipt — {receiptNo}
          </p>
          <div className="flex items-center gap-2">
            <Button type="button" size="sm" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" />
              Print / Save Receipt PDF
            </Button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close receipt preview"
              className="rounded-sm p-1.5 text-stone-text hover:bg-ivory-muted hover:text-obsidian cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="invoice-print-sheet rounded-sm border border-stone-border bg-white p-8 text-sm text-obsidian shadow-2xl sm:p-10 print:border-0 print:p-0 print:shadow-none">
          <div className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-obsidian pb-5">
            <div>
              <BrandLogo variant="light" size="md" />
              <p className="mt-2.5 text-xs text-stone-text">{FALLBACK_COMPANY_INFO.officeAddress}</p>
              <p className="text-xs text-stone-text">
                {FALLBACK_COMPANY_INFO.phone} • {FALLBACK_COMPANY_INFO.email}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
                Accounts & Finance
              </p>
              <h2 className="mt-1 font-editorial text-2xl text-obsidian">Official Money Receipt</h2>
              <div className="mt-2 inline-block">
                <Badge variant="emerald">Payment Acknowledged</Badge>
              </div>
              <p className="mt-2.5 text-xs text-stone-text">
                Receipt No: <strong className="text-obsidian">{receiptNo}</strong>
              </p>
              <p className="text-xs text-stone-text">
                Date: <strong className="text-obsidian">{formatDate(invoice.updatedAt || invoice.issueDate)}</strong>
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4 rounded-sm border border-stone-border bg-ivory/50 p-6 text-xs">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-text">
                  Received With Thanks From
                </p>
                <p className="mt-1 font-editorial text-lg text-obsidian">{invoice.clientName}</p>
                <p className="text-stone-text">{invoice.clientPhone}</p>
                {invoice.clientEmail ? <p className="text-stone-text">{invoice.clientEmail}</p> : null}
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-text">
                  Towards Project & Unit Allocation
                </p>
                <p className="mt-1 font-semibold text-obsidian">{invoice.projectTitle}</p>
                <p className="text-stone-text">
                  Unit / Plot: <strong className="text-obsidian">{invoice.unitCode || 'Standard Allocation'}</strong>
                </p>
                <p className="text-stone-text">Against Invoice: {invoice.invoiceNumber}</p>
              </div>
            </div>

            <div className="border-t border-stone-border pt-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-text">
                Amount Received (In Words)
              </p>
              <p className="mt-1 font-editorial text-base italic text-obsidian">
                {numberToBdtWords(invoice.paidBdt)}
              </p>
            </div>

            <div className="grid gap-4 border-t border-stone-border pt-4 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-text">
                  Payment Mode & Reference
                </p>
                <p className="mt-1 font-medium text-obsidian">
                  {invoice.paymentMethod || 'Official Bank Remittance'}
                  {invoice.paymentRef ? ` • Ref: ${invoice.paymentRef}` : ''}
                </p>
              </div>
              <div className="rounded-sm bg-obsidian px-4 py-2.5 text-ivory sm:text-right">
                <p className="text-[10px] uppercase tracking-wider text-ivory/70">Sum Received</p>
                <p className="font-editorial text-xl text-gold-light">{formatBdt(invoice.paidBdt)}</p>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3 text-xs">
            <div className="rounded-sm border border-stone-border p-3">
              <p className="text-[10px] uppercase tracking-wider text-stone-text">Invoice Payable</p>
              <p className="mt-1 font-semibold text-obsidian">{formatBdt(invoice.totalBdt)}</p>
            </div>
            <div className="rounded-sm border border-emerald-700/25 bg-emerald-950/5 p-3">
              <p className="text-[10px] uppercase tracking-wider text-emerald-800">Total Credited</p>
              <p className="mt-1 font-semibold text-emerald-800">{formatBdt(invoice.paidBdt)}</p>
            </div>
            <div className="rounded-sm border border-stone-border p-3">
              <p className="text-[10px] uppercase tracking-wider text-stone-text">Invoice Balance</p>
              <p className="mt-1 font-semibold text-obsidian">
                {balanceDue === 0 ? 'NIL — SETTLED IN FULL' : formatBdt(balanceDue)}
              </p>
            </div>
          </div>

          <p className="mt-4 text-[11px] text-stone-text">
            * Subject to realization of Pay Order / Cheque / RTGS clearance.
          </p>

          <div className="mt-10 flex items-end justify-between border-t border-dashed border-stone-border pt-6 text-xs text-stone-text">
            <div>
              <div className="mb-1 h-px w-40 bg-obsidian/40" />
              <span className="uppercase tracking-wider">Accounts & Finance</span>
            </div>
            <div className="text-right">
              <div className="ml-auto mb-1 h-px w-44 bg-obsidian/40" />
              <span className="uppercase tracking-wider">Authorized Signatory</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
