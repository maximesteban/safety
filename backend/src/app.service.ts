import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }

  getInfo() {
    return {
      name: 'Guard WebApp API',
      version: '1.0.0',
      description: 'Emergency management and location-based Guard system',
      endpoints: {
        health: '/api/health',
        auth: '/api/auth',
        users: '/api/users',
        incidents: '/api/incidents',
        alerts: '/api/alerts',
        locations: '/api/locations',
        notifications: '/api/notifications',
      },
    };
  }
}
