'use client';

import { MessageCircle, PhoneCall } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { buildWhatsAppUrl } from '@/lib/formatters';

interface FloatingWhatsAppProps {
  phone: string;
  whatsappNumber: string;
  companyName: string;
}

export function FloatingWhatsApp({
  phone,
  whatsappNumber,
  companyName,
}: FloatingWhatsAppProps) {
  const pathname = usePathname();
  const isPropertyDetails =
    pathname.startsWith('/properties/') && pathname !== '/properties';

  // Property details pages already provide dedicated advisory CTAs without overlapping panels
  if (isPropertyDetails) return null;

  const whatsappHref = buildWhatsAppUrl(
    whatsappNumber,
    `Hello ${companyName}, I would like to inquire about your luxury properties.`,
  );

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-3">
      <a
        href={`tel:${phone.replace(/\s+/g, '')}`}
        aria-label="Direct Call"
        title={`Call ${phone}`}
        className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-obsidian text-gold shadow-lg transition-transform duration-200 hover:scale-105 hover:bg-obsidian-soft"
      >
        <PhoneCall className="h-5 w-5" />
      </a>
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
        className="flex items-center gap-2 rounded-full bg-[#1C7C54] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-xl transition-transform duration-200 hover:scale-105 hover:bg-[#176846]"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    </div>
  );
}
