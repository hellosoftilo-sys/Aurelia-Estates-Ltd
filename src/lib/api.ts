import type {
  AdminCreateInquiryPayload,
  AdminUser,
  ApiResponse,
  CompanyInfo,
  ConstructionMilestone,
  CreateConstructionMilestonePayload,
  CreateInquiryPayload,
  CreateInvoicePayload,
  CreatePropertyPayload,
  CreatePropertyUnitPayload,
  CrmAnalyticsResponse,
  Inquiry,
  InquiryDetail,
  InquiryListResponse,
  InquiryStatus,
  Invoice,
  InvoiceListResponse,
  InvoiceStatus,
  LoginPayload,
  LoginResponse,
  PaginatedResult,
  Property,
  PropertyProgressResponse,
  PropertyQueryParams,
  PropertyUnit,
  PropertyUnitsResponse,
  RecordPaymentPayload,
  UpdateCompanyInfoDtoLike,
  UpdateConstructionMilestonePayload,
  UpdateInquiryStatusPayload,
  UpdateInvoicePayload,
  UpdatePropertyPayload,
  UpdatePropertyUnitPayload,
  UploadedFileResult,
} from '@/types';
import { FALLBACK_COMPANY_INFO, FALLBACK_PROPERTIES } from './constants';
import { buildFallbackMilestones } from './fallback-progress';
import { buildFallbackUnits } from './fallback-units';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') || 'https://aurelia-estates-ltd-server.vercel.app/api';

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string } = {},
): Promise<T> {
  const { token, headers, ...rest } = options;
  const isFormData = typeof FormData !== 'undefined' && rest.body instanceof FormData;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    cache: 'no-store',
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const rawMsg = payload?.message;
    const message = Array.isArray(rawMsg)
      ? rawMsg.join(', ')
      : rawMsg || `Request failed (${response.status})`;
    throw new ApiClientError(message, response.status);
  }

  const typed = payload as ApiResponse<T>;
  return typed && typeof typed === 'object' && 'data' in typed ? typed.data : (payload as T);
}

function filterFallbackProperties(query: PropertyQueryParams = {}): PaginatedResult<Property> {
  const { page = 1, limit = 12, status, type, location, search, isFeatured } = query;
  let filtered = [...FALLBACK_PROPERTIES];

  if (status) filtered = filtered.filter((p) => p.status === status);
  if (type) filtered = filtered.filter((p) => p.type === type);
  if (location) {
    const loc = location.toLowerCase();
    filtered = filtered.filter((p) => p.location.toLowerCase().includes(loc));
  }
  if (typeof isFeatured === 'boolean') {
    filtered = filtered.filter((p) => p.isFeatured === isFeatured);
  }
  if (search?.trim()) {
    const term = search.trim().toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.title.toLowerCase().includes(term) ||
        p.location.toLowerCase().includes(term) ||
        p.address.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term),
    );
  }

  const total = filtered.length;
  const start = (page - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return {
    items,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

function buildQueryString(params: Record<string, string | number | boolean | undefined>): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      sp.set(key, String(value));
    }
  });
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

export async function getProperties(
  query: PropertyQueryParams = {},
  options: { allowFallback?: boolean } = { allowFallback: true },
): Promise<PaginatedResult<Property>> {
  const qs = buildQueryString({
    page: query.page,
    limit: query.limit,
    status: query.status,
    type: query.type,
    location: query.location,
    search: query.search,
    isFeatured: query.isFeatured,
  });

  try {
    return await apiFetch<PaginatedResult<Property>>(`/properties${qs}`);
  } catch (error) {
    if (options.allowFallback !== false) {
      return filterFallbackProperties(query);
    }
    throw error;
  }
}

export async function getFeaturedProperties(): Promise<Property[]> {
  try {
    return await apiFetch<Property[]>('/properties/featured');
  } catch {
    return FALLBACK_PROPERTIES.filter((p) => p.isFeatured);
  }
}

export async function getPropertyLocations(): Promise<string[]> {
  try {
    return await apiFetch<string[]>('/properties/locations');
  } catch {
    return Array.from(new Set(FALLBACK_PROPERTIES.map((p) => p.location))).sort();
  }
}

export async function getPropertyBySlug(slug: string): Promise<Property | null> {
  try {
    return await apiFetch<Property>(`/properties/${encodeURIComponent(slug)}`);
  } catch {
    const found = FALLBACK_PROPERTIES.find((p) => p.slug === slug || p.id === slug);
    if (!found) return null;
    return {
      ...found,
      units: buildFallbackUnits(found),
      constructionMilestones: buildFallbackMilestones(found),
    };
  }
}

