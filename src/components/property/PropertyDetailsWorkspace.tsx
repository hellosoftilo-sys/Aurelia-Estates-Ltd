'use client';

import {
  ArrowRight,
  Calculator,
  CalendarCheck,
  CheckCircle2,
  Compass,
  HardHat,
  Layers,
  LayoutGrid,
  MapPin,
  MessageCircle,
  PhoneCall,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { ConstructionProgressTimeline } from '@/components/property/ConstructionProgressTimeline';
import { EmiPaymentCalculator } from '@/components/property/EmiPaymentCalculator';
import { FloorPlanViewer } from '@/components/property/FloorPlanViewer';
import { InquiryForm } from '@/components/property/InquiryForm';
import { PropertyGallery } from '@/components/property/PropertyGallery';
import { PropertyHeroDecision } from '@/components/property/PropertyHeroDecision';
import { PropertyMap } from '@/components/property/PropertyMap';
import { PropertySpecsGrid } from '@/components/property/PropertySpecsGrid';
import { UnitAvailabilityMatrix } from '@/components/property/UnitAvailabilityMatrix';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { buildWhatsAppUrl } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type { CompanyInfo, Property } from '@/types';

type DetailTab = 'overview' | 'floorplan' | 'units' | 'emi' | 'progress' | 'location';

interface PropertyDetailsWorkspaceProps {
  property: Property;
  company: CompanyInfo;
}

export function PropertyDetailsWorkspace({
  property,
  company,
}: PropertyDetailsWorkspaceProps) {
  const units = property.units ?? [];
  const milestones = property.constructionMilestones ?? [];

  const availableUnitsCount = units.filter((u) => u.status === 'AVAILABLE').length;
  const overallProgress =
    milestones.length > 0
      ? Math.round(milestones.reduce((sum, m) => sum + m.percentage, 0) / milestones.length)
      : 0;

  const initialUnit = units.find((u) => u.status === 'AVAILABLE') ?? units[0] ?? null;

  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(initialUnit?.id ?? null);
  const [visitModalOpen, setVisitModalOpen] = useState(false);

  const tabsAnchorRef = useRef<HTMLDivElement | null>(null);

  const selectedUnit = units.find((u) => u.id === selectedUnitId) ?? initialUnit;

  const switchTab = (tab: DetailTab, shouldScroll = true) => {
    setActiveTab(tab);
    if (shouldScroll && tabsAnchorRef.current) {
      tabsAnchorRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const whatsappHref = buildWhatsAppUrl(
    company.whatsappNumber,
    `Hello ${company.companyName}, I am interested in "${property.title}" (${property.location}).`,
  );

  const tabs: Array<{
    id: DetailTab;
    label: string;
    icon: typeof Compass;
    badge?: string;
  }> = [
    { id: 'overview', label: 'Overview', icon: Compass },
    { id: 'floorplan', label: 'Floor Plan', icon: LayoutGrid },
    {
      id: 'units',
      label: 'Units',
      icon: Layers,
      badge: availableUnitsCount > 0 ? `${availableUnitsCount} Open` : undefined,
    },
    { id: 'emi', label: 'EMI & Payment', icon: Calculator },
    {
      id: 'progress',
      label: 'Progress',
      icon: HardHat,
      badge: overallProgress > 0 ? `${overallProgress}%` : undefined,
    },
    { id: 'location', label: 'Location & Inquiry', icon: MapPin },
  ];

  return (
    <div className="space-y-8 pb-20 md:pb-4">
      {/* Above-the-Fold Executive Hero Split */}
      <div className="grid items-stretch gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <PropertyGallery
            title={property.title}
            exteriorImages={property.exteriorImages}
            interiorImages={property.interiorImages}
          />
        </div>
        <div className="lg:col-span-5">
          <PropertyHeroDecision
            property={property}
            company={company}
            availableUnitsCount={availableUnitsCount}
            overallProgress={overallProgress}
            onBookVisit={() => setVisitModalOpen(true)}
            onJumpToUnits={() => switchTab('units', true)}
          />
        </div>
      </div>

      {/* Sticky 5-Tab Workspace Navigation */}
      <div ref={tabsAnchorRef} className="scroll-mt-24">
        <div className="sticky top-20 z-30 -mx-4 border-y border-stone-border bg-ivory/95 px-4 backdrop-blur-md sm:-mx-6 sm:px-6 lg:mx-0 lg:rounded-sm lg:border lg:px-3">
          <div className="flex gap-1.5 overflow-x-auto py-2.5 no-scrollbar">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTab(tab.id, false)}
                  className={cn(
                    'inline-flex shrink-0 items-center gap-2 rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-all cursor-pointer',
                    isActive
                      ? 'bg-obsidian text-ivory shadow-xs'
                      : 'text-stone-text hover:bg-ivory-muted hover:text-obsidian',
                  )}
                >
                  <Icon className={cn('h-3.5 w-3.5', isActive ? 'text-gold-light' : 'text-gold-dark')} />
                  <span>{tab.label}</span>
                  {tab.badge ? (
                    <span
                      className={cn(
                        'rounded-sm px-1.5 py-0.5 text-[10px] font-bold',
                        isActive ? 'bg-gold text-obsidian' : 'bg-gold/15 text-gold-dark',
                      )}
                    >
                      {tab.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Tab Content (Full-Width Clean Workspace) */}
      <div>
        {activeTab === 'overview' ? (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 rounded-sm border border-stone-border bg-white p-6 lg:col-span-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
                  Architectural Narrative
                </p>
                <h2 className="mt-1 font-editorial text-2xl text-obsidian">
                  Design & Living Experience
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-obsidian/85 sm:text-base">
                {property.description}
              </p>

              {property.highlights.length > 0 ? (
                <div className="space-y-3 border-t border-stone-border pt-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-text">
                    Signature Highlights
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {property.highlights.map((item) => (
                      <div key={item} className="flex items-start gap-2.5 text-sm text-obsidian">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-sm border border-stone-border bg-white p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
                  Project Specifications
                </p>
                <h2 className="mt-1 mb-4 font-editorial text-2xl text-obsidian">
                  At A Glance
                </h2>
                <PropertySpecsGrid property={property} columns={2} />
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === 'floorplan' ? (
          <div className="space-y-4">
            <FloorPlanViewer
              title={property.title}
              floorPlanImage={property.floorPlanImage}
            />
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm bg-obsidian px-6 py-4 text-ivory">
              <div className="flex flex-wrap items-center gap-5 text-xs">
                <span>
                  <span className="text-ivory/65">Area:</span>{' '}
                  <span className="font-semibold text-gold-light">{property.flatSize}</span>
                </span>
                <span>
                  <span className="text-ivory/65">Structure:</span>{' '}
                  <span className="font-semibold">{property.totalFloors}</span>
                </span>
                {property.bedrooms !== null ? (
                  <span>
                    <span className="text-ivory/65">Layout:</span>{' '}
                    <span className="font-semibold">
                      {property.bedrooms} Beds • {property.bathrooms ?? 4} Baths
                    </span>
                  </span>
                ) : null}
              </div>
              {availableUnitsCount > 0 ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => switchTab('units', true)}
                >
                  Inspect {availableUnitsCount} Available Units
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              ) : null}
            </div>
          </div>
        ) : null}

        {activeTab === 'units' ? (
          <UnitAvailabilityMatrix
            property={property}
            units={units}
            company={company}
            selectedUnitId={selectedUnitId}
            onSelectUnit={(unit) => setSelectedUnitId(unit.id)}
            onCalculateEmi={(unit) => {
              setSelectedUnitId(unit.id);
              switchTab('emi', true);
            }}
          />
        ) : null}

        {activeTab === 'emi' ? (
          <EmiPaymentCalculator property={property} selectedUnit={selectedUnit} />
        ) : null}

        {activeTab === 'progress' ? (
          <ConstructionProgressTimeline
            title={property.title}
            handoverDate={property.handoverDate}
            propertyStatus={property.status}
            milestones={milestones}
          />
        ) : null}

        {activeTab === 'location' ? (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <PropertyMap
                title={property.title}
                address={property.address}
                mapEmbedUrl={property.mapEmbedUrl}
                latitude={property.latitude}
                longitude={property.longitude}
              />
            </div>
            <div className="lg:col-span-5">
              <InquiryForm
                propertyId={property.id}
                preferredProperty={property.title}
                heading="Inquire About This Project"
                subheading="Receive floor availability, payment plans, and a private site tour."
              />
            </div>
          </div>
        ) : null}
      </div>

      {/* Mobile Sticky Bottom Decision Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-border bg-ivory/95 px-4 py-2.5 shadow-2xl backdrop-blur-md md:hidden">
        <div className="grid grid-cols-3 gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="w-full px-2 text-[11px]"
            onClick={() => setVisitModalOpen(true)}
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            Book Visit
          </Button>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#1C7C54] px-2 py-2 text-[11px] font-semibold uppercase tracking-wider text-white"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </a>
          <a
            href={`tel:${company.phone.replace(/\s+/g, '')}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-obsidian px-2 py-2 text-[11px] font-semibold uppercase tracking-wider text-ivory"
          >
            <PhoneCall className="h-3.5 w-3.5 text-gold-light" />
            Call
          </a>
        </div>
      </div>

      <Modal
        isOpen={visitModalOpen}
        onClose={() => setVisitModalOpen(false)}
        title={`Private Viewing — ${property.title}`}
        maxWidthClass="max-w-lg"
      >
        <InquiryForm
          propertyId={property.id}
          preferredProperty={
            selectedUnit
              ? `${property.title} — Unit ${selectedUnit.unitCode}`
              : property.title
          }
          heading="Schedule a Private Site Visit"
          subheading="Our senior property advisor will confirm your preferred date and time."
        />
      </Modal>
    </div>
  );
}
