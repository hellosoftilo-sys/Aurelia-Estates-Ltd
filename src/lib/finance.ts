import type { Property, PropertyUnit } from '@/types';

export interface BankLoanPreset {
  id: 'scb' | 'brac' | 'idlc' | 'ebl';
  name: string;
  shortName: string;
  rate: number;
  minDownPercent: number;
  maxTenureYears: number;
  tagline: string;
}

export const BANK_LOAN_PRESETS: BankLoanPreset[] = [
  {
    id: 'scb',
    name: 'Standard Chartered',
    shortName: 'SCB',
    rate: 11.25,
    minDownPercent: 20,
    maxTenureYears: 25,
    tagline: 'Priority Home Finance',
  },
  {
    id: 'brac',
    name: 'BRAC Bank',
    shortName: 'BRAC',
    rate: 11.5,
    minDownPercent: 20,
    maxTenureYears: 25,
    tagline: 'Apon Nibash Home Loan',
  },
  {
    id: 'idlc',
    name: 'IDLC Finance',
    shortName: 'IDLC',
    rate: 11.95,
    minDownPercent: 15,
    maxTenureYears: 20,
    tagline: 'Flexible NRB & Local Housing',
  },
  {
    id: 'ebl',
    name: 'Eastern Bank (EBL)',
    shortName: 'EBL',
    rate: 11.35,
    minDownPercent: 20,
    maxTenureYears: 25,
    tagline: 'EBL Home Loan Advantage',
  },
];

export interface ConstructionMilestone {
  stage: string;
  title: string;
  percent: number;
  timing: string;
}

export const CONSTRUCTION_MILESTONES: ConstructionMilestone[] = [
  {
    stage: '01',
    title: 'Booking & Down Payment',
    percent: 15,
    timing: 'Upon Allotment Agreement Signing',
  },
  {
    stage: '02',
    title: 'Substructure & Foundation',
    percent: 15,
    timing: 'Completion of Piling & Basement Slab',
  },
  {
    stage: '03',
    title: 'Superstructure Floor Slabs',
    percent: 40,
    timing: '10 Quarterly Structural Installments',
  },
  {
    stage: '04',
    title: 'Facade Glazing, MEP & Joinery',
    percent: 20,
    timing: 'Curtain Wall, Lift & Interior Finishes',
  },
  {
    stage: '05',
    title: 'Handover & Deed Registration',
    percent: 10,
    timing: 'RAJUK Occupancy Clearance & Key Handover',
  },
];

export interface EmiBreakdown {
  downPayment: number;
  loanAmount: number;
  monthlyEmi: number;
  totalInterest: number;
  totalPayable: number;
  principalPercent: number;
  interestPercent: number;
}

export function calculateEmiBreakdown(
  priceBdt: number,
  downPaymentPercent: number,
  annualRatePercent: number,
  tenureYears: number,
): EmiBreakdown {
  const safePrice = Math.max(0, priceBdt);
  const clampedDown = Math.min(80, Math.max(10, downPaymentPercent));
  const downPayment = Math.round((safePrice * clampedDown) / 100);
  const loanAmount = Math.max(0, safePrice - downPayment);
  const totalMonths = Math.max(12, Math.round(tenureYears * 12));
  const monthlyRate = annualRatePercent / 12 / 100;

  let monthlyEmi = 0;
  if (loanAmount > 0) {
    if (monthlyRate <= 0) {
      monthlyEmi = Math.round(loanAmount / totalMonths);
    } else {
      const factor = Math.pow(1 + monthlyRate, totalMonths);
      monthlyEmi = Math.round((loanAmount * monthlyRate * factor) / (factor - 1));
    }
  }

  const totalPayable = monthlyEmi * totalMonths;
  const totalInterest = Math.max(0, totalPayable - loanAmount);
  const principalPercent = totalPayable > 0 ? Math.round((loanAmount / totalPayable) * 100) : 100;
  const interestPercent = Math.max(0, 100 - principalPercent);

  return {
    downPayment,
    loanAmount,
    monthlyEmi,
    totalInterest,
    totalPayable,
    principalPercent,
    interestPercent,
  };
}

export function formatBdtCroreLakh(amount: number): string {
  if (amount >= 10000000) {
    return `BDT ${(amount / 10000000).toFixed(2)} Crore`;
  }
  if (amount >= 100000) {
    return `BDT ${(amount / 100000).toFixed(2)} Lakh`;
  }
  return `BDT ${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatBdtExact(amount: number): string {
  return `BDT ${Math.round(amount).toLocaleString('en-IN')}`;
}

export function resolveInitialUnitPrice(
  property: Property,
  selectedUnit: PropertyUnit | null,
): number {
  if (selectedUnit?.totalPriceBdt && selectedUnit.totalPriceBdt > 0) {
    return selectedUnit.totalPriceBdt;
  }
  if (selectedUnit?.sizeSqft && (selectedUnit.pricePerSqft || property.pricePerSqft)) {
    return selectedUnit.sizeSqft * (selectedUnit.pricePerSqft ?? property.pricePerSqft ?? 30000);
  }
  const numericMatch = property.flatSize.replace(/,/g, '').match(/\d+/);
  const estimatedSqft = numericMatch ? Number(numericMatch[0]) : 3200;
  return estimatedSqft * (property.pricePerSqft ?? 30000);
}
