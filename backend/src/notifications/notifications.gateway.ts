import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { AuthService, JwtPayload } from '../auth/auth.service';

interface AuthenticatedSocket {
  id: string;
  userId?: string;
  join: (room: string) => void | Promise<void>;
  disconnect: () => void;
  handshake: { auth?: { token?: string }; query?: { token?: string } };
}

@WebSocketGateway({
  cors: { origin: true },
  namespace: '/notifications',
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly userSockets = new Map<string, Set<string>>();

  constructor(
    private readonly jwt: JwtService,
    private readonly authService: AuthService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    const token =
      client.handshake?.auth?.token ?? client.handshake?.query?.token;
    if (!token) {
      client.disconnect();
      return;
    }
    try {
      const payload = this.jwt.verify<JwtPayload>(token);
      const user = await this.authService.validateUser(payload);
      if (!user) {
        client.disconnect();
        return;
      }
      client.userId = user.id;
      const room = `user:${user.id}`;
      client.join(room);
      const set = this.userSockets.get(user.id) ?? new Set();
      set.add(client.id);
      this.userSockets.set(user.id, set);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    if (client.userId) {
      const set = this.userSockets.get(client.userId);
      if (set) {
        set.delete(client.id);
        if (set.size === 0) this.userSockets.delete(client.userId);
      }
    }
  }

  sendToUser(userId: string, event: string, payload: unknown) {
    this.server.to(`user:${userId}`).emit(event, payload);
  }
}
