'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { FALLBACK_PROPERTIES } from '@/lib/constants';
import { buildFallbackMilestones } from '@/lib/fallback-progress';
import { buildFallbackUnits } from '@/lib/fallback-units';
import { serverFetch } from '@/lib/serverFetch';
import type {
  ConstructionMilestone,
  CreateConstructionMilestonePayload,
  CreatePropertyUnitPayload,
  PropertyProgressResponse,
  PropertyUnit,
  PropertyUnitsResponse,
  UpdateConstructionMilestonePayload,
  UpdatePropertyUnitPayload,
} from '@/types';
import { unwrapResponse } from '../_shared/serviceUtils';

export async function getPropertyUnits(
  slugOrId: string,
): Promise<PropertyUnitsResponse> {
  try {
    const res = await serverFetch.publicGet(
      `/properties/${encodeURIComponent(slugOrId)}/units`,
      { revalidate: 0 },
    );
    return await unwrapResponse<PropertyUnitsResponse>(res);
  } catch {
    const found = FALLBACK_PROPERTIES.find(
      (p) => p.slug === slugOrId || p.id === slugOrId,
    );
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

export async function createPropertyUnit(
  propertyId: string,
  payload: CreatePropertyUnitPayload,
): Promise<PropertyUnit> {
  const res = await serverFetch.post(
    `/properties/${encodeURIComponent(propertyId)}/units`,
    { body: JSON.stringify(payload) },
  );
  const unit = await unwrapResponse<PropertyUnit>(res);
  revalidateTag('properties');
  revalidatePath('/properties', 'layout');
  return unit;
}

export async function updatePropertyUnit(
  propertyId: string,
  unitId: string,
  payload: UpdatePropertyUnitPayload,
): Promise<PropertyUnit> {
  const res = await serverFetch.patch(
    `/properties/${encodeURIComponent(propertyId)}/units/${encodeURIComponent(unitId)}`,
    { body: JSON.stringify(payload) },
  );
  const unit = await unwrapResponse<PropertyUnit>(res);
  revalidateTag('properties');
  revalidatePath('/properties', 'layout');
  return unit;
}

export async function deletePropertyUnit(
  propertyId: string,
  unitId: string,
): Promise<{ deleted: boolean }> {
  const res = await serverFetch.delete(
    `/properties/${encodeURIComponent(propertyId)}/units/${encodeURIComponent(unitId)}`,
  );
  const result = await unwrapResponse<{ deleted: boolean }>(res);
  revalidateTag('properties');
  revalidatePath('/properties', 'layout');
  return result;
}

export async function getPropertyProgress(
  slugOrId: string,
): Promise<PropertyProgressResponse> {
  try {
    const res = await serverFetch.publicGet(
      `/properties/${encodeURIComponent(slugOrId)}/progress`,
      { revalidate: 0 },
    );
    return await unwrapResponse<PropertyProgressResponse>(res);
  } catch {
    const found = FALLBACK_PROPERTIES.find(
      (p) => p.slug === slugOrId || p.id === slugOrId,
    );
    const milestones = found ? buildFallbackMilestones(found) : [];
    const overallPercentage =
      milestones.length > 0
        ? Math.round(
            milestones.reduce((sum, item) => sum + item.percentage, 0) /
              milestones.length,
          )
        : 0;
    return { milestones, overallPercentage };
  }
}

export async function createPropertyMilestone(
  propertyId: string,
  payload: CreateConstructionMilestonePayload,
): Promise<ConstructionMilestone> {
  const res = await serverFetch.post(
    `/properties/${encodeURIComponent(propertyId)}/progress`,
    { body: JSON.stringify(payload) },
  );
  const milestone = await unwrapResponse<ConstructionMilestone>(res);
  revalidateTag('properties');
  revalidatePath('/properties', 'layout');
  return milestone;
}

export async function updatePropertyMilestone(
  propertyId: string,
  milestoneId: string,
  payload: UpdateConstructionMilestonePayload,
): Promise<ConstructionMilestone> {
  const res = await serverFetch.patch(
    `/properties/${encodeURIComponent(propertyId)}/progress/${encodeURIComponent(milestoneId)}`,
    { body: JSON.stringify(payload) },
  );
  const milestone = await unwrapResponse<ConstructionMilestone>(res);
  revalidateTag('properties');
  revalidatePath('/properties', 'layout');
  return milestone;
}

export async function deletePropertyMilestone(
  propertyId: string,
  milestoneId: string,
): Promise<{ deleted: boolean }> {
  const res = await serverFetch.delete(
    `/properties/${encodeURIComponent(propertyId)}/progress/${encodeURIComponent(milestoneId)}`,
  );
  const result = await unwrapResponse<{ deleted: boolean }>(res);
  revalidateTag('properties');
  revalidatePath('/properties', 'layout');
  return result;
}
