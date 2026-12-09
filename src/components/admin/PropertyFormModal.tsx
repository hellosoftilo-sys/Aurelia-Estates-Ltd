'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { PROPERTY_STATUS_OPTIONS, PROPERTY_TYPE_OPTIONS } from '@/lib/constants';
import type { CreatePropertyPayload, Property, PropertyStatus, PropertyType } from '@/types';
import { PropertyMediaFields } from './PropertyMediaFields';

interface PropertyFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  token: string;
  initialProperty: Property | null;
  onSubmit: (payload: CreatePropertyPayload) => Promise<void>;
}

export function PropertyFormModal({
  isOpen,
  onClose,
  token,
  initialProperty,
  onSubmit,
}: PropertyFormModalProps) {
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<PropertyStatus>('ONGOING');
  const [type, setType] = useState<PropertyType>('APARTMENT');
  const [location, setLocation] = useState('Gulshan');
  const [address, setAddress] = useState('');
  const [pricePerSqft, setPricePerSqft] = useState('');
  const [priceLabel, setPriceLabel] = useState('BDT 28,000 / Sqft');
  const [landArea, setLandArea] = useState('12 Katha');
  const [totalFloors, setTotalFloors] = useState('G + 12');
  const [flatSize, setFlatSize] = useState('3,200 Sqft');
  const [bedrooms, setBedrooms] = useState('4');
  const [bathrooms, setBathrooms] = useState('4');
  const [handoverDate, setHandoverDate] = useState('December 2027');
  const [description, setDescription] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [exteriorUrl, setExteriorUrl] = useState('/images/prop-gulshan-ext.jpg');
  const [interiorUrl, setInteriorUrl] = useState('/images/prop-gulshan-int.jpg');
  const [floorPlanImage, setFloorPlanImage] = useState('/images/floorplan-luxury-apt.svg');
  const [brochureUrl, setBrochureUrl] = useState('/brochures/aurelia-brochure-sample.pdf');
  const [mapEmbedUrl, setMapEmbedUrl] = useState(
    'https://maps.google.com/maps?q=Gulshan%20Dhaka&t=&z=15&ie=UTF8&iwloc=&output=embed',
  );
  const [isFeatured, setIsFeatured] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialProperty) {
      setTitle(initialProperty.title);
      setStatus(initialProperty.status);
      setType(initialProperty.type);
      setLocation(initialProperty.location);
      setAddress(initialProperty.address);
      setPricePerSqft(initialProperty.pricePerSqft ? String(initialProperty.pricePerSqft) : '');
      setPriceLabel(initialProperty.priceLabel);
      setLandArea(initialProperty.landArea);
      setTotalFloors(initialProperty.totalFloors);
      setFlatSize(initialProperty.flatSize);
      setBedrooms(initialProperty.bedrooms !== null ? String(initialProperty.bedrooms) : '');
      setBathrooms(initialProperty.bathrooms !== null ? String(initialProperty.bathrooms) : '');
      setHandoverDate(initialProperty.handoverDate);
      setDescription(initialProperty.description);
      setHighlightsText(initialProperty.highlights.join('\n'));
      setExteriorUrl(initialProperty.exteriorImages[0] ?? '/images/prop-gulshan-ext.jpg');
      setInteriorUrl(initialProperty.interiorImages[0] ?? '');
      setFloorPlanImage(initialProperty.floorPlanImage);
      setBrochureUrl(initialProperty.brochureUrl);
      setMapEmbedUrl(initialProperty.mapEmbedUrl);
      setIsFeatured(initialProperty.isFeatured);
    } else {
      setTitle('');
      setStatus('ONGOING');
      setType('APARTMENT');
      setLocation('Gulshan');
      setAddress('');
      setPricePerSqft('30000');
      setPriceLabel('BDT 30,000 / Sqft');
      setLandArea('14 Katha');
      setTotalFloors('G + 12');
      setFlatSize('3,400 Sqft');
      setBedrooms('4');
      setBathrooms('4');
      setHandoverDate('December 2027');
      setDescription('');
      setHighlightsText('Private elevator lobby\n24/7 concierge & security');
      setExteriorUrl('/images/prop-gulshan-ext.jpg');
      setInteriorUrl('/images/prop-gulshan-int.jpg');
      setFloorPlanImage('/images/floorplan-luxury-apt.svg');
      setBrochureUrl('/brochures/aurelia-brochure-sample.pdf');
      setMapEmbedUrl(
        'https://maps.google.com/maps?q=Gulshan%20Dhaka&t=&z=15&ie=UTF8&iwloc=&output=embed',
      );
      setIsFeatured(false);
    }
    setError(null);
  }, [initialProperty, isOpen]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        status,
        type,
        location: location.trim(),
        address: address.trim(),
        pricePerSqft: pricePerSqft ? Number(pricePerSqft) : null,
        priceLabel: priceLabel.trim(),
        landArea: landArea.trim(),
        totalFloors: totalFloors.trim(),
        flatSize: flatSize.trim(),
        bedrooms: bedrooms ? Number(bedrooms) : null,
        bathrooms: bathrooms ? Number(bathrooms) : null,
        handoverDate: handoverDate.trim(),
        description: description.trim(),
        highlights: highlightsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        exteriorImages: exteriorUrl.trim() ? [exteriorUrl.trim()] : [],
        interiorImages: interiorUrl.trim() ? [interiorUrl.trim()] : [],
        floorPlanImage: floorPlanImage.trim(),
        brochureUrl: brochureUrl.trim(),
        mapEmbedUrl: mapEmbedUrl.trim(),
        isFeatured,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save property.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialProperty ? 'Edit Property Project' : 'Create New Property Project'}
      maxWidthClass="max-w-4xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error ? (
          <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            {error}
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Project Title *" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <Input label="Neighbourhood / Location *" value={location} onChange={(e) => setLocation(e.target.value)} required />
          <Select
            label="Status *"
            value={status}
            onChange={(e) => setStatus(e.target.value as PropertyStatus)}
            options={PROPERTY_STATUS_OPTIONS}
          />
          <Select
            label="Property Type *"
            value={type}
            onChange={(e) => setType(e.target.value as PropertyType)}
            options={PROPERTY_TYPE_OPTIONS}
          />
          <Input label="Full Street Address *" value={address} onChange={(e) => setAddress(e.target.value)} required />
          <Input label="Handover Date *" value={handoverDate} onChange={(e) => setHandoverDate(e.target.value)} required />
          <Input label="Price / Sqft (Numeric)" type="number" value={pricePerSqft} onChange={(e) => setPricePerSqft(e.target.value)} />
          <Input label="Price Display Label *" value={priceLabel} onChange={(e) => setPriceLabel(e.target.value)} required />
          <Input label="Land Area *" value={landArea} onChange={(e) => setLandArea(e.target.value)} required />
          <Input label="Total Floors *" value={totalFloors} onChange={(e) => setTotalFloors(e.target.value)} required />
          <Input label="Flat / Plot Size *" value={flatSize} onChange={(e) => setFlatSize(e.target.value)} required />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Bedrooms" type="number" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} />
            <Input label="Bathrooms" type="number" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} />
          </div>
        </div>

        <Textarea label="Architectural Description *" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} required />
        <Textarea label="Key Highlights (One per line)" rows={3} value={highlightsText} onChange={(e) => setHighlightsText(e.target.value)} />
        <Input label="Google Maps Embed URL *" value={mapEmbedUrl} onChange={(e) => setMapEmbedUrl(e.target.value)} required />

        <PropertyMediaFields
          token={token}
          exteriorUrl={exteriorUrl}
          interiorUrl={interiorUrl}
          floorPlanImage={floorPlanImage}
          brochureUrl={brochureUrl}
          onChange={(field, val) => {
            if (field === 'exteriorUrl') setExteriorUrl(val);
            if (field === 'interiorUrl') setInteriorUrl(val);
            if (field === 'floorPlanImage') setFloorPlanImage(val);
            if (field === 'brochureUrl') setBrochureUrl(val);
          }}
        />

        <label className="flex items-center gap-2.5 text-sm font-medium text-obsidian cursor-pointer">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="h-4 w-4 accent-gold"
          />
          Feature this project on the Home Page
        </label>

        <div className="flex justify-end gap-3 border-t border-stone-border pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={submitting}>
            {initialProperty ? 'Save Changes' : 'Create Project'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
