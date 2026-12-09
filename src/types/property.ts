export type PropertyStatus = 'ONGOING' | 'UPCOMING' | 'COMPLETED';

export type PropertyType = 'APARTMENT' | 'PLOT' | 'COMMERCIAL';

export type UnitStatus = 'AVAILABLE' | 'RESERVED' | 'SOLD';

export interface PropertyUnit {
  id: string;
  propertyId: string;
  floorNumber: number;
  floorLabel: string;
  unitCode: string;
  unitType: string;
  sizeSqft: number;
  sizeLabel: string;
  facing: string;
  bedrooms: number | null;
  bathrooms: number | null;
  parkingBays: number;
  pricePerSqft: number | null;
  totalPriceBdt: number | null;
  priceLabel: string;
  status: UnitStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UnitSummary {
  total: number;
  available: number;
  reserved: number;
  sold: number;
}

export interface PropertyUnitsResponse {
  units: PropertyUnit[];
  summary: UnitSummary;
}

export interface ConstructionMilestone {
  id: string;
  propertyId: string;
  phaseOrder: number;
  phaseName: string;
  percentage: number;
  statusLabel: string;
  updateDate: string;
  summary: string;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PropertyProgressResponse {
  milestones: ConstructionMilestone[];
  overallPercentage: number;
}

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
  units?: PropertyUnit[];
  constructionMilestones?: ConstructionMilestone[];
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

export interface CreatePropertyUnitPayload {
  floorNumber: number;
  floorLabel: string;
  unitCode: string;
  unitType: string;
  sizeSqft: number;
  sizeLabel: string;
  facing: string;
  bedrooms?: number | null;
  bathrooms?: number | null;
  parkingBays?: number;
  pricePerSqft?: number | null;
  totalPriceBdt?: number | null;
  priceLabel: string;
  status?: UnitStatus;
  notes?: string | null;
}

export type UpdatePropertyUnitPayload = Partial<CreatePropertyUnitPayload>;

export interface CreateConstructionMilestonePayload {
  phaseOrder: number;
  phaseName: string;
  percentage: number;
  statusLabel: string;
  updateDate: string;
  summary: string;
  imageUrl?: string | null;
}

export type UpdateConstructionMilestonePayload = Partial<CreateConstructionMilestonePayload>;
