import { Module } from '@nestjs/common';
import { GuardGateway } from './Guard.gateway';

@Module({
  providers: [GuardGateway],
  exports: [GuardGateway],
})
export class WebSocketModule {}
