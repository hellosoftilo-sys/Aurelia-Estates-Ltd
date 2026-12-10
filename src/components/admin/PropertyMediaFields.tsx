'use client';

import { Upload } from 'lucide-react';
import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { uploadBrochure, uploadImage } from '@/services/uploads/uploads.service';

interface PropertyMediaFieldsProps {
  exteriorUrl: string;
  interiorUrl: string;
  floorPlanImage: string;
  brochureUrl: string;
  onChange: (field: 'exteriorUrl' | 'interiorUrl' | 'floorPlanImage' | 'brochureUrl', value: string) => void;
}

export function PropertyMediaFields({
  exteriorUrl,
  interiorUrl,
  floorPlanImage,
  brochureUrl,
  onChange,
}: PropertyMediaFieldsProps) {
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileUpload = async (
    field: 'exteriorUrl' | 'interiorUrl' | 'floorPlanImage' | 'brochureUrl',
    file: File | undefined,
    kind: 'image' | 'brochure',
  ) => {
    if (!file) return;
    setUploadError(null);
    setUploadingField(field);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const result =
        kind === 'brochure'
          ? await uploadBrochure(formData)
          : await uploadImage(formData);
      onChange(field, result.url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'File upload failed.');
    } finally {
      setUploadingField(null);
    }
  };

  return (
    <div className="space-y-4 rounded-sm border border-stone-border bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-dark">
        Visual Assets & PDF Brochure
      </p>
      {uploadError ? (
        <p className="text-xs text-red-600">{uploadError}</p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Input
            label="Exterior Image URL"
            value={exteriorUrl}
            onChange={(e) => onChange('exteriorUrl', e.target.value)}
            required
          />
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-gold-dark hover:underline">
            <Upload className="h-3.5 w-3.5" />
            {uploadingField === 'exteriorUrl' ? 'Uploading...' : 'Upload Exterior Image'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => handleFileUpload('exteriorUrl', e.target.files?.[0], 'image')}
            />
          </label>
        </div>

        <div className="space-y-1.5">
          <Input
            label="Interior Image URL"
            value={interiorUrl}
            onChange={(e) => onChange('interiorUrl', e.target.value)}
          />
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-gold-dark hover:underline">
            <Upload className="h-3.5 w-3.5" />
            {uploadingField === 'interiorUrl' ? 'Uploading...' : 'Upload Interior Image'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => handleFileUpload('interiorUrl', e.target.files?.[0], 'image')}
            />
          </label>
        </div>

        <div className="space-y-1.5">
          <Input
            label="Floor Plan Image URL"
            value={floorPlanImage}
            onChange={(e) => onChange('floorPlanImage', e.target.value)}
            required
          />
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-gold-dark hover:underline">
            <Upload className="h-3.5 w-3.5" />
            {uploadingField === 'floorPlanImage' ? 'Uploading...' : 'Upload Floor Plan'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => handleFileUpload('floorPlanImage', e.target.files?.[0], 'image')}
            />
          </label>
        </div>

        <div className="space-y-1.5">
          <Input
            label="PDF Brochure URL"
            value={brochureUrl}
            onChange={(e) => onChange('brochureUrl', e.target.value)}
            required
          />
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-gold-dark hover:underline">
            <Upload className="h-3.5 w-3.5" />
            {uploadingField === 'brochureUrl' ? 'Uploading...' : 'Upload PDF Brochure'}
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => handleFileUpload('brochureUrl', e.target.files?.[0], 'brochure')}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