function scoreRelatedProperty(current: Property, candidate: Property): number {
  let score = 0;
  if (candidate.type === current.type) score += 50;
  if (candidate.location.toLowerCase() === current.location.toLowerCase()) score += 25;
  if (candidate.status === current.status) score += 15;
  if (
    current.pricePerSqft &&
    candidate.pricePerSqft &&
    Math.abs(candidate.pricePerSqft - current.pricePerSqft) / current.pricePerSqft <= 0.25
  ) {
    score += 10;
  }
  if (candidate.isFeatured) score += 5;
  return score;
}

export async function getRelatedProperties(property: Property): Promise<Property[]> {
  try {
    return await apiFetch<Property[]>(
      `/properties/${encodeURIComponent(property.slug)}/related`,
    );
  } catch {
    return FALLBACK_PROPERTIES.filter((p) => p.id !== property.id && p.slug !== property.slug)
      .map((candidate) => ({
        candidate,
        score: scoreRelatedProperty(property, candidate),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((entry) => entry.candidate);
  }
}

export async function getPropertyUnits(slugOrId: string): Promise<PropertyUnitsResponse> {
  try {
    return await apiFetch<PropertyUnitsResponse>(`/properties/${encodeURIComponent(slugOrId)}/units`);
  } catch {
    const found = FALLBACK_PROPERTIES.find((p) => p.slug === slugOrId || p.id === slugOrId);
    const units = found ? buildFallbackUnits(found) : [];
    return {
      units,
      summary: {
        total: units.length,
        available: units.filter((u) => u.status === 'AVAILABLE').length,
        reserved: units.filter((u) => u.status === 'RESERVED').length,
        sold: units.filter((u) => u.status === 'SOLD').length,
      },
    };
  }
}

export async function getCompanyInfo(): Promise<CompanyInfo> {
  try {
    return await apiFetch<CompanyInfo>('/company-info');
  } catch {
    return FALLBACK_COMPANY_INFO;
  }
}

export async function createInquiry(payload: CreateInquiryPayload): Promise<Inquiry> {
  return apiFetch<Inquiry>('/inquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function loginAdmin(payload: LoginPayload): Promise<LoginResponse> {
  return apiFetch<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getAdminMe(token: string): Promise<AdminUser> {
  return apiFetch<AdminUser>('/auth/me', { token });
}

export async function createProperty(
  payload: CreatePropertyPayload,
  token: string,
): Promise<Property> {
  return apiFetch<Property>('/properties', {
    method: 'POST',
    body: JSON.stringify(payload),
    token,
  });
}

export async function updateProperty(
  id: string,
  payload: UpdatePropertyPayload,
  token: string,
): Promise<Property> {
  return apiFetch<Property>(`/properties/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
    token,
  });
}

export async function togglePropertyFeatured(id: string, token: string): Promise<Property> {
  return apiFetch<Property>(`/properties/${encodeURIComponent(id)}/toggle-featured`, {
    method: 'PATCH',
    token,
  });
}

export async function deleteProperty(id: string, token: string): Promise<{ deleted: boolean }> {
  return apiFetch<{ deleted: boolean }>(`/properties/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  });
}

export async function createPropertyUnit(
  propertyId: string,
  payload: CreatePropertyUnitPayload,
  token: string,
): Promise<PropertyUnit> {
  return apiFetch<PropertyUnit>(`/properties/${encodeURIComponent(propertyId)}/units`, {
    method: 'POST',
    body: JSON.stringify(payload),
    token,
  });
}

export async function updatePropertyUnit(
  propertyId: string,
  unitId: string,
  payload: UpdatePropertyUnitPayload,
  token: string,
): Promise<PropertyUnit> {
  return apiFetch<PropertyUnit>(
    `/properties/${encodeURIComponent(propertyId)}/units/${encodeURIComponent(unitId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
      token,
    },
  );
}

export async function deletePropertyUnit(
  propertyId: string,
  unitId: string,
  token: string,
): Promise<{ deleted: boolean }> {
  return apiFetch<{ deleted: boolean }>(
    `/properties/${encodeURIComponent(propertyId)}/units/${encodeURIComponent(unitId)}`,
    {
      method: 'DELETE',
      token,
    },
  );
}

export async function getPropertyProgress(slugOrId: string): Promise<PropertyProgressResponse> {
  try {
    return await apiFetch<PropertyProgressResponse>(
      `/properties/${encodeURIComponent(slugOrId)}/progress`,
    );
  } catch {
    const found = FALLBACK_PROPERTIES.find((p) => p.slug === slugOrId || p.id === slugOrId);
    const milestones = found ? buildFallbackMilestones(found) : [];
    const overallPercentage =
      milestones.length > 0
        ? Math.round(
            milestones.reduce((sum, item) => sum + item.percentage, 0) / milestones.length,
          )
        : 0;
    return { milestones, overallPercentage };
  }
}

export async function createPropertyMilestone(
  propertyId: string,
  payload: CreateConstructionMilestonePayload,
  token: string,
): Promise<ConstructionMilestone> {
  return apiFetch<ConstructionMilestone>(
    `/properties/${encodeURIComponent(propertyId)}/progress`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
      token,
    },
  );
}

export async function updatePropertyMilestone(
  propertyId: string,
  milestoneId: string,
  payload: UpdateConstructionMilestonePayload,
  token: string,
): Promise<ConstructionMilestone> {
  return apiFetch<ConstructionMilestone>(
    `/properties/${encodeURIComponent(propertyId)}/progress/${encodeURIComponent(milestoneId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
      token,
    },
  );
}

export async function deletePropertyMilestone(
  propertyId: string,
  milestoneId: string,
  token: string,
): Promise<{ deleted: boolean }> {
  return apiFetch<{ deleted: boolean }>(
    `/properties/${encodeURIComponent(propertyId)}/progress/${encodeURIComponent(milestoneId)}`,
    {
      method: 'DELETE',
      token,
    },
  );
}

export async function getAdminInquiries(
  token: string,
  params: {
    page?: number;
    limit?: number;
    status?: InquiryStatus;
    search?: string;
    advisor?: string;
    priority?: string;
    source?: string;
  } = {},
): Promise<InquiryListResponse> {
  const qs = buildQueryString(params);
  return apiFetch<InquiryListResponse>(`/inquiries${qs}`, { token });
}

export async function createAdminInquiry(
  payload: AdminCreateInquiryPayload,
  token: string,
): Promise<Inquiry> {
  return apiFetch<Inquiry>('/inquiries/admin', {
    method: 'POST',
    body: JSON.stringify(payload),
    token,
  });
}

export async function getAdminInquiryById(id: string, token: string): Promise<InquiryDetail> {
  return apiFetch<InquiryDetail>(`/inquiries/${encodeURIComponent(id)}`, { token });
}

export async function getCrmAnalytics(token: string): Promise<CrmAnalyticsResponse> {
  return apiFetch<CrmAnalyticsResponse>('/inquiries/analytics', { token });
}

export async function getAdminInvoices(
  token: string,
  params: {
    page?: number;
    limit?: number;
    status?: InvoiceStatus;
    search?: string;
    inquiryId?: string;
    propertyId?: string;
  } = {},
): Promise<InvoiceListResponse> {
  const qs = buildQueryString(params);
  return apiFetch<InvoiceListResponse>(`/invoices${qs}`, { token });
}

export async function createInvoice(
  payload: CreateInvoicePayload,
  token: string,
): Promise<Invoice> {
  return apiFetch<Invoice>('/invoices', {
    method: 'POST',
    body: JSON.stringify(payload),
    token,
  });
}

export async function updateInvoice(
  id: string,
  payload: UpdateInvoicePayload,
  token: string,
): Promise<Invoice> {
  return apiFetch<Invoice>(`/invoices/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
    token,
  });
}

export async function recordInvoicePayment(
  id: string,
  payload: RecordPaymentPayload,
  token: string,
): Promise<Invoice> {
  return apiFetch<Invoice>(`/invoices/${encodeURIComponent(id)}/payment`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
    token,
  });
}

export async function deleteInvoice(id: string, token: string): Promise<{ deleted: boolean }> {
  return apiFetch<{ deleted: boolean }>(`/invoices/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  });
}

export async function updateInquiryStatus(
  id: string,
  payload: UpdateInquiryStatusPayload,
  token: string,
): Promise<Inquiry> {
  return apiFetch<Inquiry>(`/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
    token,
  });
}

export async function deleteInquiry(id: string, token: string): Promise<{ deleted: boolean }> {
  return apiFetch<{ deleted: boolean }>(`/inquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  });
}

export async function updateCompanyInfo(
  payload: UpdateCompanyInfoDtoLike,
  token: string,
): Promise<CompanyInfo> {
  return apiFetch<CompanyInfo>('/company-info', {
    method: 'PATCH',
    body: JSON.stringify(payload),
    token,
  });
}

export async function uploadImage(file: File, token: string): Promise<UploadedFileResult> {
  const formData = new FormData();
  formData.append('file', file);
  return apiFetch<UploadedFileResult>('/uploads/image', {
    method: 'POST',
    body: formData,
    token,
  });
}

export async function uploadBrochure(file: File, token: string): Promise<UploadedFileResult> {
  const formData = new FormData();
  formData.append('file', file);
  return apiFetch<UploadedFileResult>('/uploads/brochure', {
    method: 'POST',
    body: formData,
    token,
  });
}
