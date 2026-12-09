const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/+$/, '') || 'http://localhost:4000';

export function formatPricePerSqft(pricePerSqft: number | null, fallbackLabel: string): string {
  if (typeof pricePerSqft === 'number' && pricePerSqft > 0) {
    return `BDT ${pricePerSqft.toLocaleString('en-US')} / Sqft`;
  }
  return fallbackLabel;
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return 'Not specified';
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return dateString;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function resolveAssetUrl(path: string | null | undefined): string {
  if (!path) return '/images/prop-gulshan-ext.jpg';
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  if (path.startsWith('/uploads/')) {
    return `${BACKEND_URL}${path}`;
  }
  return path.startsWith('/') ? path : `/${path}`;
}

export function buildWhatsAppUrl(whatsappNumber: string, message?: string): string {
  const digits = whatsappNumber.replace(/[^0-9]/g, '');
  const base = `https://wa.me/${digits}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function formatBdt(amount: number | null | undefined): string {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return 'BDT 0';
  return `BDT ${Math.round(amount).toLocaleString('en-US')}`;
}

export function formatBdtCompact(amount: number | null | undefined): string {
  if (typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0) return '—';
  if (amount >= 10_000_000) {
    return `BDT ${(amount / 10_000_000).toFixed(2)} Cr`;
  }
  if (amount >= 100_000) {
    return `BDT ${(amount / 100_000).toFixed(2)} Lac`;
  }
  return `BDT ${Math.round(amount).toLocaleString('en-US')}`;
}

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigitsToWords(n: number): string {
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return o ? `${TENS[t]}-${ONES[o]}` : TENS[t];
}

function threeDigitsToWords(n: number): string {
  const h = Math.floor(n / 100);
  const rest = n % 100;
  const parts: string[] = [];
  if (h > 0) parts.push(`${ONES[h]} Hundred`);
  if (rest > 0) parts.push(twoDigitsToWords(rest));
  return parts.join(' ');
}

export function numberToBdtWords(amount: number | null | undefined): string {
  if (typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0) {
    return 'Taka Zero Only';
  }
  let n = Math.round(amount);
  const crore = Math.floor(n / 10_000_000);
  n %= 10_000_000;
  const lac = Math.floor(n / 100_000);
  n %= 100_000;
  const thousand = Math.floor(n / 1000);
  const remainder = n % 1000;

  const parts: string[] = [];
  if (crore > 0) parts.push(`${numberToBdtWordsChunk(crore)} Crore`);
  if (lac > 0) parts.push(`${twoDigitsToWords(lac)} Lac`);
  if (thousand > 0) parts.push(`${twoDigitsToWords(thousand)} Thousand`);
  if (remainder > 0) parts.push(threeDigitsToWords(remainder));

  return `Taka ${parts.join(' ')} Only`;
}

function numberToBdtWordsChunk(n: number): string {
  if (n >= 100) return threeDigitsToWords(n);
  return twoDigitsToWords(n);
}
