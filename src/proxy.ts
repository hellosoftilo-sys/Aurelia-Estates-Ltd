import { NextResponse, type NextRequest } from 'next/server';

/**
 * Edge-safe security proxy (Next.js 16 `proxy.ts` convention).
 * Next.js 15 loads it through `src/middleware.ts` which re-exports `proxy`.
 *
 * - Gatekeeps `/admin/**` before any page or server action renders.
 * - Applies security headers to every response.
 * - Blocks cross-site unsafe requests to admin routes (CSRF defence in depth).
 *
 * NOTE: JWT *signature* verification stays on the backend (authoritative).
 * Here we only inspect cookie presence + `exp` so no Node-only APIs are needed.
 */

const ACCESS_COOKIE = 'access_token';
const REFRESH_COOKIE = 'refresh_token';
const LOGIN_PATH = (process.env.ADMIN_LOGIN_PATH?.trim() || '/admin/login').replace(/\/+$/, '');
const ADMIN_HOME = '/admin';
const MAX_JWT_LENGTH = 8192;

function decodeExpMs(token: string | undefined): number | null {
  if (!token || token.length > MAX_JWT_LENGTH) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

function isTokenLive(token: string | undefined): boolean {
  const expMs = decodeExpMs(token);
  return expMs !== null && expMs > Date.now();
}

function hasSession(request: NextRequest): boolean {
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  // A live refresh token lets serverFetch silently renew an expired access token.
  return isTokenLive(access) || isTokenLive(refresh);
}

function isSameOrigin(request: NextRequest): boolean {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return false;
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (origin && host) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  return true;
}

function applySecurityHeaders(response: NextResponse, isAdmin: boolean): NextResponse {
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  );
  response.headers.set('X-DNS-Prefetch-Control', 'on');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  response.headers.set(
    'Content-Security-Policy',
    "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  );
  if (process.env.NODE_ENV === 'production') {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=63072000; includeSubDomains; preload',
    );
  }
  if (isAdmin) {
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return response;
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl;
  const isAdminArea = pathname === ADMIN_HOME || pathname.startsWith(`${ADMIN_HOME}/`);
  const isLoginPage = pathname === LOGIN_PATH;

  if (isAdminArea) {
    const unsafeMethod = !['GET', 'HEAD', 'OPTIONS'].includes(request.method);
    if (unsafeMethod && !isSameOrigin(request)) {
      return applySecurityHeaders(
        new NextResponse('Cross-site request blocked', { status: 403 }),
        true,
      );
    }

    const authenticated = hasSession(request);

    if (!isLoginPage && !authenticated) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = LOGIN_PATH;
      loginUrl.search = '';
      const target = `${pathname}${search}`;
      if (target.startsWith('/') && !target.startsWith('//')) {
        loginUrl.searchParams.set('next', target);
      }
      const redirect = NextResponse.redirect(loginUrl);
      if (request.cookies.has(ACCESS_COOKIE) || request.cookies.has(REFRESH_COOKIE)) {
        redirect.cookies.delete(ACCESS_COOKIE);
        redirect.cookies.delete(REFRESH_COOKIE);
      }
      return applySecurityHeaders(redirect, true);
    }

    if (isLoginPage && authenticated) {
      const homeUrl = request.nextUrl.clone();
      homeUrl.pathname = ADMIN_HOME;
      homeUrl.search = '';
      return applySecurityHeaders(NextResponse.redirect(homeUrl), true);
    }
  }

  return applySecurityHeaders(NextResponse.next(), isAdminArea);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|images/|uploads/|.*\\.(?:png|jpg|jpeg|gif|svg|webp|avif|ico|woff2?)$).*)',
  ],
};
