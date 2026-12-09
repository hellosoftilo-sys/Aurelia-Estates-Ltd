'use client';

import {
  Bath,
  BedDouble,
  Calculator,
  Car,
  Compass,
  Layers,
  Maximize2,
  MessageCircle,
  Send,
} from 'lucide-react';
import { useState } from 'react';
import { InquiryForm } from '@/components/property/InquiryForm';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { UNIT_STATUS_LABELS } from '@/lib/constants';
import {
  calculateEmiBreakdown,
  formatBdtCroreLakh,
  resolveInitialUnitPrice,
} from '@/lib/finance';
import { buildWhatsAppUrl } from '@/lib/formatters';
import type { CompanyInfo, Property, PropertyUnit, UnitStatus } from '@/types';

const UNIT_BADGE: Record<UnitStatus, BadgeVariant> = {
  AVAILABLE: 'emerald',
  RESERVED: 'amber',
  SOLD: 'slate',
};

interface UnitDetailPanelProps {
  property: Property;
  unit: PropertyUnit | null;
  company: CompanyInfo;
  onCalculateEmi?: (unit: PropertyUnit) => void;
}

export function UnitDetailPanel({
  property,
  unit,
  company,
  onCalculateEmi,
}: UnitDetailPanelProps) {
  const [inquiryOpen, setInquiryOpen] = useState(false);

  if (!unit) {
    return (
      <div className="flex min-h-[340px] flex-col items-center justify-center rounded-sm border border-dashed border-stone-border bg-ivory/60 p-8 text-center lg:sticky lg:top-36">
        <Layers className="h-8 w-8 text-gold-dark" />
        <h4 className="mt-4 font-editorial text-xl text-obsidian">Select a Unit or Floor</h4>
        <p className="mt-2 max-w-xs text-sm text-stone-text">
          Click any floor plate or unit tile to inspect dimensions, orientation, EMI preview, and availability.
        </p>
      </div>
    );
  }

  const unitPriceBdt = resolveInitialUnitPrice(property, unit);
  const emiPreview = calculateEmiBreakdown(unitPriceBdt, 20, 11.25, 20);
  const unitLabel = `${property.title} — Unit ${unit.unitCode} (${unit.floorLabel})`;
  const whatsappHref = buildWhatsAppUrl(
    company.whatsappNumber,
    `Hello ${company.companyName}, I would like pricing & booking details for Unit ${unit.unitCode} (${unit.floorLabel}, ${unit.sizeLabel}) at ${property.title}.`,
  );

  return (
    <>
      <div className="flex flex-col justify-between rounded-sm border border-stone-border bg-white p-6 shadow-sm lg:sticky lg:top-36">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-stone-border pb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-dark">
                {unit.floorLabel}
              </p>
              <h4 className="mt-1 font-editorial text-2xl text-obsidian">
                Unit {unit.unitCode}
              </h4>
              <p className="text-xs text-stone-text">{unit.unitType}</p>
            </div>
            <Badge variant={UNIT_BADGE[unit.status]}>{UNIT_STATUS_LABELS[unit.status]}</Badge>
          </div>

          <div className="rounded-sm bg-obsidian px-4 py-3.5 text-ivory">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-gold-light">
                  Indicative Unit Price
                </p>
                <p className="mt-0.5 font-editorial text-2xl text-ivory">{unit.priceLabel}</p>
              </div>
              {unit.pricePerSqft ? (
                <span className="text-[11px] text-ivory/75">
                  BDT {unit.pricePerSqft.toLocaleString('en-US')}/sqft
                </span>
              ) : null}
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2 text-[11px]">
              <span className="text-ivory/70">Est. EMI (20% Down, 20 Yrs)</span>
              <span className="font-semibold text-gold-light">
                {formatBdtCroreLakh(emiPreview.monthlyEmi)}/mo
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-sm border border-stone-border bg-ivory/60 p-3">
              <span className="flex items-center gap-1.5 text-stone-text">
                <Maximize2 className="h-3.5 w-3.5 text-gold-dark" />
                Area
              </span>
              <p className="mt-1 font-semibold text-obsidian">{unit.sizeLabel}</p>
            </div>
            <div className="rounded-sm border border-stone-border bg-ivory/60 p-3">
              <span className="flex items-center gap-1.5 text-stone-text">
                <Compass className="h-3.5 w-3.5 text-gold-dark" />
                Orientation
              </span>
              <p className="mt-1 font-semibold text-obsidian">{unit.facing}</p>
            </div>
            {unit.bedrooms !== null ? (
              <div className="rounded-sm border border-stone-border bg-ivory/60 p-3">
                <span className="flex items-center gap-1.5 text-stone-text">
                  <BedDouble className="h-3.5 w-3.5 text-gold-dark" />
                  Bedrooms
                </span>
                <p className="mt-1 font-semibold text-obsidian">{unit.bedrooms} Suites</p>
              </div>
            ) : null}
            {unit.bathrooms !== null ? (
              <div className="rounded-sm border border-stone-border bg-ivory/60 p-3">
                <span className="flex items-center gap-1.5 text-stone-text">
                  <Bath className="h-3.5 w-3.5 text-gold-dark" />
                  Bathrooms
                </span>
                <p className="mt-1 font-semibold text-obsidian">{unit.bathrooms} Baths</p>
              </div>
            ) : null}
            {unit.parkingBays > 0 ? (
              <div className="col-span-2 rounded-sm border border-stone-border bg-ivory/60 p-3">
                <span className="flex items-center gap-1.5 text-stone-text">
                  <Car className="h-3.5 w-3.5 text-gold-dark" />
                  Basement Parking
                </span>
                <p className="mt-1 font-semibold text-obsidian">
                  {unit.parkingBays} Dedicated Parking Bays
                </p>
              </div>
            ) : null}
          </div>

          {unit.notes ? (
            <p className="rounded-sm border border-gold/25 bg-gold/5 px-3.5 py-2.5 text-xs leading-relaxed text-obsidian/85">
              {unit.notes}
            </p>
          ) : null}
        </div>

        <div className="mt-5 space-y-2.5 border-t border-stone-border pt-4">
          <Button
            type="button"
            variant={unit.status === 'SOLD' ? 'outline' : 'secondary'}
            className="w-full"
            onClick={() => setInquiryOpen(true)}
          >
            <Send className="h-4 w-4" />
            {unit.status === 'SOLD'
              ? 'Join Waitlist for Similar Units'
              : unit.status === 'RESERVED'
                ? `Inquire Backup for ${unit.unitCode}`
                : `Reserve / Inquire Unit ${unit.unitCode}`}
          </Button>

          <div className="grid grid-cols-2 gap-2.5">
            {onCalculateEmi ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => onCalculateEmi(unit)}
              >
                <Calculator className="h-3.5 w-3.5" />
                Full EMI Plan
              </Button>
            ) : null}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#1C7C54] px-3 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#176846] ${onCalculateEmi ? '' : 'col-span-2'}`}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>

      <Modal
        isOpen={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        title={`Unit ${unit.unitCode} — Consultation Request`}
        maxWidthClass="max-w-lg"
      >
        <InquiryForm
          propertyId={property.id}
          preferredProperty={unitLabel}
          heading={`Inquire About Unit ${unit.unitCode}`}
          subheading={`${unit.floorLabel} • ${unit.sizeLabel} • ${unit.priceLabel}`}
        />
      </Modal>
    </>
  );
}
