'use client';

import { Download, Kanban, List, Plus, RotateCcw, Search } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { InquiryKanbanBoard } from '@/components/admin/InquiryKanbanBoard';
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
import {
  INQUIRY_STAGE_ORDER,
  INQUIRY_STATUS_LABELS,
  LEAD_SOURCES,
  SALES_ADVISORS,
} from '@/lib/constants';
import { downloadCsv } from '@/lib/csv';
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

function InquiriesManager({ token }: { token: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [counts, setCounts] = useState<InquiryCounts>(EMPTY_COUNTS);
  const [statusFilter, setStatusFilter] = useState<'' | InquiryStatus>('');
  const [advisorFilter, setAdvisorFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const hasLoadedRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get('new') === '1') setCreateOpen(true);
  }, [searchParams]);

  const loadData = useCallback(async () => {
    if (!hasLoadedRef.current) setLoading(true);
    else setRefreshing(true);
    setError(null);
    try {
      const [inqRes, propRes] = await Promise.all([
        getAdminInquiries(token, {
          limit: 100,
          status: viewMode === 'list' ? statusFilter || undefined : undefined,
          advisor: advisorFilter || undefined,
          priority: priorityFilter || undefined,
          source: sourceFilter || undefined,
          search: search.trim() || undefined,
        }),
        getProperties({ limit: 50 }, { allowFallback: false }).catch(() => null),
      ]);
      setInquiries(inqRes.items);
      setCounts(inqRes.counts);
      if (propRes) setProperties(propRes.items);
      hasLoadedRef.current = true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch CRM leads.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, viewMode, statusFilter, advisorFilter, priorityFilter, sourceFilter, search]);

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
      setError(err instanceof Error ? err.message : 'Failed to update lead stage.');
      await loadData();
    }
  };

  const handleCreateLead = async (payload: AdminCreateInquiryPayload) => {
    await createAdminInquiry(payload, token);
    await loadData();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this lead permanently?')) return;
    await deleteInquiry(id, token);
    await loadData();
  };

  const handleExportCsv = () => {
    downloadCsv(
      'aurelia-leads-crm.csv',
      [
        'Client Name', 'Phone', 'Email', 'Source', 'Priority', 'Budget (BDT)',
        'Project', 'Unit Interest', 'Stage', 'Assigned Advisor', 'Follow-up Date', 'Notes',
      ],
      inquiries.map((inq) => [
        inq.name, inq.phone, inq.email, inq.source, inq.priority, inq.budgetBdt ?? '',
        inq.property?.title || inq.preferredProperty || 'General Consultation',
        inq.unitInterest, INQUIRY_STATUS_LABELS[inq.status],
        inq.assignedAdvisor || 'Unassigned',
        inq.followUpDate ? inq.followUpDate.slice(0, 10) : '',
        inq.adminNotes,
      ]),
    );
  };

  const hasFilters = Boolean(statusFilter || advisorFilter || priorityFilter || sourceFilter || search.trim());
  const clearFilters = () => {
    setStatusFilter('');
    setAdvisorFilter('');
    setPriorityFilter('');
    setSourceFilter('');
    setSearch('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Sales CRM
          </p>
          <h1 className="mt-1 font-editorial text-3xl text-obsidian">
            Clients & Leads ({counts.TOTAL})
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            Add New Lead
          </Button>
          <div className="inline-flex rounded-sm border border-stone-border bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium uppercase tracking-wider cursor-pointer',
                viewMode === 'list' ? 'bg-obsidian text-ivory' : 'text-stone-text hover:text-obsidian',
              )}
            >
              <List className="h-3.5 w-3.5" /> Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium uppercase tracking-wider cursor-pointer',
                viewMode === 'kanban' ? 'bg-obsidian text-ivory' : 'text-stone-text hover:text-obsidian',
              )}
            >
              <Kanban className="h-3.5 w-3.5" /> Kanban
            </button>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={handleExportCsv} disabled={inquiries.length === 0}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
        </div>
      </div>

      <div className="space-y-3 rounded-sm border border-stone-border bg-white p-4">
        {viewMode === 'list' ? (
          <div className="flex flex-wrap gap-2 border-b border-stone-border pb-3">
            <button
              type="button"
              onClick={() => setStatusFilter('')}
              className={cn(
                'rounded-sm border px-3 py-1.5 text-xs font-medium uppercase tracking-wider cursor-pointer',
                statusFilter === '' ? 'border-obsidian bg-obsidian text-ivory' : 'border-stone-border bg-ivory text-stone-text hover:text-obsidian',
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
                  'rounded-sm border px-3 py-1.5 text-xs font-medium uppercase tracking-wider cursor-pointer',
                  statusFilter === stage ? 'border-obsidian bg-obsidian text-ivory' : 'border-stone-border bg-ivory text-stone-text hover:text-obsidian',
                )}
              >
                {INQUIRY_STATUS_LABELS[stage]} ({counts[stage]})
              </button>
            ))}
          </div>
        ) : null}

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-text" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search client, phone, unit, project, or advisor..."
              className="w-full rounded-sm border border-stone-border bg-ivory py-2 pr-3 pl-9 text-xs text-obsidian focus:border-gold focus:outline-none"
            />
          </div>
          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-sm border border-stone-border bg-ivory px-3 py-2 text-xs font-medium text-obsidian focus:border-gold focus:outline-none lg:col-span-2"
          >
            <option value="">All Priorities</option>
            <option value="HIGH">Hot Priority</option>
            <option value="MEDIUM">Warm Priority</option>
            <option value="LOW">Cold Priority</option>
          </select>
          <select
            aria-label="Filter by source"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="rounded-sm border border-stone-border bg-ivory px-3 py-2 text-xs font-medium text-obsidian focus:border-gold focus:outline-none lg:col-span-2"
          >
            <option value="">All Sources</option>
            {LEAD_SOURCES.map((src) => (
              <option key={src} value={src}>{src}</option>
            ))}
          </select>
          <select
            aria-label="Filter by assigned advisor"
            value={advisorFilter}
            onChange={(e) => setAdvisorFilter(e.target.value)}
            className={cn(
              'rounded-sm border border-stone-border bg-ivory px-3 py-2 text-xs font-medium text-obsidian focus:border-gold focus:outline-none',
              hasFilters ? 'lg:col-span-2' : 'lg:col-span-3',
            )}
          >
            <option value="">All Advisors</option>
            <option value="UNASSIGNED">Unassigned Only</option>
            {SALES_ADVISORS.map((advisor) => (
              <option key={advisor} value={advisor}>{advisor}</option>
            ))}
          </select>
          {hasFilters ? (
            <Button type="button" variant="outline" size="sm" onClick={clearFilters} className="lg:col-span-1">
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </Button>
          ) : null}
        </div>
      </div>

      {error ? <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

      {loading ? (
        <p className="text-sm text-stone-text">Loading CRM leads...</p>
      ) : inquiries.length === 0 ? (
        <EmptyState
          title="No Leads Match This Filter"
          description="Try resetting filters or click '+ Add New Lead' to add a client into your CRM."
        />
      ) : (
        <div className={cn('transition-opacity', refreshing ? 'opacity-65' : 'opacity-100')}>
          {viewMode === 'list' ? (
            <InquiryTable inquiries={inquiries} onUpdateStatus={handleMoveStage} onDelete={handleDelete} />
          ) : (
            <InquiryKanbanBoard
              inquiries={inquiries}
              onMoveStage={handleMoveStage}
              onSelect={(lead) => router.push(`/admin/inquiries/${encodeURIComponent(lead.id)}`)}
            />
          )}
        </div>
      )}

      <LeadFormModal
        isOpen={createOpen}
        inquiry={null}
        properties={properties}
        onClose={() => setCreateOpen(false)}
        onCreate={handleCreateLead}
        onUpdate={async () => {}}
      />
    </div>
  );
}

export default function AdminInquiriesPage() {
  return (
    <AdminGuard>
      {({ token }) => (
        <Suspense fallback={<p className="text-sm text-stone-text">Loading CRM...</p>}>
          <InquiriesManager token={token} />
        </Suspense>
      )}
    </AdminGuard>
  );
}
