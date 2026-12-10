'use client';

import { ArrowLeft, Award, Building2, FileText, MessageCircle, Phone, Trash2, User } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { AllotmentLetterModal } from '@/components/admin/AllotmentLetterModal';
import { InvoiceFormModal } from '@/components/admin/InvoiceFormModal';
import { InvoicePreviewModal } from '@/components/admin/InvoicePreviewModal';
import { LeadInvoiceSection } from '@/components/admin/LeadInvoiceSection';
import { LeadProfilePanel } from '@/components/admin/LeadProfilePanel';
import { LeadScheduleCard } from '@/components/admin/LeadScheduleCard';
import { MoneyReceiptModal } from '@/components/admin/MoneyReceiptModal';
import { RecordPaymentModal } from '@/components/admin/RecordPaymentModal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { INQUIRY_STAGE_ORDER, INQUIRY_STATUS_LABELS } from '@/lib/constants';
import { buildWhatsAppUrl, formatBdtCompact } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import {
  deleteInquiry,
  getAdminInquiryById,
  updateInquiryStatus,
} from '@/services/inquiries/inquiries.service';
import {
  createInvoice,
  deleteInvoice,
  recordInvoicePayment,
  updateInvoice,
} from '@/services/invoices/invoices.service';
import { getProperties } from '@/services/properties/properties.service';
import type {
  CreateInvoicePayload,
  InquiryDetail,
  InquiryStatus,
  Invoice,
  Property,
  RecordPaymentPayload,
  UpdateInquiryStatusPayload,
  UpdateInvoicePayload,
} from '@/types';

function CustomerWorkspace({ id }: { id: string }) {
  const router = useRouter();
  const [lead, setLead] = useState<InquiryDetail | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [activeTab, setActiveTab] = useState<'billing' | 'profile'>('billing');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [paymentInvoice, setPaymentInvoice] = useState<Invoice | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [receiptInvoice, setReceiptInvoice] = useState<Invoice | null>(null);
  const [allotmentOpen, setAllotmentOpen] = useState(false);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [detailRes, propsRes] = await Promise.all([
        getAdminInquiryById(id),
        getProperties({ limit: 50 }, { allowFallback: false }).catch(() => null),
      ]);
      setLead(detailRes);
      if (propsRes) setProperties(propsRes.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load customer details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const handleLeadUpdate = async (payload: UpdateInquiryStatusPayload) => {
    await updateInquiryStatus(id, payload);
    await loadWorkspace();
  };

  const handleStageClick = async (stage: InquiryStatus) => {
    if (!lead || lead.status === stage) return;
    setLead({ ...lead, status: stage });
    await handleLeadUpdate({ status: stage });
  };

  const handleDeleteLead = async () => {
    if (!window.confirm('Delete this customer record permanently?')) return;
    await deleteInquiry(id);
    router.push('/admin/inquiries');
  };

  const handleCreateInvoice = async (payload: CreateInvoicePayload) => {
    await createInvoice(payload);
    await loadWorkspace();
  };

  const handleUpdateInvoice = async (invoiceId: string, payload: UpdateInvoicePayload) => {
    await updateInvoice(invoiceId, payload);
    await loadWorkspace();
  };

  const handleTakePayment = async (invoiceId: string, payload: RecordPaymentPayload) => {
    await recordInvoicePayment(invoiceId, payload);
    await loadWorkspace();
  };

  const handleDeleteInvoice = async (invoiceId: string) => {
    if (!window.confirm('Delete this bill permanently?')) return;
    await deleteInvoice(invoiceId);
    await loadWorkspace();
  };

  if (loading) return <p className="text-sm text-stone-text">Loading customer workspace...</p>;

  if (error || !lead) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/inquiries"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-dark hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Bookings & Leads
        </Link>
        <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error || 'Customer not found.'}
        </div>
      </div>
    );
  }

  const activeInvoices = lead.invoices.filter((inv) => inv.status !== 'CANCELLED');
  const totalPayable = activeInvoices.reduce((sum, inv) => sum + inv.totalBdt, 0);
  const totalPaid = activeInvoices.reduce((sum, inv) => sum + inv.paidBdt, 0);
  const balanceDue = Math.max(0, totalPayable - totalPaid);
  const unit = lead.allocatedUnit;
  const canGenerateAllotment =
    lead.status === 'BOOKED' || lead.status === 'CLOSED' || totalPaid > 0 || Boolean(unit);

  return (
    <>
      <div className="space-y-6 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link
              href="/admin/inquiries"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-dark hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Bookings & Leads
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              <h1 className="font-editorial text-3xl text-obsidian">{lead.name}</h1>
              {unit ? (
                <Badge variant={unit.status === 'SOLD' ? 'emerald' : unit.status === 'RESERVED' ? 'gold' : 'slate'}>
                  <Building2 className="mr-1 h-3 w-3" />
                  Unit {unit.unitCode}: {unit.status}
                </Badge>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-stone-text">
              {lead.phone} • {lead.property?.title || lead.preferredProperty || 'General Inquiry'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canGenerateAllotment ? (
              <Button type="button" variant="outline" size="sm" onClick={() => setAllotmentOpen(true)}>
                <Award className="h-3.5 w-3.5 text-gold-dark" /> Allotment Letter PDF
              </Button>
            ) : null}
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

        <LeadScheduleCard lead={lead} onSave={handleLeadUpdate} />

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-sm border border-stone-border bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-text">Total Payable</p>
            <p className="mt-1.5 font-editorial text-2xl text-obsidian">{formatBdtCompact(totalPayable)}</p>
          </div>
          <div className="rounded-sm border border-stone-border bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-text">Total Paid</p>
            <p className="mt-1.5 font-editorial text-2xl text-emerald-800">{formatBdtCompact(totalPaid)}</p>
          </div>
          <div className="rounded-sm border border-stone-border bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-text">Balance Due</p>
            <p className="mt-1.5 font-editorial text-2xl text-gold-dark">{formatBdtCompact(balanceDue)}</p>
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
            Booking & Payments ({lead.invoices.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={cn(
              'inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer',
              activeTab === 'profile' ? 'border-obsidian text-obsidian' : 'border-transparent text-stone-text hover:text-obsidian',
            )}
          >
            <User className="h-3.5 w-3.5" />
            Customer Info & Notes
          </button>
        </div>

        {activeTab === 'billing' ? (
          <LeadInvoiceSection
            lead={lead}
            onCreateInvoice={() => setInvoiceModalOpen(true)}
            onTakePayment={(inv) => setPaymentInvoice(inv)}
            onPreviewPdf={(inv) => setPreviewInvoice(inv)}
            onPreviewReceipt={(inv) => setReceiptInvoice(inv)}
            onDeleteInvoice={handleDeleteInvoice}
          />
        ) : (
          <LeadProfilePanel lead={lead} properties={properties} onSave={handleLeadUpdate} />
        )}

        <InvoiceFormModal
          isOpen={invoiceModalOpen}
          invoice={null}
          leads={[lead]}
          properties={properties}
          preselectedLeadId={lead.id}
          onClose={() => setInvoiceModalOpen(false)}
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
      <MoneyReceiptModal invoice={receiptInvoice} onClose={() => setReceiptInvoice(null)} />
      <AllotmentLetterModal lead={lead} isOpen={allotmentOpen} onClose={() => setAllotmentOpen(false)} />
    </>
  );
}

export default function AdminLeadDetailPage() {
  const params = useParams<{ id: string }>();
  const leadId = params?.id;

  return (
    <AdminGuard>
      {() => (leadId ? <CustomerWorkspace id={leadId} /> : null)}
    </AdminGuard>
  );
}
