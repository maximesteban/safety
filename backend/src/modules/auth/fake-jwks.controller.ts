/**
 * Fake JWKS Endpoint for Local Development
 * Simulates /.well-known/jwks.json endpoint
 */
import { Controller, Get, Post, Body } from '@nestjs/common';
import { signJWT } from '../../lib/auth';
import { fakeDB, FAKE_USERS } from '../../lib/fakeData';

@Controller()
export class FakeJwksController {
  /**
   * Fake JWKS endpoint
   * Returns fake public keys for local development
   */
  @Get('.well-known/jwks.json')
  getJwks() {
    // For local development with HS256, we don't actually need public keys
    // But we return a fake response to simulate the endpoint
    return {
      keys: [
        {
          kty: 'oct',
          kid: 'local-dev-key',
          use: 'sig',
          alg: 'HS256',
        },
      ],
    };
  }

  /**
   * Generate fake JWT for testing
   * Endpoint: POST /api/auth/fake-token
   */
  @Post('auth/fake-token')
  generateFakeToken(@Body() body: { userId?: string; email?: string }) {
    let user = body.userId ? fakeDB.findUserById(body.userId) : undefined;

    if (!user && body.email) {
      user = fakeDB.findUserByEmail(body.email);
    }

    if (!user) {
      // Default to first user
      user = FAKE_USERS[0];
    }

    const token = signJWT({
      sub: user.id,
      id: user.id,
      user_id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      phone: user.phone,
      department: user.department,
    });

    return {
      token,
      user,
    };
  }

  /**
   * List available fake users for testing
   * Endpoint: GET /api/auth/fake-users
   */
  @Get('auth/fake-users')
  getFakeUsers() {
    return {
      users: FAKE_USERS.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
      })),
    };
  }
}
