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
import { SessionsService } from './sessions.service';
import {
    AdminSessionResponse,
    SessionRemovedPayload,
} from './sessions.types';
import { WebSocketAuthService } from './websocket-auth.service';
import { WebSocketSessionRegistry } from './websocket-session.registry';

@Injectable()
@WebSocketGateway({
    namespace: '/admin/sessions',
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
export class SessionsGateway
    implements
        OnGatewayConnection,
        OnGatewayDisconnect,
        OnModuleInit,
        OnModuleDestroy
{
    private readonly logger = new Logger(SessionsGateway.name);
    private unsubscribeFromRevocations?: () => void;

    @WebSocketServer()
    server!: Namespace;

    constructor(
        private readonly sessionsService: SessionsService,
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
        const authenticated = await this.webSocketAuth.authenticate(client, {
            requireAdmin: true,
        });

        if (!authenticated) {
            this.logger.warn(`Rejected websocket connection ${client.id}`);
            client.disconnect(true);
            return;
        }

        client.data.sessionId = authenticated.sessionId;
        client.data.userId = authenticated.userId;

        const sessions = await this.sessionsService.listActiveSessions();
        client.emit('sessions:sync', sessions);
    }

    handleDisconnect(@ConnectedSocket() client: Socket): void {
        this.logger.debug(`Websocket disconnected ${client.id}`);
    }

    broadcastSessionsSync(sessions: AdminSessionResponse[]): void {
        this.server?.emit('sessions:sync', sessions);
    }

    broadcastSessionCreated(session: AdminSessionResponse): void {
        this.server?.emit('session:created', session);
    }

    broadcastSessionRemoved(payload: SessionRemovedPayload): void {
        this.server?.emit('session:removed', payload);
    }

    private disconnectSessionSockets(sessionId: number): void {
        // this.server — это Namespace '/admin/sessions', поэтому список
        // подключений лежит в Namespace.sockets (Map), а не в
        // Namespace.sockets.sockets.
        this.server?.sockets.forEach((socket) => {
            if (socket.data?.sessionId === sessionId) {
                socket.disconnect(true);
            }
        });
    }
}
