'use client';

import { Check, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { formatBdtCompact } from '@/lib/formatters';
import { toDateInputValue } from '@/lib/schedule';
import { getPropertyUnits } from '@/services/properties/units-progress.service';
import type { InquiryDetail, Property, PropertyUnit, UpdateInquiryStatusPayload } from '@/types';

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
  const [visitDate, setVisitDate] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [projectUnits, setProjectUnits] = useState<PropertyUnit[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(lead.name);
    setPhone(lead.phone);
    setEmail(lead.email ?? '');
    setPropertyId(lead.propertyId ?? '');
    setPreferredProperty(lead.preferredProperty ?? '');
    setUnitInterest(lead.unitInterest ?? '');
    setVisitDate(toDateInputValue(lead.visitDate));
    setFollowUpDate(toDateInputValue(lead.followUpDate));
    setAdminNotes(lead.adminNotes ?? '');
  }, [lead]);

  useEffect(() => {
    if (!propertyId) {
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
  }, [propertyId]);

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
        visitDate,
        followUpDate,
        adminNotes,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-sm border border-stone-border bg-white p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-border pb-3">
        <div>
          <h2 className="font-editorial text-xl text-obsidian">Customer Info & Notes</h2>
          <p className="text-xs text-stone-text">Update customer contact details or preferred flat.</p>
        </div>
        <Button type="submit" size="sm" disabled={saving}>
          {saved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
          {saving ? 'Saving...' : saved ? 'Saved' : 'Save Info'}
        </Button>
      </div>

      {lead.message ? (
        <div className="rounded-sm border border-stone-border bg-ivory/60 p-3.5 text-xs">
          <span className="font-semibold uppercase tracking-wider text-stone-text">
            Customer Message:{' '}
          </span>
          <span className="text-obsidian">{lead.message}</span>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={LABEL_CLASS}>Customer Name *</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label className={LABEL_CLASS}>Phone Number *</label>
          <input required value={phone} onChange={(e) => setPhone(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label className={LABEL_CLASS}>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT_CLASS} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={LABEL_CLASS}>Interested Project</label>
          <select value={propertyId} onChange={(e) => handlePropertyChange(e.target.value)} className={INPUT_CLASS}>
            <option value="">General Inquiry</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={LABEL_CLASS}>Preferred Flat / Unit</label>
          <input
            value={unitInterest}
            onChange={(e) => setUnitInterest(e.target.value)}
            placeholder="e.g. Unit 12A • 4,150 Sqft"
            className={INPUT_CLASS}
          />
          {projectUnits.length > 0 ? (
            <select
              aria-label="Pick unit from inventory"
              value=""
              onChange={(e) => {
                const chosen = projectUnits.find((u) => u.id === e.target.value);
                if (chosen) setUnitInterest(`${chosen.unitCode} • ${chosen.sizeLabel}`);
              }}
              className="mt-1.5 w-full rounded-sm border border-stone-border bg-ivory px-2.5 py-1.5 text-xs text-stone-text focus:border-gold focus:outline-none"
            >
              <option value="">Pick a unit from inventory...</option>
              {projectUnits.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.unitCode} — {u.floorLabel} • {formatBdtCompact(u.totalPriceBdt)} ({u.status})
                </option>
              ))}
            </select>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={LABEL_CLASS}>Site Visit Date</label>
          <input
            type="date"
            value={visitDate}
            onChange={(e) => setVisitDate(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Follow-up Reminder Date</label>
          <input
            type="date"
            value={followUpDate}
            onChange={(e) => setFollowUpDate(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div>
        <label className={LABEL_CLASS}>Office Notes</label>
        <textarea
          rows={3}
          value={adminNotes}
          onChange={(e) => setAdminNotes(e.target.value)}
          placeholder="Write any important customer notes here..."
          className={INPUT_CLASS}
        />
      </div>
    </form>
  );
}
