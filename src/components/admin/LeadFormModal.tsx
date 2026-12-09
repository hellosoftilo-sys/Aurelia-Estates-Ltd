'use client';

import { FilePlus2, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import {
  INQUIRY_STAGE_ORDER,
  INQUIRY_STATUS_LABELS,
  LEAD_PRIORITY_LABELS,
  LEAD_SOURCES,
  SALES_ADVISORS,
} from '@/lib/constants';
import type {
  AdminCreateInquiryPayload,
  Inquiry,
  InquiryStatus,
  LeadPriority,
  Property,
  UpdateInquiryStatusPayload,
} from '@/types';

interface LeadFormModalProps {
  isOpen: boolean;
  inquiry: Inquiry | null;
  properties: Property[];
  onClose: () => void;
  onCreate: (payload: AdminCreateInquiryPayload) => Promise<void>;
  onUpdate: (id: string, payload: UpdateInquiryStatusPayload) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

const INPUT_CLASS =
  'w-full rounded-sm border border-stone-border bg-white px-3 py-2 text-sm text-obsidian focus:border-gold focus:outline-none';
const LABEL_CLASS =
  'mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-text';

export function LeadFormModal({
  isOpen,
  inquiry,
  properties,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}: LeadFormModalProps) {
  const isEditing = Boolean(inquiry);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [preferredProperty, setPreferredProperty] = useState('');
  const [unitInterest, setUnitInterest] = useState('');
  const [budgetBdt, setBudgetBdt] = useState('');
  const [source, setSource] = useState('Walk-in');
  const [priority, setPriority] = useState<LeadPriority>('MEDIUM');
  const [status, setStatus] = useState<InquiryStatus>('NEW');
  const [assignedAdvisor, setAssignedAdvisor] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [message, setMessage] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (inquiry) {
      setName(inquiry.name);
      setPhone(inquiry.phone);
      setEmail(inquiry.email ?? '');
      setPropertyId(inquiry.propertyId ?? '');
      setPreferredProperty(inquiry.preferredProperty ?? '');
      setUnitInterest(inquiry.unitInterest ?? '');
      setBudgetBdt(inquiry.budgetBdt ? String(inquiry.budgetBdt) : '');
      setSource(inquiry.source || 'Website');
      setPriority(inquiry.priority || 'MEDIUM');
      setStatus(inquiry.status);
      setAssignedAdvisor(inquiry.assignedAdvisor ?? '');
      setFollowUpDate(inquiry.followUpDate ? inquiry.followUpDate.slice(0, 10) : '');
      setVisitDate(inquiry.visitDate ? inquiry.visitDate.slice(0, 10) : '');
      setMessage(inquiry.message ?? '');
      setAdminNotes(inquiry.adminNotes ?? '');
    } else {
      setName('');
      setPhone('');
      setEmail('');
      setPropertyId('');
      setPreferredProperty('');
      setUnitInterest('');
      setBudgetBdt('');
      setSource('Walk-in');
      setPriority('MEDIUM');
      setStatus('NEW');
      setAssignedAdvisor('Farhan Rahman');
      setFollowUpDate('');
      setVisitDate('');
      setMessage('');
      setAdminNotes('');
    }
  }, [isOpen, inquiry]);

  const handlePropertyChange = (nextId: string) => {
    setPropertyId(nextId);
    const match = properties.find((p) => p.id === nextId);
    setPreferredProperty(match ? match.title : '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const parsedBudget = budgetBdt.trim() ? Number(budgetBdt) : undefined;
    try {
      if (inquiry) {
        await onUpdate(inquiry.id, {
          name,
          phone,
          email,
          propertyId,
          preferredProperty,
          unitInterest,
          budgetBdt: parsedBudget ?? null,
          source,
          priority,
          status,
          assignedAdvisor,
          followUpDate,
          visitDate,
          message,
          adminNotes,
        });
      } else {
        await onCreate({
          name,
          phone,
          email: email.trim() || undefined,
          propertyId: propertyId || undefined,
          preferredProperty: preferredProperty.trim() || undefined,
          unitInterest: unitInterest.trim() || undefined,
          budgetBdt: parsedBudget,
          source,
          priority,
          status,
          assignedAdvisor: assignedAdvisor || undefined,
          followUpDate: followUpDate || undefined,
          visitDate: visitDate || undefined,
          message: message.trim() || undefined,
          adminNotes: adminNotes.trim() || undefined,
        });
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save client lead.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Manage Client Lead' : 'Add New Client Lead'}
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={LABEL_CLASS}>Client Name *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className={INPUT_CLASS} placeholder="e.g. Tariq Mahmood" />
          </div>
          <div>
            <label className={LABEL_CLASS}>Phone / WhatsApp *</label>
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} className={INPUT_CLASS} placeholder="+880 1711-000000" />
          </div>
          <div>
            <label className={LABEL_CLASS}>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT_CLASS} placeholder="client@example.com" />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Project Interest</label>
            <select value={propertyId} onChange={(e) => handlePropertyChange(e.target.value)} className={INPUT_CLASS}>
              <option value="">General Portfolio Consultation</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Preferred Unit / Size</label>
            <input value={unitInterest} onChange={(e) => setUnitInterest(e.target.value)} className={INPUT_CLASS} placeholder="e.g. Unit 12A • 4,400 Sqft" />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={LABEL_CLASS}>Budget (BDT)</label>
            <input type="number" min={0} value={budgetBdt} onChange={(e) => setBudgetBdt(e.target.value)} className={INPUT_CLASS} placeholder="e.g. 120000000" />
          </div>
          <div>
            <label className={LABEL_CLASS}>Lead Source</label>
            <select value={source} onChange={(e) => setSource(e.target.value)} className={INPUT_CLASS}>
              {LEAD_SOURCES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value as LeadPriority)} className={INPUT_CLASS}>
              {(['HIGH', 'MEDIUM', 'LOW'] as LeadPriority[]).map((p) => (
                <option key={p} value={p}>{LEAD_PRIORITY_LABELS[p]}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <div>
            <label className={LABEL_CLASS}>Pipeline Stage</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as InquiryStatus)} className={INPUT_CLASS}>
              {INQUIRY_STAGE_ORDER.map((st) => (
                <option key={st} value={st}>{INQUIRY_STATUS_LABELS[st]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Assigned Advisor</label>
            <select value={assignedAdvisor} onChange={(e) => setAssignedAdvisor(e.target.value)} className={INPUT_CLASS}>
              <option value="">Unassigned</option>
              {SALES_ADVISORS.map((adv) => (
                <option key={adv} value={adv}>{adv}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Follow-up Date</label>
            <input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Site Visit Date</label>
            <input type="date" value={visitDate} onChange={(e) => setVisitDate(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Client Requirement</label>
            <textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} className={INPUT_CLASS} placeholder="Client request or preferred floor..." />
          </div>
          <div>
            <label className={LABEL_CLASS}>Advisor Notes</label>
            <textarea rows={2} value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} className={INPUT_CLASS} placeholder="Call log, financing or pricing notes..." />
          </div>
        </div>

        {error ? (
          <p className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-border pt-3">
          <div className="flex flex-wrap items-center gap-2">
            {inquiry && onDelete ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-red-700 hover:bg-red-50"
                onClick={async () => {
                  await onDelete(inquiry.id);
                  onClose();
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            ) : null}
            {inquiry ? (
              <Link
                href={`/admin/invoices?leadId=${encodeURIComponent(inquiry.id)}`}
                className="inline-flex items-center gap-1.5 rounded-sm border border-gold bg-gold/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-gold-dark hover:bg-gold hover:text-obsidian"
              >
                <FilePlus2 className="h-3.5 w-3.5" />
                Create Invoice
              </Link>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? 'Saving...' : isEditing ? 'Save Lead Updates' : 'Create Lead'}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
