'use client';

import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import {
  INVOICE_LINE_PRESETS,
  INVOICE_PAYMENT_METHODS,
  INVOICE_STATUS_LABELS,
  INVOICE_STATUS_ORDER,
} from '@/lib/constants';
import { formatBdt } from '@/lib/formatters';
import type {
  CreateInvoiceLineItemPayload,
  CreateInvoicePayload,
  Inquiry,
  Invoice,
  InvoiceStatus,
  Property,
  UpdateInvoicePayload,
} from '@/types';

interface InvoiceFormModalProps {
  isOpen: boolean;
  invoice: Invoice | null;
  leads: Inquiry[];
  properties: Property[];
  preselectedLeadId?: string | null;
  onClose: () => void;
  onCreate: (payload: CreateInvoicePayload) => Promise<void>;
  onUpdate: (id: string, payload: UpdateInvoicePayload) => Promise<void>;
}

const INPUT_CLASS =
  'w-full rounded-sm border border-stone-border bg-white px-3 py-2 text-sm text-obsidian focus:border-gold focus:outline-none';
const LABEL_CLASS =
  'mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-text';

function defaultDueDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().slice(0, 10);
}

export function InvoiceFormModal({
  isOpen,
  invoice,
  leads,
  properties,
  preselectedLeadId,
  onClose,
  onCreate,
  onUpdate,
}: InvoiceFormModalProps) {
  const [inquiryId, setInquiryId] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [unitCode, setUnitCode] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [items, setItems] = useState<CreateInvoiceLineItemPayload[]>([
    { description: 'Token / Unit Booking Money', quantity: 1, unitPrice: 2500000 },
  ]);
  const [discountBdt, setDiscountBdt] = useState('0');
  const [taxPercent, setTaxPercent] = useState('0');
  const [paidBdt, setPaidBdt] = useState('0');
  const [status, setStatus] = useState<InvoiceStatus>('SENT');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applyLeadToForm = (lead: Inquiry) => {
    setInquiryId(lead.id);
    setClientName(lead.name);
    setClientPhone(lead.phone);
    setClientEmail(lead.email ?? '');
    setPropertyId(lead.propertyId ?? '');
    setProjectTitle(lead.property?.title || lead.preferredProperty || 'Aurelia Estates Project');
    setUnitCode(lead.unitInterest ? lead.unitInterest.split('•')[0].trim() : '');
  };

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (invoice) {
      setInquiryId(invoice.inquiryId ?? '');
      setPropertyId(invoice.propertyId ?? '');
      setClientName(invoice.clientName);
      setClientPhone(invoice.clientPhone);
      setClientEmail(invoice.clientEmail ?? '');
      setClientAddress(invoice.clientAddress ?? '');
      setProjectTitle(invoice.projectTitle);
      setUnitCode(invoice.unitCode ?? '');
      setIssueDate(invoice.issueDate.slice(0, 10));
      setDueDate(invoice.dueDate.slice(0, 10));
      setItems(
        invoice.items.length > 0
          ? invoice.items.map((it) => ({
              description: it.description,
              quantity: it.quantity,
              unitPrice: it.unitPrice,
            }))
          : [{ description: 'Milestone Payment', quantity: 1, unitPrice: 1000000 }],
      );
      setDiscountBdt(String(invoice.discountBdt));
      setTaxPercent(String(invoice.taxPercent));
      setPaidBdt(String(invoice.paidBdt));
      setStatus(invoice.status);
      setPaymentMethod(invoice.paymentMethod ?? '');
      setNotes(invoice.notes ?? '');
      return;
    }

    setInquiryId('');
    setPropertyId('');
    setClientName('');
    setClientPhone('');
    setClientEmail('');
    setClientAddress('');
    setProjectTitle(properties[0]?.title ?? 'Aurelia Estates Project');
    setUnitCode('');
    setIssueDate(new Date().toISOString().slice(0, 10));
    setDueDate(defaultDueDate());
    setItems([{ description: 'Token / Unit Booking Money', quantity: 1, unitPrice: 2500000 }]);
    setDiscountBdt('0');
    setTaxPercent('0');
    setPaidBdt('0');
    setStatus('SENT');
    setPaymentMethod('');
    setNotes('');

    if (preselectedLeadId) {
      const match = leads.find((l) => l.id === preselectedLeadId);
      if (match) applyLeadToForm(match);
    }
  }, [isOpen, invoice, preselectedLeadId, leads, properties]);

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (sum, it) => sum + Math.round((Number(it.quantity) || 0) * (Number(it.unitPrice) || 0)),
      0,
    );
    const disc = Math.max(0, Math.min(Number(discountBdt) || 0, subtotal));
    const taxable = Math.max(0, subtotal - disc);
    const tax = Math.round((taxable * Math.max(0, Number(taxPercent) || 0)) / 100);
    const total = taxable + tax;
    const paid = Math.max(0, Number(paidBdt) || 0);
    return { subtotal, disc, tax, total, balance: Math.max(0, total - paid) };
  }, [items, discountBdt, taxPercent, paidBdt]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload: CreateInvoicePayload = {
      inquiryId: inquiryId || undefined,
      propertyId: propertyId || undefined,
      clientName,
      clientPhone,
      clientEmail: clientEmail.trim() || undefined,
      clientAddress: clientAddress.trim() || undefined,
      projectTitle,
      unitCode: unitCode.trim() || undefined,
      issueDate: issueDate || undefined,
      dueDate,
      items: items.map((it) => ({
        description: it.description,
        quantity: Number(it.quantity) || 1,
        unitPrice: Number(it.unitPrice) || 0,
      })),
      discountBdt: Number(discountBdt) || 0,
      taxPercent: Number(taxPercent) || 0,
      paidBdt: Number(paidBdt) || 0,
      status,
      paymentMethod: paymentMethod || undefined,
      notes: notes.trim() || undefined,
    };
    try {
      if (invoice) await onUpdate(invoice.id, payload);
      else await onCreate(payload);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save invoice.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={invoice ? `Edit ${invoice.invoiceNumber}` : 'Create Client Invoice'}
      maxWidthClass="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
        {!invoice && leads.length > 0 ? (
          <div className="rounded-sm border border-gold/30 bg-gold/5 p-3">
            <label className={LABEL_CLASS}>Auto-Fill From CRM Lead (Optional)</label>
            <select
              value={inquiryId}
              onChange={(e) => {
                const selected = leads.find((l) => l.id === e.target.value);
                if (selected) applyLeadToForm(selected);
                else setInquiryId('');
              }}
              className={INPUT_CLASS}
            >
              <option value="">-- Select a CRM Lead to Auto-Fill --</option>
              {leads.map((lead) => (
                <option key={lead.id} value={lead.id}>
                  {lead.name} ({lead.phone}) — {lead.property?.title || lead.preferredProperty || 'Consultation'}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={LABEL_CLASS}>Client Name *</label>
            <input required value={clientName} onChange={(e) => setClientName(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Client Phone *</label>
            <input required value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Client Email</label>
            <input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={LABEL_CLASS}>Project *</label>
            <select
              value={propertyId}
              onChange={(e) => {
                setPropertyId(e.target.value);
                const match = properties.find((p) => p.id === e.target.value);
                if (match) setProjectTitle(match.title);
              }}
              className={INPUT_CLASS}
            >
              <option value="">Custom Project Title</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Project Title *</label>
            <input required value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Unit / Plot Code</label>
            <input value={unitCode} onChange={(e) => setUnitCode(e.target.value)} placeholder="e.g. 12A" className={INPUT_CLASS} />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={LABEL_CLASS}>Client Billing Address</label>
            <input value={clientAddress} onChange={(e) => setClientAddress(e.target.value)} placeholder="Gulshan-2, Dhaka" className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Issue Date</label>
            <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Due Date *</label>
            <input required type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div className="rounded-sm border border-stone-border bg-white p-3.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-obsidian">Line Items (BDT)</span>
            <div className="flex flex-wrap gap-1.5">
              {INVOICE_LINE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    setItems((prev) => [
                      ...prev,
                      { description: preset.description, quantity: 1, unitPrice: preset.unitPrice },
                    ])
                  }
                  className="rounded-sm border border-stone-border bg-ivory px-2 py-1 text-[10px] font-medium text-obsidian hover:border-gold cursor-pointer"
                >
                  + {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {items.map((item, idx) => (
              <div key={idx} className="grid gap-2 sm:grid-cols-12">
                <input
                  required
                  value={item.description}
                  onChange={(e) =>
                    setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, description: e.target.value } : r)))
                  }
                  placeholder="Installment or fee description"
                  className={cnInput('sm:col-span-6')}
                />
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={item.quantity}
                  onChange={(e) =>
                    setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, quantity: Number(e.target.value) } : r)))
                  }
                  className={cnInput('sm:col-span-2')}
                />
                <input
                  required
                  type="number"
                  min="0"
                  value={item.unitPrice}
                  onChange={(e) =>
                    setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, unitPrice: Number(e.target.value) } : r)))
                  }
                  className={cnInput('sm:col-span-3')}
                />
                <button
                  type="button"
                  disabled={items.length <= 1}
                  onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                  className="flex items-center justify-center rounded-sm border border-stone-border text-red-700 hover:bg-red-50 disabled:opacity-40 sm:col-span-1 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setItems((prev) => [...prev, { description: '', quantity: 1, unitPrice: 0 }])}
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-gold-dark hover:underline cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Blank Line Item
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <div>
            <label className={LABEL_CLASS}>Discount (BDT)</label>
            <input type="number" min={0} value={discountBdt} onChange={(e) => setDiscountBdt(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Tax / VAT (%)</label>
            <input type="number" min={0} step="0.5" value={taxPercent} onChange={(e) => setTaxPercent(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Paid (BDT)</label>
            <input type="number" min={0} value={paidBdt} onChange={(e) => setPaidBdt(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as InvoiceStatus)} className={INPUT_CLASS}>
              {INVOICE_STATUS_ORDER.map((st) => (
                <option key={st} value={st}>{INVOICE_STATUS_LABELS[st]}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Payment Method</label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className={INPUT_CLASS}>
              <option value="">Not Paid Yet</option>
              {INVOICE_PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Invoice Notes</label>
            <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Payment instructions or milestone ref..." className={INPUT_CLASS} />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-stone-border bg-obsidian px-4 py-3 text-xs text-ivory">
          <span>Subtotal: <strong>{formatBdt(totals.subtotal)}</strong></span>
          <span>Tax: <strong>{formatBdt(totals.tax)}</strong></span>
          <span>Grand Total: <strong className="text-gold-light">{formatBdt(totals.total)}</strong></span>
          <span>Balance Due: <strong className="text-emerald-300">{formatBdt(totals.balance)}</strong></span>
        </div>

        {error ? <p className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p> : null}

        <div className="flex justify-end gap-2 border-t border-stone-border pt-3">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" size="sm" disabled={saving}>
            {saving ? 'Saving...' : invoice ? 'Save Invoice' : 'Issue Invoice'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function cnInput(extra: string): string {
  return `${INPUT_CLASS} ${extra}`;
}
