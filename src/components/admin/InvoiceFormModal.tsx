'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { INVOICE_PAYMENT_METHODS } from '@/lib/constants';
import { formatBdtCompact } from '@/lib/formatters';
import { getPropertyUnits } from '@/services/properties/units-progress.service';
import type {
  CreateInvoicePayload,
  Inquiry,
  Invoice,
  Property,
  PropertyUnit,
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
  const [propertyId, setPropertyId] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [unitCode, setUnitCode] = useState('');
  const [description, setDescription] = useState('Booking Money');
  const [totalAmount, setTotalAmount] = useState('2500000');
  const [paidNow, setPaidNow] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState(INVOICE_PAYMENT_METHODS[0]);
  const [markUnitSold, setMarkUnitSold] = useState(false);
  const [projectUnits, setProjectUnits] = useState<PropertyUnit[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeLead = useMemo(() => {
    const id = invoice?.inquiryId || preselectedLeadId;
    return leads.find((l) => l.id === id) ?? leads[0] ?? null;
  }, [leads, invoice, preselectedLeadId]);

  useEffect(() => {
    if (!isOpen || !propertyId) {
      setProjectUnits([]);
      return;
    }
    let active = true;
    getPropertyUnits(propertyId)
      .then((res) => {
        if (active) setProjectUnits(res.units);
      })
      .catch(() => {
        if (active) setProjectUnits([]);
      });
    return () => {
      active = false;
    };
  }, [isOpen, propertyId]);

  const selectedUnit = useMemo(
    () =>
      projectUnits.find(
        (u) => u.unitCode.toLowerCase() === unitCode.trim().toLowerCase(),
      ) ?? null,
    [projectUnits, unitCode],
  );

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setMarkUnitSold(false);
    if (invoice) {
      setPropertyId(invoice.propertyId ?? '');
      setProjectTitle(invoice.projectTitle);
      setUnitCode(invoice.unitCode ?? '');
      setDescription(invoice.items[0]?.description || 'Unit Booking / Installment');
      setTotalAmount(String(invoice.totalBdt));
      setPaidNow(String(invoice.paidBdt));
      setPaymentMethod(invoice.paymentMethod || INVOICE_PAYMENT_METHODS[0]);
      return;
    }

    const defaultPropId = activeLead?.propertyId || properties[0]?.id || '';
    const defaultPropTitle =
      activeLead?.property?.title ||
      activeLead?.preferredProperty ||
      properties.find((p) => p.id === defaultPropId)?.title ||
      'Aurelia Estates Project';
    const defaultUnit = activeLead?.unitInterest?.split('•')[0]?.trim() || '';

    setPropertyId(defaultPropId);
    setProjectTitle(defaultPropTitle);
    setUnitCode(defaultUnit);
    setDescription(defaultUnit ? `Booking Money — Unit ${defaultUnit}` : 'Booking Money');
    setTotalAmount('2500000');
    setPaidNow('0');
    setPaymentMethod(INVOICE_PAYMENT_METHODS[0]);
  }, [isOpen, invoice, activeLead, properties]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLead) return;
    setSaving(true);
    setError(null);

    const amount = Math.max(0, Number(totalAmount) || 0);
    const paid = Math.max(0, Number(paidNow) || 0);
    const payload: CreateInvoicePayload = {
      inquiryId: activeLead.id,
      propertyId: propertyId || undefined,
      clientName: activeLead.name,
      clientPhone: activeLead.phone,
      clientEmail: activeLead.email || undefined,
      projectTitle: projectTitle || 'Aurelia Estates Project',
      unitCode: unitCode.trim() || undefined,
      issueDate: invoice ? invoice.issueDate.slice(0, 10) : new Date().toISOString().slice(0, 10),
      dueDate: invoice ? invoice.dueDate.slice(0, 10) : defaultDueDate(),
      items: [{ description: description.trim() || 'Booking Payment', quantity: 1, unitPrice: amount }],
      discountBdt: 0,
      taxPercent: 0,
      paidBdt: paid,
      paymentMethod: paid > 0 ? paymentMethod : undefined,
      markUnitSold,
    };

    try {
      if (invoice) await onUpdate(invoice.id, payload);
      else await onCreate(payload);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save booking bill.');
    } finally {
      setSaving(false);
    }
  };

  const paidNumeric = Number(paidNow) || 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={invoice ? `Edit Bill — ${invoice.invoiceNumber}` : 'New Unit Booking / Bill'}
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Project</label>
            <select
              value={propertyId}
              onChange={(e) => {
                setPropertyId(e.target.value);
                const match = properties.find((p) => p.id === e.target.value);
                if (match) setProjectTitle(match.title);
                setUnitCode('');
              }}
              className={INPUT_CLASS}
            >
              <option value="">General Project</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={LABEL_CLASS}>Select Flat / Unit</label>
            {projectUnits.length > 0 ? (
              <select
                value={selectedUnit ? selectedUnit.unitCode : unitCode}
                onChange={(e) => {
                  const code = e.target.value;
                  setUnitCode(code);
                  if (code) setDescription(`Booking Money — Unit ${code}`);
                }}
                className={INPUT_CLASS}
              >
                <option value="">-- Optional Unit --</option>
                {projectUnits.map((u) => (
                  <option key={u.id} value={u.unitCode}>
                    {u.unitCode} — {u.floorLabel} • {u.sizeLabel} ({u.status})
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={unitCode}
                onChange={(e) => setUnitCode(e.target.value)}
                placeholder="e.g. 12A"
                className={INPUT_CLASS}
              />
            )}
          </div>
        </div>

        {selectedUnit ? (
          <div className="rounded-sm border border-gold/30 bg-gold/5 p-3">
            <p className="mb-2 text-[11px] font-medium text-obsidian">
              Quick Amount for Unit <strong>{selectedUnit.unitCode}</strong> (
              {formatBdtCompact(selectedUnit.totalPriceBdt)}):
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setDescription(`Booking Money — Unit ${selectedUnit.unitCode}`);
                  setTotalAmount('2500000');
                }}
                className="rounded-sm border border-stone-border bg-white px-2.5 py-1 text-xs font-medium text-obsidian hover:border-gold cursor-pointer"
              >
                Booking Money (25 Lac)
              </button>
              {selectedUnit.totalPriceBdt ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setDescription(`15% Down Payment — Unit ${selectedUnit.unitCode}`);
                      setTotalAmount(String(Math.round(selectedUnit.totalPriceBdt! * 0.15)));
                    }}
                    className="rounded-sm border border-stone-border bg-white px-2.5 py-1 text-xs font-medium text-obsidian hover:border-gold cursor-pointer"
                  >
                    15% Down ({formatBdtCompact(selectedUnit.totalPriceBdt * 0.15)})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDescription(`Full Unit Price — Unit ${selectedUnit.unitCode}`);
                      setTotalAmount(String(Math.round(selectedUnit.totalPriceBdt!)));
                    }}
                    className="rounded-sm border border-stone-border bg-white px-2.5 py-1 text-xs font-medium text-obsidian hover:border-gold cursor-pointer"
                  >
                    Full Price ({formatBdtCompact(selectedUnit.totalPriceBdt)})
                  </button>
                </>
              ) : null}
            </div>
          </div>
        ) : null}

        <div>
          <label className={LABEL_CLASS}>Bill Description *</label>
          <input
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Booking Money / 1st Installment"
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Total Amount (BDT) *</label>
            <input
              required
              type="number"
              min={1}
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Paid Now (BDT)</label>
            <input
              type="number"
              min={0}
              value={paidNow}
              onChange={(e) => setPaidNow(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        {paidNumeric > 0 ? (
          <div>
            <label className={LABEL_CLASS}>Payment Method</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className={INPUT_CLASS}
            >
              {INVOICE_PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {unitCode.trim() ? (
          <label className="flex items-center gap-2 rounded-sm border border-stone-border bg-ivory px-3 py-2 text-xs text-obsidian cursor-pointer">
            <input
              type="checkbox"
              checked={markUnitSold}
              onChange={(e) => setMarkUnitSold(e.target.checked)}
              className="h-3.5 w-3.5 accent-emerald-700"
            />
            <span>
              Full payment completed — mark unit <strong>{unitCode.trim()}</strong> as{' '}
              <strong>SOLD</strong>
            </span>
          </label>
        ) : null}

        {error ? (
          <p className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        ) : null}

        <div className="flex justify-end gap-2 border-t border-stone-border pt-3">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={saving}>
            {saving ? 'Saving...' : invoice ? 'Save Changes' : 'Create Bill'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
