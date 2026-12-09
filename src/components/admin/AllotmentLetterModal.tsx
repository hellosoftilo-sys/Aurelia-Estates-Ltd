'use client';

import { Printer, X } from 'lucide-react';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { FALLBACK_COMPANY_INFO } from '@/lib/constants';
import { formatBdt, formatDate } from '@/lib/formatters';
import type { InquiryDetail } from '@/types';

interface AllotmentLetterModalProps {
  lead: InquiryDetail | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AllotmentLetterModal({ lead, isOpen, onClose }: AllotmentLetterModalProps) {
  if (!isOpen || !lead) return null;

  const activeInvoices = lead.invoices.filter((inv) => inv.status !== 'CANCELLED');
  const totalBilled = activeInvoices.reduce((sum, inv) => sum + inv.totalBdt, 0);
  const totalPaid = activeInvoices.reduce((sum, inv) => sum + inv.paidBdt, 0);
  const unit = lead.allocatedUnit;
  const projectTitle = lead.property?.title || lead.preferredProperty || 'Aurelia Estates Residence';
  const unitCode = unit?.unitCode || activeInvoices[0]?.unitCode || lead.unitInterest || 'Allocated Unit';
  const consideration = unit?.totalPriceBdt || lead.budgetBdt || totalBilled;
  const balanceRemaining = Math.max(0, consideration - totalPaid);
  const isFinal = unit?.status === 'SOLD' || (consideration > 0 && totalPaid >= consideration * 0.98);
  const refCode = `AEL/ALT/${new Date().getFullYear()}/${lead.id.slice(-6).toUpperCase()}`;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-obsidian/75 p-4 backdrop-blur-xs print:static print:inset-auto print:overflow-visible print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div className="mx-auto my-4 max-w-4xl print:my-0 print:max-w-none" onClick={(e) => e.stopPropagation()}>
        <div className="print-hidden mb-3 flex items-center justify-between rounded-sm border border-stone-border bg-ivory px-5 py-3 shadow-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-obsidian">
            Official Allotment Letter — {lead.name}
          </p>
          <div className="flex items-center gap-2">
            <Button type="button" size="sm" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" />
              Print / Save Allotment PDF
            </Button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close allotment letter"
              className="rounded-sm p-1.5 text-stone-text hover:bg-ivory-muted hover:text-obsidian cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="invoice-print-sheet rounded-sm border border-stone-border bg-white p-8 text-sm text-obsidian shadow-2xl sm:p-10 print:border-0 print:p-0 print:shadow-none">
          <div className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-obsidian pb-6">
            <div>
              <BrandLogo variant="light" size="md" />
              <p className="mt-3 text-xs text-stone-text">{FALLBACK_COMPANY_INFO.officeAddress}</p>
              <p className="text-xs text-stone-text">
                {FALLBACK_COMPANY_INFO.phone} • {FALLBACK_COMPANY_INFO.email}
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-wider text-stone-text">
                {FALLBACK_COMPANY_INFO.rehabMembershipNo} • {FALLBACK_COMPANY_INFO.rajukEnlistmentNo}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
                Official Allotment Deed
              </p>
              <h2 className="mt-1 font-editorial text-2xl text-obsidian">Letter of Allotment</h2>
              <div className="mt-2 inline-block">
                <Badge variant={isFinal ? 'emerald' : 'gold'}>
                  {isFinal ? 'Final Allotment — Sold' : 'Provisional Allotment — Reserved'}
                </Badge>
              </div>
              <p className="mt-3 text-xs text-stone-text">
                Ref: <strong className="text-obsidian">{refCode}</strong>
              </p>
              <p className="text-xs text-stone-text">
                Date: <strong className="text-obsidian">{formatDate(new Date().toISOString())}</strong>
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3 text-xs leading-relaxed">
            <div>
              <p className="font-semibold uppercase tracking-wider text-stone-text">To the Allottee,</p>
              <p className="mt-1 font-editorial text-lg text-obsidian">{lead.name}</p>
              <p className="text-obsidian">
                Phone: {lead.phone}
                {lead.email ? ` • Email: ${lead.email}` : ''}
              </p>
            </div>

            <p className="rounded-sm border border-gold/30 bg-gold/5 px-4 py-2.5 font-medium text-obsidian">
              Subject: {isFinal ? 'Final' : 'Provisional'} Allotment of Unit <strong>{unitCode}</strong> at{' '}
              <strong>{projectTitle}</strong>
            </p>

            <p>
              Dear {lead.name}, following your booking remittance and allotment application, Aurelia Estates Ltd. is
              pleased to confirm the {isFinal ? 'final transfer allocation' : 'provisional reservation'} of the property
              unit detailed below in your favour, subject to the agreed milestone payment schedule and standard terms of
              allotment.
            </p>
          </div>

          <div className="mt-6">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
              Schedule A — Allocated Property & Unit Specifications
            </p>
            <table className="w-full border-collapse border border-stone-border text-xs">
              <tbody className="divide-y divide-stone-border">
                <tr>
                  <td className="w-1/3 bg-ivory-muted px-3 py-2 font-semibold text-stone-text">Project Name</td>
                  <td className="px-3 py-2 font-medium text-obsidian">{projectTitle}</td>
                </tr>
                <tr>
                  <td className="bg-ivory-muted px-3 py-2 font-semibold text-stone-text">Location</td>
                  <td className="px-3 py-2 text-obsidian">{lead.property?.location || 'Dhaka, Bangladesh'}</td>
                </tr>
                <tr>
                  <td className="bg-ivory-muted px-3 py-2 font-semibold text-stone-text">Unit / Plot Code</td>
                  <td className="px-3 py-2 font-semibold text-obsidian">{unitCode}</td>
                </tr>
                {unit ? (
                  <>
                    <tr>
                      <td className="bg-ivory-muted px-3 py-2 font-semibold text-stone-text">Floor / Wing & Type</td>
                      <td className="px-3 py-2 text-obsidian">{unit.floorLabel} • {unit.unitType}</td>
                    </tr>
                    <tr>
                      <td className="bg-ivory-muted px-3 py-2 font-semibold text-stone-text">Area & Orientation</td>
                      <td className="px-3 py-2 text-obsidian">{unit.sizeLabel} • {unit.facing}</td>
                    </tr>
                    <tr>
                      <td className="bg-ivory-muted px-3 py-2 font-semibold text-stone-text">Reserved Parking & Status</td>
                      <td className="px-3 py-2 text-obsidian">
                        {unit.parkingBays} Basement Parking Bays • <strong>{unit.status}</strong>
                      </td>
                    </tr>
                  </>
                ) : null}
              </tbody>
            </table>
          </div>

          <div className="mt-6">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
              Schedule B — Financial Consideration & Settlement
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-sm border border-stone-border bg-ivory/60 p-3">
                <p className="text-[10px] uppercase tracking-wider text-stone-text">Total Consideration</p>
                <p className="mt-1 font-editorial text-lg text-obsidian">{formatBdt(consideration)}</p>
              </div>
              <div className="rounded-sm border border-emerald-700/25 bg-emerald-950/5 p-3">
                <p className="text-[10px] uppercase tracking-wider text-emerald-800">Received to Date</p>
                <p className="mt-1 font-editorial text-lg text-emerald-800">{formatBdt(totalPaid)}</p>
              </div>
              <div className="rounded-sm border border-stone-border bg-obsidian p-3 text-ivory">
                <p className="text-[10px] uppercase tracking-wider text-ivory/70">Balance Payable</p>
                <p className="mt-1 font-editorial text-lg text-gold-light">{formatBdt(balanceRemaining)}</p>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-sm border border-stone-border bg-ivory/40 p-3.5 text-[11px] leading-relaxed text-stone-text">
            <strong className="text-obsidian">Covenants:</strong> Engineered per BNBC 2020 and RAJUK regulations. All
            subsequent milestone installments shall be remitted in favour of Aurelia Estates Ltd. Possession and Deed of
            Conveyance shall be executed upon 100% settlement of unit value and statutory utility charges.
          </div>

          <div className="mt-12 flex items-end justify-between gap-8 border-t border-dashed border-stone-border pt-6 text-xs text-stone-text">
            <div>
              <div className="mb-1 h-px w-44 bg-obsidian/40" />
              <p className="font-semibold uppercase tracking-wider text-obsidian">Allottee Acceptance</p>
              <p>{lead.name}</p>
            </div>
            <div className="text-right">
              <div className="ml-auto mb-1 h-px w-48 bg-obsidian/40" />
              <p className="font-semibold uppercase tracking-wider text-obsidian">Authorized Signatory</p>
              <p>Aurelia Estates Ltd.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
