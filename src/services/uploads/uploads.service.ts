'use server';

import { serverFetch } from '@/lib/serverFetch';
import type { UploadedFileResult } from '@/types';
import { unwrapResponse } from '../_shared/serviceUtils';

export async function uploadImage(
  formData: FormData,
): Promise<UploadedFileResult> {
  const res = await serverFetch.post('/uploads/image', {
    body: formData,
  });
  return unwrapResponse<UploadedFileResult>(res);
}

export async function uploadBrochure(
  formData: FormData,
): Promise<UploadedFileResult> {
  const res = await serverFetch.post('/uploads/brochure', {
    body: formData,
  });
  return unwrapResponse<UploadedFileResult>(res);
}
