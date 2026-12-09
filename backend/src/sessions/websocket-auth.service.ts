import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Socket } from 'socket.io';
import { Repository } from 'typeorm';

import { RefreshToken } from '../auth/entities/refresh-token.entity';
import { RoleCode } from '../users/entities/role.entity';
import { User } from '../users/entities/user.entity';

export interface AuthenticatedSocket {
    userId: number;
    sessionId: number;
    user: User;
}

export interface WebSocketAuthOptions {
    requireAdmin?: boolean;
}

/**
 * Проверяет не только подпись access-токена, но и что сессия (sid)
 * всё ещё активна. Без этого вышедший из системы пользователь мог
 * продолжать получать данные по уже открытому websocket-соединению.
 */
@Injectable()
export class WebSocketAuthService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,

        @InjectRepository(RefreshToken)
        private readonly refreshTokenRepository: Repository<RefreshToken>,
    ) {}

    async authenticate(
        client: Socket,
        options: WebSocketAuthOptions = {},
    ): Promise<AuthenticatedSocket | null> {
        try {
            const authToken = client.handshake.auth?.token;
            const headerToken = client.handshake.headers.authorization
                ?.replace(/^Bearer\s+/i, '');

            const token = typeof authToken === 'string'
                ? authToken
                : headerToken;

            if (!token) {
                return null;
            }

            const payload = await this.jwtService.verifyAsync<{
                sub: number;
                sid?: number;
            }>(token, {
                secret: this.configService.getOrThrow<string>(
                    'JWT_ACCESS_SECRET',
                ),
            });

            if (!payload.sid) {
                return null;
            }

            const session = await this.refreshTokenRepository.findOne({
                where: {
                    id: payload.sid,
                    userId: payload.sub,
                    isActive: true,
                },
                relations: ['user', 'user.role'],
            });

            if (!session || !session.user?.isActive) {
                return null;
            }

            if (
                options.requireAdmin
                && session.user.role?.code !== RoleCode.ADMIN
            ) {
                return null;
            }

            return {
                userId: session.userId,
                sessionId: session.id,
                user: session.user,
            };
        } catch {
            return null;
        }
    }
}
