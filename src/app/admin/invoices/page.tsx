'use client';

import {
  AlertCircle,
  ArrowUpRight,
  Banknote,
  CheckCircle2,
  Download,
  Edit3,
  FileText,
  Plus,
  Printer,
  Search,
  Trash2,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { InvoiceFormModal } from '@/components/admin/InvoiceFormModal';
import { InvoicePreviewModal } from '@/components/admin/InvoicePreviewModal';
import { RecordPaymentModal } from '@/components/admin/RecordPaymentModal';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  createInvoice,
  deleteInvoice,
  getAdminInquiries,
  getAdminInvoices,
  getProperties,
  recordInvoicePayment,
  updateInvoice,
} from '@/lib/api';
import { INVOICE_STATUS_LABELS, INVOICE_STATUS_ORDER } from '@/lib/constants';
import { downloadCsv } from '@/lib/csv';
import { formatBdt, formatBdtCompact, formatDate } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type {
  CreateInvoicePayload,
  Inquiry,
  Invoice,
  InvoiceStatus,
  InvoiceSummary,
  Property,
  RecordPaymentPayload,
  UpdateInvoicePayload,
} from '@/types';

const STATUS_BADGE: Record<InvoiceStatus, BadgeVariant> = {
  DRAFT: 'slate',
  SENT: 'gold',
  PARTIAL: 'amber',
  PAID: 'emerald',
  OVERDUE: 'danger',
  CANCELLED: 'slate',
};

const EMPTY_SUMMARY: InvoiceSummary = {
  totalInvoices: 0,
  totalBilledBdt: 0,
  totalCollectedBdt: 0,
  totalPendingBdt: 0,
  paidCount: 0,
  overdueCount: 0,
};

