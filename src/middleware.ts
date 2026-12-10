/**
 * Next.js 15 compatibility shim for the `proxy.ts` convention.
 * Next.js 16+ renames `middleware.ts` → `proxy.ts`. All logic lives in ./proxy.
 * After upgrading to Next 16, DELETE this file (proxy.ts is picked up natively).
 */
export { proxy as middleware } from './proxy';

// Next.js requires `config` to be a static literal in this file.
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|images/|uploads/|.*\\.(?:png|jpg|jpeg|gif|svg|webp|avif|ico|woff2?)$).*)',
  ],
};
