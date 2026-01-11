import {
    WebSocketGateway,
    WebSocketServer,
    OnGatewayConnection,
    OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { AuthService } from '../auth/auth.service';

@WebSocketGateway({ cors: { origin: '*' }, transports: ['websocket'], namespace: '/notifications' })
export class NotificationGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    constructor(private readonly authService: AuthService) { }

    async handleConnection(client: Socket) {
        try {
            const token = client.handshake.auth?.token;
            const payload = await this.authService.verifyToken(token);
            const userId = payload.id;

            if (!userId) {
                client.disconnect();
                return;
            }

            const room = `notification_${userId}`;
            await client.join(room);
            console.log('Current rooms:', [...client.rooms],);
            client.data.user = payload;
        } catch (err) {
            client.disconnect();
        }
    }

    handleDisconnect(client: Socket) {
        console.log('Client disconnected to notification room');
    }

    sendToUser(userId: number, payload: any) {
        this.server.to(`notification_${userId}`).emit('notification', payload);
    }

    sendToManyUsers(userIds: number[], payload: any) {
        const roomIds = userIds.map(userId => `notification_${userId}`);
        this.server.to(roomIds).emit('notification', payload);
    }
}
