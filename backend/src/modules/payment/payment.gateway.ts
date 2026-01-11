import { WebSocketGateway, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { AuthService } from '../auth/auth.service';

@WebSocketGateway({ cors: { origin: '*' }, transports: ['websocket'] })
export class PaymentGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    constructor(private readonly authService: AuthService) { }

    async handleConnection(client: Socket) {
        try {
            const { token, paymentId } = client.handshake.auth ?? {};

            if (!token || !paymentId) {
                client.disconnect();
                return;
            }

            const payload = await this.authService.verifyToken(token);
            const userId = payload?.id;

            if (!userId) {
                client.disconnect();
                return;
            }

            const paymentIdNumber = Number(paymentId);
            if (Number.isNaN(paymentIdNumber)) {
                client.disconnect();
                return;
            }

            client.data.user = payload;
            client.join(`payment_${paymentIdNumber}`);

            console.log(
                `User ${userId} connected to payment_${paymentIdNumber}`,
            );
        } catch (err) {
            client.disconnect();
        }
    }

    handleDisconnect(client: Socket) {
        console.log('Client disconnected');
    }

    notifyPayment(
        paymentId: number,
        data: {
            message: string;
            amount?: number;
            status?: string;
        }
    ) {
        this.server
            .to(`payment_${paymentId}`)
            .emit('PAYMENT', data);
    }
}
