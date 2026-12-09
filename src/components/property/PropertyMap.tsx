import { ExternalLink, MapPin } from 'lucide-react';

interface PropertyMapProps {
  title: string;
  address: string;
  mapEmbedUrl?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

export function PropertyMap({
  title,
  address,
  mapEmbedUrl,
  latitude,
  longitude,
}: PropertyMapProps) {
  const externalMapUrl =
    latitude && longitude
      ? `https://www.google.com/maps?q=${latitude},${longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

  const resolvedEmbed =
    mapEmbedUrl ||
    `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="space-y-4 rounded-sm border border-stone-border bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark">
            Site Location
          </p>
          <h3 className="font-editorial text-xl text-obsidian">{title}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-stone-text">
            <MapPin className="h-4 w-4 text-gold-dark" />
            {address}
          </p>
        </div>

        <a
          href={externalMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-sm border border-stone-border px-3.5 py-2 text-xs font-medium uppercase tracking-wider text-obsidian transition-colors hover:border-obsidian hover:bg-ivory-muted"
        >
          Open in Google Maps
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="aspect-[16/9] w-full overflow-hidden rounded-sm border border-stone-border bg-ivory-muted">
        <iframe
          title={`Map of ${title}`}
          src={resolvedEmbed}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-full w-full border-0"
        />
      </div>
    </div>
  );
}
