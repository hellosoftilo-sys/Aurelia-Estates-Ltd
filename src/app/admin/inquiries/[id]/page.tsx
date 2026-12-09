'use client';

import { ArrowLeft, FileText, Mail, MessageCircle, Phone, Trash2, UserCheck } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { InvoiceFormModal } from '@/components/admin/InvoiceFormModal';
import { InvoicePreviewModal } from '@/components/admin/InvoicePreviewModal';
import { LeadInvoiceSection } from '@/components/admin/LeadInvoiceSection';
import { LeadProfilePanel } from '@/components/admin/LeadProfilePanel';
import { RecordPaymentModal } from '@/components/admin/RecordPaymentModal';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  createInvoice,
  deleteInquiry,
  deleteInvoice,
  getAdminInquiryById,
  getProperties,
  recordInvoicePayment,
  updateInquiryStatus,
  updateInvoice,
} from '@/lib/api';
import {
  INQUIRY_STAGE_ORDER,
  INQUIRY_STATUS_LABELS,
  LEAD_PRIORITY_LABELS,
} from '@/lib/constants';
import { buildWhatsAppUrl, formatBdtCompact } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type {
  CreateInvoicePayload,
  InquiryDetail,
  InquiryStatus,
  Invoice,
  LeadPriority,
  Property,
  RecordPaymentPayload,
  UpdateInquiryStatusPayload,
  UpdateInvoicePayload,
} from '@/types';

const PRIORITY_BADGE: Record<LeadPriority, BadgeVariant> = {
  HIGH: 'danger',
  MEDIUM: 'amber',
  LOW: 'slate',
};

