'use client';

import { Plus, Search } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { InquiryTable } from '@/components/admin/InquiryTable';
import { LeadFormModal } from '@/components/admin/LeadFormModal';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  createAdminInquiry,
  deleteInquiry,
  getAdminInquiries,
  getProperties,
  updateInquiryStatus,
} from '@/lib/api';
import { INQUIRY_STAGE_ORDER, INQUIRY_STATUS_LABELS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type {
  AdminCreateInquiryPayload,
  Inquiry,
  InquiryCounts,
  InquiryStatus,
  Property,
} from '@/types';

const EMPTY_COUNTS: InquiryCounts = {
  NEW: 0,
  VISIT_SCHEDULED: 0,
  NEGOTIATION: 0,
  BOOKED: 0,
  CLOSED: 0,
  TOTAL: 0,
};

function BookingsManager({ token }: { token: string }) {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [counts, setCounts] = useState<InquiryCounts>(EMPTY_COUNTS);
  const [statusFilter, setStatusFilter] = useState<'' | InquiryStatus>('');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const hasLoadedRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!hasLoadedRef.current) setLoading(true);
    else setRefreshing(true);
    setError(null);
    try {
      const [inqRes, propRes] = await Promise.all([
        getAdminInquiries(token, {
          limit: 100,
          status: statusFilter || undefined,
          search: search.trim() || undefined,
        }),
        getProperties({ limit: 50 }, { allowFallback: false }).catch(() => null),
      ]);
      setInquiries(inqRes.items);
      setCounts(inqRes.counts);
      if (propRes) setProperties(propRes.items);
      hasLoadedRef.current = true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load customer leads.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, statusFilter, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleMoveStage = async (id: string, nextStatus: InquiryStatus) => {
    const target = inquiries.find((item) => item.id === id);
    if (target && target.status !== nextStatus) {
      const prevStatus = target.status;
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item)),
      );
      setCounts((prev) => ({
        ...prev,
        [prevStatus]: Math.max(0, prev[prevStatus] - 1),
        [nextStatus]: prev[nextStatus] + 1,
      }));
    }
    try {
      await updateInquiryStatus(id, { status: nextStatus }, token);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
      await loadData();
    }
  };

  const handleCreateLead = async (payload: AdminCreateInquiryPayload) => {
    await createAdminInquiry(payload, token);
    await loadData();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this customer record permanently?')) return;
    await deleteInquiry(id, token);
    await loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl text-obsidian">
            Bookings & Leads ({counts.TOTAL})
          </h1>
          <p className="mt-1 text-sm text-stone-text">
            Manage customer inquiries, flat bookings, and payments from one simple list.
          </p>
        </div>

        <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Customer
        </Button>
      </div>

      <div className="space-y-3 rounded-sm border border-stone-border bg-white p-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter('')}
            className={cn(
              'rounded-sm border px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider cursor-pointer',
              statusFilter === ''
                ? 'border-obsidian bg-obsidian text-ivory'
                : 'border-stone-border bg-ivory text-stone-text hover:text-obsidian',
            )}
          >
            All ({counts.TOTAL})
          </button>
          {INQUIRY_STAGE_ORDER.map((stage) => (
            <button
              key={stage}
              type="button"
              onClick={() => setStatusFilter(stage)}
              className={cn(
                'rounded-sm border px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider cursor-pointer',
                statusFilter === stage
                  ? 'border-obsidian bg-obsidian text-ivory'
                  : 'border-stone-border bg-ivory text-stone-text hover:text-obsidian',
              )}
            >
              {INQUIRY_STATUS_LABELS[stage]} ({counts[stage]})
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-text" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer name, phone, or project..."
            className="w-full rounded-sm border border-stone-border bg-ivory py-2.5 pr-3 pl-9 text-sm text-obsidian focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      {error ? (
        <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {loading ? (
        <p className="text-sm text-stone-text">Loading customer list...</p>
      ) : inquiries.length === 0 ? (
        <EmptyState
          title="No Customers Found"
          description="Click '+ Add Customer' above to add a walk-in or phone client."
        />
      ) : (
        <div className={cn('transition-opacity', refreshing ? 'opacity-65' : 'opacity-100')}>
          <InquiryTable
            inquiries={inquiries}
            onUpdateStatus={handleMoveStage}
            onDelete={handleDelete}
          />
        </div>
      )}

      <LeadFormModal
        isOpen={createOpen}
        properties={properties}
        onClose={() => setCreateOpen(false)}
        onCreate={handleCreateLead}
      />
    </div>
  );
}

export default function AdminInquiriesPage() {
  return <AdminGuard>{({ token }) => <BookingsManager token={token} />}</AdminGuard>;
}
