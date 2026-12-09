'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { INVOICE_PAYMENT_METHODS } from '@/lib/constants';
import { formatBdt } from '@/lib/formatters';
import type { Invoice, RecordPaymentPayload } from '@/types';

interface RecordPaymentModalProps {
  invoice: Invoice | null;
  onClose: () => void;
  onSubmit: (id: string, payload: RecordPaymentPayload) => Promise<void>;
}

const INPUT_CLASS =
  'w-full rounded-sm border border-stone-border bg-white px-3 py-2 text-sm text-obsidian focus:border-gold focus:outline-none';
const LABEL_CLASS =
  'mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-text';

export function RecordPaymentModal({ invoice, onClose, onSubmit }: RecordPaymentModalProps) {
  const [amountBdt, setAmountBdt] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(INVOICE_PAYMENT_METHODS[0]);
  const [paymentRef, setPaymentRef] = useState('');
  const [notes, setNotes] = useState('');
  const [markUnitSold, setMarkUnitSold] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const balanceDue = invoice ? Math.max(0, invoice.totalBdt - invoice.paidBdt) : 0;

  useEffect(() => {
    if (!invoice) return;
    setAmountBdt(String(Math.max(0, invoice.totalBdt - invoice.paidBdt)));
    setPaymentMethod(invoice.paymentMethod || INVOICE_PAYMENT_METHODS[0]);
    setPaymentRef('');
    setNotes('');
    setMarkUnitSold(false);
    setError(null);
  }, [invoice]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoice) return;
    setSaving(true);
    setError(null);
    try {
      await onSubmit(invoice.id, {
        amountBdt: Number(amountBdt),
        paymentMethod,
        paymentRef: paymentRef.trim() || undefined,
        notes: notes.trim() || undefined,
        markUnitSold,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to record payment.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(invoice)}
      onClose={onClose}
      title={invoice ? `Record Payment — ${invoice.invoiceNumber}` : 'Record Payment'}
      maxWidthClass="max-w-lg"
    >
      {invoice ? (
        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div className="rounded-sm border border-stone-border bg-white p-3.5 text-xs">
            <p className="font-medium text-obsidian">{invoice.clientName}</p>
            <p className="mt-0.5 text-stone-text">{invoice.projectTitle}</p>
            <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-stone-border pt-2.5">
              <span>Total: <strong>{formatBdt(invoice.totalBdt)}</strong></span>
              <span>Paid: <strong>{formatBdt(invoice.paidBdt)}</strong></span>
              <span className="text-emerald-800">Balance: <strong>{formatBdt(balanceDue)}</strong></span>
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className={LABEL_CLASS}>Payment Amount (BDT) *</label>
              {balanceDue > 0 ? (
                <button
                  type="button"
                  onClick={() => setAmountBdt(String(balanceDue))}
                  className="text-[11px] font-semibold text-gold-dark hover:underline cursor-pointer"
                >
                  Pay Full Balance
                </button>
              ) : null}
            </div>
            <input
              required
              type="number"
              min={1}
              value={amountBdt}
              onChange={(e) => setAmountBdt(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLASS}>Payment Method *</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className={INPUT_CLASS}
              >
                {INVOICE_PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Cheque / RTGS Reference</label>
              <input
                value={paymentRef}
                onChange={(e) => setPaymentRef(e.target.value)}
                placeholder="e.g. SCB-RTGS-11420"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label className={LABEL_CLASS}>Receipt Note</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional payment remarks..."
              className={INPUT_CLASS}
            />
          </div>

          {invoice.unitCode ? (
            <label className="flex items-start gap-2.5 rounded-sm border border-stone-border bg-ivory p-3 text-xs text-obsidian cursor-pointer">
              <input
                type="checkbox"
                checked={markUnitSold}
                onChange={(e) => setMarkUnitSold(e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 accent-emerald-700"
              />
              <span>
                <strong>Final Unit Settlement — Mark Unit {invoice.unitCode} as SOLD</strong>
                <span className="mt-0.5 block text-[11px] text-stone-text">
                  Leave unchecked for booking/installment payments to keep the unit RESERVED.
                </span>
              </span>
            </label>
          ) : null}

          {error ? <p className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p> : null}

          <div className="flex justify-end gap-2 border-t border-stone-border pt-3">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? 'Recording...' : 'Confirm Payment'}
            </Button>
          </div>
        </form>
      ) : null}
    </Modal>
  );
}
