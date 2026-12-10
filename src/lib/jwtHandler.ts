import crypto from 'node:crypto';

export const PROACTIVE_REFRESH_WINDOW_MS = 2 * 60 * 1000;
export const DEFAULT_ACCESS_TTL_SECONDS = 7 * 24 * 60 * 60;
export const DEFAULT_REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60;

const MAX_JWT_LENGTH = 8192;
const HMAC_ALG_MAP: Record<string, 'sha256' | 'sha384' | 'sha512'> = {
  HS256: 'sha256',
  HS384: 'sha384',
  HS512: 'sha512',
};

export interface JwtPayload {
  iss?: string;
  sub?: string;
  aud?: string | string[];
  exp?: number;
  nbf?: number;
  iat?: number;
  jti?: string;
  [key: string]: unknown;
}

export interface JwtInspectionResult {
  valid: boolean;
  expired: boolean;
  reason?: string;
  payload?: JwtPayload;
  issuedAtMs?: number;
  expiresAtMs?: number;
  remainingMs?: number;
  shouldProactivelyRefresh: boolean;
}

export interface TokenVerificationResult {
  success: boolean;
  payload?: JwtPayload;
  message?: string;
}

export function getJwtSecrets(kind: 'access' | 'refresh'): string[] {
  const candidates =
    kind === 'access'
      ? [process.env.JWT_ACCESS_SECRET, process.env.JWT_SECRET]
      : [process.env.JWT_REFRESH_SECRET, process.env.JWT_SECRET];

  return Array.from(
    new Set(candidates.map((v) => v?.trim()).filter((v): v is string => Boolean(v))),
  );
}

export function getEffectiveProactiveLeadMs(
  issuedAtMs?: number,
  expiresAtMs?: number,
): number {
  if (issuedAtMs && expiresAtMs && expiresAtMs > issuedAtMs) {
    const totalTtlMs = expiresAtMs - issuedAtMs;
    if (totalTtlMs <= PROACTIVE_REFRESH_WINDOW_MS + 15_000) {
      return Math.max(5_000, Math.floor(totalTtlMs * 0.25));
    }
  }
  return PROACTIVE_REFRESH_WINDOW_MS;
}

function decodeJwtSegments(
  token: string,
): { header: { alg?: string }; payload: JwtPayload; signingInput: string; signature: Buffer } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
      return null;
    }
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8')) as unknown;
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as unknown;
    if (!header || typeof header !== 'object' || !payload || typeof payload !== 'object') {
      return null;
    }
    return {
      header: header as { alg?: string },
      payload: payload as JwtPayload,
      signingInput: `${parts[0]}.${parts[1]}`,
      signature: Buffer.from(parts[2], 'base64url'),
    };
  } catch {
    return null;
  }
}

function verifyHmacSignature(
  alg: string,
  signingInput: string,
  signature: Buffer,
  secret: string,
): boolean {
  const digestAlg = HMAC_ALG_MAP[alg];
  if (!digestAlg) return false;
  const expected = crypto.createHmac(digestAlg, secret).update(signingInput).digest();
  if (expected.length !== signature.length) return false;
  return crypto.timingSafeEqual(expected, signature);
}

function hasSubjectIdentity(payload: JwtPayload): boolean {
  const candidates = [payload.sub, payload.id, payload.userId, payload.email];
  return candidates.some((val) => typeof val === 'string' && val.trim().length > 0);
}

function buildValidTimingResult(
  payload: JwtPayload,
  nowMs: number,
  requireIdentity = true,
  clockToleranceSec = 5,
): JwtInspectionResult {
  if (requireIdentity && !hasSubjectIdentity(payload)) {
    return {
      valid: false,
      expired: false,
      reason: 'Missing token subject identity claim',
      shouldProactivelyRefresh: false,
    };
  }

  if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) {
    return {
      valid: false,
      expired: false,
      reason: 'Missing mandatory JWT exp claim',
      shouldProactivelyRefresh: false,
    };
  }

  const toleranceMs = clockToleranceSec * 1000;
  if (
    typeof payload.nbf === 'number' &&
    Number.isFinite(payload.nbf) &&
    payload.nbf * 1000 > nowMs + toleranceMs
  ) {
    return {
      valid: false,
      expired: false,
      reason: 'Token is not active yet',
      shouldProactivelyRefresh: false,
    };
  }

  const issuedAtMs =
    typeof payload.iat === 'number' && Number.isFinite(payload.iat)
      ? payload.iat * 1000
      : undefined;
  const expiresAtMs = payload.exp * 1000;
  const remainingMs = expiresAtMs - nowMs;

  if (remainingMs + toleranceMs <= 0) {
    return {
      valid: false,
      expired: true,
      reason: 'Token has expired',
      payload,
      issuedAtMs,
      expiresAtMs,
      remainingMs: 0,
      shouldProactivelyRefresh: true,
    };
  }

  const leadMs = getEffectiveProactiveLeadMs(issuedAtMs, expiresAtMs);
  return {
    valid: true,
    expired: false,
    payload,
    issuedAtMs,
    expiresAtMs,
    remainingMs: Math.max(0, remainingMs),
    shouldProactivelyRefresh: remainingMs <= leadMs,
  };
}

export function inspectJwtToken(
  token: string | undefined | null,
  secrets: string[] = [],
  options: { requireIdentity?: boolean; clockToleranceSec?: number } = {},
): JwtInspectionResult {
  if (!token || typeof token !== 'string' || token.length > MAX_JWT_LENGTH) {
    return {
      valid: false,
      expired: false,
      reason: 'Missing or oversized token',
      shouldProactivelyRefresh: false,
    };
  }

  const decoded = decodeJwtSegments(token);
  const alg = decoded?.header.alg;
  if (!decoded || typeof alg !== 'string' || alg.toLowerCase() === 'none') {
    return {
      valid: false,
      expired: false,
      reason: 'Unsupported or unsigned JWT algorithm',
      shouldProactivelyRefresh: false,
    };
  }

  const nowMs = Date.now();
  const requireIdentity = options.requireIdentity ?? true;
  const toleranceSec = options.clockToleranceSec ?? 5;

  if (secrets.length > 0 && alg in HMAC_ALG_MAP) {
    const signatureMatched = secrets.some((secret) =>
      verifyHmacSignature(alg, decoded.signingInput, decoded.signature, secret),
    );
    if (!signatureMatched) {
      return {
        valid: false,
        expired: false,
        reason: 'JWT signature verification failed',
        shouldProactivelyRefresh: false,
      };
    }
  }

  return buildValidTimingResult(decoded.payload, nowMs, requireIdentity, toleranceSec);
}

export function getTokenMaxAgeSeconds(
  token: string,
  fallbackSeconds: number,
): number {
  const result = inspectJwtToken(token, [], { requireIdentity: false });
  if (result.remainingMs && result.remainingMs > 0) {
    return Math.max(1, Math.floor(result.remainingMs / 1000));
  }
  return fallbackSeconds;
}

export async function verifyAccessToken(
  token: string,
): Promise<TokenVerificationResult> {
  const result = inspectJwtToken(token, getJwtSecrets('access'));
  if (!result.valid || !result.payload) {
    return {
      success: false,
      message: result.reason || 'Invalid or expired token',
    };
  }

  return {
    success: true,
    payload: result.payload,
  };
}
