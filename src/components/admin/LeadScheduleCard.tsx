'use client';

import { BellRing, Calendar, Check, Save, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import {
  addDaysToInputValue,
  buildVisitReminderWhatsAppUrl,
  getScheduleUrgency,
  SCHEDULE_TONE_CLASSES,
  toDateInputValue,
} from '@/lib/schedule';
import { cn } from '@/lib/utils';
import type { InquiryDetail, UpdateInquiryStatusPayload } from '@/types';

interface LeadScheduleCardProps {
  lead: InquiryDetail;
  onSave: (payload: UpdateInquiryStatusPayload) => Promise<void>;
}

const INPUT_CLASS =
  'w-full rounded-sm border border-stone-border bg-ivory px-3 py-2 text-sm text-obsidian focus:border-gold focus:bg-white focus:outline-none';
const LABEL_CLASS =
  'mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-text';

export function LeadScheduleCard({ lead, onSave }: LeadScheduleCardProps) {
  const [visitDate, setVisitDate] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setVisitDate(toDateInputValue(lead.visitDate));
    setFollowUpDate(toDateInputValue(lead.followUpDate));
  }, [lead.visitDate, lead.followUpDate]);

  const projectTitle = lead.property?.title || lead.preferredProperty || 'our project';
  const isCompletedStage = lead.status === 'BOOKED' || lead.status === 'CLOSED';
  const activeIso = lead.visitDate || lead.followUpDate;
  const activeKind = lead.visitDate ? 'VISIT' : 'FOLLOW_UP';
  const urgency = !isCompletedStage ? getScheduleUrgency(activeIso) : null;

  const isDirty =
    visitDate !== toDateInputValue(lead.visitDate) ||
    followUpDate !== toDateInputValue(lead.followUpDate);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await onSave({
        visitDate,
        followUpDate,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      id="schedule"
      onSubmit={handleSave}
      className="rounded-sm border border-stone-border bg-white p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Calendar className="h-4 w-4 text-gold-dark" />
          <h2 className="font-editorial text-lg text-obsidian">
            Site Visit & Follow-up Schedule
          </h2>
          {urgency ? (
            <span
              className={cn(
                'inline-flex items-center rounded-sm border px-2.5 py-0.5 text-xs font-semibold',
                SCHEDULE_TONE_CLASSES[urgency.tone],
              )}
            >
              {activeKind === 'VISIT' ? 'Visit' : 'Follow-up'}: {urgency.label}
            </span>
          ) : (
            <span className="text-xs text-stone-text">No visit date scheduled yet</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeIso && !isCompletedStage ? (
            <a
              href={buildVisitReminderWhatsAppUrl({
                phone: lead.phone,
                name: lead.name,
                projectTitle,
                dateIso: activeIso,
                kind: activeKind,
              })}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-sm border border-emerald-700/30 bg-emerald-950/5 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-950/10"
            >
              <BellRing className="h-3.5 w-3.5" />
              Send WhatsApp Reminder
            </a>
          ) : null}

          <Button type="submit" size="sm" disabled={saving || (!isDirty && !saved)}>
            {saved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
            {saving ? 'Saving...' : saved ? 'Schedule Saved' : 'Save Schedule'}
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={LABEL_CLASS}>Site Visit Date</label>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              className={INPUT_CLASS}
            />
            {visitDate ? (
              <button
                type="button"
                title="Clear visit date"
                onClick={() => setVisitDate('')}
                className="rounded-sm border border-stone-border p-2 text-stone-text hover:text-red-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-stone-text">Quick pick:</span>
            <button
              type="button"
              onClick={() => setVisitDate(addDaysToInputValue(1))}
              className="rounded-sm border border-stone-border bg-ivory px-2 py-0.5 font-medium text-obsidian hover:border-gold cursor-pointer"
            >
              Tomorrow
            </button>
            <button
              type="button"
              onClick={() => setVisitDate(addDaysToInputValue(3))}
              className="rounded-sm border border-stone-border bg-ivory px-2 py-0.5 font-medium text-obsidian hover:border-gold cursor-pointer"
            >
              +3 Days
            </button>
            <button
              type="button"
              onClick={() => setVisitDate(addDaysToInputValue(7))}
              className="rounded-sm border border-stone-border bg-ivory px-2 py-0.5 font-medium text-obsidian hover:border-gold cursor-pointer"
            >
              Next Week
            </button>
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Follow-up Call / Reminder Date</label>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className={INPUT_CLASS}
            />
            {followUpDate ? (
              <button
                type="button"
                title="Clear follow-up date"
                onClick={() => setFollowUpDate('')}
                className="rounded-sm border border-stone-border p-2 text-stone-text hover:text-red-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
          <p className="mt-1.5 text-[11px] text-stone-text">
            Shows up on the Dashboard reminder list so your team never misses a call.
          </p>
        </div>
      </div>
    </form>
  );
}
