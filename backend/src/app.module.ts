import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { AlertsModule } from './modules/alerts/alerts.module';
import { LocationsModule } from './modules/locations/locations.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { WebSocketModule } from './modules/websocket/websocket.module';
import { SettingsModule } from './modules/settings/settings.module';
import { AuthMiddleware } from './middleware/auth.middleware';

@Module({
  imports: [
    // Environment configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    // Serve uploaded files statically
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),

    // Database - Temporarily disabled for quick testing
    // Using in-memory fake data for development
    // TypeOrmModule.forRootAsync({
    //   useFactory: () => typeOrmConfig,
    // }),

    // Feature modules
    AuthModule,
    // UsersModule,  // Requires database
    // IncidentsModule,  // Requires database
    AlertsModule,
    LocationsModule,
    NotificationsModule,
    WebSocketModule,
    SettingsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply auth middleware to all routes (same pattern as hooks.server.js)
    // TODO: Fix middleware to properly handle public routes
    // Temporarily disabled for testing
    // consumer.apply(AuthMiddleware).forRoutes('*');
  }
}
