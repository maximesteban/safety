import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  async verifyExternalToken(token: string) {
    try {
      // For testing, accept any token
      // In production, this would verify against the parent app's public key
      return {
        valid: true,
        user: { token },
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  async exchangeToken(externalToken: string, userData: any) {
    // For testing without database, just generate a JWT for the provided user data
    const user = {
      id: userData.id || '1',
      email: userData.email,
      name: userData.name,
      role: userData.role || 'user',
    };

    // Generate our internal JWT
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user,
    };
  }

  async validateUser(userId: string) {
    // Mock user for testing
    return {
      id: userId,
      email: 'test@example.com',
      name: 'Test User',
      role: 'user',
    };
  }
}
