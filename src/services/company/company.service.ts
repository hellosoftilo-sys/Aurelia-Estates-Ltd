'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { FALLBACK_COMPANY_INFO } from '@/lib/constants';
import { serverFetch } from '@/lib/serverFetch';
import type { CompanyInfo, UpdateCompanyInfoDtoLike } from '@/types';
import { unwrapResponse } from '../_shared/serviceUtils';

export async function getCompanyInfo(): Promise<CompanyInfo> {
  try {
    const res = await serverFetch.publicGet('/company-info', {
      revalidate: 300,
      tags: ['company'],
    });
    return await unwrapResponse<CompanyInfo>(res);
  } catch {
    return FALLBACK_COMPANY_INFO;
  }
}

export async function updateCompanyInfo(
  payload: UpdateCompanyInfoDtoLike,
): Promise<CompanyInfo> {
  const res = await serverFetch.patch('/company-info', {
    body: JSON.stringify(payload),
  });
  const updated = await unwrapResponse<CompanyInfo>(res);
  revalidateTag('company');
  revalidatePath('/', 'layout');
  return updated;
}
