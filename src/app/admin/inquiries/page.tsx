'use client';

import { Calendar, Plus, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { InquiryTable } from '@/components/admin/InquiryTable';
import { LeadFormModal } from '@/components/admin/LeadFormModal';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { INQUIRY_STAGE_ORDER, INQUIRY_STATUS_LABELS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import {
  createAdminInquiry,
  deleteInquiry,
  getAdminInquiries,
  updateInquiryStatus,
} from '@/services/inquiries/inquiries.service';
import { getProperties } from '@/services/properties/properties.service';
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

function BookingsManager() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [counts, setCounts] = useState<InquiryCounts>(EMPTY_COUNTS);
  const [statusFilter, setStatusFilter] = useState<'' | InquiryStatus>('');
  const [onlyScheduled, setOnlyScheduled] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const hasLoadedRef = useRef(false);
  const propertiesLoadedRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadData = useCallback(async () => {
    if (!hasLoadedRef.current) setLoading(true);
    else setRefreshing(true);
    setError(null);
    try {
      const [inqRes, propRes] = await Promise.all([
        getAdminInquiries({
          limit: 100,
          status: statusFilter || undefined,
          search: debouncedSearch || undefined,
        }),
        propertiesLoadedRef.current
          ? Promise.resolve(null)
          : getProperties({ limit: 50 }, { allowFallback: false }).catch(() => null),
      ]);
      setInquiries(inqRes.items);
      setCounts(inqRes.counts);
      if (propRes) {
        setProperties(propRes.items);
        propertiesLoadedRef.current = true;
      }
      hasLoadedRef.current = true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load customer leads.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [statusFilter, debouncedSearch]);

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
      await updateInquiryStatus(id, { status: nextStatus });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
      await loadData();
    }
  };

  const isActiveStage = (status: InquiryStatus) =>
    status !== 'BOOKED' && status !== 'CLOSED';

  const visibleInquiries = useMemo(() => {
    if (!onlyScheduled) return inquiries;
    return [...inquiries]
      .filter((inq) => Boolean(inq.visitDate || inq.followUpDate) && isActiveStage(inq.status))
      .sort((a, b) => {
        const aTime = new Date((a.visitDate || a.followUpDate)!).getTime();
        const bTime = new Date((b.visitDate || b.followUpDate)!).getTime();
        return aTime - bTime;
      });
  }, [inquiries, onlyScheduled]);

  const scheduledCount = useMemo(
    () =>
      inquiries.filter(
        (inq) => Boolean(inq.visitDate || inq.followUpDate) && isActiveStage(inq.status),
      ).length,
    [inquiries],
  );

  const handleCreateLead = async (payload: AdminCreateInquiryPayload) => {
    await createAdminInquiry(payload);
    await loadData();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this customer record permanently?')) return;
    await deleteInquiry(id);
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
          <button
            type="button"
            onClick={() => setOnlyScheduled((prev) => !prev)}
            className={cn(
              'ml-auto inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider cursor-pointer',
              onlyScheduled
                ? 'border-gold-dark bg-gold/15 text-obsidian'
                : 'border-stone-border bg-white text-gold-dark hover:border-gold',
            )}
          >
            <Calendar className="h-3.5 w-3.5" />
            Site Visits & Reminders ({scheduledCount})
          </button>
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
      ) : visibleInquiries.length === 0 ? (
        <EmptyState
          title={onlyScheduled ? 'No Pending Site Visits' : 'No Customers Found'}
          description={
            onlyScheduled
              ? "Open any active customer's 'Manage' page to set a Site Visit or Follow-up date."
              : "Click '+ Add Customer' above to add a walk-in or phone client."
          }
        />
      ) : (
        <div className={cn('transition-opacity', refreshing ? 'opacity-65' : 'opacity-100')}>
          <InquiryTable
            inquiries={visibleInquiries}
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
  return <AdminGuard>{() => <BookingsManager />}</AdminGuard>;
}
