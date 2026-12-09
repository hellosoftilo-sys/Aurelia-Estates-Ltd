'use client';

import { Plus, Save, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import {
  createPropertyMilestone,
  deletePropertyMilestone,
  getPropertyProgress,
  updatePropertyMilestone,
} from '@/lib/api';
import type { ConstructionMilestone, Property } from '@/types';

interface ProgressManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: Property | null;
  token: string;
}

export function ProgressManagerModal({
  isOpen,
  onClose,
  property,
  token,
}: ProgressManagerModalProps) {
  const [milestones, setMilestones] = useState<ConstructionMilestone[]>([]);
  const [overall, setOverall] = useState(0);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [newOrder, setNewOrder] = useState('6');
  const [newName, setNewName] = useState('Landscaping & Courtyard Paving');
  const [newPct, setNewPct] = useState('0');
  const [newDate, setNewDate] = useState('Q3 2027');
  const [newSummary, setNewSummary] = useState('Scheduled exterior landscaping milestone.');
  const [adding, setAdding] = useState(false);

  const loadProgress = useCallback(async () => {
    if (!property) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getPropertyProgress(property.id);
      setMilestones(res.milestones);
      setOverall(res.overallPercentage);
      setNewOrder(String(res.milestones.length + 1));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch progress.');
    } finally {
      setLoading(false);
    }
  }, [property]);

  useEffect(() => {
    if (isOpen && property) {
      loadProgress();
    }
  }, [isOpen, property, loadProgress]);

  const updateLocalField = (
    id: string,
    field: 'percentage' | 'statusLabel' | 'updateDate' | 'summary',
    value: string | number,
  ) => {
    setMilestones((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const next = { ...m, [field]: value };
        if (field === 'percentage') {
          const pct = Number(value);
          next.statusLabel = pct >= 100 ? 'Completed' : pct > 0 ? 'In Progress' : 'Scheduled';
        }
        return next;
      }),
    );
  };

  const handleSaveRow = async (ms: ConstructionMilestone) => {
    if (!property) return;
    setSavingId(ms.id);
    setError(null);
    try {
      await updatePropertyMilestone(
        property.id,
        ms.id,
        {
          percentage: ms.percentage,
          statusLabel: ms.statusLabel,
          updateDate: ms.updateDate,
          summary: ms.summary,
        },
        token,
      );
      await loadProgress();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save milestone.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteRow = async (id: string, name: string) => {
    if (!property || !window.confirm(`Delete phase "${name}"?`)) return;
    await deletePropertyMilestone(property.id, id, token);
    await loadProgress();
  };

  const handleAddPhase = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!property) return;
    setAdding(true);
    setError(null);
    try {
      const pct = Math.min(100, Math.max(0, Number(newPct) || 0));
      await createPropertyMilestone(
        property.id,
        {
          phaseOrder: Number(newOrder) || 1,
          phaseName: newName.trim(),
          percentage: pct,
          statusLabel: pct >= 100 ? 'Completed' : pct > 0 ? 'In Progress' : 'Scheduled',
          updateDate: newDate.trim(),
          summary: newSummary.trim(),
        },
        token,
      );
      await loadProgress();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add milestone.');
    } finally {
      setAdding(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={property ? `Construction Progress — ${property.title}` : 'Construction Progress'}
      maxWidthClass="max-w-5xl"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between rounded-sm bg-obsidian p-4 text-ivory">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-gold-light">
              Overall Engineering Completion
            </p>
            <p className="font-editorial text-2xl">{overall}% Complete</p>
          </div>
          <div className="h-2.5 w-48 overflow-hidden rounded-full bg-white/15">
            <div style={{ width: `${overall}%` }} className="h-full bg-gold transition-all" />
          </div>
        </div>

        {error ? (
          <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
            {error}
          </div>
        ) : null}

        {loading ? (
          <p className="text-sm text-stone-text">Loading construction milestones...</p>
        ) : (
          <div className="space-y-3">
            {milestones.map((ms) => (
              <div
                key={ms.id}
                className="space-y-3 rounded-sm border border-stone-border bg-white p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-medium text-obsidian">
                    Phase {ms.phaseOrder}: {ms.phaseName}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      isLoading={savingId === ms.id}
                      onClick={() => handleSaveRow(ms)}
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-red-700 hover:bg-red-50"
                      onClick={() => handleDeleteRow(ms.id, ms.phaseName)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-text">
                      Progress ({ms.percentage}%)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={ms.percentage}
                      onChange={(e) =>
                        updateLocalField(ms.id, 'percentage', Number(e.target.value))
                      }
                      className="mt-2 w-full accent-gold cursor-pointer"
                    />
                  </div>
                  <Input
                    label="Status Label"
                    value={ms.statusLabel}
                    onChange={(e) => updateLocalField(ms.id, 'statusLabel', e.target.value)}
                  />
                  <Input
                    label="Target / Update Date"
                    value={ms.updateDate}
                    onChange={(e) => updateLocalField(ms.id, 'updateDate', e.target.value)}
                  />
                </div>

                <Input
                  label="Engineering Update Summary"
                  value={ms.summary}
                  onChange={(e) => updateLocalField(ms.id, 'summary', e.target.value)}
                />
              </div>
            ))}
          </div>
        )}

        <form
          onSubmit={handleAddPhase}
          className="grid gap-3 rounded-sm border border-stone-border bg-white p-4 sm:grid-cols-5"
        >
          <Input
            label="Order #"
            type="number"
            value={newOrder}
            onChange={(e) => setNewOrder(e.target.value)}
            required
          />
          <Input
            label="Phase Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
          />
          <Input
            label="Progress %"
            type="number"
            value={newPct}
            onChange={(e) => setNewPct(e.target.value)}
            required
          />
          <Input
            label="Date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            required
          />
          <div className="flex items-end">
            <Button type="submit" size="md" isLoading={adding} className="w-full">
              <Plus className="h-4 w-4" />
              Add Phase
            </Button>
          </div>
          <div className="sm:col-span-5">
            <Input
              label="Summary"
              value={newSummary}
              onChange={(e) => setNewSummary(e.target.value)}
              required
            />
          </div>
        </form>
      </div>
    </Modal>
  );
}
