'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { FALLBACK_PROPERTIES } from '@/lib/constants';
import { buildFallbackMilestones } from '@/lib/fallback-progress';
import { buildFallbackUnits } from '@/lib/fallback-units';
import { serverFetch } from '@/lib/serverFetch';
import type {
  CreatePropertyPayload,
  PaginatedResult,
  Property,
  PropertyQueryParams,
  UpdatePropertyPayload,
} from '@/types';
import { buildQueryString, unwrapResponse } from '../_shared/serviceUtils';

function filterFallbackProperties(
  query: PropertyQueryParams = {},
): PaginatedResult<Property> {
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
    const isAdminFresh = options.allowFallback === false;
    const res = await serverFetch.publicGet(`/properties${qs}`, {
      revalidate: isAdminFresh ? 0 : 60,
      tags: ['properties'],
    });
    return await unwrapResponse<PaginatedResult<Property>>(res);
  } catch (error) {
    if (options.allowFallback !== false) {
      return filterFallbackProperties(query);
    }
    throw error;
  }
}

export async function getFeaturedProperties(): Promise<Property[]> {
  try {
    const res = await serverFetch.publicGet('/properties/featured', {
      revalidate: 60,
      tags: ['properties'],
    });
    return await unwrapResponse<Property[]>(res);
  } catch {
    return FALLBACK_PROPERTIES.filter((p) => p.isFeatured);
  }
}

export async function getPropertyLocations(): Promise<string[]> {
  try {
    const res = await serverFetch.publicGet('/properties/locations', {
      revalidate: 120,
      tags: ['properties'],
    });
    return await unwrapResponse<string[]>(res);
  } catch {
    return Array.from(new Set(FALLBACK_PROPERTIES.map((p) => p.location))).sort();
  }
}

export async function getPropertyBySlug(slug: string): Promise<Property | null> {
  try {
    const res = await serverFetch.publicGet(`/properties/${encodeURIComponent(slug)}`, {
      revalidate: 60,
      tags: ['properties'],
    });
    return await unwrapResponse<Property>(res);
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

export async function getRelatedProperties(property: Property): Promise<Property[]> {
  try {
    const res = await serverFetch.publicGet(
      `/properties/${encodeURIComponent(property.slug)}/related`,
      { revalidate: 60, tags: ['properties'] },
    );
    return await unwrapResponse<Property[]>(res);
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

export async function getRelatedPropertiesBySlug(
  slug: string,
  fallbackCurrent?: Property | null,
): Promise<Property[]> {
  try {
    const res = await serverFetch.publicGet(
      `/properties/${encodeURIComponent(slug)}/related`,
      { revalidate: 60, tags: ['properties'] },
    );
    return await unwrapResponse<Property[]>(res);
  } catch {
    const current =
      fallbackCurrent ??
      FALLBACK_PROPERTIES.find((p) => p.slug === slug || p.id === slug);
    if (!current) return FALLBACK_PROPERTIES.slice(0, 3);
    return FALLBACK_PROPERTIES.filter((p) => p.id !== current.id && p.slug !== current.slug)
      .map((candidate) => ({
        candidate,
        score: scoreRelatedProperty(current, candidate),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((entry) => entry.candidate);
  }
}

export async function createProperty(
  payload: CreatePropertyPayload,
): Promise<Property> {
  const res = await serverFetch.post('/properties', {
    body: JSON.stringify(payload),
  });
  const created = await unwrapResponse<Property>(res);
  revalidateTag('properties');
  revalidatePath('/');
  revalidatePath('/properties');
  revalidatePath('/admin/properties');
  return created;
}

export async function updateProperty(
  id: string,
  payload: UpdatePropertyPayload,
): Promise<Property> {
  const res = await serverFetch.patch(`/properties/${encodeURIComponent(id)}`, {
    body: JSON.stringify(payload),
  });
  const updated = await unwrapResponse<Property>(res);
  revalidateTag('properties');
  revalidatePath('/');
  revalidatePath('/properties');
  revalidatePath(`/properties/${updated.slug}`);
  revalidatePath('/admin/properties');
  return updated;
}

export async function togglePropertyFeatured(id: string): Promise<Property> {
  const res = await serverFetch.patch(
    `/properties/${encodeURIComponent(id)}/toggle-featured`,
  );
  const updated = await unwrapResponse<Property>(res);
  revalidateTag('properties');
  revalidatePath('/');
  revalidatePath('/properties');
  revalidatePath('/admin/properties');
  return updated;
}

export async function deleteProperty(id: string): Promise<{ deleted: boolean }> {
  const res = await serverFetch.delete(`/properties/${encodeURIComponent(id)}`);
  const result = await unwrapResponse<{ deleted: boolean }>(res);
  revalidateTag('properties');
  revalidatePath('/');
  revalidatePath('/properties');
  revalidatePath('/admin/properties');
  return result;
}
