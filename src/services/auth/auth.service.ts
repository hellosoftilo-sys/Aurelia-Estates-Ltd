'use server';

import { revalidatePath } from 'next/cache';
import { extractTokensFromAuthResponse } from '@/lib/auth-cookies';
import { serverFetch } from '@/lib/serverFetch';
import type { AdminUser, LoginPayload, LoginResponse } from '@/types';
import { unwrapResponse } from '../_shared/serviceUtils';
import { getMe } from './getMe';
import { applyAuthTokensCookies, clearAllAuthCookies } from './tokenHandler';

export async function loginAdmin(payload: LoginPayload): Promise<LoginResponse> {
  const res = await serverFetch.post('/auth/login', {
    body: JSON.stringify(payload),
  });

  const rawClone = await res.clone().json().catch(() => null);
  const data = await unwrapResponse<LoginResponse>(res);
  const { accessToken, refreshToken } = extractTokensFromAuthResponse(res, rawClone);
  const finalAccessToken = accessToken || data.accessToken;

  if (!finalAccessToken) {
    throw new Error('Authentication succeeded without an access token.');
  }

  await applyAuthTokensCookies({
    accessToken: finalAccessToken,
    refreshToken: refreshToken || data.refreshToken || null,
  });

  revalidatePath('/admin', 'layout');
  return {
    accessToken: finalAccessToken,
    refreshToken: refreshToken || data.refreshToken,
    user: data.user,
  };
}

export async function logoutAdmin(): Promise<void> {
  await clearAllAuthCookies();
  revalidatePath('/admin', 'layout');
}

export async function getAdminMe(): Promise<AdminUser | null> {
  return getMe();
}
