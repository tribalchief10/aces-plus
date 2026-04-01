import { Server as SocketServer } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { logger } from '../services/logger';

let io: SocketServer;

export const initSockets = (httpServer: HttpServer): SocketServer => {
  io = new SocketServer(httpServer, {
    cors: { origin: config.allowedOrigins, methods: ['GET', 'POST'] },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication required'));
    try {
      const decoded = jwt.verify(token, config.jwtSecret) as any;
      socket.data.user = decoded;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const user = socket.data.user;
    logger.info(`Socket connected: ${user.email} (${user.role})`);

    if (['Dispatcher', 'Admin', 'MasterAdmin'].includes(user.role)) {
      socket.join('dispatchers');
      socket.join('admins');
    }

    socket.on('join_ride', (ride_id: string) => socket.join(`ride:${ride_id}`));
    socket.on('leave_ride', (ride_id: string) => socket.leave(`ride:${ride_id}`));
    socket.on('disconnect', () => logger.info(`Socket disconnected: ${user.email}`));
  });

  return io;
};

export const getIO = (): SocketServer => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};
