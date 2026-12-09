'use client';

import { Check, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LEAD_PRIORITY_LABELS, LEAD_SOURCES, SALES_ADVISORS } from '@/lib/constants';
import type { InquiryDetail, LeadPriority, Property, UpdateInquiryStatusPayload } from '@/types';

const INPUT_CLASS =
  'w-full rounded-sm border border-stone-border bg-white px-3 py-2 text-sm text-obsidian focus:border-gold focus:outline-none';
const LABEL_CLASS =
  'mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-text';

interface LeadProfilePanelProps {
  lead: InquiryDetail;
  properties: Property[];
  onSave: (payload: UpdateInquiryStatusPayload) => Promise<void>;
}

export function LeadProfilePanel({ lead, properties, onSave }: LeadProfilePanelProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [preferredProperty, setPreferredProperty] = useState('');
  const [unitInterest, setUnitInterest] = useState('');
  const [budgetBdt, setBudgetBdt] = useState('');
  const [source, setSource] = useState('Website');
  const [priority, setPriority] = useState<LeadPriority>('MEDIUM');
  const [assignedAdvisor, setAssignedAdvisor] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [message, setMessage] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(lead.name);
    setPhone(lead.phone);
    setEmail(lead.email ?? '');
    setPropertyId(lead.propertyId ?? '');
    setPreferredProperty(lead.preferredProperty ?? '');
    setUnitInterest(lead.unitInterest ?? '');
    setBudgetBdt(lead.budgetBdt ? String(lead.budgetBdt) : '');
    setSource(lead.source || 'Website');
    setPriority((lead.priority || 'MEDIUM') as LeadPriority);
    setAssignedAdvisor(lead.assignedAdvisor ?? '');
    setFollowUpDate(lead.followUpDate ? lead.followUpDate.slice(0, 10) : '');
    setVisitDate(lead.visitDate ? lead.visitDate.slice(0, 10) : '');
    setMessage(lead.message ?? '');
    setAdminNotes(lead.adminNotes ?? '');
  }, [lead]);

  const handlePropertyChange = (nextId: string) => {
    setPropertyId(nextId);
    const match = properties.find((p) => p.id === nextId);
    setPreferredProperty(match ? match.title : '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await onSave({
        name,
        phone,
        email,
        propertyId,
        preferredProperty,
        unitInterest,
        budgetBdt: budgetBdt.trim() ? Number(budgetBdt) : null,
        source,
        priority,
        assignedAdvisor,
        followUpDate,
        visitDate,
        message,
        adminNotes,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-sm border border-stone-border bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-border pb-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-gold-dark">
            Client Dossier
          </p>
          <h2 className="font-editorial text-xl text-obsidian">Lead Profile & CRM Notes</h2>
        </div>
        <Button type="submit" size="sm" disabled={saving}>
          {saved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
          {saving ? 'Saving...' : saved ? 'Changes Saved' : 'Save Changes'}
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={LABEL_CLASS}>Client Name *</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label className={LABEL_CLASS}>Phone / WhatsApp *</label>
          <input required value={phone} onChange={(e) => setPhone(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label className={LABEL_CLASS}>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT_CLASS} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={LABEL_CLASS}>Project Interest</label>
          <select value={propertyId} onChange={(e) => handlePropertyChange(e.target.value)} className={INPUT_CLASS}>
            <option value="">General Portfolio Consultation</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={LABEL_CLASS}>Preferred Unit / Size</label>
          <input value={unitInterest} onChange={(e) => setUnitInterest(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label className={LABEL_CLASS}>Budget (BDT)</label>
          <input type="number" min={0} value={budgetBdt} onChange={(e) => setBudgetBdt(e.target.value)} className={INPUT_CLASS} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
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
          <label className={LABEL_CLASS}>Priority</label>
          <select value={priority} onChange={(e) => setPriority(e.target.value as LeadPriority)} className={INPUT_CLASS}>
            {(['HIGH', 'MEDIUM', 'LOW'] as LeadPriority[]).map((p) => (
              <option key={p} value={p}>{LEAD_PRIORITY_LABELS[p]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={LABEL_CLASS}>Lead Source</label>
          <select value={source} onChange={(e) => setSource(e.target.value)} className={INPUT_CLASS}>
            {LEAD_SOURCES.map((src) => (
              <option key={src} value={src}>{src}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={LABEL_CLASS}>Follow-up Date</label>
          <input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} className={INPUT_CLASS} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={LABEL_CLASS}>Site Visit Date</label>
          <input type="date" value={visitDate} onChange={(e) => setVisitDate(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div className="sm:col-span-2">
          <label className={LABEL_CLASS}>Client Inquiry / Requirement</label>
          <textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} className={INPUT_CLASS} />
        </div>
      </div>

      <div>
        <label className={LABEL_CLASS}>Internal Advisor Notes</label>
        <textarea
          rows={3}
          value={adminNotes}
          onChange={(e) => setAdminNotes(e.target.value)}
          placeholder="Call summary, pricing terms, or home loan status..."
          className={INPUT_CLASS}
        />
      </div>
    </form>
  );
}
