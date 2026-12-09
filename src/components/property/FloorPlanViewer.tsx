'use client';

import { Expand, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { resolveAssetUrl } from '@/lib/formatters';

interface FloorPlanViewerProps {
  title: string;
  floorPlanImage: string;
}

export function FloorPlanViewer({ title, floorPlanImage }: FloorPlanViewerProps) {
  const [zoom, setZoom] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const src = resolveAssetUrl(floorPlanImage);

  return (
    <div className="space-y-4 rounded-sm border border-stone-border bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark">
            Architectural Blueprint
          </p>
          <h3 className="font-editorial text-xl text-obsidian">Typical Floor Plan</h3>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
            aria-label="Zoom out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </Button>
          <span className="min-w-[48px] text-center text-xs font-medium text-stone-text">
            {Math.round(zoom * 100)}%
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setZoom((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))))}
            aria-label="Zoom in"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </Button>
          {zoom > 1 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setZoom(1)}
              aria-label="Reset zoom"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setFullscreen(true)}
          >
            <Expand className="h-3.5 w-3.5" />
            Expand
          </Button>
        </div>
      </div>

      <div className="overflow-auto rounded-sm border border-stone-border bg-ivory p-4">
        <img
          src={src}
          alt={`${title} floor plan`}
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
          className="mx-auto max-h-[460px] w-auto transition-transform duration-200"
        />
      </div>

      <Modal
        isOpen={fullscreen}
        onClose={() => setFullscreen(false)}
        title={`${title} — Architectural Floor Plan`}
        maxWidthClass="max-w-5xl"
      >
        <img src={src} alt={`${title} floor plan`} className="w-full rounded-sm" />
      </Modal>
    </div>
  );
}
