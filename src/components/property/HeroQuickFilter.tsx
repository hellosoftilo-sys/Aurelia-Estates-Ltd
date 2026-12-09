'use client';

import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { PROPERTY_STATUS_OPTIONS, PROPERTY_TYPE_OPTIONS } from '@/lib/constants';

interface HeroQuickFilterProps {
  locations: string[];
}

export function HeroQuickFilter({ locations }: HeroQuickFilterProps) {
  const router = useRouter();
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set('location', location);
    if (type) params.set('type', type);
    if (status) params.set('status', status);
    const qs = params.toString();
    router.push(qs ? `/properties?${qs}` : '/properties');
  };

  return (
    <form
      onSubmit={handleSearch}
      className="grid gap-4 rounded-sm border border-stone-border bg-ivory/95 p-5 shadow-2xl backdrop-blur-md md:grid-cols-4 md:items-end"
    >
      <Select
        label="Location"
        placeholder="All Neighbourhoods"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        options={locations.map((loc) => ({ value: loc, label: loc }))}
      />
      <Select
        label="Property Type"
        placeholder="All Types"
        value={type}
        onChange={(e) => setType(e.target.value)}
        options={PROPERTY_TYPE_OPTIONS}
      />
      <Select
        label="Project Status"
        placeholder="All Statuses"
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        options={PROPERTY_STATUS_OPTIONS}
      />
      <Button type="submit" size="lg" variant="secondary" className="w-full">
        <Search className="h-4 w-4" />
        Find Residences
      </Button>
    </form>
  );
}
