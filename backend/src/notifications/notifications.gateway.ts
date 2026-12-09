import {
    ConnectedSocket,
    OnGatewayConnection,
    OnGatewayDisconnect,
    WebSocketGateway,
    WebSocketServer,
} from '@nestjs/websockets';
import {
    Injectable,
    Logger,
    OnModuleDestroy,
    OnModuleInit,
} from '@nestjs/common';
import { Namespace, Socket } from 'socket.io';

import { isAllowedCorsOrigin } from '../config/network';
import { Notification } from './notification.entity';
import { WebSocketAuthService } from '../sessions/websocket-auth.service';
import { WebSocketSessionRegistry } from '../sessions/websocket-session.registry';

@Injectable()
@WebSocketGateway({
    namespace: '/notifications/live',
    cors: {
        origin: (origin, callback) => {
            if (isAllowedCorsOrigin(origin)) {
                callback(null, true);
                return;
            }

            callback(new Error('Not allowed by CORS'), false);
        },
        credentials: true,
    },
})
export class NotificationsGateway
    implements
        OnGatewayConnection,
        OnGatewayDisconnect,
        OnModuleInit,
        OnModuleDestroy
{
    private readonly logger = new Logger(NotificationsGateway.name);
    private unsubscribeFromRevocations?: () => void;

    @WebSocketServer()
    server!: Namespace;

    constructor(
        private readonly webSocketAuth: WebSocketAuthService,
        private readonly sessionRegistry: WebSocketSessionRegistry,
    ) {}

    onModuleInit(): void {
        this.unsubscribeFromRevocations =
            this.sessionRegistry.onSessionRevoked((sessionId) => {
                this.disconnectSessionSockets(sessionId);
            });
    }

    onModuleDestroy(): void {
        this.unsubscribeFromRevocations?.();
    }

    async handleConnection(@ConnectedSocket() client: Socket): Promise<void> {
        const authenticated = await this.webSocketAuth.authenticate(client);

        if (!authenticated) {
            client.disconnect(true);
            return;
        }

        client.data.sessionId = authenticated.sessionId;
        client.data.userId = authenticated.userId;

        await client.join(this.getUserRoom(authenticated.userId));
        this.logger.debug(`Notifications websocket connected ${client.id}`);
    }

    handleDisconnect(@ConnectedSocket() client: Socket): void {
        this.logger.debug(`Notifications websocket disconnected ${client.id}`);
    }

    sendToUser(userId: number, notification: Notification): void {
        this.server?.to(this.getUserRoom(userId)).emit('notification:created', notification);
    }

    private getUserRoom(userId: number): string {
        return `user:${userId}`;
    }

    private disconnectSessionSockets(sessionId: number): void {
        // this.server — это Namespace '/notifications/live', поэтому
        // подключения хранятся в Namespace.sockets (Map).
        this.server?.sockets.forEach((socket) => {
            if (socket.data?.sessionId === sessionId) {
                socket.disconnect(true);
            }
        });
    }
}
