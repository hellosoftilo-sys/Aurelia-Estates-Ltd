'use client';

import { ArrowRight, Building2, MessageSquareText, Star } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { Badge } from '@/components/ui/Badge';
import { getAdminInquiries, getProperties } from '@/lib/api';
import { INQUIRY_STATUS_LABELS } from '@/lib/constants';
import { formatDate } from '@/lib/formatters';
import type { Inquiry, InquiryCounts, Property } from '@/types';

function OverviewContent({ token, userName }: { token: string; userName: string }) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [counts, setCounts] = useState<InquiryCounts>({
    NEW: 0,
    CONTACTED: 0,
    CLOSED: 0,
    TOTAL: 0,
  });

  useEffect(() => {
    Promise.all([
      getProperties({ limit: 50 }, { allowFallback: false }).catch(() => null),
      getAdminInquiries(token, { limit: 5 }).catch(() => null),
    ]).then(([propRes, inqRes]) => {
      if (propRes) setProperties(propRes.items);
      if (inqRes) {
        setInquiries(inqRes.items);
        setCounts(inqRes.counts);
      }
    });
  }, [token]);

  const featuredCount = properties.filter((p) => p.isFeatured).length;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
          Management Console
        </p>
        <h1 className="mt-1 font-editorial text-3xl text-obsidian">
          Welcome back, {userName}
        </h1>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-sm border border-stone-border bg-white p-6">
          <Building2 className="h-5 w-5 text-gold-dark" />
          <p className="mt-4 font-editorial text-3xl text-obsidian">{properties.length}</p>
          <p className="mt-1 text-xs uppercase tracking-wider text-stone-text">Total Projects</p>
        </div>
        <div className="rounded-sm border border-stone-border bg-white p-6">
          <Star className="h-5 w-5 text-gold-dark" />
          <p className="mt-4 font-editorial text-3xl text-obsidian">{featuredCount}</p>
          <p className="mt-1 text-xs uppercase tracking-wider text-stone-text">Featured Listings</p>
        </div>
        <div className="rounded-sm border border-stone-border bg-white p-6">
          <MessageSquareText className="h-5 w-5 text-gold-dark" />
          <p className="mt-4 font-editorial text-3xl text-obsidian">{counts.NEW}</p>
          <p className="mt-1 text-xs uppercase tracking-wider text-stone-text">New Inquiries</p>
        </div>
        <div className="rounded-sm border border-stone-border bg-white p-6">
          <MessageSquareText className="h-5 w-5 text-emerald-700" />
          <p className="mt-4 font-editorial text-3xl text-obsidian">{counts.TOTAL}</p>
          <p className="mt-1 text-xs uppercase tracking-wider text-stone-text">Total Leads</p>
        </div>
      </div>

      <div className="rounded-sm border border-stone-border bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-editorial text-xl text-obsidian">Recent Client Inquiries</h2>
          <Link
            href="/admin/inquiries"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-dark hover:underline"
          >
            Manage All
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {inquiries.length === 0 ? (
          <p className="py-6 text-sm text-stone-text">No inquiries recorded yet.</p>
        ) : (
          <div className="divide-y divide-stone-border">
            {inquiries.map((inq) => (
              <div key={inq.id} className="flex flex-wrap items-center justify-between gap-4 py-3.5">
                <div>
                  <p className="font-medium text-obsidian">{inq.name}</p>
                  <p className="text-xs text-stone-text">
                    {inq.phone} • {inq.property?.title || inq.preferredProperty || 'General Inquiry'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-stone-text">{formatDate(inq.createdAt)}</span>
                  <Badge variant={inq.status === 'NEW' ? 'gold' : 'slate'}>
                    {INQUIRY_STATUS_LABELS[inq.status]}
                  </Badge>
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
