import {
  ArrowLeft,
  CheckCircle2,
  Download,
  MapPin,
  MessageCircle,
  PhoneCall,
} from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FloorPlanViewer } from '@/components/property/FloorPlanViewer';
import { InquiryForm } from '@/components/property/InquiryForm';
import { PropertyGallery } from '@/components/property/PropertyGallery';
import { PropertyMap } from '@/components/property/PropertyMap';
import { PropertySpecsGrid } from '@/components/property/PropertySpecsGrid';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { getCompanyInfo, getPropertyBySlug } from '@/lib/api';
import { STATUS_LABELS, TYPE_LABELS } from '@/lib/constants';
import {
  buildWhatsAppUrl,
  formatPricePerSqft,
  resolveAssetUrl,
} from '@/lib/formatters';

export const dynamic = 'force-dynamic';

interface PropertyDetailsPageProps {
  params: Promise<{ slug: string }>;
}

export default async function PropertyDetailsPage({ params }: PropertyDetailsPageProps) {
  const { slug } = await params;
  const [property, company] = await Promise.all([
    getPropertyBySlug(slug),
    getCompanyInfo(),
  ]);

  if (!property) {
    notFound();
  }

  const brochureHref = resolveAssetUrl(property.brochureUrl);
  const whatsappHref = buildWhatsAppUrl(
    company.whatsappNumber,
    `Hello ${company.companyName}, I am interested in "${property.title}" (${property.location}). Please share unit availability and pricing details.`,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href="/properties"
        className="mb-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-stone-text transition-colors hover:text-obsidian"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Portfolio
      </Link>

      {/* Header */}
      <div className="mb-10 flex flex-col justify-between gap-6 border-b border-stone-border pb-8 lg:flex-row lg:items-end">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="gold">{STATUS_LABELS[property.status]}</Badge>
            <Badge variant="dark">{TYPE_LABELS[property.type]}</Badge>
          </div>
          <h1 className="font-editorial text-3xl font-normal text-obsidian sm:text-4xl lg:text-5xl">
            {property.title}
          </h1>
          <p className="flex items-center gap-2 text-sm text-stone-text">
            <MapPin className="h-4 w-4 text-gold-dark" />
            {property.address}
          </p>
        </div>

        <div className="flex flex-col items-start gap-3 lg:items-end">
          <span className="text-xs uppercase tracking-[0.18em] text-stone-text">
            Indicative Offering
          </span>
          <p className="font-editorial text-2xl text-obsidian sm:text-3xl">
            {formatPricePerSqft(property.pricePerSqft, property.priceLabel)}
          </p>
          <a href={brochureHref} download target="_blank" rel="noopener noreferrer">
            <Button variant="secondary" size="md">
              <Download className="h-4 w-4" />
              Download PDF Brochure
            </Button>
          </a>
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left Main Content */}
        <div className="space-y-12 lg:col-span-8">
          <PropertyGallery
            title={property.title}
            exteriorImages={property.exteriorImages}
            interiorImages={property.interiorImages}
          />

          <section className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
              Architectural Overview
            </p>
            <h2 className="font-editorial text-2xl text-obsidian">
              Design & Living Experience
            </h2>
            <p className="text-base leading-relaxed text-obsidian/85">
              {property.description}
            </p>

            {property.highlights.length > 0 ? (
              <div className="mt-6 grid gap-3 rounded-sm border border-stone-border bg-white p-6 sm:grid-cols-2">
                {property.highlights.map((item) => (
                  <div key={item} className="flex items-start gap-2.5 text-sm text-obsidian">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </section>

          <section className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
              Specifications
            </p>
            <h2 className="font-editorial text-2xl text-obsidian">
              Project At A Glance
            </h2>
            <PropertySpecsGrid property={property} />
          </section>

          <FloorPlanViewer
            title={property.title}
            floorPlanImage={property.floorPlanImage}
          />

          <PropertyMap
            title={property.title}
            address={property.address}
            mapEmbedUrl={property.mapEmbedUrl}
            latitude={property.latitude}
            longitude={property.longitude}
          />
        </div>

        {/* Sticky Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 space-y-5">
            <InquiryForm
              propertyId={property.id}
              preferredProperty={property.title}
              heading="Inquire About This Project"
              subheading="Receive floor availability, payment plans, and a private site tour."
            />

            <div className="space-y-3 rounded-sm border border-stone-border bg-obsidian p-6 text-ivory">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">
                Direct Advisory Desk
              </p>
              <p className="text-sm text-ivory/75">
                Prefer an immediate conversation with our project specialist?
              </p>
              <div className="grid gap-3 pt-1">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#1C7C54] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#176846]"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Concierge
                </a>
                <a
                  href={`tel:${company.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center justify-center gap-2 rounded-sm border border-ivory/25 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-ivory transition-colors hover:border-gold hover:text-gold-light"
                >
                  <PhoneCall className="h-4 w-4" />
                  Call {company.phone}
                </a>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
