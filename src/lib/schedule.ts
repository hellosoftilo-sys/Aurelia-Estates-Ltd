import { buildWhatsAppUrl, formatDate } from './formatters';

export type ScheduleTone = 'today' | 'tomorrow' | 'overdue' | 'upcoming';

export interface ScheduleUrgency {
  label: string;
  shortDate: string;
  fullDate: string;
  tone: ScheduleTone;
  daysDiff: number;
}

export const SCHEDULE_TONE_CLASSES: Record<ScheduleTone, string> = {
  today: 'border-emerald-700/35 bg-emerald-950/10 text-emerald-800',
  tomorrow: 'border-amber-700/35 bg-amber-900/15 text-amber-900',
  overdue: 'border-red-300 bg-red-50 text-red-700',
  upcoming: 'border-stone-border bg-ivory text-obsidian',
};

export function toDateInputValue(iso: string | null | undefined): string {
  if (!iso) return '';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '';
  const yyyy = parsed.getFullYear();
  const mm = String(parsed.getMonth() + 1).padStart(2, '0');
  const dd = String(parsed.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function addDaysToInputValue(daysFromToday: number): string {
  const target = new Date();
  target.setHours(12, 0, 0, 0);
  target.setDate(target.getDate() + daysFromToday);
  return toDateInputValue(target.toISOString());
}

export function getScheduleUrgency(iso: string | null | undefined): ScheduleUrgency | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const targetDay = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  const diffMs = targetDay.getTime() - today.getTime();
  const daysDiff = Math.round(diffMs / 86_400_000);

  const shortDate = parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  const fullDate = formatDate(iso);

  if (daysDiff === 0) {
    return { label: 'Today', shortDate, fullDate, tone: 'today', daysDiff };
  }
  if (daysDiff === 1) {
    return { label: 'Tomorrow', shortDate, fullDate, tone: 'tomorrow', daysDiff };
  }
  if (daysDiff < 0) {
    return {
      label: `Overdue (${shortDate})`,
      shortDate,
      fullDate,
      tone: 'overdue',
      daysDiff,
    };
  }
  if (daysDiff <= 7) {
    return {
      label: `In ${daysDiff}d (${shortDate})`,
      shortDate,
      fullDate,
      tone: 'upcoming',
      daysDiff,
    };
  }
  return { label: fullDate, shortDate, fullDate, tone: 'upcoming', daysDiff };
}

export function buildVisitReminderWhatsAppUrl(params: {
  phone: string;
  name: string;
  projectTitle: string;
  dateIso: string;
  kind?: 'VISIT' | 'FOLLOW_UP';
}): string {
  const formattedDate = formatDate(params.dateIso);
  const text =
    params.kind === 'FOLLOW_UP'
      ? `Assalamu Alaikum ${params.name}, warm greetings from Aurelia Estates Ltd. Following up regarding ${params.projectTitle}. Please let us know a convenient time to speak or arrange your private site visit.`
      : `Assalamu Alaikum ${params.name}, warm greetings from Aurelia Estates Ltd. This is a gentle reminder regarding your scheduled site visit for ${params.projectTitle} on ${formattedDate}. We look forward to welcoming you!`;
  return buildWhatsAppUrl(params.phone, text);
}
