'use client';

import { Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import {
  createPropertyUnit,
  deletePropertyUnit,
  getPropertyUnits,
  updatePropertyUnit,
} from '@/lib/api';
import type { Property, PropertyUnit, UnitStatus, UnitSummary } from '@/types';

interface UnitManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: Property | null;
  token: string;
}

export function UnitManagerModal({
  isOpen,
  onClose,
  property,
  token,
}: UnitManagerModalProps) {
  const [units, setUnits] = useState<PropertyUnit[]>([]);
  const [summary, setSummary] = useState<UnitSummary>({
    total: 0,
    available: 0,
    reserved: 0,
    sold: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [floorNumber, setFloorNumber] = useState('11');
  const [floorLabel, setFloorLabel] = useState('11th Floor');
  const [unitCode, setUnitCode] = useState('11A');
  const [unitType, setUnitType] = useState('Executive Suite');
  const [sizeSqft, setSizeSqft] = useState('3200');
  const [facing, setFacing] = useState('South-East');
  const [priceLabel, setPriceLabel] = useState('BDT 10.50 Crore');
  const [adding, setAdding] = useState(false);

  const loadUnits = useCallback(async () => {
    if (!property) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getPropertyUnits(property.id);
      setUnits(res.units);
      setSummary(res.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load units.');
    } finally {
      setLoading(false);
    }
  }, [property]);

  useEffect(() => {
    if (isOpen && property) {
      loadUnits();
    }
  }, [isOpen, property, loadUnits]);

  const handleStatusChange = async (unitId: string, status: UnitStatus) => {
    if (!property) return;
    try {
      await updatePropertyUnit(property.id, unitId, { status }, token);
      await loadUnits();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update unit status.');
    }
  };

  const handleDelete = async (unitId: string, code: string) => {
    if (!property || !window.confirm(`Delete unit ${code}?`)) return;
    try {
      await deletePropertyUnit(property.id, unitId, token);
      await loadUnits();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete unit.');
    }
  };

  const handleAddUnit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!property) return;
    setAdding(true);
    setError(null);
    try {
      const sqft = Math.max(1, Number(sizeSqft) || 1);
      await createPropertyUnit(
        property.id,
        {
          floorNumber: Number(floorNumber) || 1,
          floorLabel: floorLabel.trim(),
          unitCode: unitCode.trim(),
          unitType: unitType.trim(),
          sizeSqft: sqft,
          sizeLabel: `${sqft.toLocaleString('en-US')} Sqft`,
          facing: facing.trim(),
          priceLabel: priceLabel.trim(),
          status: 'AVAILABLE',
        },
        token,
      );
      await loadUnits();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add unit.');
    } finally {
      setAdding(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={property ? `Floor & Unit Inventory — ${property.title}` : 'Unit Inventory'}
      maxWidthClass="max-w-5xl"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-sm border border-stone-border bg-white p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-stone-text">Total Units</p>
            <p className="mt-1 font-editorial text-2xl text-obsidian">{summary.total}</p>
          </div>
          <div className="rounded-sm border border-emerald-700/30 bg-emerald-950/5 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-emerald-800">Available</p>
            <p className="mt-1 font-editorial text-2xl text-emerald-900">{summary.available}</p>
          </div>
          <div className="rounded-sm border border-gold/40 bg-gold/10 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-gold-dark">Reserved</p>
            <p className="mt-1 font-editorial text-2xl text-obsidian">{summary.reserved}</p>
          </div>
          <div className="rounded-sm border border-stone-border bg-ivory-muted p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-stone-text">Sold</p>
            <p className="mt-1 font-editorial text-2xl text-obsidian">{summary.sold}</p>
          </div>
        </div>

        {error ? (
          <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
            {error}
          </div>
        ) : null}

        <form
          onSubmit={handleAddUnit}
          className="grid gap-3 rounded-sm border border-stone-border bg-white p-4 sm:grid-cols-4"
        >
          <Input
            label="Floor #"
            type="number"
            value={floorNumber}
            onChange={(e) => setFloorNumber(e.target.value)}
            required
          />
          <Input
            label="Floor Label"
            value={floorLabel}
            onChange={(e) => setFloorLabel(e.target.value)}
            required
          />
          <Input
            label="Unit Code"
            value={unitCode}
            onChange={(e) => setUnitCode(e.target.value)}
            required
          />
          <Input
            label="Unit Type"
            value={unitType}
            onChange={(e) => setUnitType(e.target.value)}
            required
          />
          <Input
            label="Area (Sqft)"
            type="number"
            value={sizeSqft}
            onChange={(e) => setSizeSqft(e.target.value)}
            required
          />
          <Input
            label="Orientation"
            value={facing}
            onChange={(e) => setFacing(e.target.value)}
            required
          />
          <Input
            label="Price Label"
            value={priceLabel}
            onChange={(e) => setPriceLabel(e.target.value)}
            required
          />
          <div className="flex items-end">
            <Button type="submit" size="md" isLoading={adding} className="w-full">
              <Plus className="h-4 w-4" />
              Add Unit
            </Button>
          </div>
        </form>

        {loading ? (
          <p className="text-sm text-stone-text">Loading unit inventory...</p>
        ) : (
          <div className="max-h-[360px] overflow-auto rounded-sm border border-stone-border bg-white">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="sticky top-0 border-b border-stone-border bg-ivory-muted text-[11px] font-semibold uppercase tracking-wider text-stone-text">
                <tr>
                  <th className="px-4 py-3">Unit</th>
                  <th className="px-3 py-3">Floor</th>
                  <th className="px-3 py-3">Size</th>
                  <th className="px-3 py-3">Facing</th>
                  <th className="px-3 py-3">Price</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-border">
                {units.map((u) => (
                  <tr key={u.id} className="hover:bg-ivory/50">
                    <td className="px-4 py-2.5 font-semibold text-obsidian">{u.unitCode}</td>
                    <td className="px-3 py-2.5 text-stone-text">{u.floorLabel}</td>
                    <td className="px-3 py-2.5 text-obsidian">{u.sizeLabel}</td>
                    <td className="px-3 py-2.5 text-stone-text">{u.facing}</td>
                    <td className="px-3 py-2.5 font-medium text-obsidian">{u.priceLabel}</td>
                    <td className="px-3 py-2.5">
                      <select
                        value={u.status}
                        onChange={(e) =>
                          handleStatusChange(u.id, e.target.value as UnitStatus)
                        }
                        className="rounded-sm border border-stone-border bg-ivory px-2 py-1 text-xs font-medium text-obsidian focus:border-gold focus:outline-none"
                      >
                        <option value="AVAILABLE">Available</option>
                        <option value="RESERVED">Reserved</option>
                        <option value="SOLD">Sold</option>
                      </select>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-red-700 hover:bg-red-50"
                        onClick={() => handleDelete(u.id, u.unitCode)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modal>
  );
}
