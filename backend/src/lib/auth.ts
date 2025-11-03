/**
 * JWT Authentication with JWKS
 * Same pattern as assist/boards/taffnet apps
 */
import * as jwt from 'jsonwebtoken';
import * as jwksClient from 'jwks-rsa';

// JWKS client for production (connects to real JWKS endpoint)
let jwksClientInstance: jwksClient.JwksClient | null = null;

// Fake JWKS secret for local development
const LOCAL_JWT_SECRET = 'local-development-secret-key-change-in-production';

/**
 * Initialize JWKS client
 */
function getJwksClient() {
  if (!jwksClientInstance && process.env.JWKS_ENDPOINT) {
    jwksClientInstance = jwksClient.default({
      jwksUri: process.env.JWKS_ENDPOINT,
      cache: true,
      cacheMaxAge: 600000, // 10 minutes
      rateLimit: true,
      jwksRequestsPerMinute: 10,
    });
  }
  return jwksClientInstance;
}

/**
 * Get signing key for JWT verification
 */
async function getKey(header: any): Promise<string> {
  const client = getJwksClient();

  if (!client) {
    // Local development mode - use static secret
    return LOCAL_JWT_SECRET;
  }

  try {
    const key = await client.getSigningKey(header.kid);
    return key.getPublicKey();
  } catch (error) {
    console.error('Error getting signing key:', error);
    throw new Error('Failed to get signing key');
  }
}

/**
 * Verify JWT token (same pattern as other apps)
 */
export async function verifyJWT(token: string): Promise<any> {
  if (!token) {
    throw new Error('No token provided');
  }

  // Remove "Bearer " prefix if present
  token = token.replace(/^Bearer\s+/i, '');

  // Handle comma-separated duplicate tokens (same as taffnet)
  if (token.includes(',')) {
    token = token.split(',')[0].trim();
  }

  try {
    // In local development without JWKS endpoint, verify with static secret
    if (!process.env.JWKS_ENDPOINT) {
      const decoded = jwt.verify(token, LOCAL_JWT_SECRET) as any;
      return decoded;
    }

    // Production mode - verify with JWKS
    const decoded = await new Promise((resolve, reject) => {
      jwt.verify(
        token,
        (header, callback) => {
          getKey(header)
            .then((key) => callback(null, key))
            .catch((err) => callback(err));
        },
        { algorithms: ['RS256', 'HS256'] },
        (err, decoded) => {
          if (err) reject(err);
          else resolve(decoded);
        },
      );
    });

    return decoded;
  } catch (error) {
    console.error('JWT verification failed:', error);
    throw new Error('Invalid token');
  }
}

/**
 * Sign JWT token for local development
 */
export function signJWT(payload: any, expiresIn: string = '7d'): string {
  return jwt.sign(payload, LOCAL_JWT_SECRET, { expiresIn });
}

/**
 * Extract token from request headers
 */
export function extractToken(headers: any): string | null {
  // Check x-auth-token header (same as other apps)
  let token = headers['x-auth-token'];

  // Fallback to Authorization header
  if (!token) {
    const authHeader = headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }
  }

  return token || null;
}
