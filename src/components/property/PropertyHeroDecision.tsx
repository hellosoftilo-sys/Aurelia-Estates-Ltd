'use client';

import {
  ArrowRight,
  CalendarCheck,
  Download,
  MapPin,
  MessageCircle,
  PhoneCall,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { STATUS_LABELS, TYPE_LABELS } from '@/lib/constants';
import {
  buildWhatsAppUrl,
  formatPricePerSqft,
  resolveAssetUrl,
} from '@/lib/formatters';
import type { CompanyInfo, Property } from '@/types';

interface PropertyHeroDecisionProps {
  property: Property;
  company: CompanyInfo;
  availableUnitsCount: number;
  overallProgress: number;
  onBookVisit: () => void;
  onJumpToUnits: () => void;
}

export function PropertyHeroDecision({
  property,
  company,
  availableUnitsCount,
  overallProgress,
  onBookVisit,
  onJumpToUnits,
}: PropertyHeroDecisionProps) {
  const brochureHref = resolveAssetUrl(property.brochureUrl);
  const whatsappHref = buildWhatsAppUrl(
    company.whatsappNumber,
    `Hello ${company.companyName}, I am interested in "${property.title}" (${property.location}). Please share unit availability and pricing details.`,
  );

  const keyStats = [
    { label: 'Unit / Plot Size', value: property.flatSize },
    { label: 'Land Area', value: property.landArea },
    { label: 'Configuration', value: property.totalFloors },
    { label: 'Handover Target', value: property.handoverDate },
  ];

  return (
    <div className="flex h-full flex-col justify-between rounded-sm border border-stone-border bg-white p-6 shadow-sm">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="gold">{STATUS_LABELS[property.status]}</Badge>
          <Badge variant="dark">{TYPE_LABELS[property.type]}</Badge>
          {availableUnitsCount > 0 ? (
            <Badge variant="emerald">{availableUnitsCount} Units Open</Badge>
          ) : null}
          {overallProgress > 0 ? (
            <Badge variant="slate">{overallProgress}% Built</Badge>
          ) : null}
        </div>

        <div className="space-y-2">
          <h1 className="font-editorial text-2xl font-normal leading-tight text-obsidian sm:text-3xl">
            {property.title}
          </h1>
          <p className="flex items-start gap-1.5 text-xs text-stone-text sm:text-sm">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
            <span>{property.address}</span>
          </p>
        </div>

        <div className="rounded-sm bg-obsidian px-4 py-3.5 text-ivory">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-light">
            Indicative Offering
          </p>
          <p className="mt-1 font-editorial text-2xl text-ivory">
            {formatPricePerSqft(property.pricePerSqft, property.priceLabel)}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {keyStats.map((item) => (
            <div
              key={item.label}
              className="rounded-sm border border-stone-border bg-ivory/60 px-3 py-2.5"
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-text">
                {item.label}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-obsidian">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-2.5 border-t border-stone-border pt-4">
        <Button
          type="button"
          variant="secondary"
          size="lg"
          className="w-full"
          onClick={onBookVisit}
        >
          <CalendarCheck className="h-4 w-4" />
          Book Private Site Visit
        </Button>

        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#1C7C54] px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#176846]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </a>
          <a
            href={brochureHref}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-stone-border bg-ivory px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-obsidian transition-colors hover:border-obsidian hover:bg-ivory-muted"
          >
            <Download className="h-3.5 w-3.5" />
            Brochure PDF
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <a
            href={`tel:${company.phone.replace(/\s+/g, '')}`}
            className="inline-flex items-center gap-1.5 font-medium text-stone-text hover:text-obsidian"
          >
            <PhoneCall className="h-3.5 w-3.5 text-gold-dark" />
            {company.phone}
          </a>
          {availableUnitsCount > 0 ? (
            <button
              type="button"
              onClick={onJumpToUnits}
              className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider text-gold-dark hover:underline cursor-pointer"
            >
              Inspect {availableUnitsCount} Units
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
