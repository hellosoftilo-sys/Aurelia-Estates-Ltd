'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { serverFetch } from '@/lib/serverFetch';
import type {
  CreateInvoicePayload,
  Invoice,
  InvoiceListResponse,
  InvoiceStatus,
  RecordPaymentPayload,
  UpdateInvoicePayload,
} from '@/types';
import { buildQueryString, unwrapResponse } from '../_shared/serviceUtils';

export async function getAdminInvoices(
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
  const res = await serverFetch.get(`/invoices${qs}`);
  return unwrapResponse<InvoiceListResponse>(res);
}

export async function getAdminInvoiceById(id: string): Promise<Invoice> {
  const res = await serverFetch.get(`/invoices/${encodeURIComponent(id)}`);
  return unwrapResponse<Invoice>(res);
}

export async function createInvoice(
  payload: CreateInvoicePayload,
): Promise<Invoice> {
  const res = await serverFetch.post('/invoices', {
    body: JSON.stringify(payload),
  });
  const created = await unwrapResponse<Invoice>(res);
  revalidateTag('properties');
  revalidatePath('/admin');
  revalidatePath('/admin/inquiries');
  revalidatePath('/admin/invoices');
  revalidatePath('/properties', 'layout');
  return created;
}

export async function updateInvoice(
  id: string,
  payload: UpdateInvoicePayload,
): Promise<Invoice> {
  const res = await serverFetch.patch(`/invoices/${encodeURIComponent(id)}`, {
    body: JSON.stringify(payload),
  });
  const updated = await unwrapResponse<Invoice>(res);
  revalidateTag('properties');
  revalidatePath('/admin');
  revalidatePath('/admin/inquiries');
  revalidatePath('/admin/invoices');
  revalidatePath('/properties', 'layout');
  return updated;
}

export async function recordInvoicePayment(
  id: string,
  payload: RecordPaymentPayload,
): Promise<Invoice> {
  const res = await serverFetch.patch(
    `/invoices/${encodeURIComponent(id)}/payment`,
    { body: JSON.stringify(payload) },
  );
  const updated = await unwrapResponse<Invoice>(res);
  revalidateTag('properties');
  revalidatePath('/admin');
  revalidatePath('/admin/inquiries');
  revalidatePath('/admin/invoices');
  revalidatePath('/properties', 'layout');
  return updated;
}

export async function deleteInvoice(id: string): Promise<{ deleted: boolean }> {
  const res = await serverFetch.delete(`/invoices/${encodeURIComponent(id)}`);
  const result = await unwrapResponse<{ deleted: boolean }>(res);
  revalidateTag('properties');
  revalidatePath('/admin');
  revalidatePath('/admin/inquiries');
  revalidatePath('/admin/invoices');
  revalidatePath('/properties', 'layout');
  return result;
}
