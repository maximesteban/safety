import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: process.env.WS_CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  },
})
export class GuardGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedUsers: Map<string, Socket> = new Map();

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    // Remove from connected users
    for (const [userId, socket] of this.connectedUsers.entries()) {
      if (socket.id === client.id) {
        this.connectedUsers.delete(userId);
        break;
      }
    }
  }

  @SubscribeMessage('register')
  handleRegister(@MessageBody() data: { userId: string }, @ConnectedSocket() client: Socket) {
    this.connectedUsers.set(data.userId, client);
    console.log(`User ${data.userId} registered with socket ${client.id}`);
    return { success: true };
  }

  @SubscribeMessage('location:update')
  handleLocationUpdate(
    @MessageBody() data: { userId: string; latitude: number; longitude: number },
    @ConnectedSocket() client: Socket,
  ) {
    // Broadcast location update to admins
    client.broadcast.emit('location:updated', data);
    return { success: true };
  }

  // Broadcast methods
  broadcastIncidentCreated(incident: any) {
    this.server.emit('incident:created', incident);
  }

  broadcastIncidentUpdated(incident: any) {
    this.server.emit('incident:updated', incident);
  }

  broadcastUserStatusUpdated(data: { userId: string; incidentId: string; status: string }) {
    this.server.emit('user:status_updated', data);
  }

  broadcastAlert(alert: any) {
    this.server.emit('alert:received', alert);
  }

  sendToUser(userId: string, event: string, data: any) {
    const socket = this.connectedUsers.get(userId);
    if (socket) {
      socket.emit(event, data);
      return true;
    }
    return false;
  }

  sendToMultipleUsers(userIds: string[], event: string, data: any) {
    userIds.forEach(userId => this.sendToUser(userId, event, data));
  }
}
