/**
 * Global Auth Middleware
 * Same pattern as hooks.server.js in assist/boards/taffnet
 */
import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { verifyJWT, extractToken } from '../lib/auth';
import { fakeDB } from '../lib/fakeData';

// Public routes that don't require authentication
const PUBLIC_ROUTES = [
  '/api/health',
  '/api/auth/fake-token',
  '/api/auth/fake-users',
  '/.well-known',
];

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction) {
    // Skip auth for public routes
    const isPublic = PUBLIC_ROUTES.some((route) => req.path.startsWith(route));
    if (isPublic) {
      return next();
    }

    // Extract token from headers
    const token = extractToken(req.headers);

    if (!token) {
      throw new UnauthorizedException('No authentication token provided');
    }

    try {
      // Verify JWT token (same pattern as other apps)
      const decoded = await verifyJWT(token);

      // Get user from fake database
      const user = fakeDB.findUserById(decoded.sub || decoded.id || decoded.user_id);

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // Attach user to request (same pattern as event.locals in SvelteKit)
      (req as any).user = user;

      next();
    } catch (error) {
      console.error('Auth middleware error:', error);
      throw new UnauthorizedException('Invalid authentication token');
    }
  }
}
