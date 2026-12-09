import { useId } from 'react';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  companyName?: string;
  subtitle?: string;
  showWordmark?: boolean;
  align?: 'left' | 'center';
  className?: string;
}

const MARK_SIZES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-9 w-9',
  md: 'h-11 w-11',
  lg: 'h-13 w-13',
};

const TITLE_SIZES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'text-base',
  md: 'text-lg',
  lg: 'text-2xl',
};

export function BrandMark({
  className = 'h-11 w-11',
  variant = 'light',
}: {
  className?: string;
  variant?: 'light' | 'dark';
}) {
  const uid = useId().replace(/:/g, '');
  const gradId = `aurelia-gold-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6C992" />
          <stop offset="50%" stopColor="#B08D57" />
          <stop offset="100%" stopColor="#8C6D40" />
        </linearGradient>
      </defs>

      {/* Architectural Crest Base */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="2"
        fill={variant === 'dark' ? '#1E1C19' : '#141413'}
        stroke={`url(#${gradId})`}
        strokeWidth="1.5"
      />
      <rect
        x="6.5"
        y="6.5"
        width="51"
        height="51"
        rx="1"
        stroke={`url(#${gradId})`}
        strokeOpacity="0.35"
        strokeWidth="0.9"
      />

      {/* Apex Keystone Diamond */}
      <polygon points="32,12 35.5,15.5 32,19 28.5,15.5" fill={`url(#${gradId})`} />

      {/* Twin Architectural Spire "A" Monogram */}
      <path
        d="M32 21L17 48H22.2L32 29.8L41.8 48H47L32 21Z"
        fill={`url(#${gradId})`}
      />
      {/* Inner Structural Pier & Crossbeam */}
      <path d="M25.2 38.5H38.8L37.1 41.5H26.9L25.2 38.5Z" fill={`url(#${gradId})`} />
      <line
        x1="32"
        y1="26"
        x2="32"
        y2="38.5"
        stroke="#FAF8F5"
        strokeOpacity="0.65"
        strokeWidth="1.2"
      />

      {/* Architectural Plinth Line */}
      <line
        x1="15"
        y1="51"
        x2="49"
        y2="51"
        stroke={`url(#${gradId})`}
        strokeOpacity="0.7"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function BrandLogo({
  variant = 'light',
  size = 'md',
  companyName = 'Aurelia Estates',
  subtitle = 'Architectural Residences',
  showWordmark = true,
  align = 'left',
  className,
}: BrandLogoProps) {
  return (
    <div
      className={cn(
        'inline-flex gap-3.5',
        align === 'center' ? 'flex-col items-center text-center' : 'items-center text-left',
        className,
      )}
    >
      <BrandMark
        variant={variant}
        className={cn(MARK_SIZES[size], 'shrink-0 transition-transform duration-300 group-hover:scale-[1.03]')}
      />
      {showWordmark ? (
        <div className="leading-tight">
          <span
            className={cn(
              'block font-editorial font-semibold tracking-wide',
              TITLE_SIZES[size],
              variant === 'dark' ? 'text-ivory' : 'text-obsidian',
            )}
          >
            {companyName}
          </span>
          {subtitle ? (
            <span
              className={cn(
                'mt-0.5 block text-[10px] font-medium uppercase tracking-[0.22em]',
                variant === 'dark' ? 'text-gold-light/85' : 'text-stone-text',
              )}
            >
              {subtitle}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
