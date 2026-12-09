'use client';

import { useCallback, useEffect, useState } from 'react';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { InquiryTable } from '@/components/admin/InquiryTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { deleteInquiry, getAdminInquiries, updateInquiryStatus } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { Inquiry, InquiryCounts, InquiryStatus } from '@/types';

const FILTER_TABS: Array<{ value: '' | InquiryStatus; label: string }> = [
  { value: '', label: 'All' },
  { value: 'NEW', label: 'New' },
  { value: 'CONTACTED', label: 'Contacted' },
  { value: 'CLOSED', label: 'Closed' },
];

function InquiriesManager({ token }: { token: string }) {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [counts, setCounts] = useState<InquiryCounts>({
    NEW: 0,
    CONTACTED: 0,
    CLOSED: 0,
    TOTAL: 0,
  });
  const [statusFilter, setStatusFilter] = useState<'' | InquiryStatus>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminInquiries(token, {
        limit: 50,
        status: statusFilter || undefined,
      });
      setInquiries(res.items);
      setCounts(res.counts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch inquiries.');
    } finally {
      setLoading(false);
    }
  }, [token, statusFilter]);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  const handleStatusUpdate = async (id: string, status: InquiryStatus) => {
    await updateInquiryStatus(id, { status }, token);
    await loadInquiries();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this lead inquiry permanently?')) return;
    await deleteInquiry(id, token);
    await loadInquiries();
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
          Client Concierge
        </p>
        <h1 className="mt-1 font-editorial text-3xl text-obsidian">
          Leads & Inquiries ({counts.TOTAL})
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => {
          const count =
            tab.value === ''
              ? counts.TOTAL
              : counts[tab.value];
          return (
            <button
              key={tab.value || 'ALL'}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={cn(
                'rounded-sm border px-4 py-2 text-xs font-medium uppercase tracking-wider transition-colors cursor-pointer',
                statusFilter === tab.value
                  ? 'border-obsidian bg-obsidian text-ivory'
                  : 'border-stone-border bg-white text-stone-text hover:text-obsidian',
              )}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      {error ? (
        <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {loading ? (
        <p className="text-sm text-stone-text">Loading inquiries...</p>
      ) : inquiries.length === 0 ? (
        <EmptyState
          title="No Inquiries in This View"
          description="Client inquiries submitted from the website will appear here for follow-up."
        />
      ) : (
        <InquiryTable
          inquiries={inquiries}
          onUpdateStatus={handleStatusUpdate}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

export default function AdminInquiriesPage() {
  return <AdminGuard>{({ token }) => <InquiriesManager token={token} />}</AdminGuard>;
}