function InvoicesManager({ token }: { token: string }) {
  const searchParams = useSearchParams();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [summary, setSummary] = useState<InvoiceSummary>(EMPTY_SUMMARY);
  const [leads, setLeads] = useState<Inquiry[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [statusFilter, setStatusFilter] = useState<'' | InvoiceStatus>('');
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [preselectedLeadId, setPreselectedLeadId] = useState<string | null>(null);
  const [paymentInvoice, setPaymentInvoice] = useState<Invoice | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const hasLoadedRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const leadId = searchParams.get('leadId');
    const isNew = searchParams.get('new') === '1';
    if (leadId) {
      setEditingInvoice(null);
      setPreselectedLeadId(leadId);
      setFormOpen(true);
    } else if (isNew) {
      setEditingInvoice(null);
      setPreselectedLeadId(null);
      setFormOpen(true);
    }
  }, [searchParams]);

  const loadAll = useCallback(async () => {
    if (!hasLoadedRef.current) setLoading(true);
    else setRefreshing(true);
    setError(null);
    try {
      const [invRes, leadRes, propRes] = await Promise.all([
        getAdminInvoices(token, {
          limit: 100,
          status: statusFilter || undefined,
          search: search.trim() || undefined,
        }),
        getAdminInquiries(token, { limit: 100 }).catch(() => null),
        getProperties({ limit: 50 }, { allowFallback: false }).catch(() => null),
      ]);
      setInvoices(invRes.items);
      setSummary(invRes.summary);
      if (leadRes) setLeads(leadRes.items);
      if (propRes) setProperties(propRes.items);
      hasLoadedRef.current = true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load invoices.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, statusFilter, search]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreate = async (payload: CreateInvoicePayload) => {
    await createInvoice(payload, token);
    await loadAll();
  };

  const handleUpdate = async (id: string, payload: UpdateInvoicePayload) => {
    await updateInvoice(id, payload, token);
    await loadAll();
  };

  const handlePayment = async (id: string, payload: RecordPaymentPayload) => {
    await recordInvoicePayment(id, payload, token);
    await loadAll();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this invoice permanently?')) return;
    await deleteInvoice(id, token);
    await loadAll();
  };

  const handleExportCsv = () => {
    downloadCsv(
      'aurelia-invoices.csv',
      [
        'Invoice #', 'Client Name', 'Phone', 'Project', 'Unit',
        'Issue Date', 'Due Date', 'Total (BDT)', 'Paid (BDT)', 'Balance (BDT)', 'Status', 'Payment Ref',
      ],
      invoices.map((inv) => [
        inv.invoiceNumber, inv.clientName, inv.clientPhone, inv.projectTitle, inv.unitCode,
        inv.issueDate.slice(0, 10), inv.dueDate.slice(0, 10),
        inv.totalBdt, inv.paidBdt, Math.max(0, inv.totalBdt - inv.paidBdt),
        INVOICE_STATUS_LABELS[inv.status], inv.paymentRef,
      ]),
    );
  };

  return (
    <>
      <div className="space-y-6 print:hidden">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
              Billing & Collections Ledger
            </p>
            <h1 className="mt-1 font-editorial text-3xl text-obsidian">
              All Client Invoices ({summary.totalInvoices})
            </h1>
            <p className="mt-1 text-xs text-stone-text">
              Company-wide payment ledger — click any client name to open their full CRM & billing workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditingInvoice(null);
                setPreselectedLeadId(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              Create Invoice
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={handleExportCsv} disabled={invoices.length === 0}>
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-sm border border-stone-border bg-white p-5">
            <FileText className="h-5 w-5 text-gold-dark" />
            <p className="mt-3 font-editorial text-2xl text-obsidian">{formatBdtCompact(summary.totalBilledBdt)}</p>
            <p className="mt-1 text-xs uppercase tracking-wider text-stone-text">Total Billed</p>
          </div>
          <div className="rounded-sm border border-stone-border bg-white p-5">
            <CheckCircle2 className="h-5 w-5 text-emerald-700" />
            <p className="mt-3 font-editorial text-2xl text-obsidian">{formatBdtCompact(summary.totalCollectedBdt)}</p>
            <p className="mt-1 text-xs uppercase tracking-wider text-stone-text">Collected Revenue ({summary.paidCount} paid)</p>
          </div>
          <div className="rounded-sm border border-stone-border bg-white p-5">
            <Wallet className="h-5 w-5 text-amber-700" />
            <p className="mt-3 font-editorial text-2xl text-obsidian">{formatBdtCompact(summary.totalPendingBdt)}</p>
            <p className="mt-1 text-xs uppercase tracking-wider text-stone-text">Pending Receivables</p>
          </div>
          <div className="rounded-sm border border-stone-border bg-white p-5">
            <AlertCircle className="h-5 w-5 text-red-700" />
            <p className="mt-3 font-editorial text-2xl text-obsidian">{summary.overdueCount}</p>
            <p className="mt-1 text-xs uppercase tracking-wider text-stone-text">Overdue Invoices</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-stone-border bg-white p-3.5">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-text" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoice #, client name, project, or unit..."
              className="w-full rounded-sm border border-stone-border bg-ivory py-2 pr-3 pl-9 text-xs text-obsidian focus:border-gold focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setStatusFilter('')}
              className={cn(
                'rounded-sm border px-3 py-1.5 text-xs font-medium uppercase tracking-wider cursor-pointer',
                statusFilter === '' ? 'border-obsidian bg-obsidian text-ivory' : 'border-stone-border bg-ivory text-stone-text hover:text-obsidian',
              )}
            >
              All
            </button>
            {INVOICE_STATUS_ORDER.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={cn(
                  'rounded-sm border px-3 py-1.5 text-xs font-medium uppercase tracking-wider cursor-pointer',
                  statusFilter === st ? 'border-obsidian bg-obsidian text-ivory' : 'border-stone-border bg-ivory text-stone-text hover:text-obsidian',
                )}
              >
                {INVOICE_STATUS_LABELS[st]}
              </button>
            ))}
          </div>
        </div>

        {error ? <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

        {loading ? (
          <p className="text-sm text-stone-text">Loading invoices...</p>
        ) : invoices.length === 0 ? (
          <EmptyState
            title="No Invoices Found"
            description="Create your first booking, down payment, or installment invoice from any CRM lead."
          />
        ) : (
          <div className={cn('overflow-x-auto rounded-sm border border-stone-border bg-white transition-opacity', refreshing ? 'opacity-65' : 'opacity-100')}>
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="border-b border-stone-border bg-ivory-muted text-[11px] font-semibold uppercase tracking-[0.15em] text-stone-text">
                <tr>
                  <th className="px-4 py-3.5">Invoice #</th>
                  <th className="px-4 py-3.5">Client & Project</th>
                  <th className="px-4 py-3.5">Due Date</th>
                  <th className="px-4 py-3.5">Total BDT</th>
                  <th className="px-4 py-3.5">Paid / Balance</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-border">
                {invoices.map((inv) => {
                  const balance = Math.max(0, inv.totalBdt - inv.paidBdt);
                  return (
                    <tr key={inv.id} className="hover:bg-ivory/50">
                      <td className="px-4 py-3.5 font-medium text-obsidian">{inv.invoiceNumber}</td>
                      <td className="px-4 py-3.5">
                        {inv.inquiryId ? (
                          <Link
                            href={`/admin/inquiries/${encodeURIComponent(inv.inquiryId)}`}
                            className="inline-flex items-center gap-1 font-medium text-obsidian hover:text-gold-dark hover:underline"
                          >
                            {inv.clientName}
                            <ArrowUpRight className="h-3 w-3 text-gold-dark" />
                          </Link>
                        ) : (
                          <p className="font-medium text-obsidian">{inv.clientName}</p>
                        )}
                        <p className="text-xs text-stone-text">
                          {inv.projectTitle}{inv.unitCode ? ` • ${inv.unitCode}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-stone-text">{formatDate(inv.dueDate)}</td>
                      <td className="px-4 py-3.5 font-semibold text-obsidian">{formatBdt(inv.totalBdt)}</td>
                      <td className="px-4 py-3.5 text-xs">
                        <p className="font-medium text-emerald-800">Paid: {formatBdt(inv.paidBdt)}</p>
                        <p className="text-stone-text">Due: {formatBdt(balance)}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={STATUS_BADGE[inv.status]}>{INVOICE_STATUS_LABELS[inv.status]}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button type="button" variant="outline" size="sm" onClick={() => setPreviewInvoice(inv)}>
                            <Printer className="h-3.5 w-3.5" />
                            PDF
                          </Button>
                          {balance > 0 ? (
                            <Button type="button" size="sm" onClick={() => setPaymentInvoice(inv)}>
                              <Banknote className="h-3.5 w-3.5" />
                              Pay
                            </Button>
                          ) : null}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setEditingInvoice(inv);
                              setFormOpen(true);
                            }}
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-red-700 hover:bg-red-50"
                            onClick={() => handleDelete(inv.id)}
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
        )}

        <InvoiceFormModal
          isOpen={formOpen}
          invoice={editingInvoice}
          leads={leads}
          properties={properties}
          preselectedLeadId={preselectedLeadId}
          onClose={() => {
            setFormOpen(false);
            setEditingInvoice(null);
            setPreselectedLeadId(null);
          }}
          onCreate={handleCreate}
          onUpdate={handleUpdate}
        />

        <RecordPaymentModal
          invoice={paymentInvoice}
          onClose={() => setPaymentInvoice(null)}
          onSubmit={handlePayment}
        />
      </div>

      <InvoicePreviewModal invoice={previewInvoice} onClose={() => setPreviewInvoice(null)} />
    </>
  );
}

export default function AdminInvoicesPage() {
  return (
    <AdminGuard>
      {({ token }) => (
        <Suspense fallback={<p className="text-sm text-stone-text">Loading invoices...</p>}>
          <InvoicesManager token={token} />
        </Suspense>
      )}
    </AdminGuard>
  );
}
