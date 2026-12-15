/** Parse and validate the Authorization header used by protected server functions. */
export function extractBearerToken(authHeader: string | null): string {
  if (!authHeader) {
    throw new Error('Unauthorized: No authorization header provided');
  }

  if (!authHeader.startsWith('Bearer ')) {
    throw new Error('Unauthorized: Only Bearer tokens are supported');
  }

  const token = authHeader.slice('Bearer '.length);
  if (!token) {
    throw new Error('Unauthorized: No token provided');
  }

  if (token.split('.').length !== 3) {
    throw new Error('Unauthorized: Invalid token');
  }

  return token;
}

/** Require a verified Supabase JWT subject before creating an authenticated context. */
export function requireUserIdFromClaims(claims: { sub?: unknown } | null | undefined): string {
  if (typeof claims?.sub !== 'string' || claims.sub.length === 0) {
    throw new Error('Unauthorized: No user ID found in token');
  }
  return claims.sub;
}

