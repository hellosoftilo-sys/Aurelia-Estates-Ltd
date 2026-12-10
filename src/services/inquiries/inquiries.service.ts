'use server';

import { revalidatePath } from 'next/cache';
import { serverFetch } from '@/lib/serverFetch';
import type {
  AdminCreateInquiryPayload,
  CreateInquiryPayload,
  CrmAnalyticsResponse,
  Inquiry,
  InquiryDetail,
  InquiryListResponse,
  InquiryStatus,
  UpdateInquiryStatusPayload,
} from '@/types';
import { buildQueryString, unwrapResponse } from '../_shared/serviceUtils';

export async function createInquiry(
  payload: CreateInquiryPayload,
): Promise<Inquiry> {
  const res = await serverFetch.post('/inquiries', {
    body: JSON.stringify(payload),
  });
  const created = await unwrapResponse<Inquiry>(res);
  revalidatePath('/admin');
  revalidatePath('/admin/inquiries');
  return created;
}

export async function getAdminInquiries(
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
  const res = await serverFetch.get(`/inquiries${qs}`);
  return unwrapResponse<InquiryListResponse>(res);
}

export async function getAdminInquiryById(id: string): Promise<InquiryDetail> {
  const res = await serverFetch.get(`/inquiries/${encodeURIComponent(id)}`);
  return unwrapResponse<InquiryDetail>(res);
}

export async function createAdminInquiry(
  payload: AdminCreateInquiryPayload,
): Promise<Inquiry> {
  const res = await serverFetch.post('/inquiries/admin', {
    body: JSON.stringify(payload),
  });
  const created = await unwrapResponse<Inquiry>(res);
  revalidatePath('/admin');
  revalidatePath('/admin/inquiries');
  return created;
}

export async function updateInquiryStatus(
  id: string,
  payload: UpdateInquiryStatusPayload,
): Promise<Inquiry> {
  const res = await serverFetch.patch(`/inquiries/${encodeURIComponent(id)}`, {
    body: JSON.stringify(payload),
  });
  const updated = await unwrapResponse<Inquiry>(res);
  revalidatePath('/admin');
  revalidatePath('/admin/inquiries');
  revalidatePath(`/admin/inquiries/${id}`);
  return updated;
}

export async function deleteInquiry(id: string): Promise<{ deleted: boolean }> {
  const res = await serverFetch.delete(`/inquiries/${encodeURIComponent(id)}`);
  const result = await unwrapResponse<{ deleted: boolean }>(res);
  revalidatePath('/admin');
  revalidatePath('/admin/inquiries');
  return result;
}

export async function getCrmAnalytics(): Promise<CrmAnalyticsResponse> {
  const res = await serverFetch.get('/inquiries/analytics');
  return unwrapResponse<CrmAnalyticsResponse>(res);
}
