'use client';

import {
  ArrowRight,
  Banknote,
  CalendarClock,
  CheckCircle2,
  Download,
  Home,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AdminAnalyticsCharts } from '@/components/admin/AdminAnalyticsCharts';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { getAdminInquiries, getCrmAnalytics } from '@/lib/api';
import { INQUIRY_STATUS_LABELS } from '@/lib/constants';
import { downloadCsv } from '@/lib/csv';
import { formatBdtCompact, formatDate } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type { CrmAnalyticsResponse, InquiryStatus } from '@/types';

const STAGE_BADGE: Record<InquiryStatus, BadgeVariant> = {
  NEW: 'gold',
  VISIT_SCHEDULED: 'amber',
  NEGOTIATION: 'dark',
  BOOKED: 'emerald',
  CLOSED: 'slate',
};

function OverviewContent({ token, userName }: { token: string; userName: string }) {
  const [analytics, setAnalytics] = useState<CrmAnalyticsResponse | null>(null);
  const [exportingLeads, setExportingLeads] = useState(false);

  useEffect(() => {
    getCrmAnalytics(token)
      .then((res) => setAnalytics(res))
      .catch(() => null);
  }, [token]);

  const handleExportLeads = async () => {
    setExportingLeads(true);
    try {
      const res = await getAdminInquiries(token, { limit: 200 });
      downloadCsv(
        'aurelia-crm-leads.csv',
        [
          'Client Name', 'Phone', 'Email', 'Source', 'Priority', 'Budget (BDT)',
          'Project', 'Unit Interest', 'Pipeline Stage', 'Assigned Advisor', 'Follow-up Date', 'Notes',
        ],
        res.items.map((inq) => [
          inq.name, inq.phone, inq.email, inq.source, inq.priority, inq.budgetBdt ?? '',
          inq.property?.title || inq.preferredProperty || 'General Consultation',
          inq.unitInterest, INQUIRY_STATUS_LABELS[inq.status],
          inq.assignedAdvisor || 'Unassigned',
          inq.followUpDate ? inq.followUpDate.slice(0, 10) : '',
          inq.adminNotes,
        ]),
      );
    } finally {
      setExportingLeads(false);
    }
  };

  const handleExportInventory = () => {
    if (!analytics) return;
    downloadCsv(
      'aurelia-unit-inventory.csv',
      ['Project', 'Location', 'Category', 'Status', 'Total Units', 'Available', 'Reserved', 'Sold', 'Sell-Through %'],
      analytics.inventorySummary.byProperty.map((prop) => {
        const committed = prop.reserved + prop.sold;
        const sellThrough = prop.total > 0 ? Math.round((committed / prop.total) * 100) : 0;
        return [prop.title, prop.location, prop.type, prop.status, prop.total, prop.available, prop.reserved, prop.sold, `${sellThrough}%`];
      }),
    );
  };

  const pipeline = analytics?.pipelineCounts;
  const activeLeads = pipeline ? pipeline.NEW + pipeline.VISIT_SCHEDULED + pipeline.NEGOTIATION : 0;
  const closedWon = pipeline ? pipeline.BOOKED + pipeline.CLOSED : 0;
  const inv = analytics?.inventorySummary;
  const billing = analytics?.billingSummary;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Executive Overview
          </p>
          <h1 className="mt-1 font-editorial text-3xl text-obsidian">
            Welcome back, {userName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={handleExportLeads} disabled={exportingLeads}>
            <Download className="h-3.5 w-3.5" />
            {exportingLeads ? 'Exporting...' : 'Leads CSV'}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={handleExportInventory} disabled={!analytics}>
            <Download className="h-3.5 w-3.5" />
            Inventory CSV
          </Button>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-sm border border-stone-border bg-white p-6">
          <Banknote className="h-5 w-5 text-emerald-700" />
          <p className="mt-4 font-editorial text-2xl text-obsidian">
            {formatBdtCompact(billing?.totalCollectedBdt)}
          </p>
          <p className="mt-1 text-xs uppercase tracking-wider text-stone-text">Collected Revenue</p>
          <p className="mt-1 text-[11px] text-stone-text">
            {formatBdtCompact(billing?.totalPendingBdt)} pending receivables
          </p>
        </div>

        <div className="rounded-sm border border-stone-border bg-white p-6">
          <TrendingUp className="h-5 w-5 text-gold-dark" />
          <p className="mt-4 font-editorial text-2xl text-obsidian">
            {formatBdtCompact(analytics?.pipelineValueBdt)}
          </p>
          <p className="mt-1 text-xs uppercase tracking-wider text-stone-text">
            Active Pipeline ({activeLeads})
          </p>
          <p className="mt-1 text-[11px] text-stone-text">
            {analytics?.overdueFollowUps ? (
              <span className="font-medium text-red-700">
                {analytics.overdueFollowUps} overdue follow-up{analytics.overdueFollowUps > 1 ? 's' : ''}
              </span>
            ) : (
              `${pipeline?.NEW ?? 0} awaiting first contact`
            )}
          </p>
        </div>

        <div className="rounded-sm border border-stone-border bg-white p-6">
          <Home className="h-5 w-5 text-gold-dark" />
          <p className="mt-4 font-editorial text-2xl text-obsidian">
            {inv?.availableUnits ?? 0}
            <span className="text-base text-stone-text"> / {inv?.totalUnits ?? 0}</span>
          </p>
          <p className="mt-1 text-xs uppercase tracking-wider text-stone-text">Available Units</p>
          <p className="mt-1 text-[11px] text-stone-text">
            {inv?.reservedUnits ?? 0} reserved • {inv?.soldUnits ?? 0} sold
          </p>
        </div>

        <div className="rounded-sm border border-stone-border bg-white p-6">
          <CheckCircle2 className="h-5 w-5 text-emerald-700" />
          <p className="mt-4 font-editorial text-2xl text-obsidian">
            {analytics?.conversionRate ?? 0}%
          </p>
          <p className="mt-1 text-xs uppercase tracking-wider text-stone-text">
            Conversion ({closedWon} won)
          </p>
          <p className="mt-1 text-[11px] text-stone-text">
            {analytics?.projectsSummary.total ?? 0} portfolio projects
          </p>
        </div>
      </div>

      {analytics ? <AdminAnalyticsCharts analytics={analytics} /> : null}

      <div className="rounded-sm border border-stone-border bg-white p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
              Action Queue
            </p>
            <h2 className="font-editorial text-xl text-obsidian">
              Advisor Workload & Upcoming Follow-ups
            </h2>
          </div>
          <Link
            href="/admin/inquiries"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-dark hover:underline"
          >
            All Clients & Leads
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {analytics?.leadsByAdvisor.length ? (
          <div className="mb-4 flex flex-wrap gap-2">
            {analytics.leadsByAdvisor.map((adv) => (
              <div
                key={adv.advisor}
                className="inline-flex items-center gap-1.5 rounded-sm border border-stone-border bg-ivory px-3 py-1.5 text-xs"
              >
                <UserCheck className="h-3.5 w-3.5 text-gold-dark" />
                <span className="font-medium text-obsidian">{adv.advisor}</span>
                <span className="text-stone-text">
                  ({adv.active} active / {adv.booked} won)
                </span>
              </div>
            ))}
          </div>
        ) : null}

        {!analytics || analytics.upcomingFollowUps.length === 0 ? (
          <p className="py-4 text-sm text-stone-text">No scheduled follow-up dates.</p>
        ) : (
          <div className="divide-y divide-stone-border">
            {analytics.upcomingFollowUps.map((item) => {
              const overdue =
                item.status !== 'BOOKED' &&
                item.status !== 'CLOSED' &&
                new Date(item.followUpDate) < todayStart;
              return (
                <Link
                  key={item.id}
                  href={`/admin/inquiries/${encodeURIComponent(item.id)}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 transition-colors hover:bg-ivory/60"
                >
                  <div>
                    <p className="font-medium text-obsidian">{item.name}</p>
                    <p className="text-xs text-stone-text">
                      {item.projectTitle} • {item.assignedAdvisor || 'Unassigned'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 whitespace-nowrap rounded-sm border px-2 py-0.5 text-xs font-medium',
                        overdue
                          ? 'border-red-200 bg-red-50 text-red-700'
                          : 'border-amber-200 bg-amber-50 text-amber-800',
                      )}
                    >
                      <CalendarClock className="h-3 w-3" />
                      {formatDate(item.followUpDate)}
                    </span>
                    <Badge variant={STAGE_BADGE[item.status]}>{INQUIRY_STATUS_LABELS[item.status]}</Badge>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminGuard>
      {({ token, userName }) => <OverviewContent token={token} userName={userName} />}
    </AdminGuard>
  );
}
