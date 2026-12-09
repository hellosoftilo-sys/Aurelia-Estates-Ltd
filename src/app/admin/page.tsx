'use client';

import { ArrowRight, Banknote, Building2, Home, Users } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { getAdminInquiries, getCrmAnalytics } from '@/lib/api';
import { INQUIRY_STATUS_LABELS } from '@/lib/constants';
import { formatBdtCompact } from '@/lib/formatters';
import type { CrmAnalyticsResponse, Inquiry, InquiryStatus } from '@/types';

const STATUS_BADGE: Record<InquiryStatus, BadgeVariant> = {
  NEW: 'gold',
  VISIT_SCHEDULED: 'amber',
  NEGOTIATION: 'dark',
  BOOKED: 'emerald',
  CLOSED: 'slate',
};

function OverviewContent({ token, userName }: { token: string; userName: string }) {
  const [analytics, setAnalytics] = useState<CrmAnalyticsResponse | null>(null);
  const [recentLeads, setRecentLeads] = useState<Inquiry[]>([]);

  useEffect(() => {
    Promise.all([
      getCrmAnalytics(token).catch(() => null),
      getAdminInquiries(token, { limit: 5 }).catch(() => null),
    ]).then(([analyticsRes, leadsRes]) => {
      if (analyticsRes) setAnalytics(analyticsRes);
      if (leadsRes) setRecentLeads(leadsRes.items);
    });
  }, [token]);

  const projects = analytics?.projectsSummary;
  const inv = analytics?.inventorySummary;
  const pipeline = analytics?.pipelineCounts;
  const billing = analytics?.billingSummary;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-editorial text-3xl text-obsidian">Welcome, {userName}</h1>
        <p className="mt-1 text-sm text-stone-text">
          Quick overview of your projects, available units, customer leads, and payments.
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
          <p className="mt-1 text-xs text-stone-text">{pipeline?.NEW ?? 0} new leads</p>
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
                    {inq.phone} • {inq.property?.title || inq.preferredProperty || 'General Inquiry'}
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
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminGuard>
      {({ token, userName }) => <OverviewContent token={token} userName={userName} />}
    </AdminGuard>
  );
}
