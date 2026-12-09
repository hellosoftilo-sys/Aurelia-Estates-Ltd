'use client';

import { Calculator, Landmark, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { EmiSummaryPanel } from '@/components/property/EmiSummaryPanel';
import { InquiryForm } from '@/components/property/InquiryForm';
import { MilestoneScheduleCard } from '@/components/property/MilestoneScheduleCard';
import { Modal } from '@/components/ui/Modal';
import {
  BANK_LOAN_PRESETS,
  type BankLoanPreset,
  calculateEmiBreakdown,
  formatBdtCroreLakh,
  formatBdtExact,
  resolveInitialUnitPrice,
} from '@/lib/finance';
import { cn } from '@/lib/utils';
import type { Property, PropertyUnit } from '@/types';

interface EmiPaymentCalculatorProps {
  property: Property;
  selectedUnit: PropertyUnit | null;
}

export function EmiPaymentCalculator({
  property,
  selectedUnit,
}: EmiPaymentCalculatorProps) {
  const unitDerivedPrice = useMemo(
    () => resolveInitialUnitPrice(property, selectedUnit),
    [property, selectedUnit],
  );

  const [mode, setMode] = useState<'EMI' | 'MILESTONE'>('EMI');
  const [selectedBankId, setSelectedBankId] = useState<BankLoanPreset['id']>('scb');
  const [priceBdt, setPriceBdt] = useState<number>(unitDerivedPrice);
  const [downPercent, setDownPercent] = useState<number>(15);
  const [annualRate, setAnnualRate] = useState<number>(11.25);
  const [tenureYears, setTenureYears] = useState<number>(20);
  const [inquiryOpen, setInquiryOpen] = useState(false);

  useEffect(() => {
    setPriceBdt(unitDerivedPrice);
  }, [unitDerivedPrice]);

  const activeBank =
    BANK_LOAN_PRESETS.find((b) => b.id === selectedBankId) ?? BANK_LOAN_PRESETS[0];

  const handleBankSelect = (preset: BankLoanPreset) => {
    setSelectedBankId(preset.id);
    setAnnualRate(preset.rate);
    if (downPercent < preset.minDownPercent) {
      setDownPercent(preset.minDownPercent);
    }
    if (tenureYears > preset.maxTenureYears) {
      setTenureYears(preset.maxTenureYears);
    }
  };

  const minSliderPrice = Math.max(5000000, Math.round(unitDerivedPrice * 0.5));
  const maxSliderPrice = Math.max(minSliderPrice + 10000000, Math.round(unitDerivedPrice * 1.5));
  const emi = useMemo(
    () => calculateEmiBreakdown(priceBdt, downPercent, annualRate, tenureYears),
    [priceBdt, downPercent, annualRate, tenureYears],
  );

  const bookingDown15 = Math.round(priceBdt * 0.15);
  const unitTag = selectedUnit
    ? `Unit ${selectedUnit.unitCode} (${selectedUnit.floorLabel})`
    : property.title;

  return (
    <>
      <section className="space-y-6 rounded-sm border border-stone-border bg-white p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-stone-border pb-5 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
              Financial Advisory Tool
            </p>
            <h2 className="mt-1 font-editorial text-2xl text-obsidian">
              Smart BDT EMI & Milestone Payment Calculator
            </h2>
            <p className="mt-1 text-xs text-stone-text">
              {selectedUnit
                ? `Synced live with ${unitTag} — ${selectedUnit.sizeLabel}`
                : `Estimated from ${property.title} indicative pricing`}
            </p>
          </div>

          <div className="inline-flex rounded-sm border border-stone-border bg-ivory p-1">
            <button
              type="button"
              onClick={() => setMode('EMI')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-sm px-3.5 py-2 text-xs font-medium uppercase tracking-wider transition-colors cursor-pointer',
                mode === 'EMI' ? 'bg-obsidian text-ivory' : 'text-stone-text hover:text-obsidian',
              )}
            >
              <Calculator className="h-3.5 w-3.5" />
              Bank Home Loan EMI
            </button>
            <button
              type="button"
              onClick={() => setMode('MILESTONE')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-sm px-3.5 py-2 text-xs font-medium uppercase tracking-wider transition-colors cursor-pointer',
                mode === 'MILESTONE'
                  ? 'bg-obsidian text-ivory'
                  : 'text-stone-text hover:text-obsidian',
              )}
            >
              <Landmark className="h-3.5 w-3.5" />
              Milestone Schedule
            </button>
          </div>
        </div>

        {mode === 'MILESTONE' ? (
          <MilestoneScheduleCard totalPriceBdt={priceBdt} propertyStatus={property.status} />
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Interactive Sliders & Bank Presets */}
            <div className="space-y-6 lg:col-span-7">
              <div>
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-stone-text">
                  Partner Bank Home Loan Presets
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {BANK_LOAN_PRESETS.map((bank) => {
                    const active = bank.id === activeBank.id;
                    return (
                      <button
                        key={bank.id}
                        type="button"
                        onClick={() => handleBankSelect(bank)}
                        className={cn(
                          'rounded-sm border p-3 text-left transition-all cursor-pointer',
                          active
                            ? 'border-gold-dark bg-obsidian text-ivory shadow-sm'
                            : 'border-stone-border bg-ivory/60 text-obsidian hover:border-gold',
                        )}
                      >
                        <p className="text-xs font-bold tracking-wide">{bank.shortName}</p>
                        <p className={cn('text-[11px]', active ? 'text-gold-light' : 'text-gold-dark')}>
                          {bank.rate.toFixed(2)}% p.a.
                        </p>
                        <p className={cn('mt-0.5 text-[10px] truncate', active ? 'text-ivory/70' : 'text-stone-text')}>
                          {bank.name}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase tracking-wider text-stone-text">
                      Property / Unit Price
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-obsidian">
                        {formatBdtCroreLakh(priceBdt)}
                      </span>
                      {priceBdt !== unitDerivedPrice ? (
                        <button
                          type="button"
                          onClick={() => setPriceBdt(unitDerivedPrice)}
                          className="inline-flex items-center gap-1 text-[11px] text-gold-dark hover:underline cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Sync Unit
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <input
                    type="range"
                    min={minSliderPrice}
                    max={maxSliderPrice}
                    step={250000}
                    value={priceBdt}
                    onChange={(e) => setPriceBdt(Number(e.target.value))}
                    className="w-full accent-gold cursor-pointer"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase tracking-wider text-stone-text">
                      Down Payment ({downPercent}%)
                    </span>
                    <span className="font-semibold text-obsidian">
                      {formatBdtCroreLakh(emi.downPayment)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={70}
                    step={5}
                    value={downPercent}
                    onChange={(e) => setDownPercent(Number(e.target.value))}
                    className="w-full accent-gold cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-stone-text">
                    <span>15% Booking: {formatBdtCroreLakh(bookingDown15)}</span>
                    <span>70% Max</span>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold uppercase tracking-wider text-stone-text">
                        Interest Rate
                      </span>
                      <span className="font-semibold text-obsidian">{annualRate.toFixed(2)}% p.a.</span>
                    </div>
                    <input
                      type="range"
                      min={7.5}
                      max={15.5}
                      step={0.05}
                      value={annualRate}
                      onChange={(e) => setAnnualRate(Number(e.target.value))}
                      className="w-full accent-gold cursor-pointer"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold uppercase tracking-wider text-stone-text">
                        Loan Tenure
                      </span>
                      <span className="font-semibold text-obsidian">{tenureYears} Years</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={25}
                      step={1}
                      value={tenureYears}
                      onChange={(e) => setTenureYears(Number(e.target.value))}
                      className="w-full accent-gold cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>

            <EmiSummaryPanel
              activeBank={activeBank}
              annualRate={annualRate}
              tenureYears={tenureYears}
              downPercent={downPercent}
              bookingDown15={bookingDown15}
              emi={emi}
              onRequestSheet={() => setInquiryOpen(true)}
            />
          </div>
        )}
      </section>

      <Modal
        isOpen={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        title="Personalized Payment & Bank Finance Sheet"
        maxWidthClass="max-w-lg"
      >
        <InquiryForm
          propertyId={property.id}
          preferredProperty={`${unitTag} — ${activeBank.name} (${downPercent}% Down, ${tenureYears} Yrs @ ${formatBdtExact(emi.monthlyEmi)}/mo)`}
          heading="Request Payment Schedule"
          subheading={`${formatBdtCroreLakh(priceBdt)} • ${activeBank.name} (${annualRate.toFixed(2)}% p.a.)`}
        />
      </Modal>
    </>
  );
}
