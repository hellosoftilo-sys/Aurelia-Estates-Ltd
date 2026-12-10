'use client';

import { ArrowRight, Banknote, BellRing, Building2, Calendar, Home, Users } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { INQUIRY_STATUS_LABELS } from '@/lib/constants';
import { formatBdtCompact } from '@/lib/formatters';
import {
  buildVisitReminderWhatsAppUrl,
  getScheduleUrgency,
  SCHEDULE_TONE_CLASSES,
} from '@/lib/schedule';
import { cn } from '@/lib/utils';
import {
  getAdminInquiries,
  getCrmAnalytics,
} from '@/services/inquiries/inquiries.service';
import type { CrmAnalyticsResponse, Inquiry, InquiryStatus } from '@/types';

const STATUS_BADGE: Record<InquiryStatus, BadgeVariant> = {
  NEW: 'gold',
  VISIT_SCHEDULED: 'amber',
  NEGOTIATION: 'dark',
  BOOKED: 'emerald',
  CLOSED: 'slate',
};

function OverviewContent({ userName }: { userName: string }) {
  const [analytics, setAnalytics] = useState<CrmAnalyticsResponse | null>(null);
  const [recentLeads, setRecentLeads] = useState<Inquiry[]>([]);

  useEffect(() => {
    Promise.all([
      getCrmAnalytics().catch(() => null),
      getAdminInquiries({ limit: 5 }).catch(() => null),
    ]).then(([analyticsRes, leadsRes]) => {
      if (analyticsRes) setAnalytics(analyticsRes);
      if (leadsRes) setRecentLeads(leadsRes.items);
    });
  }, []);

  const projects = analytics?.projectsSummary;
  const inv = analytics?.inventorySummary;
  const pipeline = analytics?.pipelineCounts;
  const billing = analytics?.billingSummary;
  const upcomingSchedules = analytics?.upcomingVisits ?? [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-editorial text-3xl text-obsidian">Welcome, {userName}</h1>
        <p className="mt-1 text-sm text-stone-text">
          Quick overview of your projects, available units, scheduled site visits, and payments.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-sm border border-stone-border bg-white p-6">
          <Building2 className="h-5 w-5 text-gold-dark" />
          <p className="mt-4 font-editorial text-3xl text-obsidian">{projects?.total ?? 0}</p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-stone-text">
            Total Projects
          </p>
          <p className="mt-1 text-xs text-stone-text">
            {projects?.ongoing ?? 0} ongoing • {projects?.completed ?? 0} ready
          </p>
        </div>

        <div className="rounded-sm border border-stone-border bg-white p-6">
          <Home className="h-5 w-5 text-emerald-700" />
          <p className="mt-4 font-editorial text-3xl text-obsidian">{inv?.availableUnits ?? 0}</p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-stone-text">
            Available Units
          </p>
          <p className="mt-1 text-xs text-stone-text">
            Out of {inv?.totalUnits ?? 0} units ({inv?.soldUnits ?? 0} sold)
          </p>
        </div>

        <div className="rounded-sm border border-stone-border bg-white p-6">
          <Users className="h-5 w-5 text-gold-dark" />
          <p className="mt-4 font-editorial text-3xl text-obsidian">{pipeline?.TOTAL ?? 0}</p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-stone-text">
            Customer Leads
          </p>
          <p className="mt-1 text-xs text-stone-text">
            {pipeline?.NEW ?? 0} new • {pipeline?.VISIT_SCHEDULED ?? 0} visits scheduled
          </p>
        </div>

        <div className="rounded-sm border border-stone-border bg-white p-6">
          <Banknote className="h-5 w-5 text-emerald-700" />
          <p className="mt-4 font-editorial text-3xl text-obsidian">
            {formatBdtCompact(billing?.totalCollectedBdt)}
          </p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-stone-text">
            Total Collected
          </p>
          <p className="mt-1 text-xs text-stone-text">
            {formatBdtCompact(billing?.totalPendingBdt)} balance due
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-sm border border-stone-border bg-white p-6">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-stone-border pb-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gold-dark" />
              <h2 className="font-editorial text-xl text-obsidian">
                Site Visits & Reminders
              </h2>
            </div>
            <Link
              href="/admin/inquiries"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-dark hover:underline"
            >
              Manage All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {upcomingSchedules.length === 0 ? (
            <p className="py-6 text-sm text-stone-text">
              No site visits or follow-up reminders scheduled yet.
            </p>
          ) : (
            <div className="divide-y divide-stone-border">
              {upcomingSchedules.slice(0, 5).map((item) => {
                const urgency = getScheduleUrgency(item.scheduledDate);
                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-obsidian">{item.name}</p>
                        {urgency ? (
                          <span
                            className={cn(
                              'inline-flex items-center rounded-sm border px-2 py-0.5 text-[11px] font-semibold',
                              SCHEDULE_TONE_CLASSES[urgency.tone],
                            )}
                          >
                            {item.kind === 'VISIT' ? 'Visit' : 'Follow-up'}: {urgency.label}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-xs text-stone-text">
                        {item.phone} • {item.projectTitle}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={buildVisitReminderWhatsAppUrl({
                          phone: item.phone,
                          name: item.name,
                          projectTitle: item.projectTitle,
                          dateIso: item.scheduledDate,
                          kind: item.kind,
                        })}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-sm border border-emerald-700/30 bg-emerald-950/5 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-950/10"
                      >
                        <BellRing className="h-3.5 w-3.5" />
                        Remind
                      </a>
                      <Link
                        href={`/admin/inquiries/${encodeURIComponent(item.id)}`}
                        className="inline-flex items-center gap-1 rounded-sm border border-stone-border px-2.5 py-1.5 text-xs font-medium text-obsidian hover:border-gold"
                      >
                        Open
                        <ArrowRight className="h-3.5 w-3.5 text-gold-dark" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-sm border border-stone-border bg-white p-6">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-stone-border pb-4">
            <h2 className="font-editorial text-xl text-obsidian">Recent Customer Leads</h2>
            <Link
              href="/admin/inquiries"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-dark hover:underline"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentLeads.length === 0 ? (
            <p className="py-6 text-sm text-stone-text">No customer leads recorded yet.</p>
          ) : (
            <div className="divide-y divide-stone-border">
              {recentLeads.map((inq) => (
                <div
                  key={inq.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-3.5"
                >
                  <div>
                    <p className="font-medium text-obsidian">{inq.name}</p>
                    <p className="text-xs text-stone-text">
                      {inq.phone} •{' '}
                      {inq.property?.title || inq.preferredProperty || 'General Inquiry'}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <Badge variant={STATUS_BADGE[inq.status]}>
                      {INQUIRY_STATUS_LABELS[inq.status]}
                    </Badge>
                    <Link
                      href={`/admin/inquiries/${encodeURIComponent(inq.id)}`}
                      className="inline-flex items-center gap-1 rounded-sm border border-stone-border px-3 py-1.5 text-xs font-medium text-obsidian hover:border-gold"
                    >
                      Manage
                      <ArrowRight className="h-3.5 w-3.5 text-gold-dark" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminGuard>
      {({ userName }) => <OverviewContent userName={userName} />}
    </AdminGuard>
  );
}
