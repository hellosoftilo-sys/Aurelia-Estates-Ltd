export type PropertyStatus = 'ONGOING' | 'UPCOMING' | 'COMPLETED';

export type PropertyType = 'APARTMENT' | 'PLOT' | 'COMMERCIAL';

export interface Property {
  id: string;
  title: string;
  slug: string;
  status: PropertyStatus;
  type: PropertyType;
  location: string;
  address: string;
  pricePerSqft: number | null;
  priceLabel: string;
  landArea: string;
  totalFloors: string;
  flatSize: string;
  bedrooms: number | null;
  bathrooms: number | null;
  handoverDate: string;
  description: string;
  highlights: string[];
  exteriorImages: string[];
  interiorImages: string[];
  floorPlanImage: string;
  mapEmbedUrl: string;
  latitude: number | null;
  longitude: number | null;
  brochureUrl: string;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PropertyQueryParams {
  page?: number;
  limit?: number;
  status?: PropertyStatus;
  type?: PropertyType;
  location?: string;
  search?: string;
  isFeatured?: boolean;
}

export interface CreatePropertyPayload {
  title: string;
  slug?: string;
  status: PropertyStatus;
  type: PropertyType;
  location: string;
  address: string;
  pricePerSqft?: number | null;
  priceLabel: string;
  landArea: string;
  totalFloors: string;
  flatSize: string;
  bedrooms?: number | null;
  bathrooms?: number | null;
  handoverDate: string;
  description: string;
  highlights: string[];
  exteriorImages: string[];
  interiorImages: string[];
  floorPlanImage: string;
  mapEmbedUrl: string;
  latitude?: number | null;
  longitude?: number | null;
  brochureUrl: string;
  isFeatured?: boolean;
}

export type UpdatePropertyPayload = Partial<CreatePropertyPayload>;
