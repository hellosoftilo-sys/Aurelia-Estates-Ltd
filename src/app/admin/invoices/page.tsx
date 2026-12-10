'use client';

import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  Printer,
  Receipt,
  Search,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { InvoicePreviewModal } from '@/components/admin/InvoicePreviewModal';
import { MoneyReceiptModal } from '@/components/admin/MoneyReceiptModal';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { INVOICE_STATUS_LABELS } from '@/lib/constants';
import { formatBdt, formatBdtCompact } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { getAdminInvoices } from '@/services/invoices/invoices.service';
import type { Invoice, InvoiceStatus, InvoiceSummary } from '@/types';

const STATUS_BADGE: Record<InvoiceStatus, BadgeVariant> = {
  DRAFT: 'slate',
  SENT: 'gold',
  PARTIAL: 'amber',
  PAID: 'emerald',
  OVERDUE: 'danger',
  CANCELLED: 'slate',
};

const FILTER_STATUSES: InvoiceStatus[] = ['PAID', 'PARTIAL', 'SENT', 'OVERDUE'];

const EMPTY_SUMMARY: InvoiceSummary = {
  totalInvoices: 0,
  totalBilledBdt: 0,
  totalCollectedBdt: 0,
  totalPendingBdt: 0,
  paidCount: 0,
  overdueCount: 0,
};

function PaymentsOverview() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [summary, setSummary] = useState<InvoiceSummary>(EMPTY_SUMMARY);
  const [statusFilter, setStatusFilter] = useState<'' | InvoiceStatus>('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [receiptInvoice, setReceiptInvoice] = useState<Invoice | null>(null);
  const hasLoadedRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadPayments = useCallback(async () => {
    if (!hasLoadedRef.current) setLoading(true);
    else setRefreshing(true);
    setError(null);
    try {
      const res = await getAdminInvoices({
        limit: 100,
        status: statusFilter || undefined,
        search: debouncedSearch || undefined,
      });
      setInvoices(res.items);
      setSummary(res.summary);
      hasLoadedRef.current = true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load payments.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [statusFilter, debouncedSearch]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  return (
    <>
      <div className="space-y-6 print:hidden">
        <div>
          <h1 className="font-editorial text-3xl text-obsidian">
            Payments & Receipts ({summary.totalInvoices})
          </h1>
          <p className="mt-1 text-sm text-stone-text">
            View all collected payments and print receipts. To take a new payment, open the customer from Bookings & Leads.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div className="rounded-sm border border-stone-border bg-white p-6">
            <Banknote className="h-5 w-5 text-gold-dark" />
            <p className="mt-4 font-editorial text-3xl text-obsidian">
              {formatBdtCompact(summary.totalBilledBdt)}
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-stone-text">
              Total Billed
            </p>
          </div>
          <div className="rounded-sm border border-stone-border bg-white p-6">
            <CheckCircle2 className="h-5 w-5 text-emerald-700" />
            <p className="mt-4 font-editorial text-3xl text-obsidian">
              {formatBdtCompact(summary.totalCollectedBdt)}
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-stone-text">
              Total Collected
            </p>
          </div>
          <div className="rounded-sm border border-stone-border bg-white p-6">
            <Wallet className="h-5 w-5 text-amber-700" />
            <p className="mt-4 font-editorial text-3xl text-obsidian">
              {formatBdtCompact(summary.totalPendingBdt)}
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-stone-text">
              Balance Due
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-stone-border bg-white p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-text" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer name, bill #, project, or unit..."
              className="w-full rounded-sm border border-stone-border bg-ivory py-2 pr-3 pl-9 text-sm text-obsidian focus:border-gold focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setStatusFilter('')}
              className={cn(
                'rounded-sm border px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider cursor-pointer',
                statusFilter === ''
                  ? 'border-obsidian bg-obsidian text-ivory'
                  : 'border-stone-border bg-ivory text-stone-text hover:text-obsidian',
              )}
            >
              All
            </button>
            {FILTER_STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={cn(
                  'rounded-sm border px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider cursor-pointer',
                  statusFilter === st
                    ? 'border-obsidian bg-obsidian text-ivory'
                    : 'border-stone-border bg-ivory text-stone-text hover:text-obsidian',
                )}
              >
                {INVOICE_STATUS_LABELS[st]}
              </button>
            ))}
          </div>
        </div>

        {error ? (
          <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {loading ? (
          <p className="text-sm text-stone-text">Loading payments...</p>
        ) : invoices.length === 0 ? (
          <EmptyState
            title="No Payments Found"
            description="Open any customer in Bookings & Leads to create a booking bill or collect payment."
          />
        ) : (
          <div
            className={cn(
              'overflow-x-auto rounded-sm border border-stone-border bg-white transition-opacity',
              refreshing ? 'opacity-65' : 'opacity-100',
            )}
          >
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-stone-border bg-ivory-muted text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-text">
                <tr>
                  <th className="px-5 py-3.5">Bill #</th>
                  <th className="px-4 py-3.5">Customer & Flat</th>
                  <th className="px-4 py-3.5">Total & Paid</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Documents</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-border">
                {invoices.map((inv) => {
                  const due = Math.max(0, inv.totalBdt - inv.paidBdt);
                  return (
                    <tr key={inv.id} className="hover:bg-ivory/50">
                      <td className="px-5 py-4 whitespace-nowrap font-medium text-obsidian">
                        {inv.invoiceNumber}
                      </td>
                      <td className="px-4 py-4">
                        {inv.inquiryId ? (
                          <Link
                            href={`/admin/inquiries/${encodeURIComponent(inv.inquiryId)}`}
                            className="font-medium text-obsidian hover:text-gold-dark hover:underline"
                          >
                            {inv.clientName}
                          </Link>
                        ) : (
                          <p className="font-medium text-obsidian">{inv.clientName}</p>
                        )}
                        <p className="text-xs text-stone-text">
                          {inv.projectTitle}
                          {inv.unitCode ? ` • Unit ${inv.unitCode}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-xs">
                        <p className="font-semibold text-obsidian">{formatBdt(inv.totalBdt)}</p>
                        <p className="text-emerald-800">
                          Paid: {formatBdt(inv.paidBdt)}
                          {due > 0 ? ` • Due: ${formatBdt(due)}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant={STATUS_BADGE[inv.status]}>
                          {INVOICE_STATUS_LABELS[inv.status]}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          {inv.paidBdt > 0 ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setReceiptInvoice(inv)}
                            >
                              <Receipt className="h-3.5 w-3.5 text-emerald-700" />
                              Receipt PDF
                            </Button>
                          ) : null}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setPreviewInvoice(inv)}
                          >
                            <Printer className="h-3.5 w-3.5" />
                            Invoice PDF
                          </Button>
                          {inv.inquiryId ? (
                            <Link
                              href={`/admin/inquiries/${encodeURIComponent(inv.inquiryId)}`}
                              className="inline-flex items-center gap-1 rounded-sm bg-obsidian px-2.5 py-1.5 text-xs font-medium text-ivory hover:bg-obsidian-soft"
                            >
                              Open
                              <ArrowRight className="h-3.5 w-3.5 text-gold-light" />
                            </Link>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <InvoicePreviewModal invoice={previewInvoice} onClose={() => setPreviewInvoice(null)} />
      <MoneyReceiptModal invoice={receiptInvoice} onClose={() => setReceiptInvoice(null)} />
    </>
  );
}

export default function AdminInvoicesPage() {
  return <AdminGuard>{() => <PaymentsOverview />}</AdminGuard>;
}
