'use client';

import { RotateCcw, Search } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useDebounce } from '@/hooks/useDebounce';
import { PROPERTY_STATUS_OPTIONS, PROPERTY_TYPE_OPTIONS } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface PropertyFilterProps {
  locations: string[];
  initialValues: {
    status?: string;
    type?: string;
    location?: string;
    search?: string;
  };
}

export function PropertyFilter({ locations, initialValues }: PropertyFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [status, setStatus] = useState(initialValues.status ?? '');
  const [type, setType] = useState(initialValues.type ?? '');
  const [location, setLocation] = useState(initialValues.location ?? '');
  const [search, setSearch] = useState(initialValues.search ?? '');

  const debouncedSearch = useDebounce(search, 350);

  const pushFilters = (next: {
    status?: string;
    type?: string;
    location?: string;
    search?: string;
  }) => {
    const params = new URLSearchParams();
    if (next.status) params.set('status', next.status);
    if (next.type) params.set('type', next.type);
    if (next.location) params.set('location', next.location);
    if (next.search?.trim()) params.set('search', next.search.trim());
    const qs = params.toString();
    router.push(qs ? `/properties?${qs}` : '/properties');
  };

  useEffect(() => {
    const currentSearch = searchParams.get('search') ?? '';
    if (debouncedSearch !== currentSearch) {
      pushFilters({ status, type, location, search: debouncedSearch });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const handleReset = () => {
    setStatus('');
    setType('');
    setLocation('');
    setSearch('');
    router.push('/properties');
  };

  const statusTabs = [{ value: '', label: 'All Projects' }, ...PROPERTY_STATUS_OPTIONS];

  return (
    <div className="space-y-6 rounded-sm border border-stone-border bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-border pb-4">
        <div className="flex flex-wrap gap-2">
          {statusTabs.map((tab) => (
            <button
              key={tab.value || 'ALL'}
              type="button"
              onClick={() => {
                setStatus(tab.value);
                pushFilters({ status: tab.value, type, location, search });
              }}
              className={cn(
                'rounded-sm px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer',
                status === tab.value
                  ? 'bg-obsidian text-ivory'
                  : 'bg-ivory-muted text-stone-text hover:text-obsidian',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {(status || type || location || search) && (
          <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="relative">
          <Input
            label="Keyword Search"
            placeholder="Project name, road, or keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
          <Search className="pointer-events-none absolute left-3 top-[34px] h-4 w-4 text-stone-text" />
        </div>

        <Select
          label="Neighbourhood"
          placeholder="All Neighbourhoods"
          value={location}
          onChange={(e) => {
            const val = e.target.value;
            setLocation(val);
            pushFilters({ status, type, location: val, search });
          }}
          options={locations.map((loc) => ({ value: loc, label: loc }))}
        />

        <Select
          label="Property Category"
          placeholder="All Categories"
          value={type}
          onChange={(e) => {
            const val = e.target.value;
            setType(val);
            pushFilters({ status, type: val, location, search });
          }}
          options={PROPERTY_TYPE_OPTIONS}
        />
      </div>
    </div>
  );
}
