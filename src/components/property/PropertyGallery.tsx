'use client';

import { Expand } from 'lucide-react';
import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { resolveAssetUrl } from '@/lib/formatters';
import { cn } from '@/lib/utils';

interface PropertyGalleryProps {
  title: string;
  exteriorImages: string[];
  interiorImages: string[];
}

export function PropertyGallery({
  title,
  exteriorImages,
  interiorImages,
}: PropertyGalleryProps) {
  const hasExterior = exteriorImages.length > 0;
  const hasInterior = interiorImages.length > 0;
  const [category, setCategory] = useState<'EXTERIOR' | 'INTERIOR'>(
    hasExterior ? 'EXTERIOR' : 'INTERIOR',
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const images =
    category === 'EXTERIOR'
      ? hasExterior
        ? exteriorImages
        : interiorImages
      : hasInterior
        ? interiorImages
        : exteriorImages;

  const activeSrc = resolveAssetUrl(images[activeIndex] ?? images[0]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-sm border border-stone-border bg-white p-1">
          {hasExterior ? (
            <button
              type="button"
              onClick={() => {
                setCategory('EXTERIOR');
                setActiveIndex(0);
              }}
              className={cn(
                'rounded-sm px-4 py-1.5 text-xs font-medium uppercase tracking-wider transition-colors cursor-pointer',
                category === 'EXTERIOR'
                  ? 'bg-obsidian text-ivory'
                  : 'text-stone-text hover:text-obsidian',
              )}
            >
              Exterior ({exteriorImages.length})
            </button>
          ) : null}
          {hasInterior ? (
            <button
              type="button"
              onClick={() => {
                setCategory('INTERIOR');
                setActiveIndex(0);
              }}
              className={cn(
                'rounded-sm px-4 py-1.5 text-xs font-medium uppercase tracking-wider transition-colors cursor-pointer',
                category === 'INTERIOR'
                  ? 'bg-obsidian text-ivory'
                  : 'text-stone-text hover:text-obsidian',
              )}
            >
              Interior ({interiorImages.length})
            </button>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-stone-text hover:text-obsidian cursor-pointer"
        >
          <Expand className="h-3.5 w-3.5" />
          Full View
        </button>
      </div>

      <div
        onClick={() => setLightboxOpen(true)}
        className="group relative aspect-[16/9] w-full cursor-pointer overflow-hidden rounded-sm border border-stone-border bg-obsidian"
      >
        <img
          src={activeSrc}
          alt={`${title} ${category.toLowerCase()}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />
      </div>

      {images.length > 1 ? (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
          {images.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={cn(
                'aspect-[16/10] overflow-hidden rounded-sm border-2 transition-all cursor-pointer',
                idx === activeIndex ? 'border-gold' : 'border-transparent opacity-70 hover:opacity-100',
              )}
            >
              <img
                src={resolveAssetUrl(img)}
                alt={`${title} thumbnail ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}

      <Modal
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={`${title} — ${category === 'EXTERIOR' ? 'Exterior' : 'Interior'}`}
        maxWidthClass="max-w-5xl"
      >
        <img src={activeSrc} alt={title} className="w-full rounded-sm object-contain" />
      </Modal>
    </div>
  );
}
