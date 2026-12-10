'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import type { AdminCreateInquiryPayload, Property } from '@/types';

interface LeadFormModalProps {
  isOpen: boolean;
  properties: Property[];
  onClose: () => void;
  onCreate: (payload: AdminCreateInquiryPayload) => Promise<void>;
}

const INPUT_CLASS =
  'w-full rounded-sm border border-stone-border bg-white px-3 py-2 text-sm text-obsidian focus:border-gold focus:outline-none';
const LABEL_CLASS =
  'mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-text';

export function LeadFormModal({ isOpen, properties, onClose, onCreate }: LeadFormModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [preferredProperty, setPreferredProperty] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setName('');
    setPhone('');
    setEmail('');
    setPropertyId('');
    setPreferredProperty('');
    setVisitDate('');
    setFollowUpDate('');
    setMessage('');
    setError(null);
  }, [isOpen]);

  const handlePropertyChange = (nextId: string) => {
    setPropertyId(nextId);
    const match = properties.find((p) => p.id === nextId);
    setPreferredProperty(match ? match.title : '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onCreate({
        name,
        phone,
        email: email.trim() || undefined,
        propertyId: propertyId || undefined,
        preferredProperty: preferredProperty.trim() || undefined,
        visitDate: visitDate || undefined,
        followUpDate: followUpDate || undefined,
        message: message.trim() || undefined,
        source: 'Walk-in',
        priority: 'MEDIUM',
        status: visitDate ? 'VISIT_SCHEDULED' : 'NEW',
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add customer.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Customer" maxWidthClass="max-w-lg">
      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
        <div>
          <label className={LABEL_CLASS}>Customer Name *</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Tariq Mahmood"
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Phone Number *</label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 1711-000000"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Email (Optional)</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="client@example.com"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Interested Project</label>
          <select
            value={propertyId}
            onChange={(e) => handlePropertyChange(e.target.value)}
            className={INPUT_CLASS}
          >
            <option value="">General Inquiry</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Site Visit Date (Optional)</label>
            <input
              type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              className={INPUT_CLASS}
            />
            {visitDate ? (
              <p className="mt-1 text-[11px] text-emerald-700">
                Auto-marks customer as Visit Scheduled
              </p>
            ) : null}
          </div>
          <div>
            <label className={LABEL_CLASS}>Follow-up Reminder (Optional)</label>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Notes / Preferred Flat (Optional)</label>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="e.g. Looking for a 3,500 Sqft flat on upper floor..."
            className={INPUT_CLASS}
          />
        </div>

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
            {saving ? 'Adding...' : 'Save Customer'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
