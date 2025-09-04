import { io, Socket } from 'socket.io-client';
import { LOCAL_API_BASE, USE_LOCAL_BACKEND } from './runtime-config';

let socket: Socket | null = null;

export function getSocket(): Socket | null {
  if (!USE_LOCAL_BACKEND) return null;
  if (typeof window === 'undefined') return null;
  if (socket) return socket;
  socket = io(LOCAL_API_BASE, {
    transports: ['websocket'],
    autoConnect: true,
  });
  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    try { socket.disconnect(); } catch {}
    socket = null;
  }
}


