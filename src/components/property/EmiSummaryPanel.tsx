import { Send } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  type BankLoanPreset,
  type EmiBreakdown,
  formatBdtCroreLakh,
  formatBdtExact,
} from '@/lib/finance';

interface EmiSummaryPanelProps {
  activeBank: BankLoanPreset;
  annualRate: number;
  tenureYears: number;
  downPercent: number;
  bookingDown15: number;
  emi: EmiBreakdown;
  onRequestSheet: () => void;
}

export function EmiSummaryPanel({
  activeBank,
  annualRate,
  tenureYears,
  downPercent,
  bookingDown15,
  emi,
  onRequestSheet,
}: EmiSummaryPanelProps) {
  return (
    <div className="flex flex-col justify-between rounded-sm bg-obsidian p-6 text-ivory lg:col-span-5">
      <div className="space-y-5">
        <div className="border-b border-white/10 pb-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-light">
            Estimated Monthly EMI ({activeBank.shortName})
          </p>
          <p className="mt-2 font-editorial text-3xl text-ivory sm:text-4xl">
            {formatBdtExact(emi.monthlyEmi)}
          </p>
          <p className="mt-1 text-xs text-ivory/70">
            For {tenureYears * 12} months at {annualRate.toFixed(2)}% p.a.
          </p>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-ivory/70">15% Standard Booking</span>
            <span className="font-medium text-gold-light">
              {formatBdtCroreLakh(bookingDown15)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-ivory/70">Selected Down Payment ({downPercent}%)</span>
            <span className="font-medium">{formatBdtCroreLakh(emi.downPayment)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ivory/70">Loan Principal ({100 - downPercent}%)</span>
            <span className="font-medium">{formatBdtCroreLakh(emi.loanAmount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ivory/70">Total Interest Payable</span>
            <span className="font-medium">{formatBdtCroreLakh(emi.totalInterest)}</span>
          </div>
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/15">
            <div
              style={{ width: `${emi.principalPercent}%` }}
              className="bg-gold transition-all duration-300"
            />
          </div>
          <div className="flex justify-between text-[11px] text-ivory/70">
            <span>Principal ({emi.principalPercent}%)</span>
            <span>Interest ({emi.interestPercent}%)</span>
          </div>
        </div>
      </div>

      <Button
        type="button"
        variant="secondary"
        className="mt-6 w-full"
        onClick={onRequestSheet}
      >
        <Send className="h-4 w-4" />
        Request Personalized Payment Sheet
      </Button>
    </div>
  );
}
