/**
 * PlaceNet Integration Endpoints
 * Compatible with PlaceNet platform (same as assist/boards/taffnet)
 */
import { Controller, Get, Post, Body } from '@nestjs/common';

@Controller('.well-known/placenet')
export class PlaceNetController {
  /**
   * Admin configuration endpoint
   * Endpoint: GET /.well-known/placenet/admin
   */
  @Get('admin')
  getAdminConfig() {
    return {
      name: 'Guard Management System',
      version: '1.0.0',
      features: [
        'Emergency Drills',
        'Real Incidents',
        'User Status Tracking',
        'Location-based Alerts',
        'Live Dashboard',
        'SOS Button',
      ],
      roles: ['super_admin', 'Guard_officer', 'department_head', 'user'],
    };
  }

  /**
   * Views configuration endpoint
   * Endpoint: GET /.well-known/placenet/views
   */
  @Get('views')
  getViews() {
    return {
      views: [
        {
          id: 'admin-dashboard',
          name: 'Admin Dashboard',
          path: '/',
          roles: ['super_admin', 'Guard_officer', 'department_head'],
        },
        {
          id: 'user-dashboard',
          name: 'User Dashboard',
          path: '/',
          roles: ['user'],
        },
      ],
    };
  }

  /**
   * Save admin configuration
   * Endpoint: POST /.well-known/placenet/admin
   */
  @Post('admin')
  saveAdminConfig(@Body() config: any) {
    // In a real app, this would save to database
    // For now, just return success
    return {
      success: true,
      message: 'Configuration saved',
      config,
    };
  }
}