function LeadWorkspace({ id, token }: { id: string; token: string }) {
  const router = useRouter();
  const [lead, setLead] = useState<InquiryDetail | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [activeTab, setActiveTab] = useState<'billing' | 'profile'>('billing');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [paymentInvoice, setPaymentInvoice] = useState<Invoice | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [detailRes, propsRes] = await Promise.all([
        getAdminInquiryById(id, token),
        getProperties({ limit: 50 }, { allowFallback: false }).catch(() => null),
      ]);
      setLead(detailRes);
      if (propsRes) setProperties(propsRes.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load client workspace.');
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const handleLeadUpdate = async (payload: UpdateInquiryStatusPayload) => {
    await updateInquiryStatus(id, payload, token);
    await loadWorkspace();
  };

  const handleStageClick = async (stage: InquiryStatus) => {
    if (!lead || lead.status === stage) return;
    setLead({ ...lead, status: stage });
    await handleLeadUpdate({ status: stage });
  };

  const handleDeleteLead = async () => {
    if (!window.confirm('Delete this lead permanently?')) return;
    await deleteInquiry(id, token);
    router.push('/admin/inquiries');
  };

  const handleCreateInvoice = async (payload: CreateInvoicePayload) => {
    await createInvoice(payload, token);
    await loadWorkspace();
  };

  const handleUpdateInvoice = async (invoiceId: string, payload: UpdateInvoicePayload) => {
    await updateInvoice(invoiceId, payload, token);
    await loadWorkspace();
  };

  const handleTakePayment = async (invoiceId: string, payload: RecordPaymentPayload) => {
    await recordInvoicePayment(invoiceId, payload, token);
    await loadWorkspace();
  };

  const handleDeleteInvoice = async (invoiceId: string) => {
    if (!window.confirm('Delete this invoice permanently?')) return;
    await deleteInvoice(invoiceId, token);
    await loadWorkspace();
  };

  if (loading) return <p className="text-sm text-stone-text">Loading client workspace...</p>;

  if (error || !lead) {
    return (
      <div className="space-y-4">
        <Link href="/admin/inquiries" className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-dark hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Clients & Leads
        </Link>
        <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error || 'Lead not found.'}
        </div>
      </div>
    );
  }

  const priority = (lead.priority || 'MEDIUM') as LeadPriority;
  const activeInvoices = lead.invoices.filter((inv) => inv.status !== 'CANCELLED');
  const totalBilled = activeInvoices.reduce((sum, inv) => sum + inv.totalBdt, 0);
  const totalPaid = activeInvoices.reduce((sum, inv) => sum + inv.paidBdt, 0);
  const balanceDue = Math.max(0, totalBilled - totalPaid);

  return (
    <>
      <div className="space-y-6 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link
              href="/admin/inquiries"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-dark hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Clients & Leads
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              <h1 className="font-editorial text-3xl text-obsidian">{lead.name}</h1>
              <Badge variant={PRIORITY_BADGE[priority]}>{LEAD_PRIORITY_LABELS[priority]}</Badge>
              <Badge variant="slate">{lead.source || 'Website'}</Badge>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-stone-text">
              <span className="inline-flex items-center gap-1 text-obsidian">
                <Phone className="h-3.5 w-3.5 text-gold-dark" /> {lead.phone}
              </span>
              {lead.email ? (
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5 text-gold-dark" /> {lead.email}
                </span>
              ) : null}
              <span className="font-medium text-obsidian">
                {lead.property?.title || lead.preferredProperty || 'General Portfolio Consultation'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`tel:${lead.phone}`}
              className="inline-flex items-center gap-1.5 rounded-sm border border-stone-border bg-white px-3 py-2 text-xs font-medium text-obsidian hover:border-gold"
            >
              <Phone className="h-3.5 w-3.5" /> Call
            </a>
            <a
              href={buildWhatsAppUrl(lead.phone)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-sm border border-emerald-700/30 bg-emerald-950/5 px-3 py-2 text-xs font-medium text-emerald-800 hover:bg-emerald-950/10"
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </a>
            <Button type="button" variant="ghost" size="sm" className="text-red-700 hover:bg-red-50" onClick={handleDeleteLead}>
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
          </div>
        </div>

        <div className="rounded-sm border border-stone-border bg-white p-3">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-text">
            Pipeline Stage (Click to Move)
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {INQUIRY_STAGE_ORDER.map((stage, idx) => {
              const currentIdx = INQUIRY_STAGE_ORDER.indexOf(lead.status);
              const isActive = lead.status === stage;
              const isPast = idx < currentIdx;
              return (
                <button
                  key={stage}
                  type="button"
                  onClick={() => handleStageClick(stage)}
                  className={cn(
                    'rounded-sm border px-3 py-2 text-center text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer',
                    isActive
                      ? 'border-obsidian bg-obsidian text-ivory'
                      : isPast
                        ? 'border-emerald-700/30 bg-emerald-950/10 text-emerald-800 hover:border-obsidian'
                        : 'border-stone-border bg-ivory text-stone-text hover:border-gold hover:text-obsidian',
                  )}
                >
                  {idx + 1}. {INQUIRY_STATUS_LABELS[stage]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <div className="rounded-sm border border-stone-border bg-white p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-text">Deal Budget</p>
            <p className="mt-1 font-editorial text-xl text-obsidian">{formatBdtCompact(lead.budgetBdt)}</p>
          </div>
          <div className="rounded-sm border border-stone-border bg-white p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-text">Total Billed</p>
            <p className="mt-1 font-editorial text-xl text-obsidian">{formatBdtCompact(totalBilled)}</p>
          </div>
          <div className="rounded-sm border border-stone-border bg-white p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-text">Collected Paid</p>
            <p className="mt-1 font-editorial text-xl text-emerald-800">{formatBdtCompact(totalPaid)}</p>
          </div>
          <div className="rounded-sm border border-stone-border bg-white p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-text">Balance Due</p>
            <p className="mt-1 font-editorial text-xl text-gold-dark">{formatBdtCompact(balanceDue)}</p>
          </div>
        </div>

        <div className="flex gap-2 border-b border-stone-border">
          <button
            type="button"
            onClick={() => setActiveTab('billing')}
            className={cn(
              'inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer',
              activeTab === 'billing' ? 'border-obsidian text-obsidian' : 'border-transparent text-stone-text hover:text-obsidian',
            )}
          >
            <FileText className="h-3.5 w-3.5" />
            Invoices & Payments ({lead.invoices.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={cn(
              'inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer',
              activeTab === 'profile' ? 'border-obsidian text-obsidian' : 'border-transparent text-stone-text hover:text-obsidian',
            )}
          >
            <UserCheck className="h-3.5 w-3.5" />
            Lead Profile & Notes
          </button>
        </div>

        {activeTab === 'billing' ? (
          <LeadInvoiceSection
            lead={lead}
            onCreateInvoice={() => {
              setEditingInvoice(null);
              setInvoiceModalOpen(true);
            }}
            onTakePayment={(inv) => setPaymentInvoice(inv)}
            onPreviewPdf={(inv) => setPreviewInvoice(inv)}
            onEditInvoice={(inv) => {
              setEditingInvoice(inv);
              setInvoiceModalOpen(true);
            }}
            onDeleteInvoice={handleDeleteInvoice}
          />
        ) : (
          <LeadProfilePanel lead={lead} properties={properties} onSave={handleLeadUpdate} />
        )}

        <InvoiceFormModal
          isOpen={invoiceModalOpen}
          invoice={editingInvoice}
          leads={[lead]}
          properties={properties}
          preselectedLeadId={lead.id}
          onClose={() => {
            setInvoiceModalOpen(false);
            setEditingInvoice(null);
          }}
          onCreate={handleCreateInvoice}
          onUpdate={handleUpdateInvoice}
        />

        <RecordPaymentModal
          invoice={paymentInvoice}
          onClose={() => setPaymentInvoice(null)}
          onSubmit={handleTakePayment}
        />
      </div>

      <InvoicePreviewModal invoice={previewInvoice} onClose={() => setPreviewInvoice(null)} />
    </>
  );
}

export default function AdminLeadDetailPage() {
  const params = useParams<{ id: string }>();
  const leadId = params?.id;

  return (
    <AdminGuard>
      {({ token }) => (leadId ? <LeadWorkspace id={leadId} token={token} /> : null)}
    </AdminGuard>
  );
}
