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
