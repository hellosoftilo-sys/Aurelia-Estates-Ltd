'use client';

import { Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { ProgressManagerModal } from '@/components/admin/ProgressManagerModal';
import { PropertyFormModal } from '@/components/admin/PropertyFormModal';
import { PropertyTable } from '@/components/admin/PropertyTable';
import { UnitManagerModal } from '@/components/admin/UnitManagerModal';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  createProperty,
  deleteProperty,
  getProperties,
  togglePropertyFeatured,
  updateProperty,
} from '@/lib/api';
import type { CreatePropertyPayload, Property } from '@/types';

function PropertiesManager({ token }: { token: string }) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [unitsProperty, setUnitsProperty] = useState<Property | null>(null);
  const [progressProperty, setProgressProperty] = useState<Property | null>(null);

  const loadProperties = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getProperties({ limit: 50 }, { allowFallback: false });
      setProperties(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch properties.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  const handleSave = async (payload: CreatePropertyPayload) => {
    if (editingProperty) {
      await updateProperty(editingProperty.id, payload, token);
    } else {
      await createProperty(payload, token);
    }
    await loadProperties();
  };

  const handleToggleFeatured = async (property: Property) => {
    await togglePropertyFeatured(property.id, token);
    await loadProperties();
  };

  const handleDelete = async (property: Property) => {
    if (!window.confirm(`Delete "${property.title}" permanently?`)) return;
    await deleteProperty(property.id, token);
    await loadProperties();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Portfolio Management
          </p>
          <h1 className="mt-1 font-editorial text-3xl text-obsidian">Properties</h1>
        </div>
        <Button
          type="button"
          variant="primary"
          onClick={() => {
            setEditingProperty(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add Property
        </Button>
      </div>

      {error ? (
        <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {loading ? (
        <p className="text-sm text-stone-text">Loading projects...</p>
      ) : properties.length === 0 ? (
        <EmptyState
          title="No Properties Found"
          description="Create your first residential or commercial project to publish it on the public showcase."
        />
      ) : (
        <PropertyTable
          properties={properties}
          onEdit={(prop) => {
            setEditingProperty(prop);
            setModalOpen(true);
          }}
          onManageUnits={(prop) => setUnitsProperty(prop)}
          onManageProgress={(prop) => setProgressProperty(prop)}
          onToggleFeatured={handleToggleFeatured}
          onDelete={handleDelete}
        />
      )}

      <PropertyFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        token={token}
        initialProperty={editingProperty}
        onSubmit={handleSave}
      />

      <UnitManagerModal
        isOpen={Boolean(unitsProperty)}
        onClose={() => setUnitsProperty(null)}
        property={unitsProperty}
        token={token}
      />

      <ProgressManagerModal
        isOpen={Boolean(progressProperty)}
        onClose={() => setProgressProperty(null)}
        property={progressProperty}
        token={token}
      />
    </div>
  );
}

export default function AdminPropertiesPage() {
  return <AdminGuard>{({ token }) => <PropertiesManager token={token} />}</AdminGuard>;
}
