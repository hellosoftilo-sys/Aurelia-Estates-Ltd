import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { InquiryForm } from '@/components/property/InquiryForm';
import { PropertyMap } from '@/components/property/PropertyMap';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { getCompanyInfo } from '@/services/company/company.service';
import { buildWhatsAppUrl } from '@/lib/formatters';

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const company = await getCompanyInfo();
  const whatsappHref = buildWhatsAppUrl(
    company.whatsappNumber,
    `Hello ${company.companyName}, I would like to book an appointment at your Gulshan office.`,
  );

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Private Concierge"
        title="Connect With Aurelia Estates"
        subtitle="Visit our Gulshan-2 corporate gallery or request a callback from our senior real estate advisors."
      />

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-sm border border-stone-border bg-white p-6 space-y-2">
              <MapPin className="h-5 w-5 text-gold-dark" />
              <h3 className="font-editorial text-lg text-obsidian">Corporate Office</h3>
              <p className="text-sm text-stone-text">{company.officeAddress}</p>
            </div>
            <div className="rounded-sm border border-stone-border bg-white p-6 space-y-2">
              <Phone className="h-5 w-5 text-gold-dark" />
              <h3 className="font-editorial text-lg text-obsidian">Direct Advisory</h3>
              <a
                href={`tel:${company.phone.replace(/\s+/g, '')}`}
                className="block text-sm font-medium text-obsidian hover:text-gold-dark"
              >
                {company.phone}
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700 hover:underline"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Chat on WhatsApp
              </a>
            </div>
            <div className="rounded-sm border border-stone-border bg-white p-6 space-y-2">
              <Mail className="h-5 w-5 text-gold-dark" />
              <h3 className="font-editorial text-lg text-obsidian">Email</h3>
              <a
                href={`mailto:${company.email}`}
                className="block text-sm text-stone-text hover:text-obsidian"
              >
                {company.email}
              </a>
            </div>
            <div className="rounded-sm border border-stone-border bg-white p-6 space-y-2">
              <Clock className="h-5 w-5 text-gold-dark" />
              <h3 className="font-editorial text-lg text-obsidian">Gallery Hours</h3>
              <p className="text-sm text-stone-text">
                {company.officeHours || 'Saturday – Thursday: 9:30 AM – 6:30 PM'}
              </p>
            </div>
          </div>

          <PropertyMap
            title={company.companyName}
            address={company.officeAddress}
            mapEmbedUrl={company.mapEmbedUrl}
            latitude={company.latitude}
            longitude={company.longitude}
          />
        </div>

        <div className="lg:col-span-5">
          <InquiryForm
            heading="Send Us an Inquiry"
            subheading="Share your preferences and our concierge team will respond within one business day."
          />
        </div>
      </div>
    </div>
  );
}
