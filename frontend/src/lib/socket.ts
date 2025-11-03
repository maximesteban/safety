import { io, Socket } from 'socket.io-client';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:3001';
const useMockApi = import.meta.env.VITE_USE_FAKE_API === 'true';

let socket: Socket | null = null;

export function initializeSocket(userId: string) {
  if (useMockApi) {
    console.log('Mock API enabled - skipping socket initialization');
    return null;
  }

  if (socket) {
    return socket;
  }

  socket = io(WS_URL, {
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  socket.on('connect', () => {
    console.log('WebSocket connected');
    socket?.emit('register', { userId });
  });

  socket.on('disconnect', () => {
    console.log('WebSocket disconnected');
  });

  socket.on('connect_error', (error) => {
    console.error('WebSocket connection error:', error);
  });

  return socket;
}

export function getSocket() {
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function emitLocationUpdate(userId: string, latitude: number, longitude: number) {
  if (useMockApi) {
    console.log('Mock location update skipped', { userId, latitude, longitude });
    return;
  }

  socket?.emit('location:update', { userId, latitude, longitude });
}
